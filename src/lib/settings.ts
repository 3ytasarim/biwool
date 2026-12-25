import "server-only";
import { cache } from "react";
import type { SiteSetting } from "@prisma/client";
import { prisma, readOr } from "@/lib/db";

export type SiteSettings = SiteSetting;

const ADDRESS = "Orta Mahalle, Keban Sokak\nEgemen Sanayi Sitesi A Blok\nDükkân No. 16, Tuzla / İstanbul";

/** Onaylanan tasarımdaki bilgiler. Panelde ayar kaydedilene kadar bunlar kullanılır. */
const DEFAULT_SETTINGS: SiteSettings = {
  id: "site",
  companyName: "Biwool",
  logoUrl: null,
  faviconUrl: null,
  phone: "+90 552 573 64 59",
  // WhatsApp numarası ve e-katalog doğrulanınca panelden girilir; o zamana kadar sitede görünmez.
  whatsapp: null,
  whatsappMessage: "Merhabalar,\nSizden bilgi almak istiyorum.",
  email: "info@biwool.com",
  address: ADDRESS,
  mapsEmbedUrl: null,
  workingHours: null,
  instagramUrl: null,
  linkedinUrl: null,
  facebookUrl: null,
  twitterUrl: null,
  footerDescription: "2020’den beri İstanbul Tuzla’da şömine ısı odaları için alüminyum folyo kaplı taş yünü levhalar üretiyoruz.",
  defaultOgImage: null,
  catalogUrl: null,
  gaMeasurementId: null,
  updatedAt: new Date(0),
};

export const DEFAULT_OG_IMAGE = "/images/biwool-paylasim.jpg";

export const getSiteSettings = cache(
  async (): Promise<SiteSettings> => (await readOr(null, () => prisma.siteSetting.findUnique({ where: { id: "site" } }))) ?? DEFAULT_SETTINGS,
);

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Google Haritalar yol tarifi. */
export function directionsHref(address: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address.replace(/\n/g, ", "))}`;
}

/** wa.me bağlantısı; numara ve hazır mesaj Site ayarları'ndan gelir. */
export function whatsappHref(s: Pick<SiteSettings, "whatsapp" | "whatsappMessage">): string | null {
  const digits = s.whatsapp?.replace(/\D/g, "").replace(/^0(?=5\d{9}$)/, "90");
  if (!digits) return null;
  const text = s.whatsappMessage?.trim();
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function socialLinks(s: SiteSettings): { kind: "instagram" | "linkedin" | "facebook" | "twitter"; url: string; label: string }[] {
  const list = [
    { kind: "instagram" as const, url: s.instagramUrl, label: "Instagram" },
    { kind: "linkedin" as const, url: s.linkedinUrl, label: "LinkedIn" },
    { kind: "facebook" as const, url: s.facebookUrl, label: "Facebook" },
    { kind: "twitter" as const, url: s.twitterUrl, label: "Twitter" },
  ];
  return list.filter((x): x is typeof x & { url: string } => Boolean(x.url));
}
