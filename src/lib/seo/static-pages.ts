/**
 * Admin > SEO'da yönetilen sayfalar. `defaults`, panelde alan boş bırakıldığında kullanılır; açıklamalar
 * sayfaların kendi metinlerinden alınmıştır.
 */
export const STATIC_PAGES = {
  home: {
    label: "Anasayfa",
    path: "/",
    defaults: { title: "Şömine Isı Odası İzolasyonu | Biwool", description: "Biwool, İstanbul Tuzla’da şömine ısı odaları için alüminyum folyo kaplı taş yünü levha üretir. Levhanın kullanım alanını ve ürün belgelerini inceleyin." },
  },
  hakkimizda: {
    label: "Hakkımızda",
    path: "/hakkimizda/",
    defaults: { title: "Biwool Hakkında | Yerli Şömine Taş Yünü Üreticisi", description: "Biwool, 2020’den beri İstanbul Tuzla’da şömine ısı odaları için folyo kaplı taş yünü levha üretiyor. Proje desteğimizi ve ürün belgelerini inceleyin." },
  },
  urun: {
    label: "Şömine Taş Yünü",
    path: "/somine-tas-yunu/",
    defaults: { title: "Biwool Şömine Taş Yünü | 25 mm Folyo Kaplı Levha", description: "Biwool şömine taş yünü levha 100 × 60 cm ölçüsünde ve 25 mm kalınlığındadır. Alanınıza göre levha ve koli sayısını hesaplayın, fiyat teklifi alın." },
  },
  "test-raporlari": {
    label: "Test Raporları ve Belgeler",
    path: "/test-raporlari-ve-belgeler/",
    defaults: { title: "Şömine Taş Yünü Test Raporları ve Belgeler | Biwool", description: "Şömine taş yünü için test raporu ve belge taleplerinizi Biwool’a iletin. Numune, kaplama ve deney koşullarını nasıl kontrol edeceğinizi öğrenin." },
  },
  blog: {
    label: "İzolasyon Rehberi",
    path: "/izolasyon-rehberi/",
    defaults: { title: "Şömine İzolasyon Rehberi | Biwool", description: "Şömine ısı odası için taş yünü seçimi, levha hesabı ve test raporları hakkında rehberleri inceleyin. Yalıtılacak alana göre levha ihtiyacınızı hesaplayın." },
  },
  iletisim: {
    label: "İletişim",
    path: "/iletisim/",
    defaults: { title: "Biwool İletişim | Şömine Taş Yünü Teklifi ve Teknik Destek", description: "Şömine taş yünü için fiyat teklifi, teknik destek veya test raporu talep edin. Biwool’un Tuzla, İstanbul adresine, telefonuna ve e-posta bilgilerine ulaşın." },
  },
} as const;

export type StaticPageKey = keyof typeof STATIC_PAGES;
export const STATIC_PAGE_KEYS = Object.keys(STATIC_PAGES) as StaticPageKey[];
export const isStaticPageKey = (key: string): key is StaticPageKey => Object.hasOwn(STATIC_PAGES, key);

export function pageDefaults(key: StaticPageKey): { title: string; description: string; keywords?: string; image?: string } {
  return STATIC_PAGES[key].defaults;
}
