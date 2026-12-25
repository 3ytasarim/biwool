import Link from "next/link";
import type { DocKey, Item } from "@/content/pages";
import type { SiteDoc } from "@/lib/docs";
import { formHref, routes } from "@/lib/routes";
import { Linked } from "./Text";

export const DOC_ICONS: Record<DocKey, string> = {
  yangin: "M12 2C12 9 5 9 5 15a7 7 0 0 0 14 0c0-4-2-6-3-7 0 3-2 4-2 4 1-5-1-9-2-10Z",
  voc: "M2 7Q7 3 12 7T22 7M2 12Q7 8 12 12T22 12M2 17Q7 13 12 17T22 17",
  rohs: "M8 2h8M9 2v8L3 20q0 2 2 2h14q2 0 2-2l-6-10V2M7 14h10",
  performans: "M5 2h10l5 5v15H5ZM14 2v6h6M8 12h9M8 16h7",
  ce: "M12 2a10 10 0 1 1-.01 0M11 11h1v6m-2 0h4M12 7v.5",
};

/** Koyu alt teklif bandı. */
export function Cta({ title, text }: { title: string; text: string }) {
  return (
    <section className="cta" id="teklif">
      <div className="wrap row">
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <div className="buttons">
          <Link className="btn" href={formHref("f")}>
            Fiyat Teklifi Al
          </Link>
          <Link className="btn outline" href={formHref("t")}>
            Teknik Bilgi Al
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Yayındaki belgelerin kısa listesi; her biri Test Raporları sayfasında ilgili pencereyi açar. Yayında belge yoksa kısa talep alanı gösterilir. */
export function DocStrip({ title, text, docs }: { title: string; text: string; docs: SiteDoc[] }) {
  if (!docs.length) {
    return (
      <section id="belgeler" className="docAsk">
        <div className="wrap row">
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <Link className="btn outline" href={formHref("d")}>
            Belge Talep Et
          </Link>
        </div>
      </section>
    );
  }
  return (
    <section id="belgeler">
      <div className="wrap">
        <div className="head">
          <h2>{title}</h2>
          <Link className="link" href={routes.reports}>
            Tüm belgeler →
          </Link>
        </div>
        <div className="docs" id="docs">
          {docs.map((d) => (
            <Link key={d.key} className="doc" href={`${routes.reports}#${d.key}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={DOC_ICONS[d.key]} />
              </svg>
              <b>{d.title}</b>
              <small>{d.short}</small>
              <span className="link">{d.key === "ce" ? "Bilgi al" : "Kapsamı incele"} →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq({ items }: { items: Item[] }) {
  return (
    <div id="questions">
      {items.map((f, i) => (
        <details key={f.title} open={i === 0}>
          <summary>
            <h3 style={{ display: "inline", font: "inherit", margin: 0 }}>{f.title}</h3>
          </summary>
          <p>
            <Linked text={f.text} />
          </p>
        </details>
      ))}
    </div>
  );
}

export function Steps({ items }: { items: Item[] }) {
  return items.map((x, i) => (
    <div className="item" key={x.title}>
      <strong>{String(i + 1).padStart(2, "0")}</strong>
      <div>
        <h3>{x.title}</h3>
        <p>{x.text}</p>
      </div>
    </div>
  ));
}
