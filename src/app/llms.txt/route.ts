import { getPage } from "@/lib/content";
import { plain } from "@/components/site/Text";
import { getPosts } from "@/lib/queries";
import { navItems, routes } from "@/lib/routes";
import { canonicalUrl } from "@/lib/seo/site";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 3600;

/** llms.txt — AI asistanları için sitenin özeti; yalnızca sitede yayında olan metinler. */
export async function GET() {
  const [s, home, product, posts] = await Promise.all([getSiteSettings(), getPage("home"), getPage("product"), getPosts()]);
  const lines = [
    `# ${s.companyName}`,
    "",
    ...(s.footerDescription ? [`> ${s.footerDescription}`, ""] : []),
    "## Sayfalar",
    ...navItems(posts.length > 0).map((n) => `- [${n.label}](${canonicalUrl(n.href)})`),
    "",
    `## ${product.title.replace(/\n/g, " ")}`,
    product.text,
    "",
    ...[...product.board, ...product.pack].map((x) => `- ${x.title}: ${x.text}`),
    "",
    "## Sık sorulan sorular",
    ...[...product.faq, ...home.faq].flatMap((f) => [`### ${f.title}`, plain(f.text), ""]),
    ...(posts.length ? ["## İzolasyon rehberi", ...posts.map((p) => `- [${p.title}](${canonicalUrl(routes.post(p.slug))})`), ""] : []),
    "## İletişim",
    ...[s.address?.replace(/\n/g, ", "), s.phone, s.email].filter(Boolean).map((x) => `- ${x}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
