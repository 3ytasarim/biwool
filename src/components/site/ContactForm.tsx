"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { submitRequest } from "@/app/(site)/actions";
import { AREA_ERROR, boardsFor, CUTS, parseArea, PER_BOX, trNumber } from "@/lib/board";
import { type DocOption, docOptions, OTHER_DOC, type RequestErrors, type RequestValues, TECH_TOPICS, type Topic, UNITS, validateRequest } from "@/lib/request-rules";
import { routes } from "@/lib/routes";
import { track } from "@/lib/track";

type Msgs = Record<Topic, string>;
type Attach = { f: File[]; t: File[] };
type Draft = { topic: Topic; values: Omit<RequestValues, "msg">; msgs: Msgs; files: Attach; area: string; cut: number; /** Miktar hesaplayıcıdan geldiyse özeti; miktar elle değişince silinir. */ calc: string };

const EMPTY: Draft = {
  topic: "g",
  values: { who: "", firm: "", phone: "", email: "", city: "", amount: "", unit: "levha", tech: "", doc: "", docName: "" },
  msgs: { f: "", t: "", d: "", g: "" },
  files: { f: [], t: [] },
  area: "",
  cut: 0,
  calc: "",
};
/** Site içinde gezinirken yarım kalan form korunur (yalnızca bellekte; sayfa yenilenince silinir). */
const memory: { draft: Draft | null } = { draft: null };

const TOPICS: { value: Topic; label: string; icon: string; send: string; help: string }[] = [
  { value: "f", label: "Fiyat teklifi", icon: "M5 2h10l4 4v16H5z M14 2v6h5M8 12h8M8 16h5", send: "Fiyat Teklifi İste", help: "Adınızı ve telefon numaranızı yazın. Levha adedini veya toplam alanı ve teslimat ilini biliyorsanız ekleyin." },
  { value: "t", label: "Teknik destek", icon: "M3 16v-4a9 9 0 0 1 18 0v4M3 12h4v6H5a2 2 0 0 1-2-2zM21 12h-4v6h4zM20 18q0 4-8 3", send: "Sorumu Gönder", help: "Teknik konuyu seçin ve sorunuzu yazın. İsterseniz proje çizimi veya fotoğraf ekleyin." },
  { value: "d", label: "Belge talebi", icon: "M2 6h8l2 3h10v11H2z M5 6V3h15v6", send: "Belge Talep Et", help: "İhtiyacınız olan belgeyi seçin. Talebinizle ilgili size ulaşabilmemiz için e-posta adresinizi yazın." },
  { value: "g", label: "Genel bilgi", icon: "M3 4h18v13H9l-6 4z M7 9h10M7 13h6", send: "Mesaj Gönder", help: "Sorunuzu yazın. Size ulaşabilmemiz için telefon numaranızı veya e-posta adresinizi ekleyin." },
];
const MESSAGE: Record<Topic, { label: string; placeholder: string }> = {
  f: { label: "Proje notu", placeholder: "Miktarı bilmiyorsanız yalıtılacak yüzeylerin ölçülerini yazabilirsiniz." },
  t: { label: "Sorunuz *", placeholder: "Örneğin, levha seçimi için şömine modelini ve proje ölçülerini paylaşın." },
  d: { label: "Belge notu", placeholder: "Varsa ürün kodunu, rapor numarasını veya şartnamede istenen belgeyi yazın." },
  g: { label: "Mesajınız *", placeholder: "Hangi konuda bilgi almak istiyorsunuz?" },
};
const calcText = (area: number, cut: number) => `${trNumber(area)} m² · %${cut} kesim payı · ${trNumber(boardsFor(area, cut).boards)} levha`;

/** Adresteki konuyu ve hesaplayıcı değerlerini forma aktarır (?konu=f&alan=15&pay=10). */
function ParamWatcher({ onParams }: { onParams: (p: URLSearchParams) => void }) {
  const params = useSearchParams().toString();
  useEffect(() => onParams(new URLSearchParams(params)), [params, onParams]);
  return null;
}

