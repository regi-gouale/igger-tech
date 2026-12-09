import Link from "next/link";
import {LoginForm} from "../../../components/admin-session-controls";
export default function Page(){return <section className="wrap inner cms cms-login"><h1>Administration IGGER</h1><LoginForm/><p><Link className="textlink" href="/admin/mot-de-passe-oublie">Mot de passe oublié</Link></p></section>;}
