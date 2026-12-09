import {photoPath} from "../lib/blocks";
import { Fragment } from "react";
import type { Content } from "../lib/cms-model";

export function Lines({text}:{text:string}) {
  return text.split("\n").map((line,i)=><Fragment key={i}>{i>0 && <br/>}{line}</Fragment>);
}
export function Sections({sections,className="reading"}:{sections:Content["sections"];className?:string}) {
  if (!sections.length) return null;
  return <div className={className}>{sections.map((s,i)=>s.type==="photo" ? <figure key={i} className="editorial-photo">
    {photoPath.test(s.src??"") && <img src={s.src} alt={s.text}/>}
    {s.heading && <figcaption>{s.heading}</figcaption>}
  </figure> : <section key={i} className={s.type==="card"?"editorial-card":undefined}>
    {s.heading && <h2>{s.heading}</h2>}
    {s.text.split(/\n\s*\n/).map((text,j)=><p key={j}><Lines text={text}/></p>)}
  </section>)}</div>;
}
