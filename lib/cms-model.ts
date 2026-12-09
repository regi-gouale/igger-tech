import { z } from "zod";

import {photoPath} from "./blocks";
export const section = z.object({
  type:z.enum(["section","card","photo"]).optional(),
  heading:z.string().trim().max(250), text:z.string().trim().min(1).max(20000),
  src:z.string().regex(photoPath).optional()
}).refine(block=>block.type!=="photo" || Boolean(block.src));
export const documentSchema = z.object({
  title:z.string().trim().min(1).max(250),
  intro:z.string().trim().max(5000),
  category:z.string().trim().max(80),
  sections:z.array(section).max(100),
  fields:z.record(z.string(),z.string().trim().min(1).max(5000)),
});
export type Content = z.infer<typeof documentSchema>;
export type Entry = Content & { path:string; kind:"article"|"page"|"settings"; fixed:boolean; published:boolean; revision:number };
export const fieldLabels: Record<string,string> = {
  cta:"Bouton vers les services", caption:"Légende du terminal", alt:"Description de l’image", expertise:"Titre des expertises",
  aboutTitle:"Titre de la présentation", aboutText:"Texte de présentation", aboutLink:"Lien vers la présentation",
  email:"Adresse e-mail publique", invitation:"Titre de l’invitation au contact", contactLink:"Bouton de contact",
};
