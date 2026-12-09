import { z } from "zod";

export const contact = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().max(254).pipe(z.email()),
  message: z.string().trim().min(1).max(5000),
});

export function contactProblem(error: z.ZodError) {
    const field = error.issues[0]?.path[0];
    const messages = {
      name: "Indiquez votre nom (120 caractères maximum).",
      email: "Saisissez une adresse e-mail complète, par exemple nom@entreprise.fr.",
      message: "Décrivez votre demande en quelques mots (5 000 caractères maximum).",
    };
    if (field === "name" || field === "email" || field === "message") {
      return { ok: false as const, field, message: messages[field] };
    }
    return { ok: false as const, field: null, message: "Rechargez la page, puis envoyez à nouveau votre message." };
}
