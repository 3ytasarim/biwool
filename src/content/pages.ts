/**
 * Sayfa metinleri ve görselleri (onaylanan tasarım taslağındaki metinler). Admin > Sayfalar'dan düzenlenen
 * değerler PageContent tablosunda saklanır ve bunların yerine geçer; kayıt yoksa buradakiler gösterilir.
 */

export type Item = { title: string; text: string };

const IMG = "/images/site/biwool-";

/** Test Raporları sayfasındaki beş belge; anasayfa ve ürün sayfasındaki belge şeridi de bunları kullanır. */
export const DOC_KEYS = ["yangin", "voc", "rohs", "performans", "ce"] as const;
export type DocKey = (typeof DOC_KEYS)[number];
/** Belge kaydının doğrulanması gereken alanları; hepsi dolmadan belge sitede yayımlanamaz (sayfalar/actions.ts). */
export const DOC_RECORD = { No: "Belge / rapor numarası", Issuer: "Düzenleyen kurum", Date: "Belge tarihi", Sample: "Ürün ve numune tarifi", Scope: "Kapsam", Version: "Dosya sürümü" } as const;
type DocField = "Status" | "Label" | "Title" | "Short" | "Text" | "Question" | "Info" | "File" | keyof typeof DOC_RECORD;
type DocText = Record<"Label" | "Title" | "Short" | "Text" | "Question" | "Info", string>;
const doc = <K extends DocKey>(k: K, v: DocText) =>
  Object.fromEntries(Object.entries({ Status: "", File: "", No: "", Issuer: "", Date: "", Sample: "", Scope: "", Version: "", ...v }).map(([f, t]) => [k + f, t])) as Record<`${K}${DocField}`, string>;

