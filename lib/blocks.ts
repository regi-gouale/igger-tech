export const photoPath=/^\/media\/[a-f0-9]{64}$/;
export const blockLabels={section:"Section",card:"Carte",photo:"Photo"};
export type BlockType=keyof typeof blockLabels;
export type Block={type?:BlockType;heading:string;text:string;src?:string};

export function readBlocks(form:FormData):Block[] {
  const types=form.getAll("block-type"),texts=form.getAll("text"),sources=form.getAll("block-src");
  return form.getAll("heading").map((heading,i)=>{
    const type=String(types[i]??"section") as BlockType;
    const block={type,heading:String(heading).trim(),text:String(texts[i]??"").trim()};
    return type==="photo"?{...block,src:String(sources[i]??"")}:block;
  });
}
