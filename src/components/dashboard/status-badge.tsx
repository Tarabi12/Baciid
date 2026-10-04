const styles: Record<string, string> = {
  active: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  paid: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  succeeded: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  resolved: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  pending: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  issued: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  open: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  provisioning: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  new: "bg-plum-600/12 text-plum-700",
  in_progress: "bg-plum-600/12 text-plum-700",
  overdue: "bg-red-500/12 text-red-600 dark:text-red-400",
  suspended: "bg-red-500/12 text-red-600 dark:text-red-400",
  expired: "bg-red-500/12 text-red-600 dark:text-red-400",
  failed: "bg-red-500/12 text-red-600 dark:text-red-400",
  cancelled: "bg-slate-500/12 text-muted-foreground",
  refunded: "bg-slate-500/12 text-muted-foreground",
  closed: "bg-slate-500/12 text-muted-foreground",
  draft: "bg-slate-500/12 text-muted-foreground",
  void: "bg-slate-500/12 text-muted-foreground",
  cart: "bg-slate-500/12 text-muted-foreground",
};

/** Consistent status pill. Accepts any status string (case-insensitive). */
export function StatusBadge({ status, className = "" }: { status: string; className?: string }) {
  const key = status.toLowerCase();
  const cls = styles[key] ?? "bg-surface-muted text-muted-foreground";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${cls} ${className}`}>
      {key.replace(/_/g, " ")}
    </span>
  );
}