export const DEFAULTS = {
  home: {
    eyebrow: "BIWOOL ŞÖMİNE TAŞ YÜNÜ",
    title: "Şömine Isı Odası\nİzolasyon Levhası",
    text: "Biwool, şömine ısı odasının yalıtımı için tek yüzü alüminyum folyo kaplı taş yünü levha üretir.",
    image: `${IMG}isi-odasi-levha-katmanlari.webp`,
    imageAlt: "Alüminyum folyo, bağlayıcı ve taş yünü levha",
    docsTitle: "Test Raporları ve Belgeler",
    docsText: "Şömine taş yünü için projenizde istenen belgeyi teknik ekibimize iletin.",
    whyEyebrow: "ŞÖMİNE ISI ODASI İZOLASYONU",
    whyTitle: "Neden Biwool?",
    why: [
      { title: "Şömine ısı odasına özel levha", text: "Levha, şömine haznesi ile dış kaplama arasında kalan alanın yalıtımı için tasarlandı." },
      { title: "Özel yüzey teknolojisi", text: "Alüminyum folyo, levhanın bir yüzünü kaplar. Folyo ve taş yününün birleşimini ürün kesitinde görebilirsiniz." },
      { title: "İstanbul’da yerli üretim", text: "Levhalarımızı 2020’den beri kendi tesisimizde üretiyoruz." },
      { title: "Doğrudan teknik destek", text: "Proje ölçülerinizi paylaşın. Gereken levha sayısını ve koli karşılığını birlikte hesaplayalım." },
    ] as Item[],
    whyImage: `${IMG}istiflenmis-levhalar.webp`,
    whyImageAlt: "Üst üste yerleştirilmiş Biwool levhalar",
    plantEyebrow: "TUZLA · İSTANBUL",
    plantTitle: "Biwool kimler için üretim yapıyor?",
    plantText: "Şömine üreticileri, mimarlar ve uygulama ekipleri için Tuzla’da üretim yapıyoruz.",
    plantImage: `${IMG}uretim-tesisi.webp`,
    plantImageAlt: "Üretim tesisinde folyo kaplı taş yünü levha",
    plantNote: "Temsili üretim görseli",
    useEyebrow: "KAPLAMA ÖNCESİ",
    useTitle: "Şömine taş yünü nerede kullanılır?",
    useText: "Görselde haznenin üzerindeki gümüş renkli levhalar, şömine tamamlandığında dış kaplamanın arkasında kalır.",
    useImage: `${IMG}kaplama-oncesi-isi-odasi.webp`,
    useImageAlt: "Kaplama öncesinde şömine haznesinin üzerindeki Biwool levhalar",
    useNote: "Temsili uygulama görseli",
    faqEyebrow: "TEKNİK BİLGİ",
    faqTitle: "Şömine Taş Yünü Hakkında Sık Sorulan Sorular",
    faqText: "Levha seçimi, folyo kaplama, kullanım koşulları ve doğrudan üreticiden temin hakkında kısa yanıtlar.",
    faq: [
      { title: "Şömine taş yünü ile normal taş yünü arasında ne fark var?", text: "Taş yünü aynı malzeme grubunu ifade eder. Levhanın kullanım amacı ve kaplaması ürüne göre değişir. Biwool’un şömine ısı odası için ürettiği levhanın bir yüzü alüminyum folyo kaplıdır. Karşılaştırırken iki ürünün teknik föyündeki kullanım alanlarına bakın." },
      { title: "Şöminemde hangi yalıtım levhasını kullanabilirim?", text: "Seçim, şömine modelinin montaj koşullarına bağlıdır. Hazne üreticisinin kılavuzundaki malzeme şartlarını levhanın teknik föyüyle karşılaştırın. Teknik destek için marka ve modeli paylaşabilirsiniz." },
      { title: "Şömine taş yünündeki alüminyum folyo ne işe yarar?", text: "Alüminyum folyo, levhanın yansıtıcı yüzeyini oluşturur. Taş yünü ise ana yalıtım katmanıdır. Biwool levhanın iki bölümünü büyütülmüş kesitte inceleyebilirsiniz. [Ürün kesitini inceleyin →](/somine-tas-yunu/#teknik)" },
      { title: "Şömine taş yünü kaç dereceye kadar kullanılabilir?", text: "Sürekli kullanım sıcaklığını ilgili levhanın güncel teknik föyünden kontrol edin. Tek bir bileşene ait sıcaklık değeri, folyo kaplı levhanın tamamı için kullanım sınırı vermez." },
      { title: "Şömine taş yünü ısındığında koku yapar mı?", text: "Yalnızca ürün adından yola çıkarak koku oluşup oluşmayacağı söylenemez. Emisyon raporu için test edilen numuneyi ve deney koşullarını sorun. VOC sonucu tek başına kokusuzluk garantisi vermez." },
      { title: "Şömine taş yününü doğrudan üreticiden nasıl temin edebilirim?", text: "Biwool’un Tuzla’daki ekibinden fiyat teklifi isteyebilirsiniz. Levha miktarını ve teslimat ilini belirtin. Miktarı bilmiyorsanız yüzey ölçülerini paylaşabilirsiniz. [Fiyat teklifi alın →](/iletisim/?konu=f#yazin)" },
    ] as Item[],
    ctaTitle: "Şömine taş yünü için teklif alın",
    ctaText: "Fiyat teklifi isteyin veya projenize uygun levhayı seçmek için ekibimize danışın.",
  },
  product: {
    eyebrow: "ISI ODASI İZOLASYONU",
    title: "Biwool Şömine\nTaş Yünü",
    text: "Şömine ısı odası için ürettiğimiz 100 × 60 cm taş yünü levha, 25 mm kalınlığındadır. Levhanın bir yüzü alüminyum folyo kaplıdır.",
    image: `${IMG}folyo-kapli-levha.webp`,
    imageAlt: "Folyo kaplı Biwool şömine taş yünü levha",
    edgeImage: `${IMG}istiflenmis-levhalar.webp`,
    edgeImageAlt: "Üst üste yerleştirilmiş levhaların kenarları",
    facts: [
      { title: "25 mm", text: "Levha kalınlığı" },
      { title: "0,60 m²", text: "Levha alanı" },
      { title: "7,20 m²", text: "Koli alanı" },
    ] as Item[],
    cutEyebrow: "ÜRÜN KESİTİ",
    cutTitle: "Folyo kaplı levhanın yapısı",
    layers: [
      { title: "Alüminyum folyo", text: "Levhanın bir yüzünü kaplar. Kesitteki ince, gümüş renkli katmandır." },
      { title: "Özel yüzey teknolojisi", text: "Bağlayıcı, alüminyum folyo ile taş yününü bir arada tutar." },
      { title: "Taş yünü levha", text: "Levhanın ana yalıtım katmanıdır." },
    ] as Item[],
    cutImage: `${IMG}levha-kesiti.webp`,
    cutImageAlt: "Biwool taş yünü ve folyo yüzeyinin temsili kesiti",
    specTitle: "Teknik özellikler ve ambalaj bilgileri",
    boardCaption: "Levha özellikleri",
    board: [
      { title: "Uzunluk × genişlik", text: "1000 × 600 mm" },
      { title: "Kalınlık", text: "25 mm" },
      { title: "Levha alanı", text: "0,60 m²" },
      { title: "Yüzey kaplaması", text: "Alüminyum folyo" },
      { title: "Kaplama yönü", text: "Tek yüz" },
      { title: "Kullanım alanı", text: "Şömine ısı odası" },
      { title: "Üretim yeri", text: "Tuzla, İstanbul" },
    ] as Item[],
    packCaption: "Koli ve palet bilgileri",
    pack: [
      { title: "Koli içeriği", text: "12 levha" },
      { title: "Koli alanı", text: "7,20 m²" },
      { title: "Koli ağırlığı", text: "Yaklaşık 24 kg" },
      { title: "Palet içeriği", text: "14 koli" },
      { title: "Paletteki levha sayısı", text: "168 adet" },
      { title: "Palet alanı", text: "100,80 m²" },
      { title: "14 kolinin ağırlığı", text: "Yaklaşık 336 kg" },
    ] as Item[],
    specNote: "14 kolinin toplam ağırlığına ahşap palet ve ek ambalaj dahil değildir.",
    calcTitle: "Şömineniz için kaç levha gerekir?",
    calcText: "Yalıtılacak her yüzeyin alanını ayrı hesaplayıp toplayın. Toplamı m² olarak girin ve kesim planınıza uygun payı seçin.",
    useEyebrow: "UYGULAMA ÖRNEĞİ",
    useTitle: "Şömine taş yünü nerede kalır?",
    useText: "Biwool levhalar, şömine haznesiyle dış kaplama arasındaki ısı odasında yer alır. Kaplama öncesi görüntüde levhaların gümüş renkli yüzünü görebilirsiniz.\nİki görünüm arasında geçiş yaparak levhaların konumunu karşılaştırın.",
    beforeImage: `${IMG}kaplama-oncesi-isi-odasi.webp`,
    beforeImageAlt: "Isı odasında folyo kaplı levhalar",
    afterImage: `${IMG}tamamlanmis-somine.webp`,
    afterImageAlt: "Dış kaplaması tamamlanmış şömine",
    useNote: "Temsili uygulama görseli",
    faqTitle: "Biwool Şömine Taş Yünü Hakkında Sık Sorulan Sorular",
    faq: [
      { title: "Biwool şömine taş yününün ölçüleri nedir?", text: "Bir levha 100 cm uzunluğunda, 60 cm genişliğinde ve 2,5 cm kalınlığındadır. Teknik çizimde bu ölçüler 1000 × 600 × 25 mm olarak gösterilir." },
      { title: "Şömine taş yününde 25 mm ölçüsü folyoya mı ait?", text: "25 mm, Biwool levhanın toplam kalınlığıdır. Folyo kalınlığı hakkında bilgi almak için teknik ekibimize ulaşabilirsiniz." },
      { title: "Biwool şömine taş yününün iki yüzü de folyo kaplı mı?", text: "Alüminyum folyo yalnızca bir yüzü kaplar. Ürün görselinde “Kenar detayı” seçeneğiyle folyonun taş yünüyle birleştiği yeri görebilirsiniz." },
      { title: "Şömine taş yünü hesabında hangi ölçüleri girmeliyim?", text: "Şöminenin taban alanı yerine yalıtılacak yüzeylerin toplam alanını girin. Örneğin 2 m² ve 3 m² büyüklüğünde iki yüzey için hesaplayıcıya 5 m² yazın." },
      { title: "Şömine taş yünü hesabına kesim payı ekleyince sonuç nasıl değişir?", text: "10 m² için kesim payı olmadan 17 levha gerekir. %10 pay seçerseniz hesaplanan alan 11 m²’ye, ihtiyaç 19 levhaya çıkar. Bu oran örnek amaçlıdır. Kesim payını yüzeylerin biçimine ve levha yerleşimine göre seçin." },
      { title: "7,21 m² şömine izolasyonu için neden 13 levha gerekiyor?", text: "12 levhanın toplam alanı 7,20 m²’dir. Kesim payı eklenmese bile 7,21 m² için 12 levha yetmez. Hesaplayıcı bu yüzden 13 levha ve tam koli karşılığı olarak 2 koli gösterir." },
      { title: "Bir koli Biwool şömine taş yünü kaç kilo?", text: "12 levhalık bir koli yaklaşık 24 kg ağırlığındadır. İki kolinin toplam ağırlığı ise yaklaşık 48 kg’dır." },
      { title: "Bir palette kaç koli şömine taş yünü bulunur?", text: "Bir palette 14 koli, yani 168 levha bulunur. Toplam levha alanı 100,80 m²’dir. Koliler yaklaşık 336 kg gelir. Ahşap palet ve ek ambalaj bu ağırlığa dahil değildir." },
      { title: "Projem için Biwool şömine taş yünü teknik föyünü nasıl alabilirim?", text: "Belge talebi formunda teknik föyü seçin ve e-posta adresinizi yazın. Projenizde istenen özel bir belge varsa adını da iletebilirsiniz." },
      { title: "Hesapladığım şömine taş yünü miktarıyla nasıl fiyat alabilirim?", text: "Hesaplayıcıda “Bu Miktarla Teklif Al” düğmesine basın. Levha sayısı forma aktarılır. Adınızı, soyadınızı ve telefon numaranızı girin. Teslimat ilini de paylaşırsanız ekibimiz teklifinizi buna göre hazırlayabilir." },
    ] as Item[],
    ctaTitle: "Şömine taş yünü için fiyat teklifi alın",
    ctaText: "Levha adedini veya toplam alanı ve teslimat ilini paylaşın. Miktardan emin değilseniz ölçülerinizi teknik ekibimize iletin.",
  },
  about: {
    eyebrow: "YERLİ ŞÖMİNE TAŞ YÜNÜ ÜRETİCİSİ",
    title: "Biwool Hakkında",
    text: "Biwool, 2020’den beri İstanbul Tuzla’da şömine ısı odaları için yalıtım levhası üreten bir Türk markasıdır.",
    image: `${IMG}uretimde-levha-kontrolu.webp`,
    imageAlt: "Folyo kaplı taş yünü levhaları inceleyen üretim çalışanının temsili görseli",
    imageNote: "Temsili görsel",
    supportEyebrow: "PROJE DESTEĞİ",
    supportTitle: "Şömine projelerine nasıl destek veriyoruz?",
    supportText:
      "Şömine üreticileri ve mimarlarla projede aranan özellikleri, ürünün teknik föyü ve test raporları üzerinden değerlendiriyoruz.\nUygulama ekipleri yalıtılacak yüzeylerin ölçülerini paylaştığında levha ihtiyacını birlikte hesaplıyor, teslimat planını görüşüyoruz.",
    supportImage: `${IMG}proje-gorusmesi.webp`,
    supportImageAlt: "Şömine çizimi ve levha numunesiyle proje görüşmesi",
    supportNote: "Temsili görsel",
    missionLabel: "MİSYONUMUZ",
    missionTitle: "Levha seçimini kolaylaştırmak",
    missionText: "Amacımız, proje şartnamesindeki her özelliği doğru ürün belgesiyle karşılaştırmanızı kolaylaştırmak.",
    visionLabel: "VİZYONUMUZ",
    visionTitle: "Tuzla’dan yeni pazarlara ulaşmak",
    visionText: "Türkiye’de daha fazla şömine üreticisiyle çalışmayı ve Tuzla’da ürettiğimiz levhaları yeni ihracat pazarlarına taşımayı hedefliyoruz.",
    docsTitle: "Test raporları ve belgeler",
    docsText: "Hangi testin neyi ölçtüğünü inceleyin ve projeniz için gereken belgeyi talep edin.",
    ctaTitle: "Şömine projenizi bizimle paylaşın",
    ctaText: "Şartnamenizi veya proje çiziminizi gönderin. Levha seçimini ve teslimat planını birlikte değerlendirelim.",
  },
  reports: {
    eyebrow: "BIWOOL ŞÖMİNE TAŞ YÜNÜ",
    title: "Test Raporları\nve Belgeler",
    text: "Şömine projenizde istenen test raporunu veya teknik belgeyi bize bildirin. Şartnamenizde geçen özellikleri ve ürün bilgilerini paylaşarak teknik ekibimizden destek alabilirsiniz.",
    image: `${IMG}test-raporu-ve-numune.webp`,
    imageAlt: "Folyo kaplı taş yünü numunesi ve teknik çizim",
    listTitle: "Şömine taş yünü belgeleri",
    ...doc("yangin", {
      Label: "SINIFLANDIRMA",
      Title: "Yangına Tepki",
      Short: "Sınıflandırma kapsamı",
      Text: "Şömine levhasının yangına tepki sınıfını incelerken raporda hangi kaplamanın ve numunenin tanımlandığına bakın.",
      Question: "Rapordaki sınıf hangi levha için geçerli?",
      Info: "Ürün kodunu, kalınlığı ve yüzey kaplamasını karşılaştırın. Raporda belirtilen uygulama koşullarını kontrol edin. Bu sınıftan şömine sisteminin kaç dakika yangına dayanacağı sonucunu çıkarmayın.",
    }),
    ...doc("voc", {
      Label: "EMİSYON TESTİ",
      Title: "VOC Emisyonu",
      Short: "Ölçüm koşulları",
      Text: "Uçucu organik bileşiklerin (VOC) hangi koşullarda ölçüldüğünü ve sonuçların hangi birimle verildiğini kontrol edin.",
      Question: "İki VOC ölçümünü nasıl karşılaştırabilirim?",
      Info: "Önce ölçülen bileşiklere, numuneye, sıcaklığa ve ölçüm süresine bakın. Yöntem veya birim farklıysa değerleri doğrudan karşılaştırmayın. Bir emisyon ölçümünden kokusuzluk garantisi çıkarılamaz.",
    }),
    ...doc("rohs", {
      Label: "MADDE ANALİZİ",
      Title: "RoHS",
      Short: "İncelenen maddeler",
      Text: "Analizde hangi numunenin ve hangi maddelerin incelendiğini kontrol edin. Sonuçları her madde için ayrı okuyun.",
      Question: "Analiz levhanın tamamını mı kapsıyor?",
      Info: "Numune tanımında folyo, taş yünü veya bitmiş levhadan hangisinin yer aldığını inceleyin. Tek bir bileşenin sonucunu tüm levhaya genellemeyin. Malzeme analiziyle havaya salınan bileşiklerin ölçümü farklı soruları yanıtlar.",
    }),
    ...doc("performans", {
      Label: "DENEY KAPSAMI",
      Title: "Ürün Performansı",
      Short: "Numune özellikleri",
      Text: "Şartnamenizde aranan özelliği raporda bulun. Deney yöntemini, ölçü birimini ve numune kalınlığını karşılaştırın.",
      Question: "Aradığım özellik raporda yoksa ne yapmalıyım?",
      Info: "Ürün kodunu ve şartnamedeki maddeyi teknik ekibe gönderin. İlgili deneyin belgesini isteyin. Bir özelliğin raporda yer almaması, o özelliğin test edildiğini veya belirli bir değeri sağladığını göstermez.",
    }),
    ...doc("ce", {
      Label: "ÜRÜN BEYANI",
      Title: "CE İşaretlemesi",
      Short: "Kapsam ve açıklama",
      Text: "Ürün koduna ve kullanım amacına karşılık gelen beyanı ve CE işaretleme bilgilerini teknik ekibimizden isteyin.",
      Question: "CE işaretlemesi için hangi bilgileri karşılaştırmalıyım?",
      Info: "Etiketteki ürün tanımını ve kodunu ilgili beyanla eşleştirin. Kullanım amacına ve beyan edilen özelliklere bakın. Şartnamede belirli bir deney raporu isteniyorsa o raporu ayrıca talep edin.",
    }),
    checkEyebrow: "BELGE REHBERİ",
    checkTitle: "Test raporu elinizdeki levhaya ait mi?",
    checks: [
      { title: "Ürün adını karşılaştırın", text: "Rapordaki ürün adını ve varsa model kodunu levha etiketiyle karşılaştırın." },
      { title: "Numune tarifini okuyun", text: "Örneğin 25 mm kalınlığında, tek yüzü folyo kaplı levha için rapor arıyorsanız bu özellikleri numune tarifinde kontrol edin." },
      { title: "Deney koşullarını kontrol edin", text: "Rapor tarihini, deney yöntemini ve ölçüm koşullarını proje şartnamesiyle karşılaştırın. Bir fark görürseniz rapor numarasını ekibimize iletin." },
    ] as Item[],
    checkImage: `${IMG}levha-kontrolu.webp`,
    checkImageAlt: "Temsili levha kontrolü",
    ctaTitle: "Şömine projeniz için destek alın",
    ctaText: "Projenizde hangi belgenin istendiğini belirtin. Teknik ekibimizle raporun kapsamını görüşün.",
  },
  guide: {
    title: "Şömine İzolasyon Rehberi",
    text: "Malzeme seçimi, uygulama, miktar hesabı ve test raporları arasından konunuzu seçin.",
    calcTitle: "Levha ve koli ihtiyacınızı hesaplayın",
    calcText: "Yalıtılacak toplam alanı girin ve kesim payını seçin. Levha sayısını ve tam koli karşılığını görün.",
    ctaTitle: "Şömine izolasyonu için proje desteği alın",
    ctaText: "Aradığınız yanıtı bulamadıysanız sorunuzu veya proje çiziminizi ekibimize iletin.",
    postCtaTitle: "Şömine projeniz için desteğe mi ihtiyacınız var?",
    postCtaText: "Okuduğunuz rehberle ilgili sorunuz varsa şömine modelini ve proje ölçülerini paylaşın.",
  },
  contact: {
    eyebrow: "ŞÖMİNE TAŞ YÜNÜ  ·  TUZLA, İSTANBUL",
    title: "Biwool İletişim",
    text: "Şömine taş yünüyle ilgili talebinizi formdan iletin veya Tuzla’daki ekibimize doğrudan ulaşın.",
    formTitle: "Talebinizi iletin",
    plantEyebrow: "TUZLA · İSTANBUL",
    plantTitle: "Biwool Tuzla üretim tesisi",
    plantImage: `${IMG}proje-gorusmesi.webp`,
    plantImageAlt: "Taş yünü numunesi ve proje çizimi üzerinde teknik görüşme",
    plantNote: "Temsili görsel",
  },
  legal: {
    kvkkText: "",
    privacyText: "",
    cookiesText: "",
  },
};

