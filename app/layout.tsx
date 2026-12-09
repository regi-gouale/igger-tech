import {SiteFooter} from "../components/site-footer";
export const dynamic="force-dynamic";
import type {Metadata} from "next";
import {NuqsAdapter} from "nuqs/adapters/next/app";
import "@fontsource-variable/inter/wght.css";
import "./style.css";
import {Header} from "../components/header";
import {Motion} from "../components/motion";
import {themeStartup, systemThemeMedia} from "../lib/theme";

export const metadata:Metadata={icons:{icon:[{url:"/igger-i.svg",type:"image/svg+xml",sizes:"any"},{url:"/igger-i-32.png",type:"image/png",sizes:"32x32"}]},title:{default:"IGGER — Qualité logicielle & développement",template:"%s · IGGER"},description:"Conseil informatique, tests automatisés avec Playwright, applications métier et formation en région lyonnaise."};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fr"><head><link id="dark-palette" rel="stylesheet" href="/theme-dark.css" media={systemThemeMedia} suppressHydrationWarning/><script dangerouslySetInnerHTML={{__html:themeStartup}}/></head><body><a className="skip" href="#contenu">Aller au contenu</a><Header/><NuqsAdapter><main id="contenu">{children}</main></NuqsAdapter><SiteFooter/><Motion/></body></html>}
