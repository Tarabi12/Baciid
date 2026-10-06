"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { btn } from "@/components/dashboard/kit";

/** Submit button that locks while the form is being sent, so actions can't run twice. */
export function SubmitButton({
  children,
  pendingLabel = "Working…",
  variant = "primary",
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "secondary" | "danger";
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={btn(variant)}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {pending ? pendingLabel : children}
    </button>
  );
}
