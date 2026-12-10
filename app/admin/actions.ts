"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "../../lib/admin-session";
import { entry, save, saveHomeAndExpertises } from "../../lib/cms";
import {readBlocks} from "../../lib/blocks";
import {expertiseFields} from "../../lib/expertises";
import { documentSchema } from "../../lib/cms-model";

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const reserved = new Set(["rendez-vous","admin","api","articles","services","contact","a-propos","favicon","public","_next"]);
export async function saveContent(form:FormData) {
  await requireAdmin();
  const original=String(form.get("original")??"");
  const existing=original ? (await entry(original,true)) : undefined;
  if (original && !existing) return {error:"Ce contenu est introuvable."};
  const kind=existing?.kind ?? (form.get("kind")==="article"?"article":"page");
  const address=String(form.get("slug")??"").trim();
  if (!existing && (!slug.safeParse(address).success || (kind==="page" && reserved.has(address)))) {
    return {error:"Choisissez une adresse disponible en minuscules, avec des chiffres ou des tirets."};
  }
  const url=existing?.path ?? (kind==="article"?"/articles/":"/")+address;
  const fields=Object.fromEntries(Object.keys(existing?.fields??{}).map(k=>[k,form.get("field:"+k)]));
  const editExpertises=url==="/services" || (url==="/" && form.get("expertises-changed")==="yes");
  const shared=editExpertises ? expertiseFields(form) : undefined;
  if (editExpertises && (!shared || !documentSchema.shape.fields.safeParse(shared).success))
    return {error:"Vérifiez l’ordre et les trois textes de chaque expertise."};
  const parsed=documentSchema.safeParse({
    title:kind==="settings"?existing.title:form.get("title"),
    intro:form.get("intro")??"",category:form.get("category")??"",fields:url==="/services"?shared:fields,
    sections:readBlocks(form),
  });
  if (!parsed.success) return {error:"Vérifiez les champs des éléments, notamment le texte, la photo et sa description."};
  if (kind==="article" && (!parsed.data.category || parsed.data.category==="Tous")) return {error:"Indiquez un thème pour cet article, différent de « Tous »."};
  if (url==="@site" && !z.email().safeParse(parsed.data.fields.email).success) return {error:"L’adresse e-mail de contact est invalide."};
  const revision=Number(form.get("revision"));
  if ((existing && revision!==existing.revision) || (!existing && revision!==0)) return {error:"Ce contenu a changé. Rechargez la page avant de reprendre vos modifications."};
  const published=existing?.fixed || form.get("visibility")==="public";
  const saved=url==="/" && shared
    ? await saveHomeAndExpertises(parsed.data,revision,(await entry("/services"))!,shared,Number(form.get("expertises-revision")))
    : await save(url,kind,revision,published,parsed.data);
  if (!saved) return {error:"Cette adresse existe déjà ou le contenu a été modifié dans un autre onglet."};
  revalidatePath("/","layout");
  return {url};
}