export type PageKey = keyof typeof DEFAULTS;
export type PageData<K extends PageKey> = (typeof DEFAULTS)[K];

export type FieldDef =
  | { key: string; label: string; type: "text" | "textarea" | "url"; hint?: string; rows?: number }
  | { key: string; label: string; type: "image"; altKey: string; aspect?: string; hint?: string }
  | { key: string; label: string; type: "pdf"; hint?: string }
  | { key: string; label: string; type: "select"; options: { value: string; label: string }[]; hint?: string }
  | { key: string; label: string; type: "items"; hint?: string; addLabel?: string };

type Section = { title: string; description?: string; fields: FieldDef[] };

const text = (key: string, label: string, hint?: string): FieldDef => ({ key, label, type: "text", hint });
const area = (key: string, label: string, rows = 3, hint?: string): FieldDef => ({ key, label, type: "textarea", rows, hint });
const image = (key: string, label: string, aspect = "aspect-[3/2]"): FieldDef => ({ key, label, type: "image", altKey: `${key}Alt`, aspect });
const items = (key: string, label: string, addLabel: string, hint?: string): FieldDef => ({ key, label, type: "items", addLabel, hint });

const BREAK = "Yeni satır, başlıkta satır sonu olur.";
const LINK = "Metne bağlantı eklemek için: [Bağlantı yazısı](/iletisim/)";
const cta: Section = { title: "Alt teklif bandı", fields: [text("ctaTitle", "Başlık"), area("ctaText", "Metin", 2)] };

