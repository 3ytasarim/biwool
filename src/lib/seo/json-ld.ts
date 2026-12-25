import "server-only";
import type { SiteSettings } from "@/lib/settings";
import { socialLinks } from "@/lib/settings";
import type { ImageMeta } from "./image-meta";
import { absoluteUrl, canonicalUrl, getSiteUrl, SITE_LANG, SITE_NAME } from "./site";

/**
 * Site genelinde birbirine @id ile bağlı JSON-LD grafiği:
 *   Organization (#organization) ← WebSite (#website).publisher
 *   WebSite ← WebPage.isPartOf;  WebPage → BreadcrumbList (#breadcrumb), primaryImage (#primaryimage), mainEntity
 *   BlogPosting.publisher → Organization
 * Organization ve WebSite TEK yerde (public layout) tanımlanır; sayfalar yalnızca {"@id"} ile referans verir.
 * Gerçek veri yoksa alan hiç yazılmaz: sahte fiyat, stok, puan, yorum ÜRETİLMEZ.
 */

type Node = Record<string, unknown>;

export const ids = {
  organization: () => `${getSiteUrl()}/#organization`,
  website: () => `${getSiteUrl()}/#website`,
  logo: () => `${getSiteUrl()}/#logo`,
  webpage: (path: string) => `${canonicalUrl(path)}#webpage`,
  breadcrumb: (path: string) => `${canonicalUrl(path)}#breadcrumb`,
  primaryImage: (path: string) => `${canonicalUrl(path)}#primaryimage`,
  article: (path: string) => `${canonicalUrl(path)}#article`,
  list: (path: string) => `${canonicalUrl(path)}#list`,
  product: (path: string) => `${canonicalUrl(path)}#product`,
};

export function graph(...nodes: (Node | null | undefined | false)[]): Node {
  return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}

/** <script type="application/ld+json"> için güvenli serileştirme: "<" kaçışlanır → "</script>" enjeksiyonu olmaz. */
export function serializeJsonLd(data: unknown): string {
  const BS = "\\";
  const LS = String.fromCharCode(0x2028);
  const PS = String.fromCharCode(0x2029);
  return JSON.stringify(data)
    .split("<").join(BS + "u003c")
    .split(LS).join(BS + "u2028")
    .split(PS).join(BS + "u2029");
}

/** Firma konumu (Tuzla üretim tesisi). */
const LOCALITY = { locality: "Tuzla", region: "İstanbul", country: "TR" } as const;
/** Yerel numara (0554 …) → E.164 (+90554…): arama motorları ve haritalar uluslararası biçimi tercih eder. */
const intlPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.startsWith("90") ? `+${d}` : d.startsWith("0") ? `+90${d.slice(1)}` : p;
};
/** Adresin sonundaki 5 haneli posta kodu (ör. "… İstanbul 34956"). */
const postalCodeOf = (a: string) => a.match(/\b(\d{5})\s*$/)?.[1];
export function organizationNode(s: SiteSettings, logo?: { url: string; meta: ImageMeta | null }): Node {
  const site = getSiteUrl();
  const sameAs = socialLinks(s).map((x) => x.url);
  return {
    "@type": "Organization",
    "@id": ids.organization(),
    name: s.companyName || SITE_NAME,
    url: `${site}/`,
    ...(logo
      ? {
          logo: {
            "@type": "ImageObject",
            "@id": ids.logo(),
            url: absoluteUrl(logo.url),
            contentUrl: absoluteUrl(logo.url),
            ...(logo.meta ? { width: logo.meta.width, height: logo.meta.height } : {}),
          },
          image: absoluteUrl(logo.url),
        }
      : {}),
    ...(s.footerDescription ? { description: s.footerDescription } : {}),
    ...(s.email ? { email: s.email } : {}),
    ...(s.phone ? { telephone: intlPhone(s.phone) } : {}),
    address: {
      "@type": "PostalAddress",
      ...(s.address ? { streetAddress: s.address.replace(/\n/g, ", ").replace(/[\s,]*Tuzla\s*\/\s*İ?[Ii]?stanbul\s*$/iu, "") } : {}),
      ...(s.address && postalCodeOf(s.address) ? { postalCode: postalCodeOf(s.address) } : {}),
      addressLocality: LOCALITY.locality,
      addressRegion: LOCALITY.region,
      addressCountry: LOCALITY.country,
    },
    ...(s.phone || s.email
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer service",
            availableLanguage: ["Turkish"],
            ...(s.phone ? { telephone: intlPhone(s.phone) } : {}),
            ...(s.email ? { email: s.email } : {}),
          },
        }
      : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteNode(s: SiteSettings): Node {
  return {
    "@type": "WebSite",
    "@id": ids.website(),
    url: `${getSiteUrl()}/`,
    name: s.companyName || SITE_NAME,
    inLanguage: SITE_LANG,
    publisher: { "@id": ids.organization() },
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbNode(path: string, crumbs: Crumb[]): Node {
  return {
    "@type": "BreadcrumbList",
    "@id": ids.breadcrumb(path),
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: canonicalUrl(c.path),
    })),
  };
}