export function ContactForm({ title, kvkk, docs, openDocs }: { title: string; /** Onaylı KVKK metni yayında mı? */ kvkk: boolean; docs: DocOption[]; /** Açık erişimli belge var mı? */ openDocs: boolean }) {
  const options = docOptions(docs);
  const [draft, setDraft] = useState<Draft>(() => memory.draft ?? EMPTY);
  const [errors, setErrors] = useState<RequestErrors>({});
  const [fileError, setFileError] = useState("");
  const [state, setState] = useState<{ status: "idle" | "sending" | "sent" | "error"; message?: string }>({ status: "idle" });
  const [startedAt, setStartedAt] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const calcDialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState({ area: "", cut: 0 });
  /** Aynı içerik yeniden gönderilirse kimlik değişmez; sunucu ikinci kaydı açmaz. */
  const attempt = useRef({ content: "", key: "" });
  const started = useRef(false);
  const onEdit = () => {
    if (!started.current) track("form_start", { konu: topic });
    started.current = true;
  };

  const { topic, values, msgs, files } = draft;
  const info = TOPICS.find((t) => t.value === topic)!;

  useEffect(() => {
    memory.draft = draft;
  }, [draft]);

  const onParams = useCallback((p: URLSearchParams) => {
    setStartedAt((s) => s || Date.now());
    const t = p.get("konu") as Topic | null;
    if (!t || !TOPICS.some((x) => x.value === t)) return;
    setErrors({});
    setState({ status: "idle" });
    setDraft((d) => {
      const next = { ...d, topic: t, values: { ...d.values }, msgs: { ...d.msgs } };
      const area = parseArea(p.get("alan") ?? "");
      const cut = Number(p.get("pay"));
      if (t === "f" && area && (CUTS as readonly number[]).includes(cut)) {
        next.values.amount = String(boardsFor(area, cut).boards);
        next.values.unit = "levha";
        next.area = String(area).replace(".", ",");
        next.cut = cut;
        next.calc = calcText(area, cut);
      }
      if (t === "t" && p.get("teknik") === "1") next.values.tech = TECH_TOPICS[1];
      if (t === "t" && p.get("teknik") === "2") {
        next.values.tech = TECH_TOPICS[2];
        next.msgs.t = "Biwool Şömine Taş Yünü teknik föyünü paylaşabilir misiniz?";
      }
      if (t === "d") next.values.doc = p.get("belge") ?? "";
      return next;
    });
  }, []);

  const set = (k: keyof Draft["values"], v: string) => {
    onEdit();
    setDraft((d) => ({ ...d, values: { ...d.values, [k]: v }, ...(k === "amount" || k === "unit" ? { calc: "" } : {}) }));
    setErrors((e) => ({ ...e, [k]: undefined, ...(k === "email" ? { phone: undefined } : {}), ...(k === "unit" ? { amount: undefined } : {}) }));
  };
  const changeTopic = (t: Topic) => {
    setDraft((d) => ({ ...d, topic: t }));
    setErrors({});
    setFileError("");
    setState({ status: "idle" });
  };
  const setMessage = (v: string) => {
    onEdit();
    setDraft((d) => ({ ...d, msgs: { ...d.msgs, [topic]: v } }));
    setErrors((e) => ({ ...e, msg: undefined }));
  };

  const fileTopic = topic === "f" || topic === "t" ? topic : null;
  const addFiles = (list: FileList | null) => {
    if (!fileTopic || !list) return;
    onEdit();
    const problems = new Set<string>();
    const next = [...files[fileTopic]];
    for (const f of list) {
      if (!/\.(pdf|jpe?g|png)$/i.test(f.name) || !f.size) problems.add("Bu dosya eklenemedi. Boyutunu ve dosya türünü kontrol edin.");
      else if (f.size > 10_000_000) problems.add("Bu dosya eklenemedi. Boyutunu ve dosya türünü kontrol edin.");
      else if (next.some((a) => a.name === f.name && a.size === f.size)) problems.add("Bu dosya listede zaten var.");
      else if (next.length >= 3) problems.add("En fazla 3 dosya ekleyebilirsiniz.");
      else next.push(f);
    }
    setFileError([...problems].join(" "));
    setDraft((d) => ({ ...d, files: { ...d.files, [fileTopic]: next } }));
  };

  const focusFirst = () => requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state.status === "sending") return;
    const all = Object.fromEntries(Object.entries({ ...values, msg: msgs[topic] }).map(([k, v]) => [k, v.trim()])) as RequestValues;
    const found = validateRequest(topic, all, options);
    setErrors(found);
    if (Object.keys(found).length) {
      track("form_error", { konu: topic, alan: Object.keys(found).join(","), tur: "dogrulama" });
      return focusFirst();
    }
    setState({ status: "sending" });
    const fd = new FormData();
    const attached = fileTopic ? files[fileTopic] : [];
    // Seçili konuda görünmeyen alanlar gönderilmez.
    const { who, firm, phone, email, msg, city, amount, unit, tech, doc, docName } = all;
    const own = topic === "f" ? { city, amount, unit, ...(draft.calc ? { alan: draft.area, pay: String(draft.cut) } : {}) } : topic === "t" ? { tech } : topic === "d" ? { doc, ...(doc === OTHER_DOC ? { docName } : {}) } : {};
    const fields = { topic, who, firm, phone, email, msg, ...own };
    const content = JSON.stringify([fields, attached.map((f) => [f.name, f.size, f.lastModified])]);
    if (attempt.current.content !== content) attempt.current = { content, key: crypto.randomUUID() };
    for (const [k, v] of Object.entries({ ...fields, key: attempt.current.key, startedAt: String(startedAt), website: trap.current?.value ?? "" })) fd.set(k, v);
    for (const f of attached) fd.append("files", f);
    const res = await submitRequest(fd).catch(() => ({ ok: false as const, message: "Talebiniz gönderilemedi. Bilgilerinizi kontrol edip tekrar deneyin veya bizi arayın.", errors: undefined }));
    if (res.ok) {
      if (!res.repeated) track("generate_lead", { konu: topic });
      attempt.current = { content: "", key: "" };
      started.current = false;
      setDraft({ ...EMPTY, topic });
      setState({ status: "sent" });
    } else {
      track("form_error", { konu: topic, alan: Object.keys(res.errors ?? {}).join(","), tur: "sunucu" });
      setErrors(res.errors ?? {});
      setState({ status: "error", message: res.message });
      focusFirst();
    }
  }

  const props = (k: keyof RequestValues) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${k}Error` : undefined });
  const err = (k: keyof RequestValues) =>
    errors[k] ? (
      <small className="err" id={`${k}Error`}>
        {errors[k]}
      </small>
    ) : null;
  const input = (k: keyof Draft["values"], id: string, rest: React.InputHTMLAttributes<HTMLInputElement>) => <input id={id} value={values[k]} onChange={(e) => set(k, e.target.value)} {...props(k)} {...rest} />;

  const phone = (
    <label id="phoneBox" key="phone">
      <b id="phLabel">Telefon{topic === "f" ? " *" : topic === "d" ? <span> (isteğe bağlı)</span> : null}</b>
      {input("phone", "phone", { type: "tel", autoComplete: "tel", placeholder: "05XX XXX XX XX", maxLength: 40 })}
      {err("phone")}
    </label>
  );
  const email = (
    <label id="emailBox" key="email">
      <b id="emLabel">E-posta{topic === "d" ? " *" : topic === "f" ? <span> (isteğe bağlı)</span> : null}</b>
      {input("email", "email", { type: "email", autoComplete: "email", placeholder: "ornek@firma.com", maxLength: 160 })}
      {err("email")}
    </label>
  );

  const area = parseArea(panel.area);
  const result = area ? boardsFor(area, panel.cut) : null;

  return (
    <>
      <Suspense>
        <ParamWatcher onParams={onParams} />
      </Suspense>
      <form className="msg" id="yazin" ref={form} noValidate onSubmit={submit}>
        <h2>{title}</h2>
        {state.status === "sent" ? (
          <div className="sent" role="status">
            <h3>Talebiniz alındı.</h3>
            <p>Biwool ekibi verdiğiniz iletişim bilgileri üzerinden size ulaşacak.</p>
            <button type="button" onClick={() => setState({ status: "idle" })}>
              Yeni talep oluştur
            </button>
          </div>
        ) : (
          <>
            <fieldset id="topic">
              <legend>Talep konusu</legend>
              <div>
                {TOPICS.map((t) => (
                  <label key={t.value}>
                    <input type="radio" name="topic" value={t.value} checked={topic === t.value} onChange={() => changeTopic(t.value)} />
                    <span>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d={t.icon} />
                      </svg>
                      {t.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p id="help77" aria-live="polite">
              {info.help}
            </p>
            <div className="formRows">
              <label>
                Ad soyad *{input("who", "who", { autoComplete: "name", placeholder: "Adınız ve soyadınız", maxLength: 120 })}
                {err("who")}
              </label>
              <label>
                Firma <span>(isteğe bağlı)</span>
                {input("firm", "firm", { autoComplete: "organization", placeholder: "Firma adı", maxLength: 160 })}
              </label>
              {topic === "d" ? [email, phone] : [phone, email]}
              {topic === "t" || topic === "g" ? (
                <small className="full" id="either">
                  * Telefon veya e-posta adresinden biri zorunludur.
                </small>
              ) : null}
              {topic === "f" ? (
                <>
                  <label>
                    Teslimat ili
                    {input("city", "city", { placeholder: "İl", autoComplete: "address-level1", maxLength: 80 })}
                  </label>
                  <div>
                    <label htmlFor="amount">Miktar</label>
                    <div className="units">
                      {input("amount", "amount", { inputMode: "decimal", placeholder: "Miktar", maxLength: 20 })}
                      <select aria-label="Miktar birimi" id="unit" value={values.unit} onChange={(e) => set("unit", e.target.value)}>
                        {UNITS.map((u) => (
                          <option key={u}>{u}</option>
                        ))}
                      </select>
                    </div>
                    {err("amount")}
                  </div>
                  <div className="full" id="calc">
                    <span id="context" role="status">
                      {draft.calc || "Miktar alanı isteğe bağlıdır."}
                    </span>
                    <button
                      type="button"
                      id="levha83"
                      aria-haspopup="dialog"
                      onClick={() => {
                        setPanel({ area: !draft.calc && values.unit === "m²" && values.amount ? values.amount : draft.area, cut: draft.cut });
                        calcDialog.current?.showModal();
                      }}
                    >
                      Levha hesapla →
                    </button>
                  </div>
                </>
              ) : null}
              {topic === "t" ? (
                <label className="full">
                  Teknik konu *
                  <select id="tech" value={values.tech} onChange={(e) => set("tech", e.target.value)} {...props("tech")}>
                    <option value="">Konu seçin</option>
                    {TECH_TOPICS.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                  {err("tech")}
                </label>
              ) : null}
              {topic === "d" ? (
                <>
                  <label className="full">
                    Belge türü *
                    <select id="doc" value={values.doc} onChange={(e) => set("doc", e.target.value)} {...props("doc")}>
                      <option value="">Belge seçin</option>
                      {options.map((x) => (
                        <option key={x.key} value={x.key}>
                          {x.title}
                        </option>
                      ))}
                    </select>
                    {err("doc")}
                  </label>
                  {values.doc === OTHER_DOC ? (
                    <label className="full">
                      Belge adı <span>(isteğe bağlı)</span>
                      {input("docName", "docName", { placeholder: "Projenizde istenen belgenin adı", maxLength: 160 })}
                    </label>
                  ) : null}
                  {openDocs ? (
                    <Link className="docgo full" href={routes.reports} target="_blank" rel="noopener">
                      Açık belgeleri inceleyin →
                    </Link>
                  ) : null}
                </>
              ) : null}
              <label className="full">
                {MESSAGE[topic].label}
                <textarea id="msg" rows={2} maxLength={3000} placeholder={MESSAGE[topic].placeholder} value={msgs[topic]} onChange={(e) => setMessage(e.target.value)} {...props("msg")} />
                {err("msg")}
              </label>
              {fileTopic ? (
                <div className="full files">
                  <label className="drop">
                    <input
                      type="file"
                      aria-label="Dosya ekle"
                      multiple
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={(e) => {
                        addFiles(e.target.files);
                        e.target.value = "";
                      }}
                    />
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" aria-hidden="true">
                      <path d="M21 11L12 20a6 6 0 0 1-8.5-8.5l9-9A4 4 0 0 1 18 8l-9 9a2 2 0 0 1-2.8-2.8l8-8" />
                    </svg>
                    <strong>
                      Dosya ekle <span>(isteğe bağlı)</span>
                    </strong>
                    <small>En fazla 3 dosya ekleyebilirsiniz. PDF, JPG veya PNG biçiminde her dosya en fazla 10 MB olabilir.</small>
                  </label>
                  <div className="list" aria-live="polite">
                    {files[fileTopic].map((f, i) => (
                      <div key={`${f.name}-${f.size}`}>
                        <span>
                          {f.name} · {Math.ceil(f.size / 1024)} KB
                        </span>
                        <button
                          type="button"
                          aria-label={`${f.name} dosyasını kaldır`}
                          onClick={() => {
                            setFileError("");
                            setDraft((d) => ({ ...d, files: { ...d.files, [fileTopic]: d.files[fileTopic].filter((_, n) => n !== i) } }));
                          }}
                        >
                          Kaldır
                        </button>
                      </div>
                    ))}
                  </div>
                  <small className="fileErr" role="alert">
                    {fileError}
                  </small>
                </div>
              ) : null}
            </div>
            <input ref={trap} className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="legal">
              {kvkk ? (
                <Link href={routes.kvkk} target="_blank" rel="noopener">
                  KVKK Aydınlatma Metni ↗
                </Link>
              ) : null}
              <span>* Zorunlu alanlar</span>
            </div>
            <button className="btn" type="submit" id="send" disabled={state.status === "sending"}>
              {state.status === "sending" ? "Gönderiliyor…" : info.send}
            </button>
            {state.status === "error" ? (
              <small className="formErr" role="alert">
                {state.message}
              </small>
            ) : null}
            <button
              id="clean83"
              type="button"
              onClick={() => {
                if (!window.confirm("Tüm talep türlerindeki bilgiler ve dosya ekleri temizlensin mi?")) return;
                setDraft({ ...EMPTY, topic });
                setErrors({});
                setFileError("");
                setState({ status: "idle" });
                document.getElementById("who")?.focus();
              }}
            >
              Formu ve ekleri temizle
            </button>
          </>
        )}
      </form>
      <dialog ref={calcDialog} id="panel83" aria-labelledby="title83">
        <header>
          <i>BIWOOL · MİKTAR HESABI</i>
          <button id="close83" type="button" aria-label="Hesaplayıcıyı kapat" onClick={() => calcDialog.current?.close()}>
            ×
          </button>
        </header>
        <h2 id="title83">Levha ihtiyacınızı hesaplayın</h2>
        <p>Yalıtılacak yüzeylerin toplam alanını girin. Bir levha 0,60 m², bir koli 12 levhadır.</p>
        <form
          id="inner83"
          onSubmit={(e) => {
            e.preventDefault();
            if (!area || !result) return;
            setDraft((d) => ({ ...d, values: { ...d.values, amount: String(result.boards), unit: "levha" }, area: String(area).replace(".", ","), cut: panel.cut, calc: calcText(area, panel.cut) }));
            setErrors((x) => ({ ...x, amount: undefined }));
            track("calculator_apply", { kaynak: "form" });
            calcDialog.current?.close();
            document.getElementById("amount")?.focus({ preventScroll: true });
          }}
        >
          <label htmlFor="area83">Uygulama alanı (m²)</label>
          <input id="area83" inputMode="decimal" autoComplete="off" placeholder="Örneğin 7,20" aria-describedby="err83" aria-invalid={Boolean(panel.area.trim()) && !area} value={panel.area} onChange={(e) => setPanel((p) => ({ ...p, area: e.target.value }))} />
          <small role="alert" id="err83">
            {panel.area.trim() && !area ? AREA_ERROR : ""}
          </small>
          <fieldset>
            <legend>Kesim payı</legend>
            <div className="opts83">
              {CUTS.map((v) => (
                <label key={v}>
                  <input type="radio" name="pay83" value={v} checked={panel.cut === v} onChange={() => setPanel((p) => ({ ...p, cut: v }))} />
                  <span>{v ? `%${v}` : "Yok"}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="res83" aria-live="polite">
            <div className="nums83">
              <div>
                Gerekli miktar<b id="qty83">{result ? `${trNumber(result.boards)} levha` : "—"}</b>
              </div>
              <div>
                Tam koli karşılığı<b id="box83">{result ? `${trNumber(result.boxes)} koli` : "—"}</b>
              </div>
            </div>
            <small id="detail83">
              {result ? `Kesim payı dahil ${trNumber(result.total)} m² · ${trNumber(result.boxes)} kolide ${trNumber(result.boxes * PER_BOX)} levha` : "Kesim payı dahil alan burada görünür."}
            </small>
          </div>
          <p id="notice83">Yalnızca miktar ve birim güncellenir. Diğer bilgileriniz ve ekleriniz korunur.</p>
          <div className="act83">
            <button id="cancel83" type="button" onClick={() => calcDialog.current?.close()}>
              Vazgeç
            </button>
            <button className="btn" id="apply83" type="submit" disabled={!result}>
              {result ? `${trNumber(result.boards)} levhayı aktar` : "Forma aktar"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
