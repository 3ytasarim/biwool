import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader, Table } from "@/components/admin/ui";
import { PAGE_FORMS, PAGE_KEYS } from "@/content/pages";
import { prisma } from "@/lib/db";

export const metadata = { title: "Sayfalar" };

export default async function PagesAdmin() {
  const rows = await prisma.pageContent.findMany({ select: { key: true, updatedAt: true } });
  return (
    <div>
      <PageHeader title="Sayfalar" description="Sitedeki sayfaların metinleri ve görselleri." />
      <Table head={["Sayfa", "Adres", "Son değişiklik", ""]}>
        {PAGE_KEYS.map((key) => {
          const at = rows.find((r) => r.key === key)?.updatedAt;
          return (
            <tr key={key} className="hover:bg-neutral-50">
              <td className="px-4 py-3 font-medium">
                <Link href={`/admin/sayfalar/${key}`} className="hover:underline">
                  {PAGE_FORMS[key].label}
                </Link>
              </td>
              <td className="px-4 py-3 text-neutral-500">{PAGE_FORMS[key].path}</td>
              <td className="px-4 py-3 text-neutral-500">{at ? at.toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" }) : "İlk içerik"}</td>
              <td className="px-4 py-3 text-right">
                <Link href={`/admin/sayfalar/${key}`} aria-label={`${PAGE_FORMS[key].label} sayfasını düzenle`} className="inline-flex min-h-9 items-center gap-1 text-neutral-500 hover:text-ink">
                  Düzenle <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}
