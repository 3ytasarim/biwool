import type { MetadataRoute } from "next";
import { prisma, readOr } from "@/lib/db";
import { getPage } from "@/lib/content";
import { isGuideOpen, publishedWhere } from "@/lib/queries";
import { routes } from "@/lib/routes";
import { absoluteUrl, canonicalUrl } from "@/lib/seo/site";
import { STATIC_PAGE_KEYS, STATIC_PAGES } from "@/lib/seo/static-pages";

export const revalidate = 3600;

/** Yayındaki sayfalar. lastModified yalnızca panelde gerçekten güncellenen kayıtlardan gelir; bilinmiyorsa yazılmaz. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, seo, contents] = await Promise.all([
    readOr([], () => prisma.blogPost.findMany({ where: { ...publishedWhere(), noIndex: false }, orderBy: { publishedAt: "desc" }, select: { slug: true, updatedAt: true, coverImage: true } })),
    readOr([], () => prisma.seoPage.findMany({ select: { key: true, robotsIndex: true, updatedAt: true } })),
    readOr([], () => prisma.pageContent.findMany({ select: { key: true, updatedAt: true } })),
  ]);
  const guideOpen = await isGuideOpen();
  const legal = await getPage("legal");
  const legalPages = [
    [routes.kvkk, legal.kvkkText],
    [routes.privacy, legal.privacyText],
    [routes.cookies, legal.cookiesText],
  ].flatMap(([path, text]) => (text ? [{ url: canonicalUrl(path) }] : []));
  const contentKey: Record<string, string> = { home: "home", hakkimizda: "about", urun: "product", blog: "guide", "test-raporlari": "reports", iletisim: "contact" };
  const pages = STATIC_PAGE_KEYS.flatMap((key) => {
    const row = seo.find((s) => s.key === key);
    if ((row && !row.robotsIndex) || (key === "blog" && !guideOpen)) return [];
    const dates = [row?.updatedAt, contents.find((c) => c.key === contentKey[key])?.updatedAt, ...(key === "blog" ? posts.map((p) => p.updatedAt) : [])].filter((d): d is Date => Boolean(d));
    return [{ url: canonicalUrl(STATIC_PAGES[key].path), ...(dates.length ? { lastModified: new Date(Math.max(...dates.map(Number))) } : {}) }];
  });
  return [...pages, ...legalPages, ...posts.map((p) => ({ url: canonicalUrl(routes.post(p.slug)), lastModified: p.updatedAt, ...(p.coverImage ? { images: [absoluteUrl(p.coverImage)] } : {}) }))];
}
