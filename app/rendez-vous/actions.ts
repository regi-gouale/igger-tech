"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { reserve } from "../../lib/booking";

export async function book(_: { message: string; confirmed: boolean }, form: FormData) {
  const input = z.object({ start: z.coerce.number().int().positive(), name: z.string().trim().min(1).max(100), email: z.email().max(254) }).safeParse(Object.fromEntries(form));
  if (!input.success) return { confirmed: false, message: "Vérifiez votre nom, votre e-mail et le créneau choisi." };
  const {start,name,email} = input.data;
  try {
    const confirmed = await reserve(start,name,email);
    revalidatePath("/rendez-vous");
    const date = new Intl.DateTimeFormat("fr-FR", {dateStyle:"full", timeStyle:"short", timeZone:"Europe/Paris"}).format(start);
    return { confirmed, message: confirmed ? "Rendez-vous confirmé le " + date + " (heure de Paris)." : "Ce créneau est indisponible. Choisissez un autre horaire." };
  } catch {
    revalidatePath("/rendez-vous");
    return { confirmed:false, message:"La réservation n’a pas pu être confirmée. Actualisez les disponibilités avant de réessayer." };
  }
}
