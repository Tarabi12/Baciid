type Tone = "positive" | "attention" | "critical" | "neutral" | "brand";

const toneByStatus: Record<string, Tone> = {
  active: "positive",
  paid: "positive",
  succeeded: "positive",
  resolved: "positive",
  available: "positive",
  pending: "attention",
  issued: "attention",
  unpaid: "attention",
  open: "attention",
  provisioning: "attention",
  new: "brand",
  in_progress: "brand",
  overdue: "critical",
  suspended: "critical",
  expired: "critical",
  failed: "critical",
  unavailable: "neutral",
  cancelled: "neutral",
  refunded: "neutral",
  closed: "neutral",
  draft: "neutral",
  void: "neutral",
  cart: "neutral",
  inactive: "neutral",
  not_included: "neutral",
};

const dot: Record<Tone, string> = {
  positive: "bg-emerald-500",
  attention: "bg-amber-500",
  critical: "bg-red-500",
  neutral: "bg-muted-foreground/50",
  brand: "bg-plum-600",
};

const labelOverride: Record<string, string> = {
  pending: "Pending",
  issued: "Unpaid",
  in_progress: "In progress",
  succeeded: "Completed",
  not_included: "Not included",
};

/** Status indicator: coloured dot + plain label. Accepts any status string. */
export function StatusBadge({ status, label, className = "" }: { status: string; label?: string; className?: string }) {
  const key = status.toLowerCase();
  const tone = toneByStatus[key] ?? "neutral";
  const text = label ?? labelOverride[key] ?? key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-foreground ${className}`}>
      <span className={`size-1.5 shrink-0 rounded-full ${dot[tone]}`} aria-hidden />
      {text}
    </span>
  );
}
