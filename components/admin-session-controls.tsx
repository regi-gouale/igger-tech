"use client";
import { useEffect, useState } from "react";
import { IconLogout } from "@tabler/icons-react";
import { Button } from "./ui/button";

export function LoginForm(){
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  const [error,setError]=useState(""), [busy,setBusy]=useState(false);
  return <form method="post" className="cms-form" onSubmit={async e=>{
    e.preventDefault();const data=new FormData(e.currentTarget);setError("");setBusy(true);
    try {
      const response=await fetch("/api/auth/sign-in/email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:data.get("email"),password:data.get("password")})});
      if(response.ok){window.location.assign("/admin");return;}
      setError("Connexion refusée. Vérifiez vos identifiants.");
    } catch {setError("Connexion impossible. Réessayez.");}
    setBusy(false);
  }}>
    <label>Adresse e-mail<input name="email" type="email" autoComplete="username" required/></label>
    <label>Mot de passe<input name="password" type="password" autoComplete="current-password" required/></label>
    {error && <p role="alert" className="field-error">{error}</p>}
    <Button type="submit" disabled={!ready || busy}>{busy?"Connexion…":"Se connecter"}</Button>
  </form>;
}
export function Logout(){
  const [error,setError]=useState(false);
  return <><button className="cms-logout" aria-label="Se déconnecter" title="Se déconnecter" onClick={async()=>{
    try {const response=await fetch("/api/auth/sign-out",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});if(response.ok){window.location.assign("/admin/connexion");return;}}catch{}
    setError(true);
  }}><IconLogout size={18} aria-hidden="true"/><span>Se déconnecter</span></button>{error && <span role="alert">Déconnexion impossible. Réessayez.</span>}</>;
}
