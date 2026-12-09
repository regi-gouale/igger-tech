"use client";
import {useState} from "react";
import {IconPhoto,IconLayoutCards,IconTextSize,IconArrowDown,IconArrowUp} from "@tabler/icons-react";
import {blockLabels,type Block,type BlockType} from "../lib/blocks";
const icons={section:IconTextSize,card:IconLayoutCards,photo:IconPhoto};

function PhotoInput({src,loading}:{src:string;loading:(delta:number)=>void}) {
  const [image,setImage]=useState(src),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  return <>
    <input type="hidden" name="block-src" value={image}/>
    {image && <img className="cms-photo-preview" src={image} alt="Photo sélectionnée"/>}
    <label>{image?"Remplacer la photo":"Importer une photo"}<small>JPEG, PNG ou WebP · 8 Mo maximum</small>
      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} required={!image}
        onChange={async event=>{
          const input=event.currentTarget,file=input.files?.[0];if(!file)return;
          if(file.size>8*1024*1024){setError("La photo dépasse 8 Mo.");input.value="";return;}
          setError("");setBusy(true);loading(1);
          try {
            const response=await fetch("/api/admin/photos",{method:"POST",body:file});
            if(!response.ok)throw Error();
            const result=await response.json();setImage(result.src);
          } catch {setError("Import impossible. Vérifiez le format de la photo et réessayez.");}
          finally {input.value="";loading(-1);setBusy(false);}
        }}/>
    </label>
    {busy && <span role="status">Import de la photo…</span>}
    {error && <span role="alert" className="field-error">{error}</span>}
  </>;
}

export function BlockEditor({initial,loading}:{initial:Block[];loading:(delta:number)=>void}){
  const [blocks,setBlocks]=useState(()=>initial.map((b,i)=>({...b,id:String(i)})));
  function move(i:number,by:number) {
    const next=[...blocks];[next[i],next[i+by]]=[next[i+by],next[i]];setBlocks(next);
  }
  return <section className="cms-blocks"><h2>Contenu</h2>
    {blocks.map((b,i)=>{
      const type=b.type??"section",photo=type==="photo";
      return <fieldset className="cms-section" key={b.id}><legend>{i+1}. {blockLabels[type]}</legend>
        <input type="hidden" name="block-type" value={type}/>
        {photo?<PhotoInput src={b.src??""} loading={loading}/>:<input type="hidden" name="block-src" value=""/>}
        <label>{photo?"Légende (facultative)":type==="card"?"Titre de la carte":"Sous-titre"}<input name="heading" defaultValue={b.heading} maxLength={250}/></label>
        <label>{photo?"Description pour les lecteurs d’écran":"Texte"}<textarea name="text" defaultValue={b.text} rows={photo?2:4} required maxLength={20000}/></label>
        <div className="editor-actions">
          <button type="button" aria-label={"Monter l’élément "+(i+1)} title="Monter" className="pill outline reorder-button" disabled={!i} onClick={()=>move(i,-1)}><IconArrowUp size={18} aria-hidden="true"/></button>
          <button type="button" aria-label={"Descendre l’élément "+(i+1)} title="Descendre" className="pill outline reorder-button" disabled={i===blocks.length-1} onClick={()=>move(i,1)}><IconArrowDown size={18} aria-hidden="true"/></button>
          <button type="button" className="textlink cms-subtle" onClick={()=>setBlocks(blocks.filter(v=>v.id!==b.id))}>Retirer</button>
        </div>
      </fieldset>;
    })}
    <div className="editor-actions block-add"><span>Ajouter</span>{(Object.keys(icons) as BlockType[]).map(type=>{
      const Icon=icons[type];
      return <button type="button" key={type} className="pill outline" onClick={()=>setBlocks([...blocks,{id:crypto.randomUUID(),type,heading:"",text:""}])}>
        <Icon size={18} aria-hidden="true"/><span className="visually-hidden">Ajouter une </span>{blockLabels[type].toLowerCase()}
      </button>;
    })}</div>
  </section>;
}
