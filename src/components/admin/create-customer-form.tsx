"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { createCustomerAction, type CreateCustomerState } from "@/lib/admin/customers";
import { Button } from "@/components/ui/button";

const field =
  "w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12";
const label = "mb-1.5 block text-sm font-semibold text-foreground";

export function CreateCustomerForm() {
  const [state, action, pending] = useActionState<CreateCustomerState, FormData>(createCustomerAction, undefined);
  const created = state && "ok" in state ? state : null;

  return (
    <form action={action} className="space-y-4">
      {state && "error" in state && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
      {created && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400">
          <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="size-4" /> Account created for {created.email}</p>
          <p className="mt-1">Temporary password: <code className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono font-bold">{created.password}</code></p>
          <p className="mt-1 text-emerald-700/80 dark:text-emerald-400/80">Share these with the customer. Shown once — they should change it after signing in.</p>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className={label}>Full name</label>
          <input id="c-name" name="name" required placeholder="Customer name" className={field} />
        </div>
        <div>
          <label htmlFor="c-company" className={label}>Company <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input id="c-company" name="company" placeholder="Business name" className={field} />
        </div>
      </div>
      <div>
        <label htmlFor="c-email" className={label}>Email</label>
        <input id="c-email" name="email" type="email" required placeholder="customer@example.com" className={field} />
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create customer"}</Button>
    </form>
  );
}
