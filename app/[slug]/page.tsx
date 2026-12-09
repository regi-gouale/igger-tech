import {PublicEntry} from "../../components/public-entry";
import { notFound } from "next/navigation";
import { entry } from "../../lib/cms";

type Props={params:Promise<{slug:string}>};
async function published({params}:Props) {
  const page=(await entry("/"+(await params).slug));
  if (!page || page.kind!=="page" || page.fixed) notFound();
  return page;
}
export async function generateMetadata(props:Props){return {title:(await published(props)).title};}
export default async function Page(props:Props){return <PublicEntry page={await published(props)}/>;}
