import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/** İletişim formu ekleri. Herkese açık /uploads'un DIŞINDA tutulur; yalnızca panelden açılır. */
const ROOT = path.resolve(/*turbopackIgnore: true*/ process.env.REQUEST_FILES_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "talepler"));

export type RequestFile = { key: string; name: string; size: number; type: string };

export const MAX_FILES = 3;
export const MAX_FILE_BYTES = 10_000_000;

const KINDS: { ext: RegExp; type: string; save: string; magic: number[] }[] = [
  { ext: /\.pdf$/i, type: "application/pdf", save: "pdf", magic: [0x25, 0x50, 0x44, 0x46, 0x2d] },
  { ext: /\.jpe?g$/i, type: "image/jpeg", save: "jpg", magic: [0xff, 0xd8, 0xff] },
  { ext: /\.png$/i, type: "image/png", save: "png", magic: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
];

export class RequestFileError extends Error {}
const REJECTED = "Bu dosya eklenemedi. Boyutunu ve dosya türünü kontrol edin.";

const KEY = /^\d{4}-\d{2}\/[0-9a-f]{32}\.(pdf|jpg|png)$/;
function fullPath(key: string): string {
  if (!KEY.test(key)) throw new Error("Geçersiz dosya yolu.");
  return path.join(/*turbopackIgnore: true*/ ROOT, key);
}

/** Uzantı ve dosya içeriğinin imzası birlikte doğrulanır; hiçbiri geçmeden diske yazılmaz. */
export async function saveRequestFiles(files: File[]): Promise<RequestFile[]> {
  if (files.length > MAX_FILES) throw new RequestFileError("En fazla 3 dosya ekleyebilirsiniz.");
  if (new Set(files.map((f) => `${f.name}|${f.size}`)).size < files.length) throw new RequestFileError("Aynı dosya iki kez eklenmiş.");
  const checked = await Promise.all(
    files.map(async (f) => {
      if (f.size > MAX_FILE_BYTES) throw new RequestFileError(REJECTED);
      const data = Buffer.from(await f.arrayBuffer());
      const kind = KINDS.find((k) => k.ext.test(f.name) && data.subarray(0, k.magic.length).equals(Buffer.from(k.magic)));
      if (!kind) throw new RequestFileError(REJECTED);
      const key = `${new Date().toISOString().slice(0, 7)}/${randomBytes(16).toString("hex")}.${kind.save}`;
      return { data, meta: { key, name: f.name.replace(/[\u0000-\u001f/\\]/g, "").slice(-150), size: f.size, type: kind.type } };
    }),
  );
  const saved: RequestFile[] = [];
  try {
    for (const { data, meta } of checked) {
      const full = fullPath(meta.key);
      await mkdir(path.dirname(full), { recursive: true });
      await writeFile(full, data, { flag: "wx" });
      saved.push(meta);
    }
  } catch (e) {
    await removeRequestFiles(saved);
    throw e;
  }
  return saved;
}

export async function removeRequestFiles(files: RequestFile[]) {
  await Promise.all(files.map((f) => unlink(fullPath(f.key)).catch(() => {})));
}

export const readRequestFile = (key: string) => readFile(fullPath(key)).catch(() => null);

/** Json sütunundaki ek listesi. */
export function filesOf(value: unknown): RequestFile[] {
  return Array.isArray(value) ? value.filter((f): f is RequestFile => typeof f?.key === "string" && KEY.test(f.key) && typeof f.name === "string") : [];
}
