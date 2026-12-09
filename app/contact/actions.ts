"use server";

import { sendContactMail, sendAcknowledgement } from "../../lib/contact-mail";
import {hosted,query} from "../../lib/hosted-db.mjs";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { contact, contactProblem } from "../../lib/contact-validation";

export async function saveContact(input: unknown) {
  const parsed = contact.safeParse(input);
  if (!parsed.success) {
    return contactProblem(parsed.error);
  }

  const dir = path.resolve(".data");
  const { id, name, email, message } = parsed.data;
  if (hosted) {
    await query("INSERT INTO messages(id,name,email,message) VALUES (?,?,?,?) ON CONFLICT(id) DO NOTHING",id,name,email,message);
    const {results:[saved]}=await query("SELECT name,email,message,usesend_id,acknowledgement_id FROM messages WHERE id=?",id);
    if (saved.name!==name || saved.email!==email || saved.message!==message)
      return {ok:false as const,field:null,message:"Cette demande a changé. Rechargez la page pour en envoyer une nouvelle."};
    if (!saved.usesend_id) {
      try {
        const receipt=await sendContactMail({id,name,email,message});
        await query("UPDATE messages SET usesend_id=? WHERE id=?",receipt,id);
      } catch (error) {
        console.error("Envoi contact IGGER",id,error instanceof Error ? error.message : "erreur");
        return {ok:false as const,field:null,message:"Votre demande est enregistrée, mais l’envoi de l’e-mail n’a pas pu être confirmé. Réessayez ou écrivez à contact@igger.dev."};
      }
    }
    if (!saved.acknowledgement_id) {
      try {
        const receipt=await sendAcknowledgement(id,email);
        await query("UPDATE messages SET acknowledgement_id=? WHERE id=?",receipt,id);
      } catch (error) {
        console.error("Accusé de réception IGGER",id,error instanceof Error ? error.message : "erreur");
        return {ok:false as const,field:null,message:"Votre demande a été transmise à IGGER. Réessayez pour recevoir votre accusé de réception."};
      }
    }
    return {ok:true as const,message:"Merci, votre demande a été transmise à IGGER. Un accusé de réception vous a été envoyé."};
  }
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path.join(dir, "contact.sqlite"));
  try {
    db.exec(`CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
      message TEXT NOT NULL, received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);
    db.prepare(`INSERT INTO messages (id, name, email, message) VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING`).run(id, name, email, message);
    return { ok: true as const, message: "Merci, votre message a bien été enregistré." };
  } finally {
    db.close();
  }
}
