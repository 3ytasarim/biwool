import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta } from "@/components/site/Blocks";
import { GuideList } from "@/components/site/GuideList";
import { PageSchema } from "@/components/site/PageSchema";
import { Pic } from "@/components/site/Pic";
import { getPage } from "@/lib/content";
import { getPosts, GUIDE_TOPICS, topicOf } from "@/lib/queries";
import { routes } from "@/lib/routes";
import { buildStaticPageMetadata, deriveDescription } from "@/lib/seo/metadata";
import "@/styles/rehber.css";

export const revalidate = 300;
export const generateMetadata = () => buildStaticPageMetadata("blog");

export default async function GuidePage() {
  const [c, posts] = await Promise.all([getPage("guide"), getPosts()]);
  if (!posts.length) notFound(); // ilk yazı yayımlanana kadar bölüm kapalı
  const cards = posts.map((p) => ({
    id: p.id,
    href: routes.post(p.slug),
    title: p.title,
    text: p.excerpt || deriveDescription(p.content) || "",
    topic: topicOf(p.tags),
    keywords: [p.metaKeywords, ...p.tags.map((t) => t.name)].filter(Boolean).join(" "),
    image: p.coverImage ? <Pic src={p.coverImage} alt="" sizes="(min-width: 1000px) 400px, 92vw" /> : null,
  }));
  const [first] = posts;
  return (
    <main id="main85" className="p-rehber">
      <PageSchema page="blog" name={c.title} type="CollectionPage" list={posts.map((p) => ({ name: p.title, path: routes.post(p.slug) }))} />
      <GuideList
        title={c.title}
        text={c.text}
        topics={GUIDE_TOPICS}
        posts={cards}
        feature={
          first ? (
            <article className="feature">
              {first.coverImage ? <Pic src={first.coverImage} alt="" sizes="(min-width: 760px) 50vw, 92vw" priority /> : null}
              <div>
                <i>ÖNE ÇIKAN REHBER</i>
                <h2>{first.title}</h2>
                <p>{cards[0].text}</p>
                <Link className="btn" href={cards[0].href}>
                  Rehberi Oku
                </Link>
              </div>
            </article>
          ) : null
        }
        calc={
          <div className="calcbar">
            <Pic src="/images/site/biwool-levha-cizimi.webp" alt="" sizes="260px" />
            <div>
              <h2>{c.calcTitle}</h2>
              <p>{c.calcText}</p>
            </div>
            <Link className="btn" href={`${routes.product}#hesap`}>
              Levha Hesapla
            </Link>
          </div>
        }
      />
      <Cta title={c.ctaTitle} text={c.ctaText} />
    </main>
  );
}
