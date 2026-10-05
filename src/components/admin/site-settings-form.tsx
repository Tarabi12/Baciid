"use client";

import { useActionState } from "react";
import { saveSiteSettingsAction, type SettingsState } from "@/lib/admin/cms";
import { btn } from "@/components/dashboard/kit";

type Field = { key: string; label: string; placeholder?: string; value: string };

const input =
  "mt-1.5 h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15";

function Group({ title, description, fields }: { title: string; description: string; fields: Field[] }) {
  return (
    <section className="rounded-lg border border-border bg-surface">
      <header className="border-b border-border px-5 py-3.5">
        <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>
        <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>
      </header>
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        {fields.map((f) => (
          <label key={f.key} className="block text-[13px] font-medium text-foreground">
            {f.label}
            <input name={f.key} defaultValue={f.value} placeholder={f.placeholder} className={input} />
          </label>
        ))}
      </div>
    </section>
  );
}

export function SiteSettingsForm({ contact, social }: { contact: Field[]; social: Field[] }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSiteSettingsAction, undefined);
  return (
    <form action={action} className="space-y-6">
      <Group title="Contact details" description="Shown in the website footer. The phone number also opens WhatsApp." fields={contact} />
      <Group title="Social media" description="Paste the full profile link. Leave a field empty to hide that icon." fields={social} />
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={btn("primary")}>
          {pending ? "Saving…" : "Save settings"}
        </button>
        {state?.ok && <p className="text-sm text-emerald-700 dark:text-emerald-400">Saved. The website updates within a few seconds.</p>}
        {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      </div>
    </form>
  );
}
