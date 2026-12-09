"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryState, parseAsStringLiteral } from "nuqs";

import Link from "next/link";
import { IconArrowUpRight } from "@tabler/icons-react";
type Article = {slug:string;category:string;title:string;intro:string};



export function ArticleList({articles}:{articles:Article[]}) {
  const categories=["Tous", ...new Set(articles.map(a=>a.category))];
  const [topic, setTopic] = useQueryState("theme", parseAsStringLiteral(categories).withDefault("Tous"));
  const visibleArticles = articles.filter(article => topic === "Tous" || article.category === topic);
  const count = visibleArticles.length;
  const previousTopic = useRef(topic);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (previousTopic.current === topic) return;
    previousTopic.current = topic;
    const result = count === 1 ? "1 article affiché" : count + " articles affichés";
    setAnnouncement(topic === "Tous" ? result + ", tous thèmes confondus." : result + " pour le thème « " + topic + " ».");
  }, [topic, count]);

  return <>
    <div className="filters" role="group" aria-label="Filtrer par thème">
      {categories.map(category => (
        <button key={category} aria-pressed={topic === category} onClick={() => setTopic(category)}>
          {category === "Tous" ? "Tout afficher" : category}
        </button>
      ))}
    </div>
    <div className="visually-hidden" role="status" aria-atomic="true">{announcement}</div>
    <div className="stories">
      {visibleArticles.map(article => (
        <Link key={article.slug} href={"/articles/" + article.slug}>
          <small>{article.category}</small><h2>{article.title}</h2><p>{article.intro}</p>
          <IconArrowUpRight size={20} aria-hidden="true"/>
        </Link>
      ))}
    </div>
  </>;
}
