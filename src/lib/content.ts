import "server-only";
import { cache } from "react";
import { DEFAULTS, type PageData, type PageKey } from "@/content/pages";
import { readOr, prisma } from "@/lib/db";

/** Sayfa içeriği: panelde kaydedilen alanlar varsayılanların üzerine yazılır (sonradan eklenen alanlar varsayılanla gelir). */
export const getPage = cache(async <K extends PageKey>(key: K): Promise<PageData<K>> => {
  const row = await readOr(null, () => prisma.pageContent.findUnique({ where: { key } }));
  const base = DEFAULTS[key] as Record<string, unknown>;
  const saved = (row?.data ?? {}) as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(base).map(([k, def]) => [k, k in saved && Array.isArray(saved[k]) === Array.isArray(def) ? saved[k] : def]),
  ) as PageData<K>;
});
