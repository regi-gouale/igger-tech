import {PublicEntry} from "../../components/public-entry";
import {entry} from "../../lib/cms";
export const metadata={title:"Articles"};
export default async function Page(){return <PublicEntry page={(await entry("/articles"))!}/>;}
