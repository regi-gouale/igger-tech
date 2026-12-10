"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { reserve } from "../../lib/booking";

import { sendBookingConfirmation } from "../../lib/contact-mail";

export async function book(_: { message: string; confirmed: boolean }, form: FormData) {
  const input = z.object({ start: z.coerce.number().int().positive(), name: z.string().trim().min(1).max(100), email: z.email().max(254) }).safeParse(Object.fromEntries(form));
  if (!input.success) return { confirmed: false, message: "Vérifiez votre nom, votre e-mail et le créneau choisi." };
  const {start,name,email} = input.data;
  try {
    const uid = await reserve(start,name,email);
    revalidatePath("/rendez-vous");
    const date = new Intl.DateTimeFormat("fr-FR", {dateStyle:"full", timeStyle:"short", timeZone:"Europe/Paris"}).format(start);
    if (!uid) return { confirmed:false, message:"Ce créneau est indisponible. Choisissez un autre horaire." };
    const confirmation = "Rendez-vous confirmé le " + date + " (heure de Paris).";
    try {
      await sendBookingConfirmation(uid,start,email);
      return {confirmed:true, message:confirmation + " Une confirmation vous a été envoyée par e-mail."};
    } catch (error) {
      console.error("Confirmation de rendez-vous IGGER",uid,error instanceof Error ? error.message : "Erreur d’envoi");
      return {confirmed:true, message:confirmation + " L’envoi de l’e-mail n’a pas pu être confirmé. Pour recevoir l’invitation, contactez IGGER."};
    }
  } catch {
    revalidatePath("/rendez-vous");
    return { confirmed:false, message:"La réservation n’a pas pu être confirmée. Actualisez les disponibilités avant de réessayer." };
  }
}
