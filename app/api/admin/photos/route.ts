import sharp from "sharp";
import {createHash} from "node:crypto";
import {requireAdmin} from "../../../../lib/admin-session";
import {storePhoto} from "../../../../lib/cms";

export async function POST(request:Request) {
  await requireAdmin();
  if (request.headers.get("origin")!==new URL(request.url).origin && request.headers.get("origin")!==process.env.BETTER_AUTH_URL)
    return new Response(null,{status:403});
  const limit=8*1024*1024;
  if (Number(request.headers.get("content-length"))>limit) return new Response(null,{status:413});
  const reader=request.body?.getReader();
  if(!reader) return new Response(null,{status:400});
  const chunks:Uint8Array[]=[];let size=0;
  while(true){
    const {value,done}=await reader.read();if(done)break;
    size+=value.length;
    if(size>limit){await reader.cancel();return new Response(null,{status:413});}
    chunks.push(value);
  }
  let image:Buffer;
  try {
    const source=sharp(Buffer.concat(chunks),{limitInputPixels:50000000});
    if(!["jpeg","png","webp"].includes((await source.metadata()).format)) return new Response(null,{status:415});
    image=await source.rotate().resize({width:2000,height:2000,fit:"inside",withoutEnlargement:true}).webp({quality:86}).toBuffer();
  } catch {return new Response(null,{status:422});}
  const id=createHash("sha256").update(image).digest("hex");
  await storePhoto(id,image);
  return Response.json({src:"/media/"+id});
}
