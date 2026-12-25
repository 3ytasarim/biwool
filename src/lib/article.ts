import "server-only";
import { htmlToText } from "@/lib/sanitize";

export type ArticleSection = { id: string; title: string; html: string };

const NOTE_ICON =
  '<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7v2"/></svg>';

/** Editörün ürettiği sade HTML'i makale tasarımının parçalarına çevirir (girdi sanitizeRichText'ten geçmiştir). */
function decorate(html: string): string {
  return html
    .replace(/<(t[hd])>\s*<p>((?:(?!<\/?p>)[\s\S])*)<\/p>\s*<\/\1>/g, "<$1>$2</$1>")
    // İlk satırın tamamı başlık hücresiyse thead olur.
    .replace(/<table>\s*<tbody>\s*(<tr>(?:\s*<th>[\s\S]*?<\/th>)+\s*<\/tr>)/g, (_, row: string) => `<table><thead>${row.replace(/<th>/g, '<th scope="col">')}</thead><tbody>`)
    .replace(/<tr>\s*<th>/g, '<tr><th scope="row">')
    .replace(/(<img\b[^>]*>)\s*(?:<p>\s*<em>([\s\S]*?)<\/em>\s*<\/p>)?/g, (_, img: string, cap?: string) => `<figure>${img}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`)
    .replace(/<p>\s*<em>((?:(?!<\/p>)[\s\S])*)<\/em>\s*<\/p>(?=\s*<table>)/g, '<p class="cap">$1</p>')
    .replace(/<blockquote>([\s\S]*?)<\/blockquote>/g, `<div class="tip"><strong>${NOTE_ICON}Teknik not</strong>$1</div>`)
    .replace(/<p>\s*<a href="(#[^"]*)">([^<]*)<\/a>\s*<\/p>/g, '<div class="src76"><a href="$1">$2</a></div>')
    .replace(/<p>\s*<a ([^>]*)>([^<]*)<\/a>\s*<\/p>/g, '<a class="link" $1>$2</a>');
}

/** "Sık sorulan…" bölümündeki her H3 açılır soruya dönüşür. */
const toDetails = (html: string) => html.replace(/<h3>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3>|$)/g, "<details><summary><h3>$1</h3></summary>$2</details>");

/** H2'lere göre bölümler. İlk H2'den önceki metin sayfanın giriş metnidir. */
export function splitArticle(html: string): { lead: string; sections: ArticleSection[] } {
  const [lead, ...rest] = html.split(/<h2(?:\s[^>]*)?>/);
  const sections = rest.map((part, i) => {
    const end = part.indexOf("</h2>");
    const title = htmlToText(part.slice(0, end));
    const body = decorate(part.slice(end + 5));
    const heading = `<h2>${part.slice(0, end)}</h2>`;
    return {
      id: `b${i + 1}`,
      title,
      html: heading + (/^sık sorulan/i.test(title.toLocaleLowerCase("tr")) ? toDetails(body) : /^kaynak/i.test(title) ? `<div id="ref1">${body}</div>` : body),
    };
  });
  return { lead: htmlToText(lead), sections };
}

/** Kısa rehber: metin paragrafları ve (varsa) sondaki tek başına bağlantı, düğme olarak gösterilir. */
export function splitShort(html: string): { body: string; action: { href: string; label: string } | null } {
  const m = html.match(/<p>\s*<a href="([^"]+)"[^>]*>([^<]+)<\/a>\s*<\/p>\s*$/);
  return m ? { body: decorate(html.slice(0, m.index)), action: { href: m[1].replace(/&amp;/g, "&"), label: htmlToText(m[2]).replace(/\s*→$/, "") } } : { body: decorate(html), action: null };
}
