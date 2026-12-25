import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma, readOr } from "@/lib/db";

/** İzolasyon Rehberi'nin konuları; yazının etiketlerinden biri bu adlardan biriyse yazı o konuda listelenir. */
export const GUIDE_TOPICS = ["Malzeme Seçimi", "Uygulama", "Miktar Hesabı", "Test Raporları"] as const;
export const topicOf = (tags: { name: string }[]): string => GUIDE_TOPICS.find((t) => tags.some((x) => x.name === t)) ?? "";

const cardSelect = { id: true, title: true, slug: true, excerpt: true, content: true, coverImage: true, coverImageAlt: true, metaKeywords: true, featured: true, noIndex: true, tags: { select: { name: true } } } satisfies Prisma.BlogPostSelect;
export type PostCardData = Prisma.BlogPostGetPayload<{ select: typeof cardSelect }>;

/** Yayında ve yayın tarihi gelmiş yazılar. */
export function publishedWhere(): Prisma.BlogPostWhereInput {
  return { published: true, publishedAt: { lte: new Date() } };
}

/** Yazı yayındaysa bağlantısı gösterilir. */
export const isPostLive = async (slug: string) => (await getPosts()).some((p) => p.slug === slug);

/** Öne çıkanlar başta, yeniden eskiye. Liste sayfası arama ve konu filtresini tarayıcıda yaptığı için hepsi birlikte okunur. */
export const getPosts = cache(
  (): Promise<PostCardData[]> => readOr([], () => prisma.blogPost.findMany({ where: publishedWhere(), orderBy: [{ featured: "desc" }, { publishedAt: "desc" }], take: 200, select: cardSelect })),
);

/** Rehber bölümü ilk yazı yayımlanana kadar kapalıdır: menüde, bağlantılarda ve site haritasında yer almaz. */
export const isGuideOpen = async () => (await getPosts()).length > 0;

export const getPostBySlug = cache((slug: string) =>
  readOr(null, () => prisma.blogPost.findFirst({ where: { slug, ...publishedWhere() }, include: { tags: { select: { name: true, slug: true } } } })),
);
