"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Bell,
  ChevronDown,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileEdit,
  FileText,
  Globe,
  Inbox,
  Layers,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  Menu,
  MoreHorizontal,
  Package,
  Plug,
  Search,
  Server,
  Settings,
  Shield,
  ShoppingCart,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { logoutAction } from "@/lib/auth/actions";

/** Icons are passed by key so Server Components can configure navigation. */
const iconMap = {
  dashboard: LayoutGrid,
  services: Layers,
  server: Server,
  globe: Globe,
  invoice: FileText,
  billing: CreditCard,
  support: LifeBuoy,
  bell: Bell,
  settings: Settings,
  account: UserRound,
  users: Users,
  orders: ShoppingCart,
  catalogue: Package,
  content: FileEdit,
  shield: Shield,
  inbox: Inbox,
  plug: Plug,
  more: MoreHorizontal,
} as const;

export type DashboardIcon = keyof typeof iconMap;
export type NavChild = { label: string; href: string };
export type NavItem = { label: string; icon: DashboardIcon; href?: string; children?: NavChild[]; badge?: number };
export type NavSection = { title?: string; items: NavItem[] };
export type MobileTab = { label: string; href: string; icon: DashboardIcon };

type User = { name?: string | null; email: string; role: string };

type Props = {
  area: string;
  homeHref: string;
  sections: NavSection[];
  user: User;
  switchTo?: { href: string; label: string } | null;
  settingsHref?: string;
  searchHref?: string | null;
  searchPlaceholder?: string;
  notificationsHref?: string | null;
  unreadCount?: number;
  mobileTabs?: MobileTab[];
  children: React.ReactNode;
};

/* ------------------------------ helpers ------------------------------- */

function pathOf(href: string) {
  return href.split("?")[0];
}

function matches(pathname: string, href: string, root: string) {
  const p = pathOf(href);
  if (p === root) return pathname === root;
  return pathname === p || pathname.startsWith(p + "/");
}

/** Index of the best (longest) matching child, or -1. */
function activeChildIndex(pathname: string, children: NavChild[], root: string) {
  let best = -1;
  let bestLen = -1;
  children.forEach((c, i) => {
    const p = pathOf(c.href);
    if (matches(pathname, c.href, root) && p.length > bestLen) {
      best = i;
      bestLen = p.length;
    }
  });
  return best;
}

function initials(name?: string | null, email?: string) {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2)).toUpperCase();
}

/* ------------------------------ sidebar ------------------------------- */

