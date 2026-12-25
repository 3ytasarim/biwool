"use client";

import { useState } from "react";

export function CopyAddress({ address }: { address: string }) {
  const [label, setLabel] = useState("Adresi Kopyala");
  return (
    <button
      type="button"
      className="copyC"
      onClick={async () => {
        const ok = await navigator.clipboard?.writeText(address.replace(/\n/g, ", ")).then(
          () => true,
          () => false,
        );
        setLabel(ok ? "Adres kopyalandı" : "Adresi seçip kopyalayın");
        setTimeout(() => setLabel("Adresi Kopyala"), 3000);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 8h13v13H8ZM16 5V3H3v13h2" />
      </svg>
      <span aria-live="polite">{label}</span>
    </button>
  );
}