export function itemListNode(path: string, items: Crumb[]): Node {
  return {
    "@type": "ItemList",
    "@id": ids.list(path),
    itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: absoluteUrl(x.path) })),
  };
}

/** Ürün ölçüleri sayfadaki tablodan gelir. Fiyat, stok, yorum ve puan yoktur; teyitsiz teknik değer eklenmez. */
export function productNode(path: string, p: { name: string; description: string; image?: string; specs: { title: string; text: string }[] }): Node {
  return {
    "@type": "Product",
    "@id": ids.product(path),
    name: p.name,
    description: p.description,
    url: canonicalUrl(path),
    ...(p.image ? { image: absoluteUrl(p.image) } : {}),
    brand: { "@type": "Brand", name: SITE_NAME },
    manufacturer: { "@id": ids.organization() },
    additionalProperty: p.specs.map((s) => ({ "@type": "PropertyValue", name: s.title, value: s.text })),
  };
}

export function imageNode(path: string, image: { url: string; alt?: string | null; meta?: ImageMeta | null }): Node {
  const url = absoluteUrl(image.url);
  return {
    "@type": "ImageObject",
    "@id": ids.primaryImage(path),
    url,
    contentUrl: url,
    inLanguage: SITE_LANG,
    ...(image.alt ? { caption: image.alt } : {}),
    ...(image.meta ? { width: image.meta.width, height: image.meta.height, encodingFormat: image.meta.type } : {}),
  };
}

export function webPageNode(input: {
  path: string;
  name: string;
  description?: string;
  type?: "WebPage" | "CollectionPage" | "AboutPage" | "ContactPage" | "ItemPage";
  hasBreadcrumb?: boolean;
  hasPrimaryImage?: boolean;
  mainEntityId?: string;
  aboutId?: string;
  datePublished?: Date | null;
  dateModified?: Date | null;
}): Node {
  return {
    "@type": input.type ?? "WebPage",
    "@id": ids.webpage(input.path),
    url: canonicalUrl(input.path),
    name: input.name,
    ...(input.description ? { description: input.description } : {}),
    inLanguage: SITE_LANG,
    isPartOf: { "@id": ids.website() },
    ...(input.hasBreadcrumb ? { breadcrumb: { "@id": ids.breadcrumb(input.path) } } : {}),
    ...(input.hasPrimaryImage ? { primaryImageOfPage: { "@id": ids.primaryImage(input.path) } } : {}),
    ...(input.aboutId ? { about: { "@id": input.aboutId } } : {}),
    ...(input.mainEntityId ? { mainEntity: { "@id": input.mainEntityId } } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished.toISOString() } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified.toISOString() } : {}),
  };
}

export function articleNode(input: {
  path: string;
  headline: string;
  description: string;
  image?: string | null;
  authorName?: string | null;
  datePublished?: Date | null;
  dateModified: Date;
  keywords?: string[];
  wordCount?: number;
}): Node {
  return {
    "@type": "BlogPosting",
    "@id": ids.article(input.path),
    headline: input.headline.slice(0, 110),
    description: input.description,
    url: canonicalUrl(input.path),
    inLanguage: SITE_LANG,
    mainEntityOfPage: { "@id": ids.webpage(input.path) },
    isPartOf: { "@id": ids.website() },
    ...(input.image ? { image: { "@id": ids.primaryImage(input.path) } } : {}),
    // Yazar adı girilmişse kişi; boşsa ya da marka adıyla başlıyorsa ("Biwool") kurum (uydurma yazar yok).
    author:
      input.authorName && !input.authorName.trim().toLocaleLowerCase("tr").startsWith(SITE_NAME.toLocaleLowerCase("tr"))
        ? { "@type": "Person", name: input.authorName }
        : { "@id": ids.organization() },
    publisher: { "@id": ids.organization() },
    ...(input.datePublished ? { datePublished: input.datePublished.toISOString() } : {}),
    dateModified: input.dateModified.toISOString(),
    ...(input.keywords?.length ? { keywords: input.keywords.join(", ") } : {}),
    ...(input.wordCount ? { wordCount: input.wordCount } : {}),
  };
}

/** Sayfadaki görünür SSS'ler için FAQPage (yalnızca sayfada gerçekten gösterilen soru/cevaplar verilir). */
export function faqNode(path: string, items: { q: string; a: string }[]): Node | null {
  const list = items.filter((i) => i.q.trim() && i.a.trim());
  if (!list.length) return null;
  return {
    "@type": "FAQPage",
    "@id": `${canonicalUrl(path)}#faq`,
    mainEntity: list.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
}
