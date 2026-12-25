import Link from "next/link";
import { Cta, DocStrip, Faq, Steps } from "@/components/site/Blocks";
import { PageSchema } from "@/components/site/PageSchema";
import { Pic } from "@/components/site/Pic";
import { Lines } from "@/components/site/Text";
import { getPage } from "@/lib/content";
import { activeDocs } from "@/lib/docs";
import { isGuideOpen } from "@/lib/queries";
import { formHref, routes } from "@/lib/routes";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";
import "@/styles/anasayfa.css";

export const revalidate = 300;
export const generateMetadata = () => buildStaticPageMetadata("home");

const HALF = "(min-width: 1000px) 46vw, 92vw";

export default async function HomePage() {
  const [c, reports, guideOpen] = await Promise.all([getPage("home"), getPage("reports"), isGuideOpen()]);
  return (
    <main id="main85" className="p-anasayfa">
      <PageSchema page="home" name={c.title.replace(/\s*\n/g, " ")} image={c.image ? { url: c.image, alt: c.imageAlt } : undefined} faq={c.faq} />
      <section className="hero">
        <div className="wrap duo">
          <div>
            <i>{c.eyebrow}</i>
            <h1>
              <Lines text={c.title} />
            </h1>
            <p>{c.text}</p>
            <div className="buttons">
              <Link className="btn" href={`${routes.product}#veri`}>
                Teknik Özellikler
              </Link>
              <Link className="btn outline" href={routes.reports}>
                Test Raporları
              </Link>
            </div>
          </div>
          <Pic src={c.image} alt={c.imageAlt} sizes="(min-width: 1000px) 56vw, 520px" priority />
        </div>
      </section>
      <DocStrip title={c.docsTitle} text={c.docsText} docs={activeDocs(reports)} />
      <section className="why" id="neden">
        <div className="wrap duo">
          <Pic className="pic whyPic" src={c.whyImage} alt={c.whyImageAlt} sizes={HALF} />
          <div>
            <i>{c.whyEyebrow}</i>
            <h2>{c.whyTitle}</h2>
            <Steps items={c.why} />
            <Link className="btn" href={formHref("t")}>
              Teknik Bilgi Al
            </Link>
          </div>
        </div>
      </section>
      <section className="story local" id="tesis">
        <div className="wrap duo">
          <div id="urun">
            <i>{c.plantEyebrow}</i>
            <h2>{c.plantTitle}</h2>
            <p>{c.plantText}</p>
            <Link className="btn" href={routes.about}>
              Biwool’u Tanıyın
            </Link>
            <Link className="go" href={`${routes.product}#teknik`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5" />
              </svg>
              Levhanın yapısını inceleyin<span>→</span>
            </Link>
          </div>
          <div className="photo">
            <Pic className="pic plantPic" src={c.plantImage} alt={c.plantImageAlt} sizes={HALF} />
            {c.plantNote ? <small>{c.plantNote}</small> : null}
          </div>
        </div>
      </section>
      <section className="story use" id="uygulama">
        <div className="wrap duo">
          <div className="photo">
            <Pic className="pic beforePic" src={c.useImage} alt={c.useImageAlt} sizes={HALF} />
            {c.useNote ? <small>{c.useNote}</small> : null}
          </div>
          <div>
            <i>{c.useEyebrow}</i>
            <h2>{c.useTitle}</h2>
            <p>{c.useText}</p>
            <Link className="btn" href={`${routes.product}#uygulama`}>
              Öncesini ve Sonrasını Görün
            </Link>
            <Link className="go" href={`${routes.product}#hesap`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="2" width="16" height="20" rx="3" />
                <path d="M8 7h8M8 12h1m3 0h1m3 0h.2M8 16h1m3 0h1m3 0h.2" />
              </svg>
              Levha ihtiyacınızı hesaplayın<span>→</span>
            </Link>
          </div>
        </div>
      </section>
      <section id="rehber">
        <div className="wrap duo faq">
          <div>
            <i>{c.faqEyebrow}</i>
            <h2>{c.faqTitle}</h2>
            <p>{c.faqText}</p>
            {guideOpen ? (
              <Link className="btn" href={routes.guide}>
                İzolasyon Rehberi
              </Link>
            ) : null}
            <Pic className="pic drawPic" src="/images/site/biwool-levha-cizimi.webp" alt="Levha çizimi" sizes="220px" />
          </div>
          <Faq items={c.faq} />
        </div>
      </section>
      <Cta title={c.ctaTitle} text={c.ctaText} />
    </main>
  );
}
