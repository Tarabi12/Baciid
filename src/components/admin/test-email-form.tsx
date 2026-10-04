"use client";

import { useActionState } from "react";
import { sendTestEmailAction, type TestEmailState } from "@/lib/admin/integrations";
import { btn } from "@/components/dashboard/kit";

export function TestEmailForm({ defaultTo }: { defaultTo: string }) {
  const [state, action, pending] = useActionState<TestEmailState, FormData>(sendTestEmailAction, undefined);

  return (
    <form action={action} className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          name="to"
          type="email"
          defaultValue={defaultTo}
          className="h-9 flex-1 rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
        />
        <button type="submit" disabled={pending} className={btn("primary")}>
          {pending ? "Sending…" : "Send test email"}
        </button>
      </div>
      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      {state?.result &&
        (state.result.ok ? (
          <p className="text-sm text-emerald-700 dark:text-emerald-400">
            {state.result.provider === "resend"
              ? `Accepted by Resend${state.result.id ? ` (id ${state.result.id})` : ""}. Check ${state.to} and the Resend logs.`
              : `Logged only — EMAIL_PROVIDER is "${state.result.provider}", so nothing was sent to ${state.to}.`}
          </p>
        ) : (
          <p className="text-sm text-red-600 dark:text-red-400">
            Failed ({state.result.provider}): {state.result.error ?? "unknown error"}
          </p>
        ))}
    </form>
  );
}
