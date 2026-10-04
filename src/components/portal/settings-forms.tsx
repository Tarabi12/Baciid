"use client";

import { useActionState } from "react";
import { updateProfileAction, updateCompanyAction, updatePasswordAction, type FormState } from "@/lib/portal/actions";
import { savePreferencesAction, type ActionState } from "@/lib/portal/service-actions";
import type { Preferences } from "@/lib/portal/preferences";
import { btn } from "@/components/dashboard/kit";

const field =
  "mt-1.5 h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15 disabled:bg-surface-muted disabled:text-muted-foreground";
const labelCls = "block text-[13px] font-medium text-foreground";
const optional = <span className="font-normal text-muted-foreground"> (optional)</span>;

function Feedback({ state }: { state: FormState | ActionState }) {
  if (state?.error) return <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>;
  if (state?.success) return <p className="text-sm text-emerald-700 dark:text-emerald-400">{state.success}</p>;
  return null;
}

function Footer({ pending, label, pendingLabel, state }: { pending: boolean; label: string; pendingLabel: string; state: FormState | ActionState }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
      <button type="submit" disabled={pending} className={btn("primary")}>
        {pending ? pendingLabel : label}
      </button>
      <Feedback state={state} />
    </div>
  );
}

export function ProfileForm({ defaults }: { defaults: { name: string; email: string; phone: string } }) {
  const [state, action, pending] = useActionState(updateProfileAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <label className={labelCls}>
        Full name
        <input name="name" defaultValue={defaults.name} required className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelCls}>
          Email
          <input type="email" defaultValue={defaults.email} disabled className={field} />
          <span className="mt-1 block text-[12px] font-normal text-muted-foreground">Contact support to change your sign-in email.</span>
        </label>
        <label className={labelCls}>
          Phone{optional}
          <input name="phone" type="tel" defaultValue={defaults.phone} placeholder="+252 …" className={field} />
        </label>
      </div>
      <Footer pending={pending} state={state} label="Save profile" pendingLabel="Saving…" />
    </form>
  );
}

export function CompanyForm({ defaults }: { defaults: { company: string; industry: string; country: string; website: string } }) {
  const [state, action, pending] = useActionState(updateCompanyAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <label className={labelCls}>
        Company name
        <input name="company" defaultValue={defaults.company} required placeholder="Your business" className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelCls}>
          Industry{optional}
          <input name="industry" defaultValue={defaults.industry} placeholder="e.g. Retail" className={field} />
        </label>
        <label className={labelCls}>
          Country
          <input name="country" defaultValue={defaults.country || "Somalia"} className={field} />
        </label>
      </div>
      <label className={labelCls}>
        Website{optional}
        <input name="website" type="url" defaultValue={defaults.website} placeholder="https://" className={field} />
      </label>
      <Footer pending={pending} state={state} label="Save company" pendingLabel="Saving…" />
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(updatePasswordAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <label className={labelCls}>
        Current password
        <input name="current" type="password" autoComplete="current-password" required className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelCls}>
          New password
          <input name="next" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" className={field} />
        </label>
        <label className={labelCls}>
          Confirm new password
          <input name="confirm" type="password" autoComplete="new-password" required minLength={8} className={field} />
        </label>
      </div>
      <Footer pending={pending} state={state} label="Change password" pendingLabel="Updating…" />
    </form>
  );
}

const prefRows: { key: keyof Preferences; title: string; description: string }[] = [
  { key: "invoiceReminders", title: "Invoices and payments", description: "New invoices, payment confirmations and overdue reminders." },
  { key: "renewalReminders", title: "Renewals", description: "Reminders before your domains and hosting expire." },
  { key: "ticketUpdates", title: "Support replies", description: "When our team replies to one of your tickets." },
  { key: "productNews", title: "Product news", description: "Occasional updates about new Baciid services. No more than once a month." },
];

export function PreferencesForm({ defaults }: { defaults: Preferences }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(savePreferencesAction, undefined);
  return (
    <form action={action}>
      <ul className="divide-y divide-border">
        {prefRows.map((r) => (
          <li key={r.key}>
            <label className="flex cursor-pointer items-start justify-between gap-4 py-3.5 first:pt-0">
              <span>
                <span className="block text-sm font-medium text-foreground">{r.title}</span>
                <span className="block text-[13px] text-muted-foreground">{r.description}</span>
              </span>
              <input
                type="checkbox"
                name={r.key}
                defaultChecked={defaults[r.key]}
                className="mt-1 size-4 shrink-0 cursor-pointer rounded border-border accent-plum-600"
              />
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-2">
        <Footer pending={pending} state={state} label="Save preferences" pendingLabel="Saving…" />
      </div>
    </form>
  );
}
