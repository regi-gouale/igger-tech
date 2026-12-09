import { randomUUID } from "node:crypto";
import { notificationHtml, acknowledgementHtml } from "./contact-email-layout";

type RequestDetails = {id:string; name:string; email:string; message:string};

async function sendMail(keyId: string, mail: {to:string;replyTo:string;subject:string;text:string;html:string}) {
  const key = process.env.IGGER_USESEND_API_KEY;
  if (!key) throw Error("Clé useSend manquante");
  const response = await fetch("https://app.usesend.com/api/v1/emails", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      "Idempotency-Key": keyId,
    },
    body: JSON.stringify({from: "Site IGGER <site@igger.dev>", ...mail}),
  });
  if (!response.ok) throw Error("useSend HTTP " + response.status);
  const {emailId} = await response.json();
  if (typeof emailId !== "string" || !emailId.length) throw Error("Identifiant useSend manquant");
  return emailId;
}

export function sendContactMail({id,name,email,message}: RequestDetails) {
  return sendMail("igger-contact-" + id, {
      to: "contact@igger.dev",
      replyTo: email,
      subject: "Nouvelle demande sur igger.tech",
      html: notificationHtml(id,name,email,message),
      text: `De : ${name}\nAdresse de réponse : ${email}\n\n${message}\n\nRéférence : ${id}`,
    });
}

export function sendAcknowledgement(id:string, email:string) {
  return sendMail("igger-ack-" + id, {
    to: email,
    replyTo: "contact@igger.dev",
    subject: "Nous avons bien reçu votre demande · IGGER",
    html: acknowledgementHtml(id),
    text: `Bonjour,

Nous avons reçu votre demande envoyée depuis le formulaire de contact sur igger.tech. Pour la compléter, vous pouvez répondre directement à cet e-mail.

L’équipe IGGER

Référence : ${id}`,
  });
}

export async function sendAdminReset({user,url}:{user:{email:string};url:string}) {
  const link = new URL(url);
  link.searchParams.set("callbackURL", new URL("/admin/nouveau-mot-de-passe", link.origin).href);
  const href = link.href.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  await sendMail("igger-admin-reset-" + randomUUID(), {
    to: user.email,
    replyTo: "contact@igger.dev",
    subject: "Réinitialiser votre mot de passe administrateur IGGER",
    text: `Vous avez demandé un nouveau mot de passe pour l’administration IGGER. Ce lien est valable 30 minutes et utilisable une seule fois.\n\n${link.href}\n\nSi vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.`,
    html: `<div lang="fr" style="max-width:560px;padding:24px;background:#f8f5ee;color:#10243a;font:16px/1.6 Arial,sans-serif"><strong style="color:#123fad">IGGER</strong><h1 style="font-size:26px">Réinitialiser votre mot de passe</h1><p>Ce lien donne accès au changement de votre mot de passe administrateur. Il est valable 30 minutes et utilisable une seule fois.</p><p><a style="color:#123fad" href="${href}">Choisir un nouveau mot de passe</a></p><p>Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.</p></div>`,
  });
}
