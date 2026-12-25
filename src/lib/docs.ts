import { DOC_KEYS, type DocKey, type PageData } from "@/content/pages";

export type SiteDoc = { key: DocKey; label: string; title: string; short: string; text: string; question: string; info: string; access: "acik" | "talep"; file: string };

/** Yayındaki belgeler — anasayfa, ürün, belgeler sayfası ve form aynı listeyi kullanır. Talep üzerine verilen belgenin dosya adresi siteye çıkmaz. */
export function activeDocs(c: PageData<"reports">): SiteDoc[] {
  return DOC_KEYS.flatMap((key) => {
    const access = c[`${key}Status`] as SiteDoc["access"] | "";
    const file = access === "acik" ? c[`${key}File`] : "";
    if (!access || (access === "acik" && !file)) return [];
    return [{ key, label: c[`${key}Label`], title: c[`${key}Title`], short: c[`${key}Short`], text: c[`${key}Text`], question: c[`${key}Question`], info: c[`${key}Info`], access, file }];
  });
}
