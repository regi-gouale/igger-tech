import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { dataDir, makeAuth, openAuthDatabase } from "../lib/admin-auth.mjs";

const email = process.argv[2];
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Error("Indiquez une adresse e-mail après admin-init.mjs.");
const db = openAuthDatabase();
if (db.prepare("SELECT 1 FROM site_admin LIMIT 1").get()) throw Error("Un administrateur existe déjà.");
if (!process.env.BETTER_AUTH_SECRET) {
  try { writeFileSync(path.join(dataDir,"auth-secret"),randomBytes(48).toString("base64"),{flag:"wx",mode:0o600}); }
  catch (error) { if (error.code !== "EEXIST") throw error; }
}
const auth = await makeAuth(db, true);
const password = randomBytes(24).toString("base64url");
const result = await auth.api.signUpEmail({body:{email,password,name:"Administration IGGER"}});
writeFileSync(path.join(dataDir,"acces-admin.txt"),email+"\n"+password+"\n",{flag:"wx",mode:0o600});
db.prepare("INSERT INTO site_admin(user_id) VALUES (?)").run(result.user.id);
console.log("Accès créé dans le fichier privé acces-admin.txt du dossier de données.");
db.close();