function SidebarNav({
  sections,
  root,
  onNavigate,
}: {
  sections: NavSection[];
  root: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  const initiallyOpen = () => {
    const open: Record<string, boolean> = {};
    for (const s of sections)
      for (const it of s.items) if (it.children && activeChildIndex(pathname, it.children, root) >= 0) open[it.label] = true;
    return open;
  };
  const [open, setOpen] = useState<Record<string, boolean>>(initiallyOpen);

  useEffect(() => {
    setOpen((prev) => ({ ...prev, ...initiallyOpen() }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <nav className="space-y-6">
      {sections.map((section, si) => (
        <div key={section.title ?? si}>
          {section.title && (
            <p className="mb-1.5 px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-white/35">{section.title}</p>
          )}
          <ul className="space-y-0.5">
            {section.items.map((item) => {
              const Icon = iconMap[item.icon];
              if (item.children) {
                const ai = activeChildIndex(pathname, item.children, root);
                const isOpen = open[item.label] ?? false;
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => setOpen((o) => ({ ...o, [item.label]: !isOpen }))}
                      aria-expanded={isOpen}
                      className={cn(
                        "group flex h-9 w-full items-center gap-3 rounded-md px-3 text-[13.5px] transition-colors",
                        ai >= 0 ? "text-white" : "text-white/65 hover:bg-white/[0.05] hover:text-white",
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", ai >= 0 ? "text-plum-400" : "text-white/45 group-hover:text-white/70")} strokeWidth={1.8} />
                      <span className="flex-1 text-left">{item.label}</span>
                      <ChevronDown className={cn("size-3.5 text-white/35 transition-transform", isOpen && "rotate-180")} />
                    </button>
                    {isOpen && (
                      <ul className="relative ml-[1.375rem] mt-0.5 space-y-0.5 border-l border-white/[0.08] pl-3">
                        {item.children.map((c, ci) => (
                          <li key={c.href}>
                            <Link
                              href={c.href}
                              onClick={onNavigate}
                              aria-current={ci === ai ? "page" : undefined}
                              className={cn(
                                "relative flex h-8 items-center rounded-md px-2.5 text-[13px] transition-colors",
                                ci === ai
                                  ? "bg-white/[0.07] font-medium text-white before:absolute before:-left-[13px] before:top-1.5 before:bottom-1.5 before:w-[2px] before:rounded-full before:bg-plum-500"
                                  : "text-white/55 hover:bg-white/[0.04] hover:text-white",
                              )}
                            >
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              }
              const active = item.href ? matches(pathname, item.href, root) : false;
              return (
                <li key={item.label}>
                  <Link
                    href={item.href!}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex h-9 items-center gap-3 rounded-md px-3 text-[13.5px] transition-colors",
                      active
                        ? "bg-white/[0.07] text-white before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[2px] before:rounded-full before:bg-plum-500"
                        : "text-white/65 hover:bg-white/[0.05] hover:text-white",
                    )}
                  >
                    <Icon className={cn("size-4 shrink-0", active ? "text-plum-400" : "text-white/45 group-hover:text-white/70")} strokeWidth={1.8} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge ? (
                      <span className="rounded bg-plum-600 px-1.5 py-px text-[11px] font-semibold tabular-nums text-white">{item.badge}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarBody({
  area,
  sections,
  root,
  switchTo,
  onNavigate,
}: {
  area: string;
  sections: NavSection[];
  root: string;
  switchTo?: Props["switchTo"];
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-5 pt-5">
        <Logo inverse />
        <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.08em] text-white/40">{area}</p>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-6">
        <SidebarNav sections={sections} root={root} onNavigate={onNavigate} />
      </div>
      {switchTo && (
        <div className="border-t border-white/[0.06] p-3">
          <Link
            href={switchTo.href}
            className="flex h-9 items-center gap-3 rounded-md px-3 text-[13.5px] text-white/65 transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <ArrowLeftRight className="size-4 text-white/45" strokeWidth={1.8} />
            {switchTo.label}
          </Link>
        </div>
      )}
    </div>
  );
}

/* ----------------------------- user menu ------------------------------ */

function UserMenu({ user, settingsHref, compact }: { user: User; settingsHref: string; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-9 items-center gap-2 rounded-md pl-1 pr-2 transition-colors hover:bg-surface-muted"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold text-background">
          {initials(user.name, user.email)}
        </span>
        {!compact && (
          <span className="hidden max-w-[10rem] truncate text-[13px] font-medium text-foreground md:block">{user.name || user.email}</span>
        )}
        <ChevronDown className={cn("hidden size-3.5 text-muted-foreground transition-transform md:block", open && "rotate-180")} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-1.5 w-64 overflow-hidden rounded-lg border border-border bg-surface shadow-[var(--shadow-lift)]">
          <div className="border-b border-border px-4 py-3">
            <p className="truncate text-sm font-medium text-foreground">{user.name || "Account"}</p>
            <p className="truncate text-[12px] text-muted-foreground">{user.email}</p>
          </div>
          <div className="p-1">
            <Link role="menuitem" href={settingsHref} className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-foreground hover:bg-surface-muted">
              <Settings className="size-4 text-muted-foreground" /> Account settings
            </Link>
            <Link role="menuitem" href="/" className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-foreground hover:bg-surface-muted">
              <ExternalLink className="size-4 text-muted-foreground" /> baciid.com
            </Link>
          </div>
          <div className="border-t border-border p-1">
            <form action={logoutAction}>
              <button type="submit" role="menuitem" className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-foreground hover:bg-surface-muted">
                <LogOut className="size-4 text-muted-foreground" /> Sign out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------- shell -------------------------------- */

export function DashboardShell({
  area,
  homeHref,
  sections,
  user,
  switchTo,
  settingsHref = "/portal/account",
  searchHref = null,
  searchPlaceholder = "Search",
  notificationsHref = null,
  unreadCount = 0,
  mobileTabs,
  children,
}: Props) {
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();

  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  // Breadcrumb: group label + active child, or the single active item.
  let crumbs: string[] = [];
  for (const s of sections) {
    for (const it of s.items) {
      if (it.children) {
        const ai = activeChildIndex(pathname, it.children, homeHref);
        if (ai >= 0) crumbs = [it.label, it.children[ai].label];
      } else if (it.href && matches(pathname, it.href, homeHref)) {
        crumbs = [it.label];
      }
    }
  }

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen bg-[#0b0b0e] print:hidden lg:block">
        <SidebarBody area={area} sections={sections} root={homeHref} switchTo={switchTo} />
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-[17rem] bg-[#0b0b0e] shadow-2xl">
            <button
              type="button"
              onClick={() => setDrawer(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 z-10 inline-flex size-8 items-center justify-center rounded-md text-white/60 hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" />
            </button>
            <SidebarBody area={area} sections={sections} root={homeHref} switchTo={switchTo} onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur print:hidden sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="inline-flex size-9 items-center justify-center rounded-md text-foreground hover:bg-surface-muted lg:hidden"
          >
            <Menu className="size-5" />
          </button>

          <div className="lg:hidden">
            <Logo />
          </div>

          {/* Breadcrumb (desktop) */}
          <div className="hidden min-w-0 items-center gap-1.5 text-[13px] lg:flex">
            {crumbs.map((c, i) => (
              <span key={c + i} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="size-3.5 text-muted-foreground/60" />}
                <span className={i === crumbs.length - 1 ? "font-medium text-foreground" : "text-muted-foreground"}>{c}</span>
              </span>
            ))}
          </div>

          <div className="flex-1" />

          {searchHref && (
            <form action={searchHref} method="get" role="search" className="hidden w-full max-w-sm md:block">
              <label className="relative block">
                <span className="sr-only">Search</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  name="q"
                  placeholder={searchPlaceholder}
                  className="h-9 w-full rounded-md border border-border bg-surface-muted/60 pl-9 pr-3 text-[13px] text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:bg-surface focus:ring-2 focus:ring-plum-600/15"
                />
              </label>
            </form>
          )}

          {searchHref && (
            <Link href={searchHref} aria-label="Search" className="inline-flex size-9 items-center justify-center rounded-md text-foreground hover:bg-surface-muted md:hidden">
              <Search className="size-[18px]" />
            </Link>
          )}

          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          {notificationsHref && (
            <Link
              href={notificationsHref}
              aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
              className="relative inline-flex size-9 items-center justify-center rounded-md text-foreground hover:bg-surface-muted"
            >
              <Bell className="size-[18px]" strokeWidth={1.8} />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-plum-600 px-1 text-[10px] font-semibold leading-4 text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
          )}

          <UserMenu user={user} settingsHref={settingsHref} />
        </header>

        <main className={cn("flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:p-0", mobileTabs && "pb-24 lg:pb-8")}>
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Mobile bottom tabs */}
      {mobileTabs && (
        <nav
          aria-label="Primary"
          className="fixed inset-x-0 bottom-0 z-40 grid border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur print:hidden lg:hidden"
          style={{ gridTemplateColumns: `repeat(${mobileTabs.length + 1}, minmax(0, 1fr))` }}
        >
          {mobileTabs.map((t) => {
            const Icon = iconMap[t.icon];
            const active = matches(pathname, t.href, homeHref);
            return (
              <Link
                key={t.href}
                href={t.href}
                className={cn("flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium", active ? "text-plum-700" : "text-muted-foreground")}
              >
                <Icon className="size-5" strokeWidth={active ? 2 : 1.7} />
                {t.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground"
          >
            <MoreHorizontal className="size-5" strokeWidth={1.7} />
            More
          </button>
        </nav>
      )}
    </div>
  );
}
