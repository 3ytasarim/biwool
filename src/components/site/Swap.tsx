"use client";

import { useRef, useState } from "react";

function Choices({ labels, value, onChange }: { labels: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <div className="choices">
      {labels.map((l, i) => (
        <button key={l} type="button" aria-pressed={i === value} onClick={() => onChange(i)}>
          {l}
        </button>
      ))}
    </div>
  );
}

/** Seçili olmayan görsel DOM'da kalır ama yer kaplamaz (geçişte yeniden yüklenmez). */
const Views = ({ views, value }: { views: React.ReactNode[]; value: number }) =>
  views.map((v, i) => (
    <span key={i} style={{ display: i === value ? "contents" : "none" }}>
      {v}
    </span>
  ));

/** Ürün görünümü / kenar detayı. */
export function Viewer({ views, labels }: { views: React.ReactNode[]; labels: string[] }) {
  const [value, setValue] = useState(0);
  return (
    <div className="viewer">
      <Views views={views} value={value} />
      <Choices labels={labels} value={value} onChange={setValue} />
    </div>
  );
}

/** Kaplama öncesi / tamamlanmış şömine: düğmeler metin sütununda, görsel karşı sütunda. */
export function BeforeAfter({ views, labels, text, link, note }: { views: React.ReactNode[]; labels: string[]; text: React.ReactNode; link: React.ReactNode; note: string }) {
  const [value, setValue] = useState(0);
  return (
    <div className="wrap duo">
      <div>
        {text}
        <Choices labels={labels} value={value} onChange={setValue} />
        {link}
      </div>
      <div className="scene">
        <Views views={views} value={value} />
        {note ? <small>{note}</small> : null}
      </div>
    </div>
  );
}

/** Kesit görseli; tıklanınca büyük açılır. */
export function ZoomCut({ children, large }: { children: React.ReactNode; large: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  return (
    <>
      <button
        id="zoomCut"
        type="button"
        aria-label="Temsili kesiti büyüt"
        aria-haspopup="dialog"
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
      >
        {children}
        <span>⊕ &nbsp; Kesiti büyüt</span>
      </button>
      <dialog ref={dialog} id="cutDialog" aria-label="Temsili levha kesiti" onClick={() => dialog.current?.close()}>
        <button type="button" aria-label="Kapat">
          ×
        </button>
        {opened ? large : null}
      </dialog>
    </>
  );
}
