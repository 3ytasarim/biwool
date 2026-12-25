import Link from "next/link";
import { Cta, DocStrip, Faq, Steps } from "@/components/site/Blocks";
import { Calculator } from "@/components/site/Calculator";
import { PageSchema } from "@/components/site/PageSchema";
import { Pic } from "@/components/site/Pic";
import { BeforeAfter, Viewer, ZoomCut } from "@/components/site/Swap";
import { Lines, Paras } from "@/components/site/Text";
import type { Item } from "@/content/pages";
import { getPage } from "@/lib/content";
import { activeDocs } from "@/lib/docs";
import { isPostLive } from "@/lib/queries";
import { formHref, routes } from "@/lib/routes";
import { productNode } from "@/lib/seo/json-ld";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";
import "@/styles/urun.css";

export const revalidate = 300;
export const generateMetadata = () => buildStaticPageMetadata("urun");

const CUT_GUIDE = "kesim-payi-somine-tas-yunu-ihtiyacini-nasil-degistirir";
const HALF = "(min-width: 760px) 50vw, 92vw";

function Specs({ caption, rows }: { caption: string; rows: Item[] }) {
  return (
    <table>
      <caption>{caption}</caption>
      <tbody>
        {rows.map((r) => (
          <tr key={r.title}>
            <th scope="row">{r.title}</th>
            <td>{r.text}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default async function ProductPage() {
  const [c, home, reports, cutGuide] = await Promise.all([getPage("product"), getPage("home"), getPage("reports"), isPostLive(CUT_GUIDE)]);
  return (
    <main id="main85" className="p-urun">
      <PageSchema page="urun" name={c.title.replace(/\s*\n/g, " ")} image={c.image ? { url: c.image, alt: c.imageAlt } : undefined} faq={c.faq} mainEntity={productNode(routes.product, { name: c.title.replace(/\s*\n/g, " "), description: c.text, image: c.image, specs: c.board })} />
      <section className="prod" id="urun">
        <div className="wrap">
          <div className="crumb">
            <Link href="/">Ana Sayfa</Link>
            <span> / </span>Şömine Taş Yünü
          </div>
          <div className="duo">
            <div>
              <i>{c.eyebrow}</i>
              <h1>
                <Lines text={c.title} />
              </h1>
              <p>{c.text}</p>
              <div className="buttons">
                <Link className="btn" href={formHref("f")}>
                  Fiyat Teklifi Al
                </Link>
                <a href="#hesap" className="btn outline">
                  Levha Hesapla
                </a>
              </div>
              <a className="link" href="#veri">
                Teknik özellikler ve ambalaj ↓
              </a>
            </div>
            <Viewer
              labels={["Ürün görünümü", "Kenar detayı"]}
              views={[<Pic key="urun" src={c.image} alt={c.imageAlt} sizes={HALF} priority />, <Pic key="kenar" src={c.edgeImage} alt={c.edgeImageAlt} sizes={HALF} />]}
            />
          </div>
        </div>
      </section>
      <div className="facts wrap">
        {c.facts.map((f) => (
          <div key={f.text}>
            <strong>{f.title}</strong>
            <span>{f.text}</span>
          </div>
        ))}
      </div>
      <div className="productNav" role="navigation" aria-label="Ürün bölümleri">
        <div className="wrap">
          <a href="#teknik">Levha kesiti</a>
          <a href="#veri">Teknik özellikler</a>
          <a href="#uygulama">Uygulama</a>
          <a href="#belgeler">Test raporları</a>
        </div>
      </div>
      <section className="technical" id="teknik">
        <div className="wrap duo">
          <ZoomCut large={<Pic src={c.cutImage} alt={c.cutImageAlt} sizes="900px" />}>
            <Pic src={c.cutImage} alt={c.cutImageAlt} sizes={HALF} />
          </ZoomCut>
          <div>
            <i>{c.cutEyebrow}</i>
            <h2>{c.cutTitle}</h2>
            <Steps items={c.layers} />
            <Link className="link" href={formHref("d", { belge: "foy" })}>
              Teknik föyü isteyin →
            </Link>
          </div>
        </div>
      </section>
      <section id="veri">
        <div className="wrap">
          <div className="head">
            <h2>{c.specTitle}</h2>
            <a className="link" href="#hesap">
              Levha ihtiyacını hesapla ↓
            </a>
          </div>
          <div className="twocol">
            <Specs caption={c.boardCaption} rows={c.board} />
            <Specs caption={c.packCaption} rows={c.pack} />
          </div>
          {c.specNote ? <small>{c.specNote}</small> : null}
          {cutGuide ? (
            <Link className="cross82" href={routes.post(CUT_GUIDE)}>
              Kesim payı nasıl hesaplanır? →
            </Link>
          ) : null}
        </div>
      </section>
      <section id="hesap">
        <Calculator title={c.calcTitle} text={c.calcText} />
      </section>
      <section className="room" id="uygulama">
        <BeforeAfter
          labels={["Kaplama öncesi", "Tamamlanmış şömine"]}
          note={c.useNote}
          views={[<Pic key="once" src={c.beforeImage} alt={c.beforeImageAlt} sizes={HALF} />, <Pic key="sonra" src={c.afterImage} alt={c.afterImageAlt} sizes={HALF} />]}
          text={
            <>
              <i>{c.useEyebrow}</i>
              <h2>{c.useTitle}</h2>
              <Paras text={c.useText} />
            </>
          }
          link={
            <Link className="link" href={formHref("t", { teknik: "1" })}>
              Uygulamayı teknik ekibe sorun →
            </Link>
          }
        />
      </section>
      <DocStrip title={home.docsTitle} text={home.docsText} docs={activeDocs(reports)} />
      <section id="rehber">
        <div className="wrap duo faq">
          <div>
            <i>ÜRÜN REHBERİ</i>
            <h2>{c.faqTitle}</h2>
            <Link className="link" href={formHref("t")}>
              Teknik ekibe sorun →
            </Link>
            <Pic src="/images/site/biwool-levha-cizimi.webp" alt="" sizes="200px" />
          </div>
          <Faq items={c.faq} />
        </div>
      </section>
      <Cta title={c.ctaTitle} text={c.ctaText} />
    </main>
  );
}
