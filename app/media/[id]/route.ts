import {entries,loadPhoto} from "../../../lib/cms";
import {requireAdmin} from "../../../lib/admin-session";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if(!/^[a-f0-9]{64}$/.test(id))return new Response(null,{status:404});
  const src="/media/"+id;
  if(!(await entries()).some(p=>p.sections.some(s=>s.type==="photo" && s.src===src))) await requireAdmin();
  const photo=await loadPhoto(id);
  if(!photo)return new Response(null,{status:404});
  return new Response(Buffer.from(photo.image),{headers:{"Content-Type":"image/webp","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
