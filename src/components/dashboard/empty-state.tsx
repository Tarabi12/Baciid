import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { btn } from "./kit";

/**
 * Empty state that explains what is missing, why it matters and what to do next.
 * Use inside a Panel (bare) or on its own (bordered).
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  bare = false,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  bare?: boolean;
}) {
  return (
    <div className={bare ? "px-5 py-10" : "rounded-lg border border-dashed border-border-strong/70 bg-surface px-6 py-12"}>
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        {Icon && (
          <span className="flex size-10 items-center justify-center rounded-md border border-border bg-surface-muted text-muted-foreground">
            <Icon className="size-5" strokeWidth={1.75} />
          </span>
        )}
        <p className={`${Icon ? "mt-4" : ""} text-[15px] font-semibold text-foreground`}>{title}</p>
        {description && <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>}
        {(action || secondaryAction) && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {action && (
              <Link href={action.href} className={btn("primary")}>
                {action.label}
              </Link>
            )}
            {secondaryAction && (
              <Link href={secondaryAction.href} className={btn("secondary")}>
                {secondaryAction.label}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
