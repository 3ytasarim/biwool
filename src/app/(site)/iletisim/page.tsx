import Link from "next/link";
import { ContactForm } from "@/components/site/ContactForm";
import { CopyAddress } from "@/components/site/CopyAddress";
import { PageSchema } from "@/components/site/PageSchema";
import { Pic } from "@/components/site/Pic";
import { getPage } from "@/lib/content";
import { activeDocs } from "@/lib/docs";
import { isGuideOpen } from "@/lib/queries";
import { routes } from "@/lib/routes";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";
import { directionsHref, getSiteSettings, telHref } from "@/lib/settings";
import "@/styles/iletisim.css";

export const revalidate = 300;
export const generateMetadata = () => buildStaticPageMetadata("iletisim");

const Icon = ({ d }: { d: string }) => (
  <span className="bicon">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  </span>
);

function Canal({ href, icon, label, value, arrow = "↗" }: { href: string; icon: string; label: string; value: string; arrow?: string }) {
  return (
    <a className="canal" href={href}>
      <Icon d={icon} />
      <span>
        <small>{label}</small>
        <strong>{value}</strong>
      </span>
      <em>{arrow}</em>
    </a>
  );
}

const SHORTCUTS = [
  { href: `${routes.product}#hesap`, small: "Miktar hesabı", label: "Levha Hesapla", icon: "M4 2h16v20H4ZM7 5h10v4H7ZM8 13h.5M12 13h.5M16 13h.5M8 17h.5M12 17h.5M16 17h.5" },
  { href: routes.reports, small: "Teknik belgeler", label: "Test Raporları", icon: "M5 2h10l5 5v15H5ZM14 2v6h6M8 12h9M8 16h7" },
  { href: routes.guide, small: "Ürün ve uygulama", label: "İzolasyon Rehberi", icon: "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20" },
];

export default async function ContactPage() {
  const [c, s, reports, legal, guideOpen] = await Promise.all([getPage("contact"), getSiteSettings(), getPage("reports"), getPage("legal"), isGuideOpen()]);
  const docs = activeDocs(reports);
  const shortcuts = SHORTCUTS.filter((x) => guideOpen || x.href !== routes.guide);
  return (
    <main id="main85" className="p-iletisim">
      <PageSchema page="iletisim" name={c.title} type="ContactPage" />
      <section className="cmain">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Ana Sayfa</Link>
            <span>/</span>İletişim
          </div>
          <div className="cgrid">
            <div>
              <i>{c.eyebrow}</i>
              <h1>{c.title}</h1>
              <p className="leadC">{c.text}</p>
              <a className="jump77 link" href="#yazin">
                Talep formuna geç ↓
              </a>
              {s.phone ? <Canal href={telHref(s.phone)} label="Telefon" value={s.phone} icon="M6 3H3c-1 9 9 19 18 18v-4l-5-2-2 2a17 17 0 0 1-7-7l2-2-2-5Z" /> : null}
              {s.email ? <Canal href={`mailto:${s.email}`} label="E-posta" value={s.email} icon="M2 5h20v14H2ZM2 6l10 7L22 6" /> : null}
              {s.address ? <Canal href="#tesis" label="Adres ve yol tarifi" value="Tuzla, İstanbul" arrow="↓" icon="M12 22S4 15 4 10a8 8 0 1 1 16 0c0 5-8 12-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0" /> : null}
            </div>
            <ContactForm title={c.formTitle} kvkk={Boolean(legal.kvkkText)} docs={docs.map(({ key, title }) => ({ key, title }))} openDocs={docs.some((d) => d.access === "acik")} />
          </div>
        </div>
      </section>
      <section id="tesis" className="place">
        <div className="wrap duo">
          <figure>
            <Pic src={c.plantImage} alt={c.plantImageAlt} sizes="(min-width: 760px) 46vw, 92vw" />
            {c.plantNote ? <figcaption>{c.plantNote}</figcaption> : null}
          </figure>
          <div>
            <i>{c.plantEyebrow}</i>
            <h2>{c.plantTitle}</h2>
            {s.address ? (
              <>
                <address style={{ whiteSpace: "pre-line" }}>{s.address}</address>
                <div className="buttons">
                  <a className="btn" href={directionsHref(s.address)} target="_blank" rel="noopener">
                    Yol Tarifi Al
                  </a>
                  <CopyAddress address={s.address} />
                </div>
              </>
            ) : null}
            <div className="hours">
              <Icon d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20M12 6v6l4 2" />
              <div>
                <strong>Çalışma saatleri</strong>
                {s.workingHours ? (
                  <p style={{ whiteSpace: "pre-line" }}>{s.workingHours}</p>
                ) : s.phone ? (
                  <p>
                    Güncel çalışma saatlerini öğrenmek için{" "}
                    <a href={telHref(s.phone)} style={{ textDecoration: "underline" }}>
                      bizi arayın
                    </a>
                    .
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="shortcuts">
        <div className={shortcuts.length < 3 ? "wrap iki" : "wrap"}>
          {shortcuts.map((x) => (
            <Link key={x.href} href={x.href}>
              <Icon d={x.icon} />
              <div>
                <small>{x.small}</small>
                {x.label}
              </div>
              <b>→</b>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
