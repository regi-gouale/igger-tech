"use client";
import {useLayoutEffect} from "react";
import {usePathname} from "next/navigation";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
export function Motion(){const path=usePathname();useLayoutEffect(()=>{
 gsap.registerPlugin(ScrollTrigger);
 const media=gsap.matchMedia();
 media.add("(prefers-reduced-motion: no-preference)",()=>{
 const lines=document.querySelectorAll(".line b");
 if(lines.length) gsap.from(lines,{yPercent:106,rotate:2,stagger:.1,duration:.85,ease:"power4.out"});
 const art=document.querySelector(".instrument");
 if(art){gsap.from(art,{y:32,opacity:0,duration:.85,ease:"power3.out"});gsap.to(".terminal",{yPercent:8,scale:1.04,ease:"none",scrollTrigger:{trigger:art,start:"top 50%",end:"bottom top",scrub:true}});}
 gsap.utils.toArray<HTMLElement>(".reveal").forEach(el=>gsap.from(el,{y:26,duration:.65,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 95%",once:true}}));
 });
 return ()=>media.revert();
},[path]);return null;}
