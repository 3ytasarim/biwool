import { notFound } from "next/navigation";
import { Flash, PageHeader } from "@/components/admin/ui";
import { isPageKey, PAGE_FORMS } from "@/content/pages";
import { getPage } from "@/lib/content";
import { prisma } from "@/lib/db";
import { PageForm } from "./PageForm";

export const metadata = { title: "Sayfa düzenle" };

export default async function EditPage({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ kaydedildi?: string }> }) {
  const [{ key }, { kaydedildi }] = await Promise.all([params, searchParams]);
  if (!isPageKey(key)) notFound();
  const form = PAGE_FORMS[key];
  const [data, row] = await Promise.all([getPage(key), prisma.pageContent.findUnique({ where: { key }, select: { updatedAt: true } })]);
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title={form.label} back={{ label: "Sayfalar", href: "/admin/sayfalar" }} />
        <a href={form.path} target="_blank" className="inline-flex min-h-11 items-center border border-neutral-300 bg-white px-4 text-sm hover:border-ink">
          Sitede gör
        </a>
      </div>
      <Flash message={kaydedildi ? "Sayfa kaydedildi; değişiklikler sitede yayında." : null} />
      <PageForm key={row?.updatedAt.toISOString() ?? "ilk"} pageKey={key} data={data} />
    </div>
  );
}
