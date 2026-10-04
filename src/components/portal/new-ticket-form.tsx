"use client";

import { useActionState } from "react";
import { createTicketAction, type TicketFormState } from "@/lib/portal/support";
import { btn } from "@/components/dashboard/kit";

const field =
  "mt-1.5 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15";

export function NewTicketForm({ defaultSubject = "", services = [] }: { defaultSubject?: string; services?: string[] }) {
  const [state, action, pending] = useActionState<TicketFormState, FormData>(createTicketAction, undefined);

  return (
    <form action={action} className="space-y-5">
      {state?.error && <p className="rounded-md border border-red-500/30 bg-red-500/[0.06] px-3 py-2 text-sm text-red-600 dark:text-red-400">{state.error}</p>}

      <label className="block">
        <span className="text-[13px] font-medium text-foreground">Subject</span>
        <input name="subject" required defaultValue={defaultSubject} placeholder="A short summary of the issue" className={`${field} h-10`} />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-[13px] font-medium text-foreground">Related service</span>
          <select name="service" defaultValue="" className={`${field} h-10`}>
            <option value="">General question</option>
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-[13px] font-medium text-foreground">Priority</span>
          <select name="priority" defaultValue="NORMAL" className={`${field} h-10`}>
            <option value="LOW">Low — general question</option>
            <option value="NORMAL">Normal — something isn&apos;t right</option>
            <option value="HIGH">High — affects my business</option>
            <option value="URGENT">Urgent — site or email is down</option>
          </select>
        </label>
      </div>

      <label className="block">
        <span className="text-[13px] font-medium text-foreground">Message</span>
        <textarea
          name="message"
          required
          rows={7}
          placeholder="What happened, what you expected, and any error messages you saw."
          className={`${field} py-2.5 leading-relaxed`}
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={btn("primary")}>
          {pending ? "Submitting…" : "Submit ticket"}
        </button>
        <p className="text-[12px] text-muted-foreground">Replies appear on the ticket and in your notifications.</p>
      </div>
    </form>
  );
}
