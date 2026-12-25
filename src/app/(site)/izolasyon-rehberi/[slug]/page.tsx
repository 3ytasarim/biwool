import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleIndex } from "@/components/site/ArticleIndex";
import { Cta } from "@/components/site/Blocks";
import { JsonLd } from "@/components/site/JsonLd";
import { Pic } from "@/components/site/Pic";
import { splitArticle, splitShort } from "@/lib/article";
import { getPage } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { getPostBySlug, getPosts, type PostCardData, topicOf } from "@/lib/queries";
import { routes } from "@/lib/routes";
import { sanitizeRichText } from "@/lib/sanitize";
import { buildEntityMetadata } from "@/lib/seo/metadata";
import { SITE_NAME } from "@/lib/seo/site";
import { mergeSchema, postSchemaNodes } from "@/lib/seo/page-schema";
import "@/styles/makale.css";
import "@/styles/rehber.css";

export const revalidate = 300;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };
type Post = NonNullable<Awaited<ReturnType<typeof getPostBySlug>>>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPostBySlug((await params).slug);
  if (!p) return {};
  return buildEntityMetadata({
    name: `${p.title} | Biwool İzolasyon Rehberi`,
    path: routes.post(p.slug),
    seo: p,
    fallbackDescription: [p.excerpt, p.content],
    image: p.coverImage,
    imageAlt: p.coverImageAlt || p.title,
    type: "article",
    publishedTime: p.publishedAt,
    modifiedTime: p.updatedAt,
  });
}

/** Önce farklı konulardan birer rehber, yetmezse kalanlar. */
function relatedTo(post: Post, posts: PostCardData[]) {
  const others = posts.filter((p) => p.slug !== post.slug);
  const seen = new Set([topicOf(post.tags)]);
  const picked = others.filter((p) => {
    const t = topicOf(p.tags);
    return !seen.has(t) && seen.add(t);
  });
  return [...picked, ...others.filter((p) => !picked.includes(p))].slice(0, 3);
}

export default async function PostPage({ params }: Props) {
  const post = await getPostBySlug((await params).slug);
  if (!post) notFound();
  const html = sanitizeRichText(post.content);
  const schema = <JsonLd data={mergeSchema(await postSchemaNodes(post), post.schemaJsonLd)} />;
  const { lead, sections } = splitArticle(html);
  // Birden çok bölümü olan yazı makale düzeninde, kısa yazı sade rehber düzeninde gösterilir.
  return sections.length > 1 ? (
    <Article post={post} lead={lead} sections={sections} schema={schema} />
  ) : (
    <ShortGuide post={post} html={html} schema={schema} />
  );
}

/** Yazar (yoksa sorumlu kurum), varsa teknik inceleyen, yayın tarihi ve sonradan değiştiyse güncelleme tarihi. */
function Byline({ post }: { post: Post }) {
  const published = post.publishedAt ? formatDate(post.publishedAt) : null;
  const updated = formatDate(post.updatedAt);
  const rows = [
    ["Yazar", post.author || SITE_NAME],
    ["Teknik inceleme", post.reviewer],
    ["Yayın", published],
    ["Güncelleme", post.publishedAt && post.updatedAt > post.publishedAt && updated !== published ? updated : null],
  ].filter((r): r is [string, string] => Boolean(r[1]));
  return (
    <div className="byline">
      {rows.map(([label, value]) => (
        <div key={label}>
          {label} <b>{value}</b>
        </div>
      ))}
    </div>
  );
}

