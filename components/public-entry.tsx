import {expertiseOrder} from "../lib/expertises";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { IconArrowDown,IconArrowUpRight,IconArrowLeft,IconMapPin,IconMail,IconCalendar } from "@tabler/icons-react";
import { entry,entries } from "../lib/cms";
import type { Entry } from "../lib/cms-model";
import { Lines,Sections } from "./editorial";
import { Services,Invitation } from "./shared";
import { ArticleList } from "./article-list";
import { ContactForm } from "./contact-form";

async function Home({page,expertises}:{page:Entry;expertises?:Record<string,string>}) {
const f=page.fields;
const serviceFields=expertises??(await entry("/services"))!.fields;
const hasExpertises=expertiseOrder(serviceFields).length>0;
return <><section className="hero"><div className="hero-copy"><h1>{page.title.split("\n").map((line,i)=><span className="line" key={i}><b>{line}</b></span>)}</h1><p className="lead">{page.intro.split("\n").map((line,i)=><span key={i}>{i>0 && <><br className="desktop"/> </>}{line}</span>)}</p><div className="actions"><Link className="pill primary" href="/services">{f.cta} <IconArrowUpRight size={18}/></Link></div></div><figure className="instrument"><div className="art"><Image className="terminal" src="/terminal-igger.jpg" alt={f.alt} width={1536} height={1024} priority sizes="(max-width: 700px) 100vw, 760px"/></div><figcaption>{f.caption}</figcaption>{hasExpertises && <a className="scroll" href="#expertises" aria-label="Découvrir les expertises"><IconArrowDown size={20}/></a>}</figure></section>{hasExpertises && <section id="expertises" className="wrap section"><h2 className="reveal">{f.expertise}</h2><Services fields={serviceFields}/></section>}<section className="aboutband"><div className="wrap aboutin"><IconMapPin size={42} stroke={1.4}/><div><h2>{f.aboutTitle}</h2><p>{f.aboutText}</p><Link className="textlink" href="/a-propos">{f.aboutLink} <IconArrowUpRight size={17}/></Link></div></div></section><Sections sections={page.sections} className="wrap reading"/><Invitation/></>}

function About({p}:{p:Entry}) {
return <><section className="wrap inner about-page"><h1><Lines text={p.title}/></h1><p className="intro">{p.intro}</p><Sections className="reading about-reading reveal" sections={p.sections}/></section><Invitation/></>;
}

function ServicesPage({page}:{page:Entry}) {
return (
    <>
      <section className="wrap inner services-page">
        <div className="services-opening">
          <h1><Lines text={page.title}/></h1>
          <p className="intro">{page.intro}</p>
        </div>
        <Services full fields={page.fields}/><Sections sections={page.sections}/>
      </section>
      <Invitation />
    </>
  );
}

async function ArticlesPage({page}:{page:Entry}) {
return <section className="wrap inner"><h1><Lines text={page.title}/></h1>{page.intro && <p className="intro">{page.intro}</p>}<Sections sections={page.sections}/><Suspense><ArticleList articles={(await entries()).filter(a=>a.kind==="article").map(({path,title,intro,category})=>({slug:path.slice(10),title,intro,category}))}/></Suspense></section>}

async function Contact({page}:{page:Entry}) {
  const {email} = (await entry("@site"))!.fields;
return (
    <section className="wrap inner contact contact-layout">
      <div>
        <h1><Lines text={page.title}/></h1>
        {page.intro && <p className="intro">{page.intro}</p>}<Sections sections={page.sections}/><div className="contactrows">
          {process.env.STALWART_BOOKING_PASSWORD && <Link href="/rendez-vous"><IconCalendar aria-hidden="true"/>Prendre rendez-vous</Link>}
          <a href={"mailto:"+email}><IconMail aria-hidden="true" />{email}</a>
        </div>
      </div>
      <ContactForm email={email}/>
    </section>
  );
}

export function PublicEntry({page,expertises}:{page:Entry;expertises?:Record<string,string>}) {
  if (page.fixed) {
    switch (page.path) {
      case "/": return <Home page={page} expertises={expertises}/>;
      case "/a-propos": return <About p={page}/>;
      case "/services": return <ServicesPage page={page}/>;
      case "/articles": return <ArticlesPage page={page}/>;
      case "/contact": return <Contact page={page}/>;
    }
  }
  const article=page.kind==="article";
  return <article className="wrap inner article-page">
    {article && <Link className="textlink" href="/articles"><IconArrowLeft size={17} aria-hidden="true"/> Tous les articles</Link>}
    <h1>{article?page.title:<Lines text={page.title}/>}</h1>
    {(article || page.intro) && <p className="intro">{page.intro}</p>}
    <Sections sections={page.sections}/>
  </article>;
}
