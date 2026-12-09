"use server";

import {readBlocks} from "../../lib/blocks";
import {expertiseFields} from "../../lib/expertises";
import { requireAdmin } from "../../lib/admin-session";
import { entry } from "../../lib/cms";
import { Header } from "../../components/header";
import { SiteFooter } from "../../components/site-footer";
import { PublicEntry } from "../../components/public-entry";

export async function previewContent(form:FormData) {
  await requireAdmin();
  const original=String(form.get("original")??"");
  const existing=original?(await entry(original,true)):undefined;
  if ((original && !existing) || existing?.kind==="settings") throw Error("Contenu indisponible");
  const kind=existing?.kind ?? (form.get("kind")==="article"?"article":"page");
  const path=existing?.path ?? (kind==="article"?"/articles/":"/")+String(form.get("slug")||"apercu");
  const text=(key:string)=>String(form.get(key)??"").trim();
  const page={
    path,kind,fixed:existing?.fixed??false,published:false,revision:0,
    title:text("title"),intro:text("intro"),category:text("category"),
    fields:Object.fromEntries(Object.keys(existing?.fields??{}).map(key=>[key,text("field:"+key)])),
    sections:readBlocks(form),
  };
  const expertises=(path==="/" || path==="/services") ? expertiseFields(form) : undefined;
  if(path==="/services" && expertises) page.fields=expertises;
  return <><Header previewPath={path}/><main id="contenu"><PublicEntry page={page} expertises={expertises}/></main><SiteFooter/></>;
}
