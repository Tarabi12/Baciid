"use client";

import { useActionState } from "react";
import { savePosthogAction, type AnalyticsState } from "@/lib/admin/integrations";
import { btn } from "@/components/dashboard/kit";

const field =
  "h-9 rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15";

export function PosthogForm({ defaultKey, defaultRegion }: { defaultKey: string; defaultRegion: string }) {
  const [state, action, pending] = useActionState<AnalyticsState, FormData>(savePosthogAction, undefined);

  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_160px_auto]">
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-foreground">Project API key</span>
          <input
            name="key"
            defaultValue={defaultKey}
            placeholder="phc_…"
            autoComplete="off"
            spellCheck={false}
            className={`${field} font-mono`}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-foreground">Region</span>
          <select name="region" defaultValue={defaultRegion === "eu" ? "eu" : "us"} className={field}>
            <option value="us">US Cloud</option>
            <option value="eu">EU Cloud</option>
          </select>
        </label>
        <div className="flex items-end">
          <button type="submit" disabled={pending} className={btn("primary")}>
            {pending ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      {state?.ok && (
        <p className="text-sm text-emerald-700 dark:text-emerald-400">
          Saved. Tracking starts on the website within a minute; open baciid.com, then check Activity in PostHog.
        </p>
      )}
    </form>
  );
}
