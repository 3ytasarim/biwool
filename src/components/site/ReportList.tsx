"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SiteDoc } from "@/lib/docs";
import { formHref } from "@/lib/routes";
import { DOC_ICONS } from "./Blocks";

const FILTERS = ["Tümü", "Açık erişim", "Talep üzerine"] as const;
const accessOf = (d: SiteDoc) => (d.access === "acik" ? "Açık erişim" : "Talep üzerine");

function Files({ d }: { d: SiteDoc }) {
  return (
    <div className="publicLinks">
      <a href={d.file} target="_blank" rel="noopener" data-belge={d.key} aria-label={`${d.title} belgesini aç (PDF)`}>
        PDF Aç ↗
      </a>
      <a href={d.file} download data-belge={d.key} aria-label={`${d.title} belgesini indir (PDF)`}>
        PDF İndir ↓
      </a>
    </div>
  );
}

/** Belge kartları: erişim türüne göre süzme ve kapsam penceresi. #yangin gibi adresler ilgili pencereyi açar. */
export function ReportList({ title, docs }: { title: string; docs: SiteDoc[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Tümü");
  const [open, setOpen] = useState<number | null>(null);
  const modal = useRef<HTMLDialogElement>(null);

  const show = (i: number) => {
    setOpen(i);
    if (!modal.current?.open) modal.current?.showModal();
  };

  useEffect(() => {
    const jump = () => {
      const i = docs.findIndex((d) => `#${d.key}` === window.location.hash);
      if (i < 0) return;
      setFilter("Tümü");
      document.getElementById(docs[i].key)?.scrollIntoView({ block: "center" });
      show(i);
    };
    const t = setTimeout(jump, 60);
    window.addEventListener("hashchange", jump);
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", jump);
    };
  }, [docs]);

  const card = (d: SiteDoc) => {
    const i = docs.indexOf(d);
    const last = d.key === "ce"; // CE bir deney raporu değil beyandır; ayrı alanda gösterilir
    const tag = <span className="accTag artBadge">{accessOf(d)}</span>;
    const text = <p>{d.text}</p>;
    return (
      <article key={d.key} id={d.key} className={`rcard ${last ? "ceinfo" : ""}`} hidden={filter !== "Tümü" && filter !== accessOf(d)}>
        <div className="rtop">
          <div className="ricon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={DOC_ICONS[d.key]} />
            </svg>
          </div>
          <div>
            <i>{d.label}</i>
            <h3>{d.title}</h3>
            {last ? text : null}
          </div>
        </div>
        {last ? null : text}
        {last ? null : tag}
        <div className="actionsR">
          {last ? tag : null}
          <button type="button" className="link" onClick={() => show(i)} aria-label={`${d.title} kapsamını incele`}>
            Kapsamı incele →
          </button>
          {d.file ? (
            <Files d={d} />
          ) : (
            <Link className="request" href={formHref("d", { belge: d.key })} aria-label={`${d.title} belgesini iste`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="3" />
                <path d="M3 6l9 7 9-7" />
              </svg>
              Belgeyi iste
            </Link>
          )}
        </div>
      </article>
    );
  };

  const bothKinds = new Set(docs.map(accessOf)).size > 1;
  const d = open === null ? null : docs[open];
  return (
    <div className="wrap">
      <div className="row">
        <h2>{title}</h2>
        {bothKinds ? <div className="filterR" role="group" aria-label="Erişim türüne göre filtrele">
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div> : null}
      </div>
      <div className="rgrid">{docs.filter((x) => x.key !== "ce").map(card)}</div>
      {docs.filter((x) => x.key === "ce").map(card)}
      <dialog ref={modal} id="modal" aria-labelledby="modalBaslik" onClick={(e) => e.target === modal.current && modal.current.close()}>
        <button id="close" type="button" aria-label="Kapat" onClick={() => modal.current?.close()}>
          ×
        </button>
        {d ? (
          <div id="content">
            <i>
              {accessOf(d)} · {d.label}
            </i>
            <h2 id="modalBaslik">{d.title}</h2>
            <p>{d.text}</p>
            <div className="metaR">
              <b>{d.question}</b>
              <p>{d.info}</p>
            </div>
            {d.file ? (
              <Files d={d} />
            ) : (
              <Link className="btn" href={formHref("d", { belge: d.key })}>
                Belgeyi İste
              </Link>
            )}
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
