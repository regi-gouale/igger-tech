import { notFound } from "next/navigation";
import { requireAdmin } from "../../../lib/admin-session";
import { entry,entries } from "../../../lib/cms";
import { Editor } from "../../../components/admin-editor";

export default async function Page({searchParams}:{searchParams:Promise<{path?:string;new?:string}>}){
  await requireAdmin();
  const q=await searchParams;
  const item=q.path?(await entry(q.path,true)):undefined;
  if(q.path?!item:!["article","page"].includes(q.new)) notFound();
  return <Editor item={item} expertises={item?.path==="/"?(await entry("/services")):item?.path==="/services"?item:undefined} kind={item?.kind??(q.new==="article"?"article":"page")} categories={Array.from(new Set((await entries(true)).filter(e=>e.kind==="article").map(e=>e.category)))}/>;
}
