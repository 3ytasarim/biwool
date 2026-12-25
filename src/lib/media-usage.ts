import "server-only";
import { prisma } from "@/lib/db";
import { isPageKey, PAGE_FORMS } from "@/content/pages";

/** Görselin kullanıldığı yerler (kullanımdaki görsel silinemez). */
export async function findMediaUsage(url: string): Promise<string[]> {
  const [posts, settings, seo, pages] = await Promise.all([
    prisma.blogPost.count({ where: { OR: [{ coverImage: url }, { ogImage: url }, { content: { contains: url } }] } }),
    prisma.siteSetting.count({ where: { OR: [{ logoUrl: url }, { faviconUrl: url }, { defaultOgImage: url }] } }),
    prisma.seoPage.count({ where: { ogImage: url } }),
    prisma.pageContent.findMany(),
  ]);
  const out: string[] = [];
  if (posts) out.push(`${posts} blog yazısında`);
  if (settings) out.push("site ayarlarında");
  if (seo) out.push(`${seo} SEO sayfasında`);
  for (const p of pages) if (isPageKey(p.key) && JSON.stringify(p.data).includes(JSON.stringify(url))) out.push(`“${PAGE_FORMS[p.key].label}” sayfasında`);
  return out;
}
