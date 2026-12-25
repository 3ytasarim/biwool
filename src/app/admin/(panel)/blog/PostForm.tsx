"use client";

import { AdminForm, SaveBar } from "@/components/admin/AdminForm";
import { Checkbox, Section, TextArea, TextInput } from "@/components/admin/fields";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SchemaField } from "@/components/admin/SchemaField";
import { SeoFields } from "@/components/admin/SeoFields";
import { SlugFields } from "@/components/admin/SlugFields";
import { savePost } from "./actions";

export type PostFormData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  coverImage: string | null;
  coverImageAlt: string | null;
  author: string | null;
  reviewer: string | null;
  published: boolean;
  featured: boolean;
  publishedAt: string;
  tags: string;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
  canonicalUrl: string | null;
  ogImage: string | null;
  noIndex: boolean;
  schemaJsonLd: string | null;
};

export function PostForm({ post, knownTags, schemaPreview }: { post?: PostFormData | null; knownTags: string[]; schemaPreview?: string | null }) {
  const p = post;
  return (
    <AdminForm action={savePost}>
      {p ? <input type="hidden" name="id" value={p.id} /> : null}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Section title="Yazı">
            <SlugFields nameField="title" nameLabel="Başlık" defaultName={p?.title} defaultSlug={p?.slug} prefix="/izolasyon-rehberi/" />
            <TextArea name="excerpt" label="Özet" rows={3} maxLength={500} defaultValue={p?.excerpt ?? ""} hint="Blog kartlarında ve yazı başında gösterilir; meta açıklama boşsa buradan üretilir." />
            <RichTextEditor name="content" label="İçerik" defaultValue={p?.content} placeholder="Yazınızı buraya yazın. Ara başlıklar için H2/H3 kullanın." />
          </Section>
          <SeoFields defaults={p ?? {}} fallbackTitle={p?.title ?? ""} fallbackDescription={p?.excerpt ?? undefined} urlPath={`/izolasyon-rehberi/${p?.slug ?? ""}/`} fallbackImage={p?.coverImage} />
          <SchemaField defaultValue={p?.schemaJsonLd} preview={schemaPreview} />
        </div>
        <div className="space-y-6">
          <Section title="Yayın">
            <Checkbox name="published" label="Yayında" hint="İşaretli değilse taslak olarak kalır (sitede görünmez)." defaultChecked={p?.published} />
            <Checkbox name="featured" label="Öne çıkan yazı" hint="Blog listesinde en üstte gösterilir." defaultChecked={p?.featured} />
            <TextInput name="publishedAt" label="Yayın tarihi" type="datetime-local" defaultValue={p?.publishedAt ?? ""} hint="Boşsa yayınlandığı an. İleri bir tarih seçilirse yazı o zaman görünür." />
            <TextInput name="author" label="Yazar" defaultValue={p?.author ?? ""} maxLength={120} hint="Boşsa sizin adınız yazılır. Sorumlu kurum için “Biwool” yazın." />
            <TextInput name="reviewer" label="Teknik inceleme" defaultValue={p?.reviewer ?? ""} maxLength={120} hint="Yalnızca metni gerçekten inceleyen kişi varsa yazın." />
          </Section>
          <Section title="Kapak görseli">
            <ImagePicker name="coverImage" label="Kapak" defaultValue={p?.coverImage} altName="coverImageAlt" altDefault={p?.coverImageAlt} nameHint={p?.title ?? "blog"} aspect="aspect-[3/2]" />
          </Section>
          <Section title="Etiketler">
            <TextInput name="tags" label="Etiketler" defaultValue={p?.tags ?? ""} list="blog-tags" hint="Virgülle ayırın. Rehberdeki konu için birini yazın: Malzeme Seçimi, Uygulama, Miktar Hesabı, Test Raporları." maxLength={1000} />
            <datalist id="blog-tags">
              {knownTags.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </Section>
        </div>
      </div>
      <SaveBar />
    </AdminForm>
  );
}
