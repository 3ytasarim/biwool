/**
 * İzolasyon Rehberi'nin ilk yazılarını (onaylanan tasarımdaki metinler) ekler: npm run rehber:ekle
 * Aynı adresli yazı varsa DOKUNMAZ; panelde yapılan değişikliklerin üzerine yazılmaz.
 * Yazılar TASLAK eklenir; metin onaylanınca panelden yayımlanır (ilk yazıyla birlikte rehber bölümü ve menü bağlantısı açılır).
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { slugify } from "../src/lib/slug";

const IMG = "/images/site/biwool-";
const PRODUCT = "/somine-tas-yunu/";
const p = (...t: string[]) => t.map((x) => `<p>${x}</p>`).join("");
const link = (href: string, label: string) => `<p><a href="${href}">${label}</a></p>`;

const POSTS = [
  {
    title: "Şömine izolasyonunda taş yünü nasıl seçilir?",
    topic: "Malzeme Seçimi",
    excerpt: "Şömine modelinize uygun levhayı araştırırken ölçüleri, yüzey kaplamasını ve ürün belgelerini birlikte değerlendirin.",
    image: "somine-ve-levha",
    alt: "Şömine önünde folyo kaplı levha",
    words: "folyo, teknik föy, belge, yalıtım",
    content:
      p("Şömine modelinin gerektirdiği özellikleri levhanın teknik föyü ve test raporlarıyla nasıl karşılaştırabilirsiniz?") +
      "<h2>Biwool levhanın yapısı</h2>" +
      p("Alüminyum folyo, levhanın yansıtıcı yüzeyini oluşturur. Özel yüzey teknolojisi, folyo ile taş yünü arasındaki bağlantıyı sağlar. Taş yünü, levhanın ısı yalıtımı sağlayan ana katmanıdır.") +
      `<img src="${IMG}kaplama-oncesi-isi-odasi.webp" alt="Kaplama öncesinde şömine ısı odası" width="787" height="548"><p><em>Şömine ısı odası · Kaplama öncesi temsili görünüm</em></p>` +
      `<blockquote>${p("Bağlayıcıya ait bir test değeri levhanın sürekli kullanım sıcaklığını göstermez.")}</blockquote>` +
      "<h2>Teknik özellikler ve ölçüler</h2>" +
      "<p><em>Örnek levha ölçüleri</em></p>" +
      "<table><tbody><tr><th>Özellik</th><th>Biwool levha</th></tr><tr><th>Uzunluk × genişlik</th><td>1000 × 600 mm</td></tr><tr><th>Kalınlık</th><td>25 mm</td></tr><tr><th>Levha alanı</th><td>0,60 m²</td></tr></tbody></table>" +
      link("#ref1", "[1] Tablo kaynağı ↓") +
      link(`${PRODUCT}#veri`, "Ambalaj ve palet bilgilerine bakın →") +
      "<h2>Test raporlarını okuma</h2>" +
      p("Raporun ürün adı, model kodu ve kaplama tarifini satın alacağınız levhayla karşılaştırın. Sonucu raporda belirtilen deney koşullarıyla birlikte değerlendirin.") +
      link("/test-raporlari-ve-belgeler/", "Test raporları ve belgeler →") +
      "<h2>Sık sorulan sorular</h2>" +
      `<h3>Şöminem için kaç levha gerekir?</h3>${p("Yalıtılacak toplam alanı bir levhanın alanına bölüp sonucu yukarı yuvarlayın. Kesim payı ve yerleşim için ölçülerinizi paylaşın.")}` +
      `<h3>Şömine taş yünü fiyatı için hangi bilgiler gerekli?</h3>${p('Miktar bilginizi ve teslimat ilini <a href="/iletisim/?konu=f#yazin">teklif formuna ekleyin →</a>')}` +
      `<h3>Şömine taş yününün sıcaklık sınırını nasıl öğrenebilirim?</h3>${p('Ürün modelini ve kullanım koşullarını belirterek <a href="/iletisim/?konu=d&amp;belge=foy#yazin">teknik föy isteyin →</a>')}` +
      "<h2>Kaynaklar</h2>" +
      p("<strong>[1] Biwool Şömine Taş Yünü</strong>", "Teknik özellikler ve ambalaj bilgileri") +
      link(`${PRODUCT}#veri`, "Ürün tablosunu aç →"),
  },
  {
    title: "Şömine ısı odası nedir, nerede bulunur?",
    topic: "Uygulama",
    excerpt: "Kaplama öncesi ve sonrası görsellerde şömine haznesiyle dış kaplama arasında kalan alanı inceleyin.",
    image: "kaplama-oncesi-isi-odasi",
    alt: "Kaplama öncesinde şömine ısı odası",
    words: "hazne, kaplama, uygulama, yalıtım",
    content:
      p(
        "Şömine haznesinin çevresinde dış kaplamanın arkasında kalan bölüme ısı odası denir. Bitmiş şömineye baktığınızda bu bölümde kullanılan levhaları göremezsiniz.",
        "Ürün sayfasında “Kaplama öncesi” görünümünü açın. Haznenin üst kısmındaki folyo yüzeyli levhaları bulun ve ardından tamamlanmış görünümle karşılaştırın.",
      ) + link(`${PRODUCT}#uygulama`, "İki görünümü karşılaştır →"),
  },
  {
    title: "Folyo kaplı şömine taş yünü hangi katmanlardan oluşur?",
    topic: "Malzeme Seçimi",
    excerpt: "Levha kesitinde alüminyum folyonun, bağlayıcının ve taş yününün yerini görün.",
    image: "folyo-kapli-levha",
    alt: "Folyo kaplı taş yünü levha",
    words: "aluminyum, yüzey, kesit, yapı",
    content:
      p(
        "Levhanın gümüş renkli yüzeyi alüminyum folyodur.",
        "Folyo kalınlığı mikrometre, levha kalınlığı milimetre cinsinden ifade edilebilir. İki değer ürünün farklı katmanlarını tarif eder.",
      ) + link(`${PRODUCT}#teknik`, "Levhanın yapısını incele →"),
  },
  {
    title: "15 m² şömine izolasyonu için kaç levha gerekir?",
    topic: "Miktar Hesabı",
    excerpt: "Örnek bir alan üzerinden levha sayısı ile tam koli karşılığının nasıl hesaplandığını inceleyin.",
    image: "proje-cizimi",
    alt: "Şömine proje çizimi ve ölçüler",
    words: "metrekare, m2, adet, koli, hesaplama, yalıtım",
    content:
      p(
        "1000 × 600 mm boyutundaki bir Biwool levha 0,60 m² alan kaplar. Kesim payı olmadan 15 m² için 15 ÷ 0,60 = 25 levha gerekir.",
        "Bir kolide 12 levha olduğundan 25 levhanın tam koli karşılığı 3 kolidir. Bu üç kolide toplam 36 levha bulunur. Kesim payını değiştirmek için hesaplayıcıyı açın.",
      ) + link(`${PRODUCT}#hesap`, "Levha ihtiyacını hesapla →"),
  },
  {
    title: "Şömine taş yünü test raporunda nelere bakılır?",
    topic: "Test Raporları",
    excerpt: "Rapordaki ürün kodunu, numune özelliklerini ve deney kapsamını elinizdeki levhayla karşılaştırın.",
    image: "levha-kontrolu",
    alt: "Levhanın raporla karşılaştırılması",
    words: "belge, belgeler, numune, raporu",
    content:
      p(
        "Ürün adıyla başlayın. Raporun model kodu, kaplama tarifi ve numune kalınlığı ile teklifinizdeki ürün bilgilerini yan yana koyun.",
        "Ardından deneyin hangi özelliği ölçtüğüne bakın. Model veya numune bilgisi eşleşmiyorsa ilgili ürünün güncel raporunu teknik ekipten isteyin.",
      ) + link("/test-raporlari-ve-belgeler/", "Test raporları ve belgeler →"),
  },
  {
    title: "Kesim payı şömine taş yünü ihtiyacını nasıl değiştirir?",
    topic: "Miktar Hesabı",
    excerpt: "Aynı yüzey için kesim payı eklediğinizde levha adedinin ve koli sayısının nasıl değiştiğini görün.",
    image: "istiflenmis-levhalar",
    alt: "Üst üste yerleştirilmiş levhalar",
    words: "fire, metrekare, m2, hesaplama",
    content:
      p(
        "15 m² için %10 kesim payı seçildiğinde hesap alanı 16,50 m² olur. 0,60 m² büyüklüğündeki levhalarla 27,5 levha hesaplanır. Bu değer 28 levhaya yuvarlanır.",
        "Kesim payı olmadan 25 levha gerekiyordu. Her iki örnekte 12 levhalık tam koli karşılığı 3 kalır. Projeniz için kesim planını uygulama ekibiyle değerlendirin.",
      ) + link(`${PRODUCT}#hesap`, "Kesim payını değiştir →"),
  },
  {
    title: "Şömine izolasyonu için teklif alırken hangi bilgiler gerekir?",
    topic: "Uygulama",
    excerpt: "Teklif istemeden önce yüzey ölçülerini, uygulama alanını ve teslimat bilgilerini hazırlayın.",
    image: "tamamlanmis-somine",
    alt: "Dış kaplaması tamamlanmış şömine",
    words: "fiyat, proje, destek, teslimat, yalıtım",
    content:
      p(
        "Teklif talebinizde şömine modelini, uygulama alanını ve teslimat ilini paylaşın. Miktarı bilmiyorsanız elinizdeki yüzey ölçülerini proje notuna ekleyebilirsiniz.",
        "Miktarı hesaplarken toplam metrekareyi ve seçtiğiniz kesim payını ayrıca belirtin. Hesaplayıcıdaki teklif düğmesi bu iki bilgiyi forma aktarır.",
      ) + link("/iletisim/?konu=f#yazin", "Fiyat Teklifi Al →"),
  },
];

async function main() {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL?.replace(/sslmode=require\b/, "sslmode=verify-full") }) });
  try {
    for (const [i, x] of POSTS.entries()) {
      const slug = slugify(x.title.replace("²", "2"));
      if (await prisma.blogPost.findUnique({ where: { slug }, select: { id: true } })) {
        console.log(`= var, dokunulmadı: ${slug}`);
        continue;
      }
      const tag = { name: x.topic, slug: slugify(x.topic) };
      await prisma.blogPost.create({
        data: {
          title: x.title,
          slug,
          excerpt: x.excerpt,
          content: x.content,
          coverImage: `${IMG}${x.image}.webp`,
          coverImageAlt: x.alt,
          metaKeywords: x.words,
          published: false,
          featured: i === 0,
          tags: { connectOrCreate: [{ where: { slug: tag.slug }, create: tag }] },
        },
      });
      console.log(`+ eklendi: ${slug}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
