"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formHref, navItems } from "@/lib/routes";

export function Header({ logo, name, catalogUrl, guideOpen }: { logo: string; name: string; catalogUrl: string | null; guideOpen: boolean }) {
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname; // sayfa değişince menü kendiliğinden kapanır
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => !button.current?.contains(e.target as Node) && setOpenAt(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenAt(null);
      button.current?.focus();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header>
      <div className="row wrap">
        <Link className="logo" href="/" aria-label={`${name} ana sayfa`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt={name} width={164} height={47} style={{ width: "100%", display: "block" }} />
        </Link>
        <nav id="nav" aria-label="Ana menü" className={open ? "visible" : undefined}>
          {navItems(guideOpen).map((n) => (
            <Link key={n.href} href={n.href} aria-current={`${pathname}/`.startsWith(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
          {catalogUrl ? (
            <a className="navcat" href={catalogUrl} data-belge="katalog" target="_blank" rel="noopener">
              E-Katalog
            </a>
          ) : null}
        </nav>
        <div className="buttons">
          {catalogUrl ? (
            <a className="catalog" href={catalogUrl} data-belge="katalog" target="_blank" rel="noopener">
              ⇩ E-Katalog
            </a>
          ) : null}
          <Link className="btn" href={formHref("f")}>
            Teklif Al
          </Link>
        </div>
        <button ref={button} type="button" className="hamb" aria-label="Menü" aria-expanded={open} aria-controls="nav" onClick={() => setOpenAt(open ? null : pathname)}>
          ☰
        </button>
      </div>
    </header>
  );
}
