import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

/** Premium empty-state card used across the portal and admin areas. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface-muted/60 p-10 text-center sm:p-14">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-plum-600/10 text-plum-700">
        <Icon className="size-7" strokeWidth={1.7} />
      </span>
      <p className="mt-5 font-display text-lg font-semibold text-foreground">{title}</p>
      {description && <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>}
      {action && (
        <Link
          href={action.href}
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-plum-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-plum-700"
        >
          {action.label} <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
