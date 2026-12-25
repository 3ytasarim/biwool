import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/cookie";
import { legacyUrl } from "@/lib/legacy-urls";
import { findRedirect, normalizePath } from "@/lib/redirects";

const GONE_HTML = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Sayfa kaldırıldı | Biwool</title><body style="font:17px/1.5 Arial,sans-serif;background:#fcf9f4;color:#211f1c;text-align:center;padding:18vh 24px"><h1>Bu sayfa kaldırıldı</h1><p><a href="/" style="color:#86582d;font-weight:700">Ana sayfaya dön</a></p></body></html>`;

/**
 * Next 16 proxy (eski adıyla middleware), Node çalışma zamanı.
 * 1) /admin: oturum çerezi yoksa girişe yönlendirir. Bu yalnızca kolaylıktır — asıl yetki kontrolü
 *    her sayfa ve server action'da requireAdmin() ile DB oturumuna karşı yapılır.
 * 2) Site: paneldeki yönlendirmeler → eski site adresleri → sondaki eğik çizgi. Hepsi TEK adımda çözülür
 *    (bu yüzden next.config'te skipTrailingSlashRedirect açıktır).
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (normalizePath(pathname) !== "/admin/login" && !request.cookies.has(SESSION_COOKIE)) {
      return NextResponse.redirect(new URL("/admin/login", request.nextUrl.origin));
    }
    return NextResponse.next();
  }

  const to = (destination: string, status: number) => {
    const target = new URL(destination, request.nextUrl.origin);
    if (!target.search && search) target.search = search;
    return NextResponse.redirect(target, status);
  };
  const path = normalizePath(pathname);
  const entry = await findRedirect(path);
  if (entry) return to(entry.destinationPath, entry.statusCode);
  const legacy = legacyUrl(path);
  if (legacy === "gone") return new NextResponse(GONE_HTML, { status: 410, headers: { "Content-Type": "text/html; charset=utf-8" } });
  if (legacy) return to(legacy.to, 301);
  if (!pathname.endsWith("/") && !/\.[a-z0-9]{2,5}$/i.test(pathname)) return to(`${pathname}/`, 308);
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|uploads/|favicon.ico|icon.png|apple-icon.png|images/|brand/|sitemap.xml|robots.txt|llms.txt|api/).*)"],
};
