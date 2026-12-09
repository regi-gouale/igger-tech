"use client";
import {useState} from "react";
import {IconArrowUp,IconArrowDown} from "@tabler/icons-react";
import {ExpertiseIcon} from "./expertise-icon";
import {expertiseOrder,expertiseIcon,iconLabels,type ExpertiseIcon as SymbolName} from "../lib/expertises";
import type {Entry} from "../lib/cms-model";

export function ExpertiseEditor({source}:{source:Entry}) {
  const [order,setOrder]=useState(()=>expertiseOrder(source.fields));
  const [dirty,setDirty]=useState(false);
  const [titles,setTitles]=useState<Record<string,string>>(()=>Object.fromEntries(order.map(id=>[id,source.fields[id+".title"]])));
  const [symbols,setSymbols]=useState<Record<string,SymbolName>>(()=>Object.fromEntries(order.map(id=>[id,expertiseIcon(source.fields,id)])));
  const [notice,setNotice]=useState("");
  function move(index:number,offset:number) {
    const next=[...order], target=index+offset;
    [next[index],next[target]]=[next[target],next[index]];
    setOrder(next);setDirty(true);setNotice(titles[order[index]]+" en position "+(target+1)+" sur "+next.length+".");
  }
  return <section id="expertises" className="expertise-editor" onChange={()=>setDirty(true)}>
    <h2>Nos expertises</h2>
    <p>Les titres et l’ordre sont communs à l’accueil et à la page Services.</p>
    <input type="hidden" name="expertises-changed" value={dirty?"yes":"no"}/>
    <input type="hidden" name="expertises-revision" value={source.revision}/>
    <span className="visually-hidden" role="status">{notice}</span>
    {order.map((id,i)=><fieldset key={id} className="cms-section">
      <legend>{i+1}. {titles[id]||"Nouvelle expertise"}</legend>
      <input type="hidden" name="expertise-id" value={id}/>
      <div className="editor-actions">
        <button className="pill outline reorder-button" type="button" disabled={i===0} onClick={()=>move(i,-1)} aria-label={"Monter "+(titles[id]||"cette expertise")} title="Monter"><IconArrowUp size={18} aria-hidden="true"/></button>
        <button className="pill outline reorder-button" type="button" disabled={i===order.length-1} onClick={()=>move(i,1)} aria-label={"Descendre "+(titles[id]||"cette expertise")} title="Descendre"><IconArrowDown size={18} aria-hidden="true"/></button>
      </div>
      <label>Icône <span className="cms-icon-choice"><ExpertiseIcon name={symbols[id]??"bulb"}/><select name={"field:"+id+".icon"} value={symbols[id]??"bulb"} onChange={e=>setSymbols({...symbols,[id]:e.target.value as SymbolName})}>
        {Object.entries(iconLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}
      </select></span></label>
      <label>Titre de l’expertise<input name={"field:"+id+".title"} value={titles[id]??""} maxLength={5000} required onChange={e=>setTitles({...titles,[id]:e.target.value})}/></label>
      <label>Résumé sur l’accueil<textarea name={"field:"+id+".intro"} rows={2} defaultValue={source.fields[id+".intro"]} required maxLength={5000}/></label>
      <label>Description sur la page Services<textarea name={"field:"+id+".detail"} rows={3} defaultValue={source.fields[id+".detail"]} required maxLength={5000}/></label>
      <button type="button" className="textlink cms-subtle" onClick={()=>{setOrder(order.filter(key=>key!==id));setDirty(true);setNotice("Expertise retirée. Publiez pour appliquer ce changement.");}}>Retirer cette expertise</button>
    </fieldset>)}
    <button className="pill outline" type="button" onClick={()=>{const id="exp-"+crypto.randomUUID();setOrder([...order,id]);setDirty(true);setNotice("Nouvelle expertise ajoutée.");}}>Ajouter une expertise</button>
  </section>;
}
