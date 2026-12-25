"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { routes } from "@/lib/routes";

export type GuideCard = { id: string; href: string; title: string; text: string; topic: string; keywords: string; image: React.ReactNode };

const TIPS: Record<string, string> = {
  "Malzeme Seçimi": "Levha ölçülerini, yüzey kaplamasını ve ürünün kullanım alanını karşılaştırın.",
  Uygulama: "Isı odasının yerini inceleyin ve uygulama öncesinde hangi bilgileri hazırlayacağınızı öğrenin.",
  "Miktar Hesabı": "Yalıtılacak yüzeylerin toplam alanından levha ve koli sayısına geçin.",
  "Test Raporları": "Numune tanımını ve deney kapsamını kontrol edin.",
};

/** Büyük/küçük harf, Türkçe karakter ve "m²/m2" farkını yok sayar. */
const norm = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i")
    .replaceAll("²", "2")
    .replace(/(\d)\s*m2/g, "$1 m2");

export function GuideList({ title, text, posts, topics, feature, calc }: { title: string; text: string; posts: GuideCard[]; topics: readonly string[]; feature: React.ReactNode; calc: React.ReactNode }) {
  const [topic, setTopic] = useState("");
  const [term, setTerm] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const words = norm(term.trim()).split(/\s+/);
  const all = !topic && !term.trim();
  const list = posts.filter((p, i) => (!all || i > 0) && (!topic || p.topic === topic) && words.every((w) => norm(`${p.topic} ${p.title} ${p.text} ${p.keywords}`).includes(w)));

  return (
    <>
      <section className="guide">
        <div className="wrap">
          <div className="path">
            <Link href="/">Ana Sayfa</Link>
            <span>/</span>İzolasyon Rehberi
          </div>
          <div className="gtop">
            <div>
              <h1>{title}</h1>
              <p>{text}</p>
            </div>
            <label className="searchbox">
              <svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="7" />
                <path d="M15 15L22 22" />
              </svg>
              <input ref={input} type="search" id="find" aria-label="Rehberlerde ara" placeholder="Rehberlerde ara" value={term} onChange={(e) => setTerm(e.target.value)} />
            </label>
          </div>
          {all ? feature : null}
        </div>
      </section>
      <section className="feed">
        <div className="wrap">
          <div className="controls">
            <div className="topics" role="group" aria-label="Rehber konuları">
              {["", ...topics].map((t) => (
                <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}>
                  {t || "Tümü"}
                </button>
              ))}
            </div>
            <span id="count" aria-live="polite">
              {all && posts.length ? `${posts.length} rehber · 1 öne çıkan` : `${list.length} rehber`}
            </span>
          </div>
          {topic ? (
            <div id="scope">
              <p>{TIPS[topic]}</p>
              {topic === "Test Raporları" ? (
                <Link className="link" href={routes.reports}>
                  Test Raporları ve Belgeler →
                </Link>
              ) : null}
            </div>
          ) : null}
          <div className="gridG">
            {list.map((p) => (
              <article className="story" key={p.id}>
                <Link href={p.href} style={{ display: "flex", flexDirection: "column", alignItems: "start", flex: 1, width: "100%", color: "inherit" }}>
                  {p.image}
                  <i>{p.topic}</i>
                  <h2>{p.title}</h2>
                  <p>{p.text}</p>
                  <span className="link">Rehberi oku →</span>
                </Link>
              </article>
            ))}
          </div>
          {!all && !list.length ? (
            <div className="empty">
              <h2>Bu arama için rehber bulunamadı.</h2>
              <p>“Folyo” veya “kesim payı” gibi kısa bir ifade deneyin ya da tüm rehberlere dönün.</p>
              <button
                type="button"
                className="link"
                onClick={() => {
                  setTerm("");
                  setTopic("");
                  input.current?.focus();
                }}
              >
                Tüm rehberleri göster →
              </button>
            </div>
          ) : null}
          {calc}
        </div>
      </section>
    </>
  );
}
