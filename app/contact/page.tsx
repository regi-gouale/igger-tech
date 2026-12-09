import {PublicEntry} from "../../components/public-entry";
import {entry} from "../../lib/cms";
export const metadata = { title: "Contact", description: "Contactez IGGER pour votre projet de développement, de qualité logicielle ou de formation." };
export default async function Page(){return <PublicEntry page={(await entry("/contact"))!}/>;}
