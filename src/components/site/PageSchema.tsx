import { breadcrumbNode, type Crumb, faqNode, graph, ids, imageNode, itemListNode, webPageNode } from "@/lib/seo/json-ld";
import { getImageMeta } from "@/lib/seo/image-meta";
import { STATIC_PAGES, type StaticPageKey } from "@/lib/seo/static-pages";
import type { Item } from "@/content/pages";
import { JsonLd } from "./JsonLd";
import { plain } from "./Text";

/** Sabit sayfaların JSON-LD'si: sayfa + konum yolu + (varsa) ana görsel. */
export async function PageSchema({ page, name, type, image, faq, list, mainEntity }: { page: StaticPageKey; name: string; type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage"; image?: { url: string; alt: string }; faq?: Item[]; /** Sayfada listelenen, gerçekten erişilebilen kayıtlar. */ list?: Crumb[]; mainEntity?: Record<string, unknown> }) {
  const { path, defaults } = STATIC_PAGES[page];
  return (
    <JsonLd
      data={graph(
        image ? imageNode(path, { ...image, meta: await getImageMeta(image.url) }) : null,
        webPageNode({ path, name, description: defaults.description, type, hasBreadcrumb: path !== "/", hasPrimaryImage: Boolean(image), aboutId: type === "AboutPage" || type === "ContactPage" ? ids.organization() : undefined, mainEntityId: (mainEntity?.["@id"] as string | undefined) ?? (list?.length ? ids.list(path) : undefined) }),
        mainEntity,
        list?.length ? itemListNode(path, list) : null,
        path === "/" ? null : breadcrumbNode(path, [{ name: "Ana Sayfa", path: "/" }, { name: STATIC_PAGES[page].label, path }]),
        faq ? faqNode(path, faq.map((f) => ({ q: f.title, a: plain(f.text) }))) : null,
      )}
    />
  );
}
