"use client";

import { useActionState } from "react";
import { savePromoAction, type PromoState } from "@/lib/admin/cms";
import { btn } from "@/components/dashboard/kit";
import type { Promo } from "@/lib/promo";

const input =
  "mt-1.5 h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-[13px] font-medium text-foreground">
      {label}
      {children}
      {hint && <span className="mt-1 block text-[12px] font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function PromoForm({ promo, siteUrl }: { promo: Promo; siteUrl: string }) {
  const [state, action, pending] = useActionState<PromoState, FormData>(savePromoAction, undefined);

  return (
    <form action={action} className="rounded-lg border border-border bg-surface">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-5 py-3.5">
        <div>
          <h2 className="text-[15px] font-semibold text-foreground">Promotion popup</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            A popup offer on the website. Each visitor sees it once; editing it shows the new version again.
          </p>
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-foreground">
          <span className="relative inline-flex">
            <input type="checkbox" name="enabled" defaultChecked={promo.enabled} className="peer sr-only" />
            <span className="h-5 w-9 rounded-full bg-border-strong transition-colors peer-checked:bg-plum-600" />
            <span className="absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
          </span>
          Show on website
        </label>
      </header>

      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Title">
            <input name="title" defaultValue={promo.title} required maxLength={120} className={input} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Checklist" hint="One line per item, up to 10.">
            <textarea
              name="features"
              defaultValue={promo.features.join("\n")}
              rows={6}
              className={`${input} h-auto py-2 leading-relaxed`}
            />
          </Field>
        </div>
        <Field label="Headline" hint='Big text on the right, e.g. "$29 / year".'>
          <input name="headline" defaultValue={promo.headline} maxLength={60} className={input} />
        </Field>
        <Field label="Corner ribbon" hint='e.g. "51% OFF". Leave empty to hide.'>
          <input name="ribbon" defaultValue={promo.ribbon} maxLength={24} className={input} />
        </Field>
        <Field label="Line under the headline">
          <input name="subheadline" defaultValue={promo.subheadline} maxLength={160} className={input} />
        </Field>
        <Field label="Fine print">
          <input name="note" defaultValue={promo.note} maxLength={240} className={input} />
        </Field>
        <Field label="Main button text">
          <input name="primaryLabel" defaultValue={promo.primaryLabel} maxLength={40} className={input} />
        </Field>
        <Field label="Main button link" hint="A page like /cloud/hosting, or a full https:// link.">
          <input name="primaryHref" defaultValue={promo.primaryHref} maxLength={300} className={input} />
        </Field>
        <Field label="Second button text" hint="Leave empty to hide.">
          <input name="secondaryLabel" defaultValue={promo.secondaryLabel} maxLength={40} className={input} />
        </Field>
        <Field label="Second button link">
          <input name="secondaryHref" defaultValue={promo.secondaryHref} maxLength={300} className={input} />
        </Field>
        <Field label="Open after (seconds)" hint="Counted after the visitor answers the cookie banner.">
          <input name="delay" type="number" min={0} max={120} defaultValue={promo.delay} className={input} />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-border px-5 py-4">
        <button type="submit" disabled={pending} className={btn("primary")}>
          {pending ? "Saving…" : "Save popup"}
        </button>
        <a href={`${siteUrl}/?promo=preview`} target="_blank" rel="noreferrer" className={btn("secondary")}>
          Preview
        </a>
        {state?.ok && <p className="text-sm text-emerald-700 dark:text-emerald-400">Saved. Use Preview to see it.</p>}
        {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      </div>
    </form>
  );
}
