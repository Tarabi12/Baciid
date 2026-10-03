"use client";

import { useTransition } from "react";
import { setTicketStatusAction } from "@/lib/admin/actions";

const OPTIONS = [
  { value: "OPEN", label: "Open" },
  { value: "PENDING", label: "Pending" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];

export function TicketStatusControl({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  return (
    <select
      value={status}
      disabled={pending}
      onChange={(e) => {
        const fd = new FormData();
        fd.set("ticketId", id);
        fd.set("status", e.target.value);
        start(() => setTicketStatusAction(fd));
      }}
      className="h-9 rounded-lg border border-border bg-surface px-2 text-sm font-semibold text-foreground outline-none transition-colors focus:border-plum-600 disabled:opacity-60"
    >
      {OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}
