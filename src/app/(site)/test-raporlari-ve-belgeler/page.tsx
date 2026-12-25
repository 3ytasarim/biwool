import Link from "next/link";
import { Cta } from "@/components/site/Blocks";
import { PageSchema } from "@/components/site/PageSchema";
import { Pic } from "@/components/site/Pic";
import { ReportList } from "@/components/site/ReportList";
import { Lines } from "@/components/site/Text";
import { getPage } from "@/lib/content";
import { activeDocs } from "@/lib/docs";
import { isPostLive } from "@/lib/queries";
import { formHref, routes } from "@/lib/routes";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";
import "@/styles/raporlar.css";

const READING_GUIDE = "somine-tas-yunu-test-raporunda-nelere-bakilir";

export const revalidate = 300;
export const generateMetadata = () => buildStaticPageMetadata("test-raporlari");

export default async function ReportsPage() {
  const [c, product, readingGuide] = await Promise.all([getPage("reports"), getPage("product"), isPostLive(READING_GUIDE)]);
  const docs = activeDocs(c);
  return (
    <main id="main85" className="p-raporlar">
      <PageSchema type="CollectionPage" list={docs.map((d) => ({ name: d.title, path: `${routes.reports}#${d.key}` }))} page="test-raporlari" name={c.title.replace(/\s*\n/g, " ")} image={c.image ? { url: c.image, alt: c.imageAlt } : undefined} />
      <section className="rhero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Ana Sayfa</Link>
            <span>/</span>Test Raporları ve Belgeler
          </div>
          <div className="duo">
            <div>
              <i>{c.eyebrow}</i>
              <h1>
                <Lines text={c.title} />
              </h1>
              <p>{c.text}</p>
              <div className="buttons">
                <Link className="btn" href={formHref("d")}>
                  Belge Talep Et
                </Link>
                <Link className="btn outline" href={`${routes.product}#veri`}>
                  Teknik Özellikler
                </Link>
              </div>
            </div>
            <Pic src={c.image} alt={c.imageAlt} sizes="(min-width: 760px) 46vw, 92vw" priority />
          </div>
        </div>
      </section>
      {docs.length ? (
        <section id="raporlar" className="rlist">
          <ReportList title={c.listTitle} docs={docs} />
        </section>
      ) : null}
      <section className="rguide" id={docs.length ? undefined : "raporlar"}>
        <div className="wrap duo">
          <Pic src={c.checkImage} alt={c.checkImageAlt} sizes="(min-width: 760px) 42vw, 92vw" />
          <div>
            <i>{c.checkEyebrow}</i>
            <h2>{c.checkTitle}</h2>
            {c.checks.map((x, i) => (
              <div className="checkR" key={x.title}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                <div>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </div>
              </div>
            ))}
            <Link className="link" href={formHref("t")}>
              Teknik ekibe sorun →
            </Link>
            {readingGuide ? (
              <>
                <br />
                <Link className="cross82" href={routes.post(READING_GUIDE)}>
                  Test raporu okuma rehberi →
                </Link>
              </>
            ) : null}
          </div>
        </div>
      </section>
      <section className="related">
        <div className="wrap">
          <Pic src={product.image} alt={product.imageAlt} sizes="145px" />
          <div>
            <i>İLGİLİ ÜRÜN</i>
            <h2>Biwool Şömine Taş Yünü</h2>
          </div>
          <Link className="btn" href={`${routes.product}#veri`}>
            Teknik Özellikler
          </Link>
        </div>
      </section>
      <Cta title={c.ctaTitle} text={c.ctaText} />
    </main>
  );
}
