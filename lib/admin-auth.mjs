import { hosted,authBinding } from "./hosted-db.mjs";
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

export const dataDir = path.resolve(process.env.IGGER_DATA_DIR || ".data");
export function openAuthDatabase() {
  if(hosted) return authBinding;
  mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(path.join(dataDir, "auth.sqlite"));
  database.exec("PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS site_admin (user_id TEXT PRIMARY KEY)");
  return database;
}
export async function makeAuth(database, provision = false, sendResetPassword = undefined) {
  const options = {
    database, appName: "IGGER",
    baseURL: process.env.BETTER_AUTH_URL || "http://127.0.0.1:3150",
    secret: process.env.BETTER_AUTH_SECRET || readFileSync(path.join(dataDir, "auth-secret"), "utf8").trim(),
    emailAndPassword: { enabled: true, disableSignUp: !provision, sendResetPassword, resetPasswordTokenExpiresIn: 1800, revokeSessionsOnPasswordReset: true },
  };
  if (!hosted) {
    const { runMigrations } = await getMigrations(options);
    await runMigrations();
  }
  return betterAuth(options);
}
