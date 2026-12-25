"use client";

import { AdminForm, SaveBar } from "@/components/admin/AdminForm";
import { Section, SelectInput, TextArea, TextInput } from "@/components/admin/fields";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { PdfPicker } from "@/components/admin/PdfPicker";
import { RowsEditor } from "@/components/admin/RowsEditor";
import { type FieldDef, type Item, PAGE_FORMS, type PageKey } from "@/content/pages";
import { savePage } from "../actions";

export function PageForm({ pageKey, data }: { pageKey: PageKey; data: Record<string, string | Item[]> }) {
  return (
    <AdminForm action={savePage}>
      <input type="hidden" name="key" value={pageKey} />
      <div className="max-w-4xl space-y-6">
        {PAGE_FORMS[pageKey].sections.map((s) => (
          <Section key={s.title} title={s.title} description={s.description}>
            {s.fields.map((f) => (
              <Field key={f.key} f={f} data={data} />
            ))}
          </Section>
        ))}
      </div>
      <SaveBar />
    </AdminForm>
  );
}

function Field({ f, data }: { f: FieldDef; data: Record<string, string | Item[]> }) {
  const value = data[f.key];
  if (f.type === "image") {
    return <ImagePicker name={f.key} label={f.label} defaultValue={value as string} altName={f.altKey} altDefault={data[f.altKey] as string} aspect={f.aspect} hint={f.hint} nameHint={f.label} />;
  }
  if (f.type === "select") return <SelectInput name={f.key} label={f.label} hint={f.hint} options={f.options} defaultValue={value as string} />;
  if (f.type === "pdf") return <PdfPicker name={f.key} label={f.label} defaultValue={value as string} title={f.label} hint={f.hint} />;
  if (f.type === "items") {
    return (
      <div>
        <p className="mb-1.5 text-sm font-medium text-neutral-800">{f.label}</p>
        {f.hint ? <p className="mb-2 text-xs text-neutral-500">{f.hint}</p> : null}
        <RowsEditor
          name={f.key}
          defaultValue={value as Item[]}
          addLabel={f.addLabel}
          columns={[
            { key: "title", label: "Başlık", maxLength: 300 },
            { key: "text", label: "Metin", multiline: true, maxLength: 10_000 },
          ]}
        />
      </div>
    );
  }
  if (f.type === "textarea") return <TextArea name={f.key} label={f.label} hint={f.hint} rows={f.rows} defaultValue={value as string} maxLength={20_000} />;
  return <TextInput name={f.key} label={f.label} hint={f.hint} defaultValue={value as string} maxLength={300} />;
}
