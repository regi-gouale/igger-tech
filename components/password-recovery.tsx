"use client";
import Link from "next/link";
import {useEffect,useState,type FormEvent} from "react";
import {Button} from "./ui/button";

export function PasswordRecovery({token}:{token?:string}) {
  const [ready,setReady]=useState(false);
  const [busy,setBusy]=useState(false);
  const [done,setDone]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>setReady(true),[]);

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values=new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const endpoint=token ? "reset-password" : "request-password-reset";
      const body=token ? {token,newPassword:values.get("password")} :
        {email:values.get("email"),redirectTo:"/admin/nouveau-mot-de-passe"};
      const response=await fetch("/api/auth/"+endpoint,{
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),
      });
      if (response.ok) setDone(true);
      else if (response.status===429) setError("Trop de tentatives. Réessayez dans quelques minutes.");
      else setError(token ? "Impossible de modifier le mot de passe. Demandez un nouveau lien." : "La demande a échoué. Réessayez dans quelques minutes.");
    } catch {setError("Connexion impossible. Réessayez.");}
    finally {setBusy(false);}
  }
  return <>
    {done ? <p role="status">{token ? "Votre mot de passe a été modifié. Vous pouvez vous connecter." : "Si cette adresse correspond à un compte administrateur, vous recevrez un lien par e-mail."}</p> :
      <form className="cms-form" method="post" onSubmit={submit}>
        {token ? <label>Nouveau mot de passe (8 caractères minimum)<input type="password" autoComplete="new-password" name="password" minLength={8} maxLength={128} required/></label> :
          <label>Adresse e-mail du compte administrateur<input name="email" type="email" autoComplete="email" required/></label>}
        {error && <p role="alert">{error} {token && <Link href="/admin/mot-de-passe-oublie">Demander un nouveau lien</Link>}</p>}
        <Button type="submit" disabled={!ready||busy}>{busy ? "Veuillez patienter…" : token ? "Enregistrer le mot de passe" : "Recevoir le lien"}</Button>
      </form>}
    <p><Link className="textlink" href="/admin/connexion">Retour à la connexion</Link></p>
  </>;
}
