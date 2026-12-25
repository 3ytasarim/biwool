"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { DOC_KEYS, DOC_RECORD, isPageKey, PAGE_FORMS } from "@/content/pages";
import { fail, jsonArray, optionalImage, optionalUrl, zodErrors, type ActionState } from "@/lib/admin/form";
import { revalidateSite } from "@/lib/admin/revalidate";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";

const itemsSchema = jsonArray(z.object({ title: z.string().trim().max(300), text: z.string().trim().max(10_000) }));

/** Formu PAGE_FORMS tanımına göre okur; tanımda olmayan alanlar yok sayılır. Boş metin, o bölümü gizler. */
export async function savePage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const key = String(formData.get("key") ?? "");
  if (!isPageKey(key)) return fail("Geçersiz sayfa.");
  const get = (name: string) => String(formData.get(name) ?? "").replace(/\r\n/g, "\n").trim();

  const shape: Record<string, z.ZodType> = {};
  const raw: Record<string, unknown> = {};
  for (const f of PAGE_FORMS[key].sections.flatMap((s) => s.fields)) {
    raw[f.key] = get(f.key);
      shape[f.key] = f.type === "items" ? itemsSchema.transform((rows) => rows.filter((r) => r.title || r.text)) : f.type === "image" || f.type === "pdf" ? optionalImage.transform((v) => v ?? "") : f.type === "url" ? optionalUrl.transform((v) => v ?? "") : f.type === "select" ? z.enum(f.options.map((o) => o.value) as [string, ...string[]]) : z.string().max(f.type === "text" ? 300 : 20_000, "Metin çok uzun.");
      if (f.type === "image") {
        raw[f.altKey] = get(f.altKey);
        shape[f.altKey] = z.string().max(250);
      }
  }
  const parsed = z.object(shape).safeParse(raw);
  if (!parsed.success) return zodErrors(parsed.error);
  if ("title" in parsed.data && !parsed.data.title) return fail("Başlık boş olamaz.", { title: "Başlık zorunlu." });

  const data = parsed.data as Record<string, string | { title: string }[]>;
  if (key === "reports") {
    // Kaydı eksik belge yayımlanamaz.
    const missing: Record<string, string> = {};
    for (const k of DOC_KEYS) {
      if (!data[`${k}Status`]) continue;
      for (const [f, label] of Object.entries(DOC_RECORD)) if (!data[k + f]) missing[k + f] = `${label} yazın veya belgeyi taslağa alın.`;
      if (data[`${k}Status`] === "acik" && !data[`${k}File`]) missing[`${k}File`] = "Açık erişim için PDF seçin.";
    }
    if (Object.keys(missing).length) return fail("Yayımlanacak belgenin bilgileri eksik.", missing);
  }
  await prisma.pageContent.upsert({ where: { key }, create: { key, data }, update: { data } });
  revalidateSite();
  redirect(`/admin/sayfalar/${key}?kaydedildi=1`);
}
