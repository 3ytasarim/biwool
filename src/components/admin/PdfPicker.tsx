"use client";

import { useState } from "react";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { uploadDocumentAction } from "@/app/admin/(panel)/medya/actions";
import { useMarkDirty } from "./AdminForm";

/** Tek PDF alanı (E-Katalog). Değer gizli input'ta adres olarak tutulur. */
export function PdfPicker({ name, label, defaultValue, title, hint }: { name: string; label: string; defaultValue: string | null; title: string; hint?: string }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const markDirty = useMarkDirty();
  const change = (v: string) => {
    setUrl(v);
    markDirty();
  };

  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.set("file", file);
    fd.set("title", title);
    const res = await uploadDocumentAction(fd).catch(() => ({ ok: false as const, error: "Dosya yüklenemedi." }));
    setBusy(false);
    if (res.ok) change(res.data.url);
    else setError(res.error);
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-neutral-800">{label}</p>
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-wrap items-center gap-2">
        {url ? (
          <a href={url} target="_blank" rel="noopener" className="inline-flex min-h-10 min-w-0 items-center gap-2 text-sm underline">
            <FileText aria-hidden="true" className="h-4 w-4 shrink-0" /> <span className="truncate">{url.split("/").pop()}</span>
          </a>
        ) : (
          <span className="text-sm text-neutral-500">Dosya yok</span>
        )}
        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-neutral-300 bg-white px-3 text-sm focus-within:border-ink hover:border-ink">
          {busy ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : <Upload aria-hidden="true" className="h-4 w-4" />} PDF yükle
          <input type="file" accept="application/pdf" className="sr-only" disabled={busy} onChange={(e) => upload(e.target.files?.[0]).then(() => (e.target.value = ""))} />
        </label>
        {url ? (
          <button type="button" onClick={() => change("")} className="inline-flex min-h-10 items-center gap-1.5 px-3 text-sm text-red-700 hover:bg-red-50">
            <Trash2 aria-hidden="true" className="h-4 w-4" /> Kaldır
          </button>
        ) : null}
      </div>
      {hint ? <p className="mt-1.5 text-xs text-neutral-500">{hint}</p> : null}
      {error ? <p className="mt-1.5 text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
