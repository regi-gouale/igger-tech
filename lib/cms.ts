import "server-only";
import { hosted, query, batch } from "./hosted-db.mjs";
import { cache } from "react";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { articles, services } from "./content";
import type { Content, Entry } from "./cms-model";

let connection: DatabaseSync;
type Row = {path:string;kind:Entry["kind"];fixed:number;published:number;revision:number;content:string};

function database() {
  if (connection) return connection;
  const dir = path.resolve(process.env.IGGER_DATA_DIR || ".data");
  mkdirSync(dir,{recursive:true,mode:0o700});
  const db = new DatabaseSync(path.join(dir,"site.sqlite"));
  db.exec("PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS entries(path TEXT PRIMARY KEY,kind TEXT NOT NULL,fixed INTEGER NOT NULL,published INTEGER NOT NULL,revision INTEGER NOT NULL DEFAULT 1,content TEXT NOT NULL)");
  db.exec("BEGIN IMMEDIATE");
  try {
    const insert = db.prepare("INSERT OR IGNORE INTO entries(path,kind,fixed,published,content) VALUES (?,?,?,1,?)");
    function seed(url:string,kind:Entry["kind"],title:string,rest:Partial<Content>={}) {
      insert.run(url,kind,kind==="article"?0:1,JSON.stringify({title,intro:"",category:"",fields:{},sections:[],...rest}));
    }
    seed("/","page","LE LOGICIEL,\nEN CONFIANCE.",{intro:"Nous développons vos applications métier et automatisons leurs tests.\nNous formons votre équipe à écrire et à relancer ces tests.",fields:{cta:"Voir nos services",caption:"Terminal de test",alt:"Terminal rétro ivoire affichant une coche de validation dorée sur un écran bleu encre",expertise:"Nos expertises",aboutTitle:"En région lyonnaise.",aboutText:"IGGER travaille avec les équipes qui conçoivent, testent et utilisent les logiciels au quotidien.",aboutLink:"Découvrir IGGER"}});
    seed("/a-propos","page","L’infor­matique\ncôté terrain.",{intro:"Basée en région lyonnaise, IGGER conseille les entreprises en qualité logicielle et en automatisation des tests.",sections:[
      {heading:"Pour quelles équipes ?",text:"Nous travaillons avec les directions informatiques, les responsables produit, les développeurs et les équipes d’assurance qualité pour vérifier la fiabilité des applications avant leur mise en production."},
      {heading:"Comment travaillons-nous ?",text:"Nous concevons les outils avec les équipes qui s’en servent au quotidien. En formation, les professionnels s’exercent à écrire, maintenir et relancer leurs tests en autonomie."}]});
    seed("/services","page","Du code\nau terrain.",{intro:"Choisissez un accompagnement pour développer un outil métier, tester une application, former une équipe ou piloter un projet.",fields:Object.fromEntries(services.flatMap(s=>["title","intro","detail"].map(k=>[s.icon+"."+k,s[k]])))});
    seed("/articles","page","Articles de terrain.");
    seed("/contact","page","Parlons de\nvotre projet.");
    seed("@site","settings","Réglages du site",{fields:{email:"contact@igger.dev",invitation:"Parlons de\nvotre projet.",contactLink:"Contacter IGGER"}});
    for(const a of articles) seed("/articles/"+a.slug,"article",a.title,{intro:a.intro,category:a.category,sections:a.body.map(([heading,text])=>({heading,text}))});
    db.exec("COMMIT");
  } catch(error) {db.exec("ROLLBACK");db.close();throw error;}
  return connection=db;
}
function decode(row: Row): Entry {
  return {...JSON.parse(row.content),path:row.path,kind:row.kind,fixed:Boolean(row.fixed),published:Boolean(row.published),revision:row.revision};
}
export const entry = cache(async function entry(url:string,includeDraft=false):Promise<Entry|undefined> {
  if (hosted) {
    const {results}=await query("SELECT * FROM entries WHERE path=? AND (published=1 OR ?=1)",url,Number(includeDraft));
    return results.length ? decode(results[0]) : undefined;
  }
  const row=database().prepare("SELECT * FROM entries WHERE path=? AND (published=1 OR ?=1)").get(url,Number(includeDraft)) as Row|undefined;
  return row ? decode(row) : undefined;
});
export const entries = cache(async function entries(includeDraft=false):Promise<Entry[]> {
  if (hosted) return (await query("SELECT * FROM entries WHERE published=1 OR ?=1 ORDER BY rowid",Number(includeDraft))).results.map(decode);
  return (database().prepare("SELECT * FROM entries WHERE published=1 OR ?=1 ORDER BY rowid").all(Number(includeDraft)) as Row[]).map(decode);
});
export async function save(url:string,kind:Entry["kind"],revision:number,published:boolean,content:Content) {
  if (hosted) {
    const result = revision === 0
      ? await query("INSERT INTO entries(path,kind,fixed,published,content) VALUES (?,?,0,?,?) ON CONFLICT(path) DO NOTHING",url,kind,Number(published),JSON.stringify(content))
      : await query("UPDATE entries SET content=?,published=?,revision=revision+1 WHERE path=? AND revision=?",JSON.stringify(content),Number(published),url,revision);
    return result.meta.changes === 1;
  }
  const db=database();
  const result=revision===0
    ? db.prepare("INSERT INTO entries(path,kind,fixed,published,content) VALUES (?,?,0,?,?) ON CONFLICT(path) DO NOTHING").run(url,kind,Number(published),JSON.stringify(content))
    : db.prepare("UPDATE entries SET content=?,published=?,revision=revision+1 WHERE path=? AND revision=?").run(JSON.stringify(content),Number(published),url,revision);
  return result.changes===1;
}

