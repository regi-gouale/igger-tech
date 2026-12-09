"use client";

import {useState,type ReactNode} from "react";
import Link from "next/link";
import {IconArrowLeft,IconEye} from "@tabler/icons-react";
import {BlockEditor} from "./block-editor";
import {ExpertiseEditor} from "./expertise-editor";
import {AdminPreview} from "./admin-preview";
import {previewContent} from "../app/admin/preview";
import {saveContent} from "../app/admin/actions";
import {fieldLabels,type Entry} from "../lib/cms-model";
import {Button} from "./ui/button";

function fieldLabel(key:string) {
  if(fieldLabels[key]) return fieldLabels[key];
  const [service,field]=key.split(".");
  const names:Record<string,string>={test:"Qualité logicielle",code:"Développement",school:"Formation",route:"Conseil"};
  const labels:Record<string,string>={title:"Titre",intro:"Résumé sur l’accueil",detail:"Description"};
  return [names[service],labels[field]].join(" · ");
}
export function Editor({item,kind,categories,expertises}:{item?:Entry;expertises?:Entry;kind:Entry["kind"];categories:string[]}) {
  const [uploads,setUploads]=useState(0);
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  const [preview,setPreview]=useState<ReactNode>(null);
  const [loading,setLoading]=useState(false);
  const settings=kind==="settings";
  return <section className={"wrap inner cms cms-editor"+(settings?"":" content-editor")}>
    <Link href="/admin" className="textlink"><IconArrowLeft size={16}/> Administration</Link>
    <h1>{settings?"Réglages du site":item?"Modifier "+(kind==="article"?"l’article":"la page"):kind==="article"?"Nouvel article":"Nouvelle page"}</h1>
    <form method="post" className="cms-form" onSubmit={async e=>{
      e.preventDefault();if(uploads)return;setError("");setBusy(true);
      try {const result=await saveContent(new FormData(e.currentTarget));if(result.error)setError(result.error);
        else {window.location.assign("/admin?saved=1");return;}}
      catch {setError("Enregistrement impossible. Vérifiez votre connexion et votre session.");}
      setBusy(false);
    }}>
      <input type="hidden" name="original" value={item?.path??""}/><input type="hidden" name="kind" value={kind}/><input type="hidden" name="revision" value={item?.revision??0}/>
      {!settings && <>
        <label>Titre<textarea rows={2} name="title" defaultValue={item?.title} maxLength={250} required/></label>
        <label>Introduction<textarea name="intro" rows={3} maxLength={5000} defaultValue={item?.intro}/></label>
      </>}
      {Object.entries(item?.path==="/services"?{}:item?.fields??{}).map(([key,value])=><label key={key}>{fieldLabel(key)}
        {key==="email"?<input type="email" name={"field:"+key} defaultValue={value} required/>:<textarea rows={value.length>100?3:2} name={"field:"+key} defaultValue={value} maxLength={5000} required/>}
      </label>)}
      {expertises && <ExpertiseEditor source={expertises}/>}
      {!settings && <BlockEditor initial={item?.sections??[]} loading={delta=>setUploads(n=>n+delta)}/>}
      {!settings && <details className="editor-options" open={!item}>
        <summary>Paramètres de publication</summary>
        <div>
        {!item && <label>Adresse sur le site<small>{kind==="article"?"/articles/":"/"} suivi de lettres minuscules, chiffres ou tirets.</small><input name="slug" required maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="mon-sujet"/></label>}
        {item && <p className="cms-url">Adresse sur le site · {item.path}</p>}
        {kind==="article" && <label>Thème<input name="category" list="themes-articles" defaultValue={item?.category} required maxLength={80}/><datalist id="themes-articles">{categories.map(c=><option key={c} value={c}/>)}</datalist></label>}
      {!item?.fixed && <label>Visibilité<select name="visibility" defaultValue={item?.published?"public":"draft"}><option value="draft">Brouillon</option><option value="public">Publié sur le site</option></select></label>}
        </div>
      </details>}
      {error && <p role="alert" className="field-error">{error}</p>}
      <div className="editor-actions editor-submit">
        {!settings && <Button type="button" variant="outline" disabled={busy||loading||uploads>0} onClick={async e=>{
          const form=e.currentTarget.form;
          if (!form) return;
          setError("");setLoading(true);
          try {setPreview(await previewContent(new FormData(form)));}
          catch {setError("La prévisualisation a échoué. Vérifiez votre connexion et réessayez.");}
          finally {setLoading(false);}
        }}><IconEye size={18}/>{loading?"Préparation…":"Prévisualiser"}</Button>}
      <Button type="submit" disabled={busy||loading||uploads>0}>{busy?"Enregistrement…":item?.fixed?"Publier":"Enregistrer"}</Button>
      </div>
    </form>
    {preview && <AdminPreview content={preview} onClose={()=>setPreview(null)}/>}
  </section>;
}
