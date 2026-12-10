import Link from "next/link";
import {listSlots} from "../../lib/booking";
import {BookingForm} from "./form";
export const dynamic = "force-dynamic";
export const metadata = { title:"Prendre rendez-vous avec IGGER" };
export default async function BookingPage() {
  const slots = await listSlots().catch(()=>null);
  return <section className="wrap inner cms cms-login"><h1>Prendre rendez-vous</h1>
    <p>30 minutes, du lundi au jeudi entre 14 h et 17 h (heure de Paris).</p>
    {slots ? <BookingForm slots={slots}/> : <p>Les disponibilités sont momentanément inaccessibles. <Link className="textlink" href="/contact">Contacter IGGER</Link></p>}
  </section>;
}
