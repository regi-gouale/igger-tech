type RequestDetails = {id:string; name:string; email:string; message:string};

export async function sendContactMail({id,name,email,message}: RequestDetails) {
  const key = process.env.IGGER_USESEND_API_KEY;
  if (!key) throw Error("Clé useSend manquante");
  const response = await fetch("https://app.usesend.com/api/v1/emails", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      "Idempotency-Key": "igger-contact-" + id,
    },
    body: JSON.stringify({
      from: "Site IGGER <site@igger.dev>",
      to: "contact@igger.dev",
      replyTo: email,
      subject: "Nouvelle demande sur igger.tech",
      text: `De : ${name}\nAdresse de réponse : ${email}\n\n${message}\n\nRéférence : ${id}`,
    }),
  });
  if (!response.ok) throw Error("useSend HTTP " + response.status);
  const {emailId} = await response.json();
  if (typeof emailId !== "string" || !emailId.length) throw Error("Identifiant useSend manquant");
  return emailId;
}
