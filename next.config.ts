import type { NextConfig } from "next";

/**
 * Temel güvenlik başlıkları. CSP bilinçli olarak eklenmedi: inline JSON-LD ve Next runtime script'leri
 * için nonce tabanlı bir politika ayrıca tasarlanıp test edilmeli.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Çalışan sunucunun derlemesine dokunmadan ayrı klasöre derlemek için (ör. NEXT_DIST_DIR=.next-test).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Eğik çizgi yönlendirmesini src/proxy.ts yapar (eski adreslerle birlikte tek adımda).
  skipTrailingSlashRedirect: true,
  turbopack: { root: import.meta.dirname },
  // canonical/description/OG etiketleri tüm istemcilere (AI tarayıcıları dahil) <head> içinde gelsin.
  htmlLimitedBots: /.*/,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 82] },
  experimental: {
    // Yükleme limitleri (lib/upload.ts): görsel 10 MB, PDF 20 MB, form ekleri 3 × 10 MB; multipart ek yükü için pay bırakıldı.
    serverActions: { bodySizeLimit: "32mb" },
    // proxy.ts araya girdiği için istek gövdesi varsayılan 10 MB sınırında kesilirdi (PDF katalog yüklemesi).
    proxyClientMaxBodySize: "32mb",
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
