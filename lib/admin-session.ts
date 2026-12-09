import "server-only";
import {hosted,query} from "./hosted-db.mjs";
import { sendAdminReset } from "./contact-mail";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { makeAuth, openAuthDatabase } from "./admin-auth.mjs";

let instance: ReturnType<typeof setup>;
async function setup() {
  const db = openAuthDatabase();
  const auth = await makeAuth(db, false, sendAdminReset);
  return { auth, db };
}
export function adminAuth() {
  return instance ??= setup().catch(error => { instance = undefined; throw error; });
}
export async function requireAdmin() {
  const { auth, db } = await adminAuth();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/admin/connexion");
  if (hosted) {
    if (!(await query("SELECT 1 FROM site_admin WHERE user_id=?",session.user.id)).results.length) redirect("/admin/connexion");
    return;
  }
  if (!("get" in db.prepare("SELECT 1")) || !(db as import("node:sqlite").DatabaseSync).prepare("SELECT 1 FROM site_admin WHERE user_id=?").get(session.user.id)) redirect("/admin/connexion");
}
