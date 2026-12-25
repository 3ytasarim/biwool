import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSiteUrl, SITE_NAME } from "@/lib/seo/site";

const dm = localFont({
  src: [
    { path: "../styles/dm-sans-400.woff2", weight: "400" },
    { path: "../styles/dm-sans-700.woff2", weight: "700" },
  ],
  variable: "--font-dm",
  display: "swap",
});

export const metadata: Metadata = { metadataBase: new URL(getSiteUrl()), applicationName: SITE_NAME, title: SITE_NAME, formatDetection: { telephone: false } };
export const viewport: Viewport = { themeColor: "#f8f4ed", colorScheme: "light" };

/** Site ve yönetim panelinin stilleri ayrıdır: site src/styles, panel globals.css (Tailwind) kullanır. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={dm.variable}>
      <body>{children}</body>
    </html>
  );
}
