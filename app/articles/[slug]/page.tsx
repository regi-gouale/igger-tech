import {PublicEntry} from "../../../components/public-entry";
import {notFound} from "next/navigation";
import {entry} from "../../../lib/cms";
type Props={params:Promise<{slug:string}>};
async function article({params}:Props){const {slug}=await params;return (await entry("/articles/"+slug))??notFound()}
export async function generateMetadata(props:Props){return {title:(await article(props)).title}}
export default async function Page(props:Props){return <PublicEntry page={await article(props)}/>;}
