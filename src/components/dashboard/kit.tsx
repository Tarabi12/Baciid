/**
 * Baciid control-panel UI kit.
 *
 * Shared, server-safe building blocks for the client portal and admin area.
 * Visual language: hairline borders, small radii, restrained purple used for
 * primary actions and active states only, tabular figures for numbers.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* -------------------------------- Buttons -------------------------------- */

type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
type BtnSize = "sm" | "md";

const btnBase =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum-600 disabled:pointer-events-none disabled:opacity-50";

const btnVariants: Record<BtnVariant, string> = {
  primary: "bg-plum-600 text-white hover:bg-plum-700",
  secondary: "border border-border bg-surface text-foreground hover:bg-surface-muted",
  ghost: "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
  danger: "border border-red-500/30 bg-surface text-red-600 hover:bg-red-500/10 dark:text-red-400",
};

const btnSizes: Record<BtnSize, string> = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-9 px-3.5 text-sm",
};

export function btn(variant: BtnVariant = "secondary", size: BtnSize = "md", className?: string) {
  return cn(btnBase, btnVariants[variant], btnSizes[size], className);
}

/* ------------------------------ Page header ------------------------------ */

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-[13px] font-medium text-plum-700">{eyebrow}</p>}
        <h1 className="text-[22px] font-semibold tracking-tight text-foreground">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* --------------------------------- Panel --------------------------------- */

export function Panel({
  title,
  description,
  actions,
  children,
  className,
  flush = false,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Remove body padding (for tables and lists that run edge to edge). */
  flush?: boolean;
}) {
  return (
    <section className={cn("rounded-lg border border-border bg-surface", className)}>
      {(title || actions) && (
        <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-3.5">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

/* ---------------------------------- Tabs --------------------------------- */

export type Tab = { label: string; href: string; active?: boolean; count?: number };

export function TabNav({ tabs, className }: { tabs: Tab[]; className?: string }) {
  return (
    <nav className={cn("-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0", className)} aria-label="Sections">
      <div className="flex min-w-max gap-6 border-b border-border">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.active ? "page" : undefined}
            className={cn(
              "-mb-px inline-flex items-center gap-1.5 border-b-2 pb-3 text-sm font-medium transition-colors",
              t.active
                ? "border-plum-600 text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            {typeof t.count === "number" && (
              <span
                className={cn(
                  "rounded px-1.5 py-px text-[11px] tabular-nums",
                  t.active ? "bg-plum-600/10 text-plum-700" : "bg-surface-muted text-muted-foreground",
                )}
              >
                {t.count}
              </span>
            )}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/* --------------------------------- Tables -------------------------------- */

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead className="border-b border-border bg-surface-muted/50 text-[12px] font-medium text-muted-foreground">
      {children}
    </thead>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th className={cn("whitespace-nowrap px-5 py-2.5 font-medium", className)}>{children}</th>;
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("px-5 py-3.5 align-middle", className)}>{children}</td>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-border [&>tr]:transition-colors [&>tr:hover]:bg-surface-muted/40">{children}</tbody>;
}

/* ------------------------------ Detail list ------------------------------ */

export function DetailList({
  items,
  columns = 2,
}: {
  items: { label: string; value: ReactNode }[];
  columns?: 1 | 2 | 3;
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-8 gap-y-4",
        columns === 3 ? "sm:grid-cols-3" : columns === 2 ? "sm:grid-cols-2" : "grid-cols-1",
      )}
    >
      {items.map((it) => (
        <div key={it.label} className="min-w-0">
          <dt className="text-[12px] font-medium text-muted-foreground">{it.label}</dt>
          <dd className="mt-1 truncate text-sm text-foreground">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ----------------------------- Summary strip ----------------------------- */

export type Summary = { label: string; value: ReactNode; sub?: ReactNode; href?: string; tone?: "default" | "warning" | "danger" };

export function SummaryStrip({ items }: { items: Summary[] }) {
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-border bg-surface lg:grid-cols-4">
      {items.map((it, i) => {
        const inner = (
          <>
            <p className="text-[12px] font-medium text-muted-foreground">{it.label}</p>
            <p
              className={cn(
                "mt-1.5 text-[22px] font-semibold tabular-nums tracking-tight",
                it.tone === "danger" ? "text-red-600 dark:text-red-400" : it.tone === "warning" ? "text-amber-600 dark:text-amber-400" : "text-foreground",
              )}
            >
              {it.value}
            </p>
            {it.sub && <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{it.sub}</p>}
          </>
        );
        const cls = cn(
          "block px-5 py-4",
          i % 2 === 1 && "border-l border-border",
          i >= 2 && "border-t border-border lg:border-t-0",
          i > 0 && "lg:border-l lg:border-border",
          it.href && "transition-colors hover:bg-surface-muted/50",
        );
        return it.href ? (
          <Link key={it.label} href={it.href} className={cls}>
            {inner}
          </Link>
        ) : (
          <div key={it.label} className={cls}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}

/* --------------------------------- Notice -------------------------------- */

const noticeTones = {
  info: "border-border bg-surface-muted/60 text-foreground",
  success: "border-emerald-500/25 bg-emerald-500/[0.06] text-foreground",
  warning: "border-amber-500/30 bg-amber-500/[0.07] text-foreground",
  danger: "border-red-500/30 bg-red-500/[0.06] text-foreground",
};

const noticeBars = {
  info: "bg-muted-foreground/40",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
};

export function Notice({
  tone = "info",
  title,
  children,
  action,
}: {
  tone?: keyof typeof noticeTones;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={cn("relative flex flex-col gap-3 overflow-hidden rounded-lg border py-3 pl-5 pr-4 sm:flex-row sm:items-center sm:justify-between", noticeTones[tone])}>
      <span className={cn("absolute inset-y-0 left-0 w-[3px]", noticeBars[tone])} aria-hidden />
      <div className="min-w-0 text-sm">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn("text-muted-foreground", title && "mt-0.5")}>{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* --------------------------------- Meter --------------------------------- */

export function Meter({
  label,
  limit,
  used,
  percent,
}: {
  label: string;
  limit: string;
  used?: string;
  percent?: number;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-foreground">{label}</span>
        <span className="tabular-nums text-muted-foreground">
          {used ? `${used} of ` : ""}
          {limit}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted">
        <div
          className="h-full rounded-full bg-plum-600 transition-[width]"
          style={{ width: `${Math.min(100, Math.max(0, percent ?? 0))}%` }}
        />
      </div>
    </div>
  );
}

/* ------------------------------- Row list -------------------------------- */

/** A list row with optional leading element, meta and trailing action. */
export function RowLink({
  href,
  leading,
  title,
  meta,
  trailing,
}: {
  href: string;
  leading?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <Link href={href} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-muted/50">
      {leading}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{title}</p>
        {meta && <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{meta}</p>}
      </div>
      {trailing && <div className="shrink-0 text-sm text-muted-foreground">{trailing}</div>}
    </Link>
  );
}
