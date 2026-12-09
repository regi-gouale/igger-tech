import {PublicEntry} from "../../components/public-entry";
import {entry} from "../../lib/cms";
export const metadata = { title: "Services" };
export default async function Page(){return <PublicEntry page={(await entry("/services"))!}/>;}
