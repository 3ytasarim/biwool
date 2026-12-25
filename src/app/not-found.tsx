import Link from "next/link";

export const metadata = { title: "Sayfa bulunamadı | Biwool", robots: { index: false } };

/** Site ve panel stillerinin dışında kaldığı için stiller satır içidir. */
export default function NotFound() {
  return (
    <main style={{ minHeight: "100dvh", margin: "-8px", boxSizing: "border-box", padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, textAlign: "center", background: "#fcf9f4", color: "#211f1c", fontFamily: "var(--font-dm), Arial, sans-serif" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/biwool-siyah.svg" alt="Biwool" width={188} height={54} />
      <h1 style={{ margin: 0, fontSize: "clamp(34px, 5vw, 56px)", letterSpacing: "-.045em", lineHeight: 1.08 }}>Sayfa bulunamadı</h1>
      <Link href="/" style={{ padding: "13px 26px", borderRadius: 36, fontWeight: 700, color: "#fff", textDecoration: "none", background: "linear-gradient(110deg,#754b28,#996936)" }}>
        Ana sayfaya dön
      </Link>
    </main>
  );
}
