"use server";

import { z } from "zod";
import { isUniqueViolation } from "@/lib/admin/form";
import { boardsFor, CUTS, parseArea, trNumber } from "@/lib/board";
import { getPage } from "@/lib/content";
import { hasDatabase, prisma } from "@/lib/db";
import { activeDocs } from "@/lib/docs";
import { isFormRateLimited } from "@/lib/rate-limit";
import { removeRequestFiles, type RequestFile, RequestFileError, saveRequestFiles } from "@/lib/request-files";
import { getIpHash } from "@/lib/request-meta";
import { docOptions, OTHER_DOC, type RequestErrors, UNITS, validateRequest } from "@/lib/request-rules";
import { routes } from "@/lib/routes";

export type RequestResult = { ok: true; repeated?: boolean } | { ok: false; message: string; errors?: RequestErrors };

const field = (max: number) => z.string().trim().max(max, `En fazla ${max} karakter yazın.`);
const schema = z.object({
  key: z.string().regex(/^[0-9a-f-]{36}$/),
  topic: z.enum(["f", "t", "d", "g"]),
  who: field(120),
  firm: field(160),
  phone: field(40),
  email: field(160),
  city: field(80),
  amount: field(20),
  unit: z.enum(["", ...UNITS]),
  tech: field(60),
  doc: field(60),
  docName: field(160),
  msg: field(3000),
  alan: field(20),
  pay: field(3),
});
const TYPES = { f: "QUOTE", t: "TECHNICAL", d: "DOCUMENT", g: "CONTACT" } as const;
const MIN_FILL_MS = 2500;
const FAILED = "Talebiniz gönderilemedi. Bilgilerinizi kontrol edip tekrar deneyin veya bizi arayın.";
const CHECK = "Lütfen işaretli alanları kontrol edin.";

/** Hesaplayıcıdan gelen miktar sunucuda yeniden hesaplanır; tarayıcının gönderdiği adet kullanılmaz. */
function quantityOf(v: { amount: string; unit: string; alan: string; pay: string }): string | null {
  const area = parseArea(v.alan);
  const cut = Number(v.pay);
  if (area && (CUTS as readonly number[]).includes(cut)) return `${trNumber(boardsFor(area, cut).boards)} levha (${trNumber(area)} m² · %${cut} kesim payı)`;
  return v.amount ? `${v.amount} ${v.unit}` : null;
}

/**
 * İletişim formu. Talep kalıcı kayda alınmadan başarı dönmez. Aynı gönderim (key) tekrarlanırsa tek kayıt kalır.
 * Kötüye kullanım koruması: gizli alan, insan hızının altında gönderim, IP özeti başına saatlik sınır.
 */
export async function submitRequest(formData: FormData): Promise<RequestResult> {
  const startedAt = Number(formData.get("startedAt"));
  if (String(formData.get("website") ?? "") !== "" || !startedAt || Date.now() - startedAt < MIN_FILL_MS || !hasDatabase) return { ok: false, message: FAILED };

  const parsed = schema.safeParse(Object.fromEntries(Object.keys(schema.shape).map((k) => [k, String(formData.get(k) ?? "")])));
  if (!parsed.success) return { ok: false, message: CHECK, errors: Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])) };
  const { topic, key, alan, pay, ...v } = parsed.data;

  let files: RequestFile[] = [];
  try {
    const docs = docOptions(activeDocs(await getPage("reports")));
    const errors = validateRequest(topic, v, docs);
    if (Object.keys(errors).length) return { ok: false, message: CHECK, errors };
    if (await prisma.contactRequest.findUnique({ where: { submissionKey: key }, select: { id: true } })) return { ok: true, repeated: true };
    const ipHash = await getIpHash();
    if (await isFormRateLimited(ipHash)) return { ok: false, message: "Kısa sürede çok fazla talep gönderildi. Lütfen daha sonra tekrar deneyin veya bizi arayın." };
    // Seçilen konuda görünmeyen alanlar ve ekler kayda girmez.
    if (topic === "f" || topic === "t") files = await saveRequestFiles(formData.getAll("files").filter((f): f is File => f instanceof File));
    const docTitle = docs.find((d) => d.key === v.doc)?.title ?? null;
    await prisma.contactRequest.create({
      data: {
        type: TYPES[topic],
        name: v.who,
        email: v.email || null,
        phone: v.phone || null,
        company: v.firm || null,
        city: (topic === "f" && v.city) || null,
        quantity: topic === "f" ? quantityOf({ ...v, alan, pay }) : null,
        subject: topic === "t" ? v.tech : topic === "d" ? (v.doc === OTHER_DOC && v.docName ? `${docTitle}: ${v.docName}` : docTitle) : null,
        message: v.msg,
        files: files.length ? files : undefined,
        submissionKey: key,
        sourcePath: routes.contact,
        ipHash,
      },
    });
  } catch (e) {
    await removeRequestFiles(files);
    if (e instanceof RequestFileError) return { ok: false, message: e.message };
    if (isUniqueViolation(e)) return { ok: true, repeated: true }; // aynı anda gelen ikinci istek
    // Kişisel veri günlüğe yazılmasın: yalnızca hata türü ve kodu.
    console.error("Form kaydedilemedi:", (e as Error)?.name, (e as { code?: string })?.code);
    return { ok: false, message: FAILED };
  }
  return { ok: true };
}
