/** Sitenin adresleri; hepsi eğik çizgiyle biter (canonical, sitemap ve bağlantılarda aynı biçim). Eski adresler: lib/legacy-urls.ts. */
export const routes = {
  home: "/",
  about: "/hakkimizda/",
  product: "/somine-tas-yunu/",
  reports: "/test-raporlari-ve-belgeler/",
  guide: "/izolasyon-rehberi/",
  post: (slug: string) => `/izolasyon-rehberi/${slug}/`,
  contact: "/iletisim/",
  kvkk: "/kvkk-aydinlatma-metni/",
  privacy: "/gizlilik-politikasi/",
  cookies: "/cerez-politikasi/",
} as const;

export type FormTopic = "f" | "t" | "d" | "g";
/** İletişim formunu ilgili konu seçili açar: f fiyat teklifi, t teknik destek, d belge talebi, g genel bilgi. */
export const formHref = (topic: FormTopic, params: Record<string, string> = {}) => `${routes.contact}?${new URLSearchParams({ konu: topic, ...params })}#yazin`;

/** Üst menü. İzolasyon Rehberi, ilk yazı yayımlanana kadar görünmez. */
export const navItems = (guideOpen: boolean) => [
  { label: "Şömine Taş Yünü", href: routes.product },
  { label: "Test Raporları", href: routes.reports },
  ...(guideOpen ? [{ label: "İzolasyon Rehberi", href: routes.guide }] : []),
  { label: "Hakkımızda", href: routes.about },
  { label: "İletişim", href: routes.contact },
];