const DOC_NAMES: Record<DocKey, string> = { yangin: "Yangına Tepki", voc: "VOC Emisyonu", rohs: "RoHS", performans: "Ürün Performansı", ce: "CE İşaretlemesi" };
const docSection = (k: DocKey): Section => ({
  title: `Belge: ${DOC_NAMES[k]}`,
  description: "Taslak belge sitede hiçbir yerde görünmez. Yayımlamak için belge numarası, kurum, tarih, numune, kapsam ve sürüm bilgilerinin tamamı gerekir.",
  fields: [
    {
      key: `${k}Status`,
      label: "Yayın durumu ve paylaşım izni",
      type: "select",
      options: [
        { value: "", label: "Taslak (sitede görünmez)" },
        { value: "talep", label: "Talep üzerine (dosya gösterilmez, form açılır)" },
        { value: "acik", label: "Açık erişim (PDF açılır ve indirilir)" },
      ],
    },
    ...Object.entries(DOC_RECORD).map(([f, label]) => text(`${k}${f}`, label)),
    { key: `${k}File`, label: "Belge dosyası (PDF)", type: "pdf", hint: "Yalnızca “Açık erişim” için yükleyin; yüklenen dosyanın adresi herkese açıktır." },
    text(`${k}Title`, "Başlık"),
    text(`${k}Label`, "Üst yazı"),
    text(`${k}Short`, "Kısa açıklama", "Anasayfa ve ürün sayfasındaki belge şeridinde görünür."),
    area(`${k}Text`, "Açıklama", 2),
    text(`${k}Question`, "Pencerede sorulan soru"),
    area(`${k}Info`, "Sorunun yanıtı", 3),
  ],
});

