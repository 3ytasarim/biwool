import type { Metadata } from "next";
import { Analytics } from "@/components/site/Analytics";
import { DEFAULT_LOGO, Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { JsonLd } from "@/components/site/JsonLd";
import { getPage } from "@/lib/content";
import { isGuideOpen } from "@/lib/queries";
import { getImageMeta } from "@/lib/seo/image-meta";
import { graph, organizationNode, websiteNode } from "@/lib/seo/json-ld";
import { getSiteSettings } from "@/lib/settings";
import "@/styles/site.css";
import "@/styles/ek.css";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  return s.faviconUrl ? { icons: { icon: s.faviconUrl, apple: s.faviconUrl } } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, legal, guideOpen] = await Promise.all([getSiteSettings(), getPage("legal"), isGuideOpen()]);
  const schemaLogo = s.logoUrl || "/icon.png";
  const meta = s.logoUrl ? await getImageMeta(s.logoUrl) : { width: 512, height: 512, type: "image/png" };
  return (
    <>
      <JsonLd data={graph(organizationNode(s, { url: schemaLogo, meta }), websiteNode(s))} />
      <a className="skip85" href="#main85">
        İçeriğe geç
      </a>
      <Header logo={s.logoUrl || DEFAULT_LOGO} name={s.companyName} catalogUrl={s.catalogUrl} guideOpen={guideOpen} />
      {children}
      <Footer s={s} legal={legal} guideOpen={guideOpen} />
      <Analytics id={s.gaMeasurementId} policy={Boolean(legal.cookiesText)} />
    </>
  );
}
