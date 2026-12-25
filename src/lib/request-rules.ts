/** İletişim formunun kuralları — hem tarayıcıda hem sunucuda aynı kontroller çalışır. */
import type { FormTopic } from "@/lib/routes";

export type Topic = FormTopic;
export type RequestValues = Record<"who" | "firm" | "phone" | "email" | "city" | "amount" | "unit" | "tech" | "doc" | "docName" | "msg", string>;
export type RequestErrors = Partial<Record<keyof RequestValues, string>>;
export type DocOption = { key: string; title: string };

export const TECH_TOPICS = ["Ürün seçimi", "Uygulama", "Teknik özellikler", "Miktar hesabı", "Diğer"];
export const UNITS = ["levha", "m²", "koli"];
export const OTHER_DOC = "diger";
/** Seçilebilecek belgeler: yayındaki belge kartları, teknik föy ve diğer. */
export const docOptions = (docs: DocOption[]): DocOption[] => [...docs.map(({ key, title }) => ({ key, title })), { key: "foy", title: "Teknik föy" }, { key: OTHER_DOC, title: "Diğer" }];

export function validateRequest(topic: Topic, v: RequestValues, docs: DocOption[]): RequestErrors {
  const e: RequestErrors = {};
  if (!v.who) e.who = "Adınızı ve soyadınızı yazın.";
  if (v.phone && !/^\+?\d{10,15}$/.test(v.phone.replace(/[()\s-]/g, ""))) e.phone = "Telefon numaranızı alan koduyla birlikte yazın. Örneğin 05XX XXX XX XX.";
  else if (!v.phone && topic === "f") e.phone = "Telefon numaranızı yazın.";
  else if (!v.phone && !v.email && topic !== "d") e.phone = "Telefon veya e-posta adresinizden birini yazın.";
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = "E-posta adresinizi ornek@firma.com biçiminde yazın.";
  else if (!v.email && topic === "d") e.email = "E-posta adresinizi yazın.";
  if (topic === "f" && v.amount && (!/^\d+([.,]\d{1,2})?$/.test(v.amount) || Number(v.amount.replace(",", ".")) <= 0 || (v.unit !== "m²" && !/^\d+$/.test(v.amount))))
    e.amount = "Miktarı sıfırdan büyük bir sayı olarak girin. Levha ve koli için tam sayı, m² için en fazla iki ondalık basamak kullanın.";
  if (topic === "t" && !TECH_TOPICS.includes(v.tech)) e.tech = "Teknik konu seçin.";
  if (topic === "d" && !docs.some((d) => d.key === v.doc)) e.doc = "Belge seçin.";
  if (!v.msg && topic === "t") e.msg = "Sorunuzu yazın.";
  if (!v.msg && topic === "g") e.msg = "Mesajınızı yazın.";
  return e;
}
