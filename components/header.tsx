"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useRef, useState} from "react";
import {IconArrowUpRight, IconMenu2, IconX} from "@tabler/icons-react";
import {Button} from "./ui/button";

export function Brand({onClick}: {onClick?: () => void}) {
  return <Link className="brand" href="/" aria-label="IGGER, accueil" onClick={onClick}><span className="brand-initial" aria-hidden="true"/><span aria-hidden="true">GGER</span></Link>;
}

const nav = [["/", "Accueil"], ["/a-propos", "À propos"], ["/services", "Services"], ["/articles", "Articles"]];

export function Header({previewPath}:{previewPath?:string}={}) {
  const pathname = usePathname();
  const path = previewPath ?? pathname;
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);
  const links = nav.map(([url, label]) => <Link key={url} href={url} onClick={close} aria-current={path === url ? "page" : path.startsWith(url + "/") ? "location" : undefined}>{label}</Link>);
  return (
    <header onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) close();
    }} onKeyDown={event => {
      if (event.key === "Escape" && open) { close(); toggle.current?.focus(); }
    }}>
      <div className="bar">
        <Brand onClick={close}/>
        <nav className="desktop-nav" aria-label="Navigation principale">{links}</nav>
        <div className="tools">
          <Link href="/contact" className="pill outline" aria-current={path === "/contact" ? "page" : undefined} onClick={close}>Contact <IconArrowUpRight size={17}/></Link>
          <Button ref={toggle} className="burger" variant="outline" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-controls="navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <IconX/> : <IconMenu2/>}</Button>
        </div>
        <nav id="navigation" aria-label="Navigation principale" className={open ? "mobile-nav open" : "mobile-nav"}>{links}</nav>
      </div>
    </header>
  );
}
