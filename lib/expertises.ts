import { services } from "./content";

export const iconLabels={test:"Tests",code:"Code",school:"Formation",route:"Parcours",bulb:"Idée",chart:"Analyse",cloud:"Cloud",settings:"Réglages"};
export type ExpertiseIcon=keyof typeof iconLabels;
export function expertiseIcon(fields:Record<string,string>,id:string):ExpertiseIcon {
  const icon=fields[id+".icon"]??id;
  return Object.hasOwn(iconLabels,icon)?icon as ExpertiseIcon:"bulb";
}
export function expertiseOrder(fields:Record<string,string>) {
  if(fields.expertiseOrder==="-") return [];
  return fields.expertiseOrder?.split(",")??services.map(service=>service.icon);
}
export function expertiseFields(form:FormData) {
  const order=form.getAll("expertise-id").map(String);
  if (!form.has("expertises-revision") || new Set(order).size!==order.length ||
      order.some(id=>!(/^(test|code|school|route|exp-[a-z0-9-]{1,48})$/).test(id))) return null;
  const fields:Record<string,string>={expertiseOrder:order.join(",")||"-"};
  for (const id of order) {
    for (const field of ["title","intro","detail","icon"]) {
      const key=id+"."+field;
      fields[key]=String(form.get("field:"+key)??"").trim();
    }
    if(!Object.hasOwn(iconLabels,fields[id+".icon"])) return null;
  }
  return fields;
}
