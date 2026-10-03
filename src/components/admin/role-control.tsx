"use client";

import { useTransition } from "react";
import { setUserRoleAction } from "@/lib/admin/actions";

const OPTIONS = [
  { value: "CUSTOMER", label: "Customer" },
  { value: "STAFF", label: "Staff" },
  { value: "ADMIN", label: "Admin" },
  { value: "SUPERADMIN", label: "Superadmin" },
];

export function RoleControl({ userId, role, disabled }: { userId: string; role: string; disabled?: boolean }) {
  const [pending, start] = useTransition();

  if (disabled) {
    return <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{role.toLowerCase()} (you)</span>;
  }

  return (
    <select
      value={role}
      disabled={pending}
      onChange={(e) => {
        const fd = new FormData();
        fd.set("userId", userId);
        fd.set("role", e.target.value);
        start(() => setUserRoleAction(fd));
      }}
      className="h-9 rounded-lg border border-border bg-surface px-2 text-sm font-semibold text-foreground outline-none transition-colors focus:border-plum-600 disabled:opacity-60"
    >
      {OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}
