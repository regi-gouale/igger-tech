const ink = "#10243a";
const cobalt = "#123fad";
const paper = "#f8f5ee";
const muted = "#44566b";
const font = "Inter,Arial,Helvetica,sans-serif";

function escapeHtml(text:string) {
  return text.replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;",
  })[char]!);
}

function referenceFooter(id:string) {
  return `Référence de votre demande<br><span style="font:12px/1.6 Consolas,monospace;overflow-wrap:anywhere">${escapeHtml(id)}</span>`;
}

function layout(title:string, body:string, footer:string) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>@media(max-width:600px){.pad{padding-left:22px!important;padding-right:22px!important}.heading{font-size:34px!important}.outer{padding:12px 6px!important}}</style></head>
<body style="margin:0;background:#e6effa;color:${ink};font-family:${font}">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#e6effa"><tr><td class="outer" align="center" style="padding:32px 10px">
<!--[if mso]><table role="presentation" width="600"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${paper}" style="max-width:600px;table-layout:fixed;text-align:left;background:${paper};font-family:${font};color:${ink}">
<tr><td class="pad" style="border-top:5px solid ${cobalt};padding:28px 36px 22px"><a href="https://igger.tech/" style="color:${cobalt}"><img width="90" height="30" src="https://igger.tech/igger-email-logo.png" alt="IGGER" style="display:block;border:0;color:${cobalt};font:bold 24px Arial"></a></td></tr>
<tr><td class="pad" style="padding:10px 36px 32px"><h1 class="heading" style="margin:0 0 24px;font:800 40px/1.1 ${font};letter-spacing:-1.6px;color:${ink}">${title}</h1>${body}</td></tr>
<tr><td class="pad" style="border-top:1px solid #c4cccf;padding:18px 36px 22px;font:13px/1.6 ${font};color:${muted}">${footer}</td></tr>
</table><!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
}

const paragraph = `margin:0 0 16px;font:16px/1.55 ${font};color:${ink}`;

export function notificationHtml(id:string,name:string,email:string,message:string) {
  const sender = escapeHtml(email);
  const body = `<p style="${paragraph}"><strong>${escapeHtml(name)}</strong><br><a style="color:${cobalt};overflow-wrap:anywhere" href="mailto:${escapeHtml(encodeURIComponent(email))}">${sender}</a></p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="table-layout:fixed"><tr><td bgcolor="#ffffff" style="padding:18px 20px;border-left:3px solid #d9a52c;font:16px/1.55 ${font};color:${ink};word-wrap:break-word;overflow-wrap:anywhere">${escapeHtml(message).replace(/\r\n|\r|\n/g,"<br>")}</td></tr></table>`;
  return layout("Nouvelle demande",body,referenceFooter(id));
}

export function acknowledgementHtml(id:string) {
  return layout("Demande reçue",`<p style="${paragraph}">Bonjour,</p><p style="${paragraph}">Nous avons bien reçu votre demande envoyée depuis le formulaire de contact sur igger.tech.</p><p style="${paragraph}">Pour la compléter, vous pouvez répondre directement à cet e-mail.</p><p style="margin:24px 0 0;font:700 16px/1.5 ${font};color:${cobalt}">L’équipe IGGER</p>`,referenceFooter(id));
}

export function passwordResetHtml(url:string) {
  const action = `<table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="${cobalt}" style="border-radius:8px;mso-padding-alt:13px 18px"><a href="${escapeHtml(url)}" style="display:inline-block;padding:13px 18px;color:#ffffff;font:700 16px/1.4 ${font};text-decoration:none">Choisir un nouveau mot de passe</a></td></tr></table>`;
  return layout("Réinitialiser votre mot de passe",
    `<p style="${paragraph}">Vous avez demandé à changer votre mot de passe pour accéder à l’administration IGGER.</p><p style="${paragraph}">Ce lien est valable <strong>30 minutes</strong> et utilisable une seule fois.</p>${action}`,
    "Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.");
}

export function bookingHtml(date: string) {
  return layout("Rendez-vous confirmé",
    `<p style="${paragraph}">Votre rendez-vous avec IGGER est réservé.</p><p style="${paragraph}"><strong>${escapeHtml(date)}</strong><br>Heure de Paris · 30 minutes</p><p style="${paragraph}">Ouvrez le fichier <strong>rendez-vous-igger.ics</strong> joint pour ajouter ce rendez-vous à votre agenda.</p>`,
    "Pour toute question, répondez directement à cet e-mail.");
}
