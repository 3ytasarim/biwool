import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { PageData } from "@/content/pages";
import { getPage } from "@/lib/content";
import { buildMetadata, deriveDescription } from "@/lib/seo/metadata";
import { Paras } from "./Text";

type Field = keyof PageData<"legal">;

export async function legalMetadata(field: Field, title: string, path: string): Promise<Metadata> {
  const text = (await getPage("legal"))[field];
  return text ? buildMetadata({ title: `${title} | Biwool`, description: deriveDescription(text), path }) : {};
}

/** Panelden girilen onaylı yasal metin; metin boşsa sayfa yoktur (404). */
export async function LegalPage({ field, title }: { field: Field; title: string }) {
  const text = (await getPage("legal"))[field];
  if (!text) notFound();
  return (
    <main id="main85" className="p-yasal">
      <section>
        <div className="wrap">
          <div className="crumbLine">
            <Link href="/">Ana Sayfa</Link>
            <span>/</span>
            {title}
          </div>
          <h1>{title}</h1>
          <Paras text={text} />
        </div>
      </section>
    </main>
  );
}
