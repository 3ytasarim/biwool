"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { routes } from "@/lib/routes";
import { track } from "@/lib/track";

const KEY = "biwool-olcum-izni";
const OPEN = "biwool:cerez-tercihleri";
const CHANGED = "biwool:cerez-karari";

const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};
const subscribe = (cb: () => void) => {
  window.addEventListener(CHANGED, cb);
  return () => window.removeEventListener(CHANGED, cb);
};

/** Google Analytics'i yalnızca ziyaretçi kabul ettikten sonra yükler. */
function load(id: string) {
  if (document.getElementById("ga4")) return;
  const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
  w.dataLayer = [];
  w.gtag = function () {
    // eslint-disable-next-line prefer-rest-params -- gtag.js dizi değil "arguments" nesnesi bekler
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", id);
  const s = document.createElement("script");
  s.id = "ga4";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(s);
}

/** Ölçüm izni penceresi + telefon, e-posta, yol tarifi ve belge tıklamaları. Panelde ölçüm kimliği yoksa hiçbir şey yapmaz. */
export function Analytics({ id, policy }: { id: string | null; policy: boolean }) {
  const choice = useSyncExternalStore(subscribe, read, () => "bekliyor");
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    if (id && choice === "kabul") load(id);
  }, [id, choice]);

  useEffect(() => {
    if (!id) return;
    const onOpen = () => setReopened(true);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const kanal = href.startsWith("tel:") ? "telefon" : href.startsWith("mailto:") ? "e-posta" : href.startsWith("https://wa.me/") ? "whatsapp" : href.startsWith("https://www.google.com/maps/dir") ? "rota" : null;
      if (kanal) track("contact_click", { kanal });
      if (a.dataset.belge) track(a.hasAttribute("download") ? "document_download" : "document_open", { belge: a.dataset.belge });
    };
    window.addEventListener(OPEN, onOpen);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener(OPEN, onOpen);
      document.removeEventListener("click", onClick);
    };
  }, [id]);

  if (!id || (choice && !reopened)) return null;
  const decide = (v: "kabul" | "ret") => {
    try {
      localStorage.setItem(KEY, v);
    } catch {
      // depolama kapalıysa tercih yalnızca bu sayfa için geçerlidir
    }
    setReopened(false);
    window.dispatchEvent(new Event(CHANGED));
    if (v === "ret" && document.getElementById("ga4")) {
      // İzin geri alındı: ölçüm çerezleri silinir, sayfa ölçümsüz yeniden açılır.
      const host = location.hostname.replace(/^www\./, "");
      for (const c of document.cookie.split("; ")) {
        const name = c.split("=")[0];
        if (name.startsWith("_ga")) for (const d of ["", `; domain=.${host}`]) document.cookie = `${name}=; path=/; max-age=0${d}`;
      }
      location.reload();
    }
  };
  return (
    <div className="cerez" role="region" aria-label="Çerez tercihleri">
      <p>
        Sitenin nasıl kullanıldığını ölçmek için izninizle analiz çerezleri kullanıyoruz.{" "}
        {policy ? (
          <Link className="link" href={routes.cookies}>
            Çerez Politikası
          </Link>
        ) : null}
      </p>
      <div className="buttons">
        <button type="button" className="btn outline" onClick={() => decide("ret")}>
          Reddet
        </button>
        <button type="button" className="btn outline" onClick={() => decide("kabul")}>
          Kabul et
        </button>
      </div>
    </div>
  );
}

export const ConsentButton = () => (
  <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN))}>
    Çerez Tercihleri
  </button>
);
