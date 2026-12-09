import Link from "next/link";
import {entry,entries} from "../lib/cms";
import {Brand} from "./header";
import {ThemePicker} from "./theme-picker";
export async function SiteFooter(){const email=(await entry("@site"))!.fields.email;const pages=(await entries()).filter(p=>p.kind==="page"&&!p.fixed);return <>{pages.length>0 && <div className="wrap published-links" aria-label="Pages complémentaires">{pages.map(p=><Link key={p.path} href={p.path}>{p.title}</Link>)}</div>}<footer><Brand/><a href={"mailto:"+email}>{email}</a><ThemePicker/></footer></>;}
