import Link from "next/link";
import type { PageData } from "@/content/pages";
import { routes } from "@/lib/routes";
import { ConsentButton } from "./Analytics";
import { directionsHref, type SiteSettings, socialLinks, telHref } from "@/lib/settings";

export const DEFAULT_LOGO = "/brand/biwool-siyah.svg";

export function Footer({ s, legal, guideOpen }: { s: SiteSettings; legal: PageData<"legal">; guideOpen: boolean }) {
  // Yalnızca onaylı metni girilmiş yasal sayfalara bağlantı verilir.
  const legalLinks = [
    { label: "KVKK", href: routes.kvkk, text: legal.kvkkText },
    { label: "Gizlilik Politikası", href: routes.privacy, text: legal.privacyText },
    { label: "Çerez Politikası", href: routes.cookies, text: legal.cookiesText },
  ].filter((x) => x.text);
  const socials = socialLinks(s);
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div>
            <Link className="logo" href="/" aria-label={s.companyName}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.logoUrl || DEFAULT_LOGO} alt={s.companyName} width={188} height={54} loading="lazy" style={{ width: "100%", display: "block" }} />
            </Link>
            {s.footerDescription ? <p>{s.footerDescription}</p> : null}
            {socials.length ? (
              <ul>
                {socials.map((x) => (
                  <li key={x.kind}>
                    <a href={x.url} target="_blank" rel="noopener noreferrer">
                      {x.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div>
            <h3>Ürün ve Teknik Bilgiler</h3>
            <Link href={routes.product}>Şömine Taş Yünü</Link>
            <Link href={`${routes.product}#veri`}>Teknik Özellikler</Link>
            <Link href={routes.reports}>Test Raporları ve Belgeler</Link>
            <Link href={`${routes.product}#uygulama`}>Uygulama Örneği</Link>
            {s.catalogUrl ? (
              <a href={s.catalogUrl} data-belge="katalog" target="_blank" rel="noopener">
                E-Katalog
              </a>
            ) : null}
          </div>
          <div>
            <h3>Biwool’u Keşfedin</h3>
            <Link href={routes.about}>Hakkımızda</Link>
            <Link href={`${routes.about}#destek`}>Proje Desteği</Link>
            {guideOpen ? <Link href={routes.guide}>Şömine İzolasyon Rehberi</Link> : null}
            <Link href={`${routes.product}#rehber`}>Ürün Hakkında Sık Sorulan Sorular</Link>
            <a href="https://www.bifiresomine.com/" target="_blank" rel="noopener">
              Bifire Şömine ↗
            </a>
            <Link href={routes.contact}>İletişim</Link>
          </div>
          <div>
            <h3>Fabrika ve İletişim</h3>
            {s.address ? (
              <>
                <address>{s.address}</address>
                <a className="link" href={directionsHref(s.address)} target="_blank" rel="noopener">
                  Yol Tarifi Al ↗
                </a>
              </>
            ) : null}
            {s.phone ? <a href={telHref(s.phone)}>{s.phone}</a> : null}
            {s.email ? <a href={`mailto:${s.email}`}>{s.email}</a> : null}
          </div>
        </div>
        <div className="bottom row">
          <span>
            © {new Date().getFullYear()} {s.companyName}. Tüm hakları saklıdır.
          </span>
          {legalLinks.length || s.gaMeasurementId ? (
            <span className="legalLinks">
              {legalLinks.map((x) => (
                <Link key={x.href} href={x.href}>
                  {x.label}
                </Link>
              ))}
              {s.gaMeasurementId ? <ConsentButton /> : null}
            </span>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
