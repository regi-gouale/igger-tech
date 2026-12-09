import Link from "next/link";
import {PasswordRecovery} from "../../../components/password-recovery";
export const metadata = {referrer:"no-referrer" as const};

export default async function Page({searchParams}:{searchParams:Promise<{token?:string;error?:string}>}) {
  const {token,error}=await searchParams;
  return <section className="wrap inner cms cms-login"><h1>Nouveau mot de passe</h1>
    {typeof token === "string" && token && !error ? <PasswordRecovery token={token}/> :
      <p>Ce lien est invalide ou a expiré. <Link className="textlink" href="/admin/mot-de-passe-oublie">Demander un nouveau lien</Link></p>}
  </section>;
}
