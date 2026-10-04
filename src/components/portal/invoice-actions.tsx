"use client";

import { useActionState } from "react";
import { submitPaymentReferenceAction, type ActionState } from "@/lib/portal/service-actions";
import { btn } from "@/components/dashboard/kit";

export function PrintButton({ label = "Download PDF" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={btn("secondary")}>
      {label}
    </button>
  );
}

export function PaymentReferenceForm({
  invoiceId,
  methods,
  defaultMethod,
  submittedRef,
}: {
  invoiceId: string;
  methods: { id: string; name: string }[];
  defaultMethod?: string;
  submittedRef?: string | null;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(submitPaymentReferenceAction, undefined);

  if (state?.success) {
    return <p className="text-sm text-emerald-700 dark:text-emerald-400">{state.success}</p>;
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="invoiceId" value={invoiceId} />
      {submittedRef && (
        <p className="text-[13px] text-muted-foreground">
          Reference on file: <span className="font-mono text-foreground">{submittedRef}</span>. Submit again to update it.
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
        <label className="block">
          <span className="text-[13px] font-medium text-foreground">Paid with</span>
          <select
            name="method"
            defaultValue={defaultMethod ?? ""}
            className="mt-1.5 h-10 w-full rounded-md border border-border bg-surface px-2.5 text-sm text-foreground outline-none focus:border-plum-600"
          >
            <option value="" disabled>
              Choose
            </option>
            {methods.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-[13px] font-medium text-foreground">Transaction reference</span>
          <input
            name="reference"
            placeholder="From your confirmation SMS"
            autoComplete="off"
            className="mt-1.5 h-10 w-full rounded-md border border-border bg-surface px-3 font-mono text-[13px] text-foreground outline-none placeholder:font-sans placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
          />
        </label>
      </div>
      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      <button type="submit" disabled={pending} className={btn("primary")}>
        {pending ? "Sending…" : "I've paid — confirm payment"}
      </button>
    </form>
  );
}
