"use client";
import {useActionState} from "react";
import {book} from "./actions";

const format = new Intl.DateTimeFormat("fr-FR", {weekday:"long", day:"numeric", month:"long", hour:"2-digit", minute:"2-digit", timeZone:"Europe/Paris"});
export function BookingForm({slots}:{slots:number[]}) {
  const [result,action,pending] = useActionState(book,{message:"",confirmed:false});
  return <>{result.message && <p role="status">{result.message}</p>}
    {!result.confirmed && (slots.length ? <form action={action} className="cms-form">
      <label>Créneau disponible<select name="start" defaultValue="" required><option value="" disabled>Choisir une date et une heure</option>
        {slots.map(t=><option key={t} value={t}>{format.format(t)}</option>)}</select></label>
      <label>Votre nom<input name="name" autoComplete="name" maxLength={100} required/></label>
      <label>Votre e-mail<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
      <button className="pill primary" disabled={pending}>{pending?"Réservation…":"Confirmer le rendez-vous"}</button>
    </form> : <p>Aucun créneau disponible dans les quatre prochaines semaines.</p>)}</>;
}
