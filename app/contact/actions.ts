"use server";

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
    return {ok:true as const,message:"Merci, votre message a bien été enregistré."};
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