/** Admin > Sayfalar formlarının alanları (sırasıyla). */
export const PAGE_FORMS: Record<PageKey, { label: string; path: string; sections: Section[] }> = {
  home: {
    label: "Anasayfa",
    path: "/",
    sections: [
      { title: "Giriş alanı", fields: [text("eyebrow", "Üst yazı"), area("title", "Başlık", 2, BREAK), area("text", "Açıklama", 2), image("image", "Görsel", "aspect-square max-w-xs")] },
      { title: "Belge şeridi", description: "Belgelerin kendisi “Test Raporları” sayfasından düzenlenir.", fields: [text("docsTitle", "Başlık"), area("docsText", "Metin", 2, "Yayında belge yokken gösterilir.")] },
      { title: "Neden Biwool", fields: [text("whyEyebrow", "Üst yazı"), text("whyTitle", "Başlık"), items("why", "Maddeler", "Madde ekle"), image("whyImage", "Görsel", "aspect-[3/4] max-w-52")] },
      { title: "Üretim", fields: [text("plantEyebrow", "Üst yazı"), text("plantTitle", "Başlık"), area("plantText", "Metin", 2), image("plantImage", "Görsel"), text("plantNote", "Görsel notu")] },
      { title: "Kullanım yeri", fields: [text("useEyebrow", "Üst yazı"), text("useTitle", "Başlık"), area("useText", "Metin", 2), image("useImage", "Görsel"), text("useNote", "Görsel notu")] },
      { title: "Sık sorulan sorular", fields: [text("faqEyebrow", "Üst yazı"), text("faqTitle", "Başlık"), area("faqText", "Açıklama", 2), items("faq", "Sorular", "Soru ekle", LINK)] },
      cta,
    ],
  },
  product: {
    label: "Şömine Taş Yünü",
    path: "/somine-tas-yunu/",
    sections: [
      { title: "Giriş alanı", fields: [text("eyebrow", "Üst yazı"), area("title", "Başlık", 2, BREAK), area("text", "Açıklama", 3), image("image", "Ürün görünümü"), image("edgeImage", "Kenar detayı"), items("facts", "Öne çıkan ölçüler", "Ölçü ekle")] },
      { title: "Ürün kesiti", fields: [text("cutEyebrow", "Üst yazı"), text("cutTitle", "Başlık"), items("layers", "Katmanlar", "Katman ekle"), image("cutImage", "Kesit görseli")] },
      {
        title: "Teknik özellikler ve ambalaj",
        description: "Levha hesaplayıcı 0,60 m² levha ve 12 levhalık koliye göre çalışır; bu iki ölçü değişirse hesaplayıcının da güncellenmesi gerekir.",
        fields: [text("specTitle", "Başlık"), text("boardCaption", "1. tablo başlığı"), items("board", "Levha özellikleri", "Satır ekle"), text("packCaption", "2. tablo başlığı"), items("pack", "Koli ve palet bilgileri", "Satır ekle"), text("specNote", "Tablo notu")],
      },
      { title: "Levha hesaplayıcı", fields: [text("calcTitle", "Başlık"), area("calcText", "Açıklama", 3)] },
      { title: "Uygulama örneği", fields: [text("useEyebrow", "Üst yazı"), text("useTitle", "Başlık"), area("useText", "Metin", 5, "Her satır ayrı paragraf olur."), image("beforeImage", "Kaplama öncesi"), image("afterImage", "Tamamlanmış şömine"), text("useNote", "Görsel notu")] },
      { title: "Sık sorulan sorular", fields: [text("faqTitle", "Başlık"), items("faq", "Sorular", "Soru ekle", LINK)] },
      cta,
    ],
  },
  reports: {
    label: "Test Raporları",
    path: "/test-raporlari-ve-belgeler/",
    sections: [
      { title: "Giriş alanı", fields: [text("eyebrow", "Üst yazı"), area("title", "Başlık", 2, BREAK), area("text", "Açıklama", 3), image("image", "Görsel")] },
      { title: "Belge listesi", fields: [text("listTitle", "Başlık")] },
      ...DOC_KEYS.map(docSection),
      { title: "Belge rehberi", fields: [text("checkEyebrow", "Üst yazı"), text("checkTitle", "Başlık"), items("checks", "Adımlar", "Adım ekle"), image("checkImage", "Görsel")] },
      cta,
    ],
  },
  guide: {
    label: "İzolasyon Rehberi",
    path: "/izolasyon-rehberi/",
    sections: [
      { title: "Liste sayfası", description: "Rehber yazıları Blog bölümünden eklenir ve düzenlenir.", fields: [text("title", "Başlık"), area("text", "Açıklama", 2)] },
      { title: "Hesaplama bandı", fields: [text("calcTitle", "Başlık"), area("calcText", "Metin", 2)] },
      { ...cta, title: "Liste sayfası teklif bandı" },
      { title: "Yazı sayfası teklif bandı", fields: [text("postCtaTitle", "Başlık"), area("postCtaText", "Metin", 2)] },
    ],
  },
  about: {
    label: "Hakkımızda",
    path: "/hakkimizda/",
    sections: [
      { title: "Giriş alanı", fields: [text("eyebrow", "Üst yazı"), area("title", "Başlık", 2, BREAK), area("text", "Açıklama", 3), image("image", "Görsel"), text("imageNote", "Görsel notu")] },
      { title: "Proje desteği", fields: [text("supportEyebrow", "Üst yazı"), text("supportTitle", "Başlık"), area("supportText", "Metin", 5, "Her satır ayrı paragraf olur."), image("supportImage", "Görsel"), text("supportNote", "Görsel notu")] },
      { title: "Misyon ve vizyon", fields: [text("missionLabel", "Misyon üst yazısı"), text("missionTitle", "Misyon başlığı"), area("missionText", "Misyon metni", 3), text("visionLabel", "Vizyon üst yazısı"), text("visionTitle", "Vizyon başlığı"), area("visionText", "Vizyon metni", 3)] },
      { title: "Belgeler", fields: [text("docsTitle", "Başlık"), area("docsText", "Metin", 2)] },
      cta,
    ],
  },
  contact: {
    label: "İletişim",
    path: "/iletisim/",
    sections: [
      { title: "Giriş alanı", description: "Adres, telefon, e-posta ve çalışma saatleri Site ayarları’ndan değiştirilir.", fields: [text("eyebrow", "Üst yazı"), text("title", "Başlık"), area("text", "Açıklama", 3)] },
      { title: "Form", fields: [text("formTitle", "Başlık")] },
      { title: "Üretim tesisi", fields: [text("plantEyebrow", "Üst yazı"), text("plantTitle", "Başlık"), image("plantImage", "Görsel"), text("plantNote", "Görsel notu")] },
    ],
  },
  legal: {
    label: "Yasal metinler",
    path: "/kvkk-aydinlatma-metni/",
    sections: [
      {
        title: "Onaylı yasal metinler",
        description: "Metni boş olan sayfa yayımlanmaz ve alt bilgide bağlantısı görünmez. Yalnızca onaylı metinleri yapıştırın.",
        fields: [area("kvkkText", "KVKK aydınlatma metni", 14, "Alt bilgide ve talep formunun altında bağlantısı çıkar."), area("privacyText", "Gizlilik politikası", 14), area("cookiesText", "Çerez politikası", 14)],
      },
    ],
  },
};

export const PAGE_KEYS = Object.keys(PAGE_FORMS) as PageKey[];
export const isPageKey = (k: string): k is PageKey => Object.hasOwn(DEFAULTS, k);
