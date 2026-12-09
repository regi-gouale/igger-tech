"use client";

import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from "react";
import {createPortal} from "react-dom";
import {IconDeviceDesktop,IconDeviceMobile,IconX} from "@tabler/icons-react";

export function AdminPreview({content,onClose}:{content:ReactNode;onClose:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const [mobile,setMobile]=useState(()=>window.matchMedia("(max-width:760px)").matches);
  const [space,setSpace]=useState({width:0,height:0});
  const [body,setBody]=useState<HTMLElement|null>(null);
  const [frameDocument]=useState(()=>{
    const styles=Array.from(document.querySelectorAll('link[rel="stylesheet"],style'),el=>el.outerHTML).join("");
    return '<!doctype html><html lang="fr"><head><meta charset="utf-8">'+styles+'</head><body></body></html>';
  });
  useLayoutEffect(()=>{
    const modal=dialog.current!;
    modal.showModal();
    const observer=new ResizeObserver(([e])=>setSpace({width:e.contentRect.width,height:e.contentRect.height}));
    observer.observe(stage.current!);
    return ()=>{observer.disconnect();modal.close();};
  },[]);
  useEffect(()=>{
    if(!body) return;
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape")dialog.current?.close();};
    body.ownerDocument.addEventListener("keydown",escape);
    return ()=>body.ownerDocument.removeEventListener("keydown",escape);
  },[body]);
  const width=mobile?390:1280;
  const scale=Math.min(1,space.width/width);
  return <dialog className="preview-dialog" aria-labelledby="preview-title" ref={dialog} onClose={onClose}>
    <div className="preview-tools">
      <h2 id="preview-title">Prévisualisation</h2>
      <div className="preview-actions">
        <div className="preview-sizes" role="group" aria-label="Format de prévisualisation">
          <button type="button" aria-label="Mobile" title="Mobile" aria-pressed={mobile} onClick={()=>setMobile(true)}><IconDeviceMobile size={20} aria-hidden="true"/></button>
          <button type="button" aria-label="Ordinateur" title="Ordinateur" aria-pressed={!mobile} onClick={()=>setMobile(false)}><IconDeviceDesktop size={20} aria-hidden="true"/></button>
        </div>
        <button type="button" className="preview-close" aria-label="Revenir à l’éditeur" onClick={()=>dialog.current?.close()}><IconX size={20}/></button>
      </div>
    </div>
    <div className="preview-stage" ref={stage}>
      <div style={{width:width*scale,height:space.height}}>
        <iframe title={mobile?"Rendu mobile":"Rendu ordinateur"} sandbox="allow-same-origin" srcDoc={frameDocument}
          style={{width,height:scale?Math.floor(space.height/scale):0,transform:"scale("+scale+")"}}
          onLoad={e=>setBody(e.currentTarget.contentDocument?.body??null)}/>
      </div>
    </div>
    {body && createPortal(<div inert>{content}</div>,body)}
  </dialog>;
}
