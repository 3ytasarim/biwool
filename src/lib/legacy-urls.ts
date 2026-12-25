import { routes } from "@/lib/routes";

/**
 * Eski WordPress sitesinin adresleri (kaynak: kaynak-site arşivi). Eşdeğeri olanlar tek adımda 301 ile yeni sayfaya gider;
 * tema demosundan kalan, karşılığı olmayan sayfalar 410 döner. Panelden eklenen yönlendirmeler bunlardan önce gelir.
 */
const MOVED: Record<string, string> = {
  "/home": routes.home,
  "/biwool-somine-tas-yunu": routes.product,
  "/test-raporlarin-onemi": routes.reports,
  "/tse-yangina_tepki_sinifi_a1": routes.reports,
  "/tse-urun-performans-raporu_v1": routes.reports,
  "/tse-urun-performans-raporu_v2": routes.reports,
  "/intertek-voc_test_raporu": routes.reports,
  "/intertek-rohs_test_raporu": routes.reports,
};

const GONE = /^\/(?:blog|services|portfolio|portfolio-cat|portfolio-tag|author|category|tag|feed|comments|home\/.+|demo-attachment-.+|20(?:18|19)\/\d{2})(?:\/|$)/;

/** `path` sondaki eğik çizgi olmadan verilir. */
export function legacyUrl(path: string): { to: string } | "gone" | null {
  if (Object.hasOwn(MOVED, path)) return { to: MOVED[path] };
  return GONE.test(path) ? "gone" : null;
}
