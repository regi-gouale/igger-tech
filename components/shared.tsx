import {entry} from "../lib/cms";
import {Lines} from "./editorial";
import Link from "next/link";
import {IconArrowRight,IconArrowUpRight} from "@tabler/icons-react";
import {ExpertiseIcon} from "./expertise-icon";
import {expertiseOrder,expertiseIcon} from "../lib/expertises";

export function Services({ full = false, fields }: { full?: boolean; fields:Record<string,string> }) {
  return (
    <div className="service-grid">
      {expertiseOrder(fields).map((id) => {
        const Heading = full ? "h2" : "h3";
        return (
          <article key={id} id={id} className="service reveal">
            <ExpertiseIcon name={expertiseIcon(fields,id)}/>
            <Heading className="service-title">{full ? fields[id+".title"] : (
              <Link href={'/services#' + id} className="service-link">
                {fields[id+".title"]}<IconArrowRight size={20} aria-hidden="true" />
              </Link>
            )}</Heading>
            <p>{full ? fields[id+".detail"] : fields[id+".intro"]}</p>
          </article>
        );
      })}
    </div>
  );
}
export async function Invitation(){const f=(await entry("@site"))!.fields;return <section className="invitation reveal"><h2><Lines text={f.invitation}/></h2><Link className="pill primary" href="/contact">{f.contactLink} <IconArrowUpRight size={18}/></Link></section>}
