"use client";

import type { SiteSetting } from "@prisma/client";
import { AdminForm, SaveBar } from "@/components/admin/AdminForm";
import { Section, TextArea, TextInput } from "@/components/admin/fields";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { PdfPicker } from "@/components/admin/PdfPicker";
import { saveSettings } from "./actions";

export function SettingsForm({ s }: { s: Omit<SiteSetting, "updatedAt"> }) {
  return (
    <AdminForm action={saveSettings}>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <Section title="Marka">
            <TextInput name="companyName" label="Firma adı" required defaultValue={s.companyName} maxLength={120} />
            <div className="grid gap-6 sm:grid-cols-2">
              <ImagePicker name="logoUrl" label="Logo" defaultValue={s.logoUrl} aspect="aspect-[3/1]" hint="Açık zeminde görünür (koyu renkli logo). Boşsa siyah Biwool logosu kullanılır." nameHint="logo" />
              <ImagePicker name="faviconUrl" label="Favicon" defaultValue={s.faviconUrl} aspect="aspect-square max-w-32" hint="Kare, en az 512×512 PNG. Boşsa Biwool işareti kullanılır." nameHint="favicon" />
            </div>
            <TextArea name="footerDescription" label="Footer açıklaması" rows={5} maxLength={800} defaultValue={s.footerDescription ?? ""} />
            <ImagePicker name="defaultOgImage" label="Paylaşım görseli" defaultValue={s.defaultOgImage} aspect="aspect-[1200/630]" hint="WhatsApp ve sosyal medyada bağlantı paylaşılınca görünür. 1200×630 önerilir; boşsa hazır Biwool görseli kullanılır." nameHint="paylasim" />
          </Section>
          <Section title="E-Katalog">
            <PdfPicker name="catalogUrl" label="Katalog dosyası" defaultValue={s.catalogUrl} title="e-katalog" hint="Üst menüdeki “E-Katalog” düğmesi bunu açar. En fazla 20 MB. Kaldırılırsa düğme gizlenir." />
          </Section>
          <Section title="Ölçüm">
            <TextInput name="gaMeasurementId" label="Google Analytics 4 ölçüm kimliği" placeholder="G-…" defaultValue={s.gaMeasurementId ?? ""} maxLength={20} hint="Girilince çerez tercihi penceresi açılır; ölçüm yalnızca ziyaretçi kabul ederse başlar. Boşsa sitede ölçüm çerezi yoktur." />
          </Section>
        </div>
        <div className="space-y-6">
          <Section title="İletişim">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput name="phone" label="Telefon" type="tel" defaultValue={s.phone ?? ""} maxLength={40} />
              <TextInput name="email" label="E-posta" type="email" defaultValue={s.email ?? ""} maxLength={160} />
            </div>
            <TextArea name="address" label="Adres" rows={2} maxLength={400} defaultValue={s.address ?? ""} />
            <TextArea name="workingHours" label="Çalışma saatleri" rows={2} maxLength={160} defaultValue={s.workingHours ?? ""} hint="Her satır ayrı gösterilir." />
          </Section>
          <Section title="WhatsApp">
            <TextInput name="whatsapp" label="WhatsApp numarası" defaultValue={s.whatsapp ?? ""} maxLength={40} hint="Ülke koduyla: 90 5xx xxx xx xx. Boşsa WhatsApp düğmesi gösterilmez." />
            <TextArea name="whatsappMessage" label="Hazır mesaj" rows={2} maxLength={300} defaultValue={s.whatsappMessage ?? ""} />
          </Section>
          <Section title="Sosyal medya" description="Yalnızca adresi yazılan hesapların simgesi footer'da görünür.">
            <TextInput name="instagramUrl" label="Instagram" placeholder="https://instagram.com/…" defaultValue={s.instagramUrl ?? ""} maxLength={500} />
            <TextInput name="linkedinUrl" label="LinkedIn" placeholder="https://linkedin.com/company/…" defaultValue={s.linkedinUrl ?? ""} maxLength={500} />
            <TextInput name="facebookUrl" label="Facebook" placeholder="https://facebook.com/…" defaultValue={s.facebookUrl ?? ""} maxLength={500} />
            <TextInput name="twitterUrl" label="Twitter" placeholder="https://x.com/…" defaultValue={s.twitterUrl ?? ""} maxLength={500} />
          </Section>
        </div>
      </div>
      <SaveBar />
    </AdminForm>
  );
}
