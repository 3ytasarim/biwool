import "server-only";
import { routes } from "@/lib/routes";
import { htmlToText } from "@/lib/sanitize";
import { storedJsonLd } from "@/lib/admin/json-ld-field";
import { getImageMeta } from "@/lib/seo/image-meta";
import { articleNode, breadcrumbNode, graph, ids, imageNode, webPageNode, type Crumb } from "@/lib/seo/json-ld";
import { deriveDescription } from "@/lib/seo/metadata";
import { canonicalUrl } from "@/lib/seo/site";

type Node = Record<string, unknown>;

/**
 * Blog yazılarının otomatik schema düğümleri. Hem sitede hem panelde ("mevcut schema"
 * önizlemesi) aynı fonksiyon kullanılır; böylece müşteri gerçekte basılan kodu görüp düzenleyebilir.
 * Kurum (Organization) ve WebSite site genelinde ayrıca basılır; burada yoktur.
 */

export type PostSchemaInput = {
  slug: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  metaDescription: string | null;
  coverImage: string | null;
  coverImageAlt: string | null;
  author: string | null;
  publishedAt: Date | null;
  updatedAt: Date;
  tags: { name: string }[];
};

export async function postSchemaNodes(post: PostSchemaInput): Promise<Node[]> {
  const path = routes.post(post.slug);
  const crumbs: Crumb[] = [
    { name: "Ana Sayfa", path: "/" },
    { name: "İzolasyon Rehberi", path: routes.guide },
    { name: post.title, path },
  ];
  const text = htmlToText(post.content);
  const description = post.metaDescription || deriveDescription(post.excerpt, post.content);
  const coverMeta = post.coverImage ? await getImageMeta(post.coverImage) : null;
  return [
    post.coverImage ? imageNode(path, { url: post.coverImage, alt: post.coverImageAlt || post.title, meta: coverMeta }) : null,
    webPageNode({
      path,
      name: post.title,
      description,
      hasBreadcrumb: true,
      hasPrimaryImage: Boolean(post.coverImage),
      mainEntityId: ids.article(path),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
    }),
    breadcrumbNode(path, crumbs),
    articleNode({
      path,
      headline: post.title,
      description,
      image: post.coverImage,
      authorName: post.author,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      keywords: post.tags.map((t) => t.name),
      wordCount: text ? text.split(/\s+/).length : undefined,
    }),
  ].filter((n): n is Node => Boolean(n));
}

const typesOf = (n: Node) => [n["@type"]].flat().filter((t): t is string => typeof t === "string");
const flatten = (nodes: Node[]): Node[] => nodes.flatMap((n) => (Array.isArray(n["@graph"]) ? flatten(n["@graph"] as Node[]) : [n]));

/** Sayfa düğümünün alt türleri aynı düğüm sayılır: panelde WebPage varsa otomatik CollectionPage/ItemPage basılmaz. */
const PAGE_TYPES = new Set(["WebPage", "CollectionPage", "ItemPage", "AboutPage", "ContactPage"]);
const kindsOf = (n: Node) => typesOf(n).map((t) => (PAGE_TYPES.has(t) ? "WebPage" : t));

/** Düğümün @id'si sitenin başka bir sayfasını mı gösteriyor? (@id yoksa veya kendi sayfasıysa hayır.) */
function belongsElsewhere(n: Node, path: string): boolean {
  const id = typeof n["@id"] === "string" ? n["@id"] : "";
  if (!id || id.startsWith("#")) return false;
  try {
    return canonicalUrl(id) !== canonicalUrl(path);
  } catch {
    return false;
  }
}

/**
 * Otomatik düğümler + panelden girilen kod. Panel kodunda bulunan bir tür (ör. FAQPage) otomatik
 * karşılığının yerine geçer; olmayan türler otomatik kalır; yeni türler (HowTo vb.) eklenir.
 * Böylece hiçbir tür iki kez basılmaz. Sonuç tek bir @graph.
 *
 * `onlyForPath`: tek ürünlü kategorinin kaydı hem kategori hem ürün adresinde okunur; ürün sayfasında @id'si
 * başka sayfayı gösteren düğümler atlanır.
 */
export function mergeSchema(auto: (Node | null | undefined)[], stored: string | null | undefined, onlyForPath?: string): Node {
  const custom = flatten(storedJsonLd(stored)).map((n) => Object.fromEntries(Object.entries(n).filter(([k]) => k !== "@context"))).filter((n) => !onlyForPath || !belongsElsewhere(n, onlyForPath));
  const overridden = new Set(custom.flatMap(kindsOf));
  return graph(...auto.filter((n): n is Node => Boolean(n)).filter((n) => !kindsOf(n).some((t) => overridden.has(t))), ...custom);
}

/** Panel önizlemesi: düzenlemeye hazır, girintili JSON-LD (script etiketiyle). */
export function schemaPreview(auto: Node[]): string {
  return `<script type="application/ld+json">\n${JSON.stringify(graph(...auto), null, 2)}\n</script>`;
}
