import {PublicEntry} from "../../components/public-entry";
import {entry} from "../../lib/cms";
export const metadata={title:"À propos"};
export default async function Page(){return <PublicEntry page={(await entry("/a-propos"))!}/>;}
