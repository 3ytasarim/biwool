import Link from "next/link";
import { Cta } from "@/components/site/Blocks";
import { PageSchema } from "@/components/site/PageSchema";
import { Pic } from "@/components/site/Pic";
import { Lines, Paras } from "@/components/site/Text";
import { getPage } from "@/lib/content";
import { formHref, routes } from "@/lib/routes";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";
import "@/styles/hakkimizda.css";

export const revalidate = 300;
export const generateMetadata = () => buildStaticPageMetadata("hakkimizda");

export default async function AboutPage() {
  const c = await getPage("about");
  return (
    <main id="main85" className="p-hakkimizda">
      <PageSchema page="hakkimizda" name={c.title} type="AboutPage" image={c.image ? { url: c.image, alt: c.imageAlt } : undefined} />
      <section className="intro">
        <div className="wrap crumbLine">
          <Link href="/">Ana Sayfa</Link>
          <span>/</span>Hakkımızda
        </div>
        <div className="wrap duo">
          <div>
            <i>{c.eyebrow}</i>
            <h1>
              <Lines text={c.title} />
            </h1>
            <p>{c.text}</p>
            <div className="buttons">
              <Link className="btn" href={routes.product}>
                Şömine Taş Yününü İnceleyin
              </Link>
            </div>
          </div>
          <figure>
            <Pic src={c.image} alt={c.imageAlt} sizes="(min-width: 760px) 46vw, 92vw" priority />
            {c.imageNote ? <figcaption>{c.imageNote}</figcaption> : null}
          </figure>
        </div>
      </section>
      <section className="work" id="destek">
        <div className="wrap duo">
          <div className="frame">
            <Pic src={c.supportImage} alt={c.supportImageAlt} sizes="(min-width: 760px) 46vw, 92vw" />
            {c.supportNote ? <small>{c.supportNote}</small> : null}
          </div>
          <div id="urun">
            <i>{c.supportEyebrow}</i>
            <h2>{c.supportTitle}</h2>
            <Paras text={c.supportText} />
            <Link className="link" href={formHref("t")}>
              Teknik ekibe sorun →
            </Link>
            <div className="brand">
              Şömine tasarımı ve uygulaması için{" "}
              <a href="https://www.bifiresomine.com/" target="_blank" rel="noopener">
                Bifire Şömine’yi tanıyın ↗
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="goals">
        <div className="wrap duo">
          <article>
            <i>01　/　{c.missionLabel}</i>
            <h2>{c.missionTitle}</h2>
            <p>{c.missionText}</p>
          </article>
          <article>
            <i>02　/　{c.visionLabel}</i>
            <h2>{c.visionTitle}</h2>
            <p>{c.visionText}</p>
          </article>
        </div>
      </section>
      <section id="rapor">
        <div className="wrap row">
          <div className="rtitle">
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 3H7v26h18V9zM19 3v7h6M11 15h10M11 19h6M11 23h8" />
            </svg>
            <div>
              <h2>{c.docsTitle}</h2>
              <p>{c.docsText}</p>
            </div>
          </div>
          <Link className="btn outline" href={routes.reports}>
            Belgeleri İnceleyin
          </Link>
        </div>
      </section>
      <Cta title={c.ctaTitle} text={c.ctaText} />
    </main>
  );
}
