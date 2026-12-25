import { Fragment } from "react";
import Link from "next/link";

/** Panelde yeni satır olarak yazılan yer başlıkta satır sonu olur. */
export function Lines({ text }: { text: string }) {
  return text.split("\n").map((l, i) => (
    <Fragment key={i}>
      {i ? <br /> : null}
      {l}
    </Fragment>
  ));
}

/** Her satır ayrı paragraf. */
export function Paras({ text }: { text: string }) {
  return text
    .split("\n")
    .filter((l) => l.trim())
    .map((l, i) => <p key={i}>{l}</p>);
}

const LINK = /\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)\s]+)\)/g;

/** Metindeki [yazı](/adres) biçimindeki bağlantıları gösterir. */
export function Linked({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    out.push(text.slice(last, m.index), <Link key={m.index} className="link" href={m[2]}>{m[1]}</Link>);
    last = m.index + m[0].length;
  }
  return [...out, text.slice(last)].map((n, i) => <Fragment key={i}>{n}</Fragment>);
}

/** Bağlantı işaretlerini düz metne çevirir (FAQ schema için). */
export const plain = (text: string) => text.replace(LINK, "").trim();
