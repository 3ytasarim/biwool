/** Paneldeki metnin satırları; liste işareti ("- ") görünümde kullanılmaz. */
export const textLines = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim().replace(/^- /, ""))
    .filter(Boolean);
