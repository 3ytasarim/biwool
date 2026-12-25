/** Levha hesabı: 1 levha 0,60 m² (1000 × 600 mm), 1 koli 12 levha (7,20 m²). */
export const PER_BOX = 12;
export const BOX_AREA = 7.2;
export const CUTS = [0, 5, 10, 15] as const;
export const MAX_AREA = 1_000_000;
export const AREA_ERROR = "Yalıtılacak alanı sıfırdan büyük bir sayı olarak girin. En fazla iki ondalık basamak kullanın.";

/** "7,21" → 7.21; geçersizse null (en fazla iki ondalık basamak). */
export function parseArea(raw: string): number | null {
  const v = raw.trim();
  if (!/^(?:\d+([.,]\d{1,2})?|[.,]\d{1,2})$/.test(v)) return null;
  const n = Number(v.replace(",", "."));
  return n > 0 && n <= MAX_AREA ? n : null;
}

/** Tam sayı aritmetiği kullanılır (kayan nokta hatası bir levha fazla çıkarmasın). Levha ve koli ayrı ayrı yukarı yuvarlanır. */
export function boardsFor(area: number, cut: number) {
  const units = Math.round(area * 100) * (100 + cut);
  const boards = Math.ceil(units / 6000);
  const boxes = Math.ceil(boards / PER_BOX);
  return { total: units / 10_000, boards, boxes, covered: boxes * BOX_AREA };
}

export const trNumber = (n: number, min = 0) => n.toLocaleString("tr-TR", { minimumFractionDigits: min, maximumFractionDigits: 4 });
