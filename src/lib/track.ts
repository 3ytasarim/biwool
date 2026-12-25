/** Ölçüm olayları. Yalnızca ziyaretçi ölçüm çerezlerini kabul ettiyse gönderilir; ad, telefon, e-posta ve mesaj ASLA parametre olmaz. */
type Gtag = (command: "event", name: string, params: Record<string, string>) => void;

export function track(name: "calculator_apply" | "form_start" | "form_error" | "generate_lead" | "document_open" | "document_download" | "contact_click", params: Record<string, string>) {
  (window as unknown as { gtag?: Gtag }).gtag?.("event", name, params);
}
