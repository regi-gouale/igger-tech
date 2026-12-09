import Link from "next/link";
import {IconArrowUpRight,IconCheck,IconPlus} from "@tabler/icons-react";
import {entries} from "../../lib/cms";
import {requireAdmin} from "../../lib/admin-session";
import {Logout} from "../../components/admin-session-controls";

export default async function Dashboard({searchParams}:{searchParams:Promise<{saved?:string}>}) {
  await requireAdmin();
  const all=(await entries(true));
  return <section className="wrap inner cms cms-dashboard">
    <div className="cms-heading"><div><h1>Administration</h1>
    {(await searchParams).saved==="1" && <p role="status" className="cms-notice"><IconCheck size={16} aria-hidden="true"/>Modifications enregistrées</p>}
    </div><Logout/></div>
    {(["article","page","settings"] as const).map(kind=><section className="cms-group" key={kind}>
      <div className="cms-heading"><h2>{{article:"Articles",page:"Pages",settings:"Site"}[kind]}</h2>
      {kind!=="settings" && <Link className="pill primary" href={"/admin/edition?new="+kind}><IconPlus size={16}/>{kind==="article"?"Nouvel article":"Nouvelle page"}</Link>}</div>
      {all.filter(p=>p.kind===kind).map(p=><div className="cms-row" key={p.path}>
        <Link className="cms-item" href={"/admin/edition?path="+encodeURIComponent(p.path)}>{p.title}<small>{kind==="settings"?"Adresse de contact et invitation commune":p.path}</small></Link>
        {!p.published && <span>Brouillon</span>}
        {p.published && kind!=="settings" && <Link className="textlink" href={p.path} aria-label={"Voir "+p.title}>Voir <IconArrowUpRight size={16}/></Link>}
      </div>)}
    </section>)}
  </section>;
}
