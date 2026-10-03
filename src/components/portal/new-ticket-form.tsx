"use client";

import { useActionState } from "react";
import { createTicketAction, type TicketFormState } from "@/lib/portal/support";
import { Button } from "@/components/ui/button";

const field =
  "w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12";

export function NewTicketForm() {
  const [state, action, pending] = useActionState<TicketFormState, FormData>(createTicketAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        <div>
          <label htmlFor="subject" className="mb-1.5 block text-sm font-semibold text-foreground">Subject</label>
          <input id="subject" name="subject" required placeholder="How can we help?" className={field} />
        </div>
        <div>
          <label htmlFor="priority" className="mb-1.5 block text-sm font-semibold text-foreground">Priority</label>
          <select id="priority" name="priority" defaultValue="NORMAL" className={field}>
            <option value="LOW">Low</option>
            <option value="NORMAL">Normal</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-semibold text-foreground">Message</label>
        <textarea id="message" name="message" required rows={4} placeholder="Describe your issue or question…" className={field} />
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Submitting…" : "Submit ticket"}</Button>
    </form>
  );
}