// Both entries must keep their revisions if either editor has a conflict.
export async function saveHomeAndExpertises(home:Content,revision:number,servicesPage:Entry,fields:Record<string,string>,servicesRevision:number) {
  if (hosted) {
    const {title,intro,category,sections}=servicesPage;
    const updated=await query(`WITH eligible AS MATERIALIZED (
      SELECT count(*) AS total FROM entries WHERE (path='/' AND revision=?) OR (path='/services' AND revision=?)
    ) UPDATE entries SET content=CASE path WHEN '/' THEN ? ELSE ? END,revision=revision+1
      WHERE path IN ('/','/services') AND (SELECT total FROM eligible)=2`,
      revision,servicesRevision,JSON.stringify(home),JSON.stringify({title,intro,category,sections,fields}));
    return updated.meta.changes === 2;
  }
  const db=database();
  db.exec("BEGIN IMMEDIATE");
  try {
    const {title,intro,category,sections}=servicesPage;
    const update=db.prepare("UPDATE entries SET content=?,revision=revision+1 WHERE path=? AND revision=?");
    const updated=update.run(JSON.stringify(home),"/",revision).changes===1 &&
      update.run(JSON.stringify({title,intro,category,sections,fields}),"/services",servicesRevision).changes===1;
    db.exec(updated?"COMMIT":"ROLLBACK");
    return updated;
  } catch(error) {db.exec("ROLLBACK");throw error;}
}

function mediaStore() {
  const db=database();
  db.exec("CREATE TABLE IF NOT EXISTS photos(id TEXT PRIMARY KEY, image BLOB NOT NULL)");
  return db;
}
export async function storePhoto(id:string,image:Buffer) {
  if (hosted) {
    const chunks=[];
    for (let offset=0;offset<image.length;offset+=262144) chunks.push({sql:"INSERT OR IGNORE INTO photo_chunks(id,part,data) VALUES(?,?,?)",params:[id,offset,image.subarray(offset,offset+262144).toString("base64")]});
    await batch(chunks);
    return;
  }
  mediaStore().prepare("INSERT OR IGNORE INTO photos(id,image) VALUES (?,?)").run(id,image);
}
export async function loadPhoto(id:string) {
  if (hosted) {
    const {results}=await query("SELECT data FROM photo_chunks WHERE id=? ORDER BY part",id);
    return results.length ? {image:Buffer.concat(results.map(row=>Buffer.from(row.data,"base64")))} : undefined;
  }
  return mediaStore().prepare("SELECT image FROM photos WHERE id=?").get(id) as {image:Uint8Array}|undefined;
}
