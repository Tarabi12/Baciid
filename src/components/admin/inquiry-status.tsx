"use client";

import { useTransition } from "react";
import { setInquiryStatus } from "@/lib/admin/actions";

const OPTIONS: { value: string; label: string }[] = [
  { value: "NEW", label: "New" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "CLOSED", label: "Closed" },
];

export function InquiryStatusControl({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  return (
    <select
      value={status}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value;
        start(() => setInquiryStatus(id, next));
      }}
      className="h-8 rounded-lg border border-border bg-surface px-2 text-xs font-semibold text-foreground outline-none transition-colors focus:border-plum-600 disabled:opacity-60"
    >
      {OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
