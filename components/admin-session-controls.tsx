"use client";
import { useState } from "react";
import { Button } from "./ui/button";

export function LoginForm(){
  const [error,setError]=useState(""), [busy,setBusy]=useState(false);
  return <form className="cms-form" onSubmit={async e=>{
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
    <Button type="submit" disabled={busy}>{busy?"Connexion…":"Se connecter"}</Button>
  </form>;
}
export function Logout(){
  const [error,setError]=useState(false);
  return <><button className="pill outline" onClick={async()=>{
    try {const response=await fetch("/api/auth/sign-out",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});if(response.ok){window.location.assign("/admin/connexion");return;}}catch{}
    setError(true);
  }}>Se déconnecter</button>{error && <span role="alert">Déconnexion impossible. Réessayez.</span>}</>;
}
