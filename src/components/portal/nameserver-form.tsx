"use client";

import { useActionState } from "react";
import { requestNameserverChangeAction, type ActionState } from "@/lib/portal/service-actions";
import { btn } from "@/components/dashboard/kit";

export function NameserverForm({ serviceId, current }: { serviceId: string; current: string[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(requestNameserverChangeAction, undefined);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="serviceId" value={serviceId} />
      <div className="grid gap-3 sm:grid-cols-2">
        {["ns1", "ns2", "ns3", "ns4"].map((k, i) => (
          <label key={k} className="block">
            <span className="text-[13px] font-medium text-foreground">
              Nameserver {i + 1}
              {i >= 2 && <span className="font-normal text-muted-foreground"> (optional)</span>}
            </span>
            <input
              name={k}
              defaultValue={current[i] ?? ""}
              placeholder={`ns${i + 1}.example.com`}
              spellCheck={false}
              autoComplete="off"
              className="mt-1.5 h-10 w-full rounded-md border border-border bg-surface px-3 font-mono text-[13px] text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
            />
          </label>
        ))}
      </div>
      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={btn("primary")}>
          {pending ? "Submitting…" : "Request nameserver change"}
        </button>
        <p className="text-[12px] text-muted-foreground">Opens a ticket so our team can apply it at the registry.</p>
      </div>
    </form>
  );
}
