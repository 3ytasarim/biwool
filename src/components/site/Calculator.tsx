"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AREA_ERROR, boardsFor, CUTS, parseArea, PER_BOX, trNumber } from "@/lib/board";
import { formHref } from "@/lib/routes";
import { track } from "@/lib/track";

/** Ürün sayfasındaki levha ve koli hesabı. Sonuç "Bu Miktarla Teklif Al" ile iletişim formuna aktarılır. */
export function Calculator({ title, text }: { title: string; text: string }) {
  const router = useRouter();
  const [raw, setRaw] = useState("15");
  const [cut, setCut] = useState<number>(0);
  const area = parseArea(raw);
  const r = area ? boardsFor(area, cut) : null;
  return (
    <div className="wrap twocol">
      <div>
        <i>MİKTAR HESABI</i>
        <h2>{title}</h2>
        <p>{text}</p>
        <label htmlFor="alan">Toplam uygulama alanı</label>
        <div className="areaBox">
          <input id="alan" inputMode="decimal" value={raw} onChange={(e) => setRaw(e.target.value)} aria-describedby="error" aria-invalid={!r} autoComplete="off" />
          <b>m²</b>
        </div>
        <small id="error" role="alert">
          {r ? "" : AREA_ERROR}
        </small>
        <fieldset>
          <legend>Kesim payı</legend>
          <div className="pcts">
            {CUTS.map((v) => (
              <label key={v}>
                <input type="radio" name="fire" value={v} checked={cut === v} onChange={() => setCut(v)} />
                <span>{v ? `%${v}` : "Yok"}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <small className="hint">1 levha = 0,60 m² &nbsp; · &nbsp; 1 koli = 12 levha (7,20 m²)</small>
      </div>
      <div className="result">
        <header>
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 10L16 3 30 10 16 17Z M2 16L16 23 30 16 M2 22L16 29 30 22" />
          </svg>
          Tahmini malzeme ihtiyacı
        </header>
        <div aria-live="polite" aria-atomic="true">
          <div className="resgrid">
            <div>
              <span>Gerekli miktar</span>
              <strong id="plates">{r ? `${trNumber(r.boards)} levha` : "—"}</strong>
            </div>
            <div>
              <span>Tam koli karşılığı</span>
              <strong id="boxes">{r ? `${trNumber(r.boxes)} koli` : "—"}</strong>
            </div>
          </div>
          <div className="line">
            <span>Kesim payı dahil alan</span>
            <b id="total">{r ? `${trNumber(r.total, 2)} m²` : "—"}</b>
          </div>
          <div className="line">
            <span id="boxcount">{r ? `${trNumber(r.boxes)} kolide ${trNumber(r.boxes * PER_BOX)} levha` : "Tam koli alanı"}</span>
            <b id="covered">{r ? `${trNumber(r.covered, 2)} m²` : "—"}</b>
          </div>
        </div>
        <button className="btn" id="offer" type="button" disabled={!r} onClick={() => {
            track("calculator_apply", { kaynak: "urun" });
            router.push(formHref("f", { alan: raw.trim(), pay: String(cut) }));
          }}>
          Bu Miktarla Teklif Al
        </button>
        <small className="hint">Levha ve koli sayıları ayrı ayrı yukarı yuvarlanır. Tam koli karşılığı, hesaplanan levha sayısını karşılayan en az koli sayısıdır.</small>
      </div>
    </div>
  );
}
