"use client";

import { useEffect, useRef, useState } from "react";

/** İçindekiler: okunan bölümü işaretler, telefonda kapalı başlar; üstteki çizgi okuma ilerlemesidir. */
export function ArticleIndex({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const meter = useRef<HTMLDivElement>(null);
  const index = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const setOpen = () => {
      if (index.current) index.current.open = !mq.matches;
    };
    const onScroll = () => {
      const reader = document.querySelector(".reader");
      if (!reader) return;
      const end = reader.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      if (meter.current) meter.current.style.width = `${Math.min(100, Math.max(0, (window.scrollY / Math.max(1, end)) * 100))}%`;
      setActive(items.filter((x) => (document.getElementById(x.id)?.getBoundingClientRect().top ?? Infinity) <= 100).pop()?.id ?? items[0]?.id);
    };
    setOpen();
    onScroll();
    mq.addEventListener("change", setOpen);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      mq.removeEventListener("change", setOpen);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  return (
    <>
      <div id="meter" ref={meter} aria-hidden="true" />
      <details open className="index" ref={index}>
        <summary>İçindekiler</summary>
        <div>
          {items.map((x, i) => (
            <a key={x.id} href={`#${x.id}`} className={x.id === active ? "on" : undefined} aria-current={x.id === active ? "location" : undefined}>
              <b>{String(i + 1).padStart(2, "0")}</b>
              {x.title}
            </a>
          ))}
        </div>
      </details>
    </>
  );
}
