import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Yönetim", template: "%s · Biwool Yönetim" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-neutral-100 text-ink">{children}</div>;
}