function ShortGuide({ post, html, schema }: { post: Post; html: string; schema: React.ReactNode }) {
  const { body, action } = splitShort(html);
  return (
    <main id="main85" className="p-rehber">
      {schema}
      <section className="guide">
        <div className="wrap">
          <div className="path">
            <Link href="/">Ana Sayfa</Link>
            <span>/</span>
            <Link href={routes.guide}>İzolasyon Rehberi</Link>
            <span>/</span>
            {post.title}
          </div>
          <article className="feature">
            {post.coverImage ? <Pic src={post.coverImage} alt={post.coverImageAlt || post.title} sizes="(min-width: 760px) 50vw, 92vw" priority /> : null}
            <div>
              <i>{topicOf(post.tags)}</i>
              <h1 className="kisaBaslik">{post.title}</h1>
              {post.excerpt ? <p>{post.excerpt}</p> : null}
              <Byline post={post} />
            </div>
          </article>
        </div>
      </section>
      <section className="kisa">
        <div className="wrap">
          <div dangerouslySetInnerHTML={{ __html: body }} />
          <div className="buttons">
            {action ? (
              <Link className="btn" href={action.href}>
                {action.label}
              </Link>
            ) : null}
            <Link className="link" href={routes.guide}>
              Tüm rehberler
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

async function Article({ post, lead, sections, schema }: { post: Post; lead: string; sections: ReturnType<typeof splitArticle>["sections"]; schema: React.ReactNode }) {
  const [posts, guide, product] = await Promise.all([getPosts(), getPage("guide"), getPage("product")]);
  const related = relatedTo(post, posts);
  const intro = lead || post.excerpt;
  return (
    <main id="main85" className="p-makale">
      {schema}
      <article>
        <div className="introA">
          <div className="wrap">
            <nav className="crumbs" aria-label="Sayfa yolu">
              <Link href="/">Ana Sayfa</Link>
              <span>/</span>
              <Link href={routes.guide}>İzolasyon Rehberi</Link>
              <span>/</span>
              <span aria-current="page">{post.title}</span>
            </nav>
            <div className="aHero">
              <div>
                <i>{topicOf(post.tags).toLocaleUpperCase("tr")}</i>
                <h1>{post.title.replace(/taş yünü/g, "taş\u00a0yünü")}</h1>
                {intro ? <p>{intro}</p> : null}
                <Byline post={post} />
              </div>
              {post.coverImage ? <Pic src={post.coverImage} alt={post.coverImageAlt || post.title} sizes="(min-width: 760px) 46vw, 92vw" priority /> : null}
            </div>
          </div>
        </div>
        <div className="readGrid">
          <aside>
            <ArticleIndex items={sections.map(({ id, title }) => ({ id, title }))} />
            <div className="sidecalc">
              <Pic src="/images/site/biwool-levha-cizimi.webp" alt="" sizes="260px" />
              <h3>Şömineniz için kaç levha gerekir?</h3>
              <Link className="link" href={`${routes.product}#hesap`}>
                Levha Hesapla →
              </Link>
            </div>
          </aside>
          <div className="reader">
            {sections.map((s) => (
              <section id={s.id} key={s.id} dangerouslySetInnerHTML={{ __html: s.html }} />
            ))}
            <div className="productBox">
              <Pic src={product.image} alt="" sizes="220px" />
              <div>
                <i>İLGİLİ ÜRÜN</i>
                <h3>Biwool Şömine Taş Yünü</h3>
                <Link href={routes.product} className="link">
                  Ürünü incele →
                </Link>
              </div>
            </div>
            <div className="back">
              <Link href={routes.guide}>← İzolasyon Rehberi</Link>
              <a href="#main85">Başa dön ↑</a>
            </div>
          </div>
        </div>
      </article>
      {related.length ? (
        <section className="rel">
          <div className="wrap">
            <div className="row">
              <h2>İlgili rehberler</h2>
              <Link href={routes.guide} className="link">
                Tüm rehberler →
              </Link>
            </div>
            <div className="relGrid">
              {related.map((p) => (
                <Link key={p.id} href={routes.post(p.slug)}>
                  {p.coverImage ? <Pic src={p.coverImage} alt="" sizes="(min-width: 760px) 30vw, 92vw" /> : null}
                  <div>
                    <i>{topicOf(p.tags).toLocaleUpperCase("tr")}</i>
                    <h3>{p.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <Cta title={guide.postCtaTitle} text={guide.postCtaText} />
    </main>
  );
}
