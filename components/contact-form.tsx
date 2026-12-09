"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { IconArrowUpRight } from "@tabler/icons-react";
import { saveContact } from "../app/contact/actions";
import { contact, contactProblem } from "../lib/contact-validation";
import { Button } from "./ui/button";

const contactFields = contact.omit({ id: true });

export function ContactForm({email}:{email:string}) {
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  const requestId = useRef("");
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState("");

  const formRef = useRef<HTMLFormElement>(null);
  const [problem, setProblem] = useState<ReturnType<typeof contactProblem> | null>(null);
  useEffect(() => {
    const field = problem?.field && formRef.current?.elements.namedItem(problem.field);
    if (field instanceof HTMLElement) field.focus();
  }, [problem]);

  function fieldProps(name: "name" | "email" | "message") {
    const invalid = problem?.field === name;
    return {
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid ? "contact-error-" + name : undefined,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        requestId.current = "";
        if (invalid && contact.shape[name].safeParse(event.currentTarget.value).success) {
          setProblem(null);
        }
      },
    };
  }

  function fieldError(name: string) {
    return problem?.field === name && (
      <p className="field-error" id={"contact-error-" + name}>{problem.message}</p>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const input = {
      name: data.get("name"),
      email: data.get("email"), message: data.get("message"),
    };
    setFeedback("");
    const parsed = contactFields.safeParse(input);
    if (!parsed.success) {
      setProblem(contactProblem(parsed.error));
      return;
    }
    setProblem(null);
    setPending(true);
    try {
      requestId.current ||= crypto.randomUUID();
      const result = await saveContact({ ...parsed.data, id: requestId.current });
      if (result.ok) {
        form.reset();
        requestId.current = "";
      }
      if (result.ok === false && result.field) {
        setProblem(result);
        return;
      }
      setFeedback(result.message);
    } catch {
      setFeedback("L’enregistrement a échoué. Réessayez ou écrivez à " + email + ".");
    } finally {
      setPending(false);
    }
  }

  return (
    <form method="post" noValidate ref={formRef} className="contact-form" aria-label="Formulaire de contact" onSubmit={submit}>
      <p className="contact-requirements">Les trois champs sont obligatoires.</p>
      <label htmlFor="contact-name">Votre nom</label>
      <input id="contact-name" name="name" {...fieldProps("name")} readOnly={pending} autoComplete="name" required maxLength={120} />
      {fieldError("name")}
      <label htmlFor="contact-email">Votre adresse e-mail</label>
      <input id="contact-email" name="email" {...fieldProps("email")} readOnly={pending} type="email" autoComplete="email" required maxLength={254} />
      {fieldError("email")}
      <label htmlFor="contact-message">Votre message</label>
      <textarea id="contact-message" name="message" {...fieldProps("message")} readOnly={pending} rows={5} required maxLength={5000} />
      {fieldError("message")}
      <Button type="submit" disabled={!ready || pending}>
        {pending ? "Enregistrement en cours…" : "Envoyer mon message"} <IconArrowUpRight size={18} />
      </Button>
      <p className="contact-feedback" role="status">{feedback}</p>
    </form>
  );
}
