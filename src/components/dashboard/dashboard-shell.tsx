"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAreaPathname } from "./use-area-pathname";
import {
  AppWindow,
  ArrowLeftRight,
  BarChart3,
  Bell,
  Briefcase,
  ChevronDown,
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
  Mail,
  Menu,
  MoreHorizontal,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Search,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingCart,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { logoutAction } from "@/lib/auth/actions";
import { siteHref } from "@/lib/hosts";

/** Icons are passed by key so Server Components can configure navigation. */
const iconMap = {
  dashboard: LayoutGrid,
  chart: BarChart3,
  services: Layers,
  websites: AppWindow,
  server: Server,
  globe: Globe,
  mail: Mail,
  security: ShieldCheck,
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
  briefcase: Briefcase,
  more: MoreHorizontal,
} as const;

export type DashboardIcon = keyof typeof iconMap;
export type NavChild = { label: string; href: string; external?: boolean };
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

const STORAGE_KEY = "baciid.sidebar";

/* ------------------------------ helpers ------------------------------- */

function pathOf(href: string) {
  return href.split("?")[0].split("#")[0];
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
    if (c.external) return;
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

const itemBase = "group relative flex h-9 w-full items-center gap-3 rounded-md text-[13.5px] transition-colors";
const itemIdle = "text-muted-foreground hover:bg-sidebar-hover hover:text-foreground";
const itemActive =
  "bg-plum-600/[0.08] font-medium text-foreground before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-plum-600";

function SidebarNav({
  sections,
  root,
  collapsed = false,
  onExpand,
  onNavigate,
}: {
  sections: NavSection[];
  root: string;
  collapsed?: boolean;
  onExpand?: () => void;
  onNavigate?: () => void;
}) {
  const pathname = useAreaPathname(root);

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
    <nav className={collapsed ? "space-y-3" : "space-y-5"}>
      {sections.map((section, si) => (
        <div key={section.title ?? si}>
          {section.title &&
            (collapsed ? (
              si > 0 && <div className="mx-2 mb-3 border-t border-border" aria-hidden />
            ) : (
              <p className="mb-1 px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground/70">{section.title}</p>
            ))}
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
                      title={collapsed ? item.label : undefined}
                      onClick={() => {
                        if (collapsed) {
                          onExpand?.();
                          setOpen((o) => ({ ...o, [item.label]: true }));
                        } else {
                          setOpen((o) => ({ ...o, [item.label]: !isOpen }));
                        }
                      }}
                      aria-expanded={collapsed ? undefined : isOpen}
                      className={cn(itemBase, collapsed ? "justify-center px-0" : "px-3", ai >= 0 && collapsed ? itemActive : ai >= 0 ? "font-medium text-foreground" : itemIdle)}
                    >
                      <Icon className={cn("size-[18px] shrink-0", ai >= 0 ? "text-plum-600" : "text-muted-foreground group-hover:text-foreground")} strokeWidth={1.8} />
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate text-left">{item.label}</span>
                          <ChevronDown className={cn("size-3.5 text-muted-foreground/70 transition-transform", isOpen && "rotate-180")} />
                        </>
                      )}
                    </button>
                    {!collapsed && isOpen && (
                      <ul className="ml-[1.4rem] mt-0.5 space-y-0.5 border-l border-border pl-2.5">
                        {item.children.map((c, ci) => (
                          <li key={c.href}>
                            {c.external ? (
                              <a
                                href={c.href}
                                target="_blank"
                                rel="noreferrer"
                                className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] text-muted-foreground transition-colors hover:bg-sidebar-hover hover:text-foreground"
                              >
                                {c.label}
                                <ExternalLink className="size-3 opacity-60" />
                              </a>
                            ) : (
                              <Link
                                href={c.href}
                                onClick={onNavigate}
                                aria-current={ci === ai ? "page" : undefined}
                                className={cn(
                                  "relative flex h-8 items-center rounded-md px-2.5 text-[13px] transition-colors",
                                  ci === ai
                                    ? "bg-plum-600/[0.08] font-medium text-foreground before:absolute before:-left-[11px] before:top-1.5 before:bottom-1.5 before:w-[2px] before:rounded-full before:bg-plum-600"
                                    : "text-muted-foreground hover:bg-sidebar-hover hover:text-foreground",
                                )}
                              >
                                {c.label}
                              </Link>
                            )}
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
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(itemBase, collapsed ? "justify-center px-0" : "px-3", active ? itemActive : itemIdle)}
                  >
                    <Icon className={cn("size-[18px] shrink-0", active ? "text-plum-600" : "text-muted-foreground group-hover:text-foreground")} strokeWidth={1.8} />
                    {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                    {item.badge ? (
                      collapsed ? (
                        <span className="absolute right-2 top-1.5 size-2 rounded-full bg-plum-600" aria-label={`${item.badge} unread`} />
                      ) : (
                        <span className="rounded bg-plum-600 px-1.5 py-px text-[11px] font-semibold tabular-nums text-white">{item.badge}</span>
                      )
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

function SwitchLink({ switchTo, collapsed }: { switchTo: NonNullable<Props["switchTo"]>; collapsed?: boolean }) {
  return (
    <Link href={switchTo.href} title={collapsed ? switchTo.label : undefined} className={cn(itemBase, itemIdle, collapsed ? "justify-center px-0" : "px-3")}>
      <ArrowLeftRight className="size-[18px] shrink-0 text-muted-foreground group-hover:text-foreground" strokeWidth={1.8} />
      {!collapsed && switchTo.label}
    </Link>
  );
}

/* ----------------------------- user menu ------------------------------ */

function UserMenu({ user, settingsHref }: { user: User; settingsHref: string }) {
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
        <span className="hidden max-w-[10rem] truncate text-[13px] font-medium text-foreground md:block">{user.name || user.email}</span>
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
            <a role="menuitem" href={siteHref("/")} className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-foreground hover:bg-surface-muted">
              <ExternalLink className="size-4 text-muted-foreground" /> baciid.com
            </a>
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
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useAreaPathname(homeHref);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(STORAGE_KEY) === "collapsed");
    } catch {
      /* storage unavailable */
    }
  }, []);

  function setSidebar(next: boolean) {
    setCollapsed(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, "collapsed");
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
  }

  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  return (
    <div className="min-h-screen bg-background">
      {/* The marketing header/footer never show inside the portal or admin. */}
      <style>{"[data-site-chrome]{display:none!important}"}</style>
      {/* Top bar — one continuous bar across the full width */}
      <header className="sticky top-0 z-40 flex h-14 items-center border-b border-border bg-surface print:hidden">
        <div className={cn("flex h-full shrink-0 items-center gap-1.5 pl-2 pr-3 lg:pl-3", !collapsed && "lg:w-60")}>
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="inline-flex size-9 items-center justify-center rounded-md text-foreground hover:bg-surface-muted lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setSidebar(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground lg:inline-flex"
          >
            {collapsed ? <PanelLeftOpen className="size-[18px]" strokeWidth={1.8} /> : <PanelLeftClose className="size-[18px]" strokeWidth={1.8} />}
          </button>
          <Logo href={homeHref} markClassName="h-8" />
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 px-2 sm:px-4 lg:px-6">
          <div className="flex-1" />

          {searchHref && (
            <form action={searchHref} method="get" role="search" className="hidden w-full max-w-md md:block">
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
        </div>
      </header>

      <div className="lg:flex">
        {/* Desktop sidebar */}
        <aside
          aria-label={`${area} navigation`}
          className={cn(
            "sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 flex-col border-r border-border bg-sidebar transition-[width] duration-200 print:hidden lg:flex",
            collapsed ? "w-[4.25rem]" : "w-60",
          )}
        >
          <div className={cn("flex-1 overflow-y-auto overflow-x-hidden py-4", collapsed ? "px-2" : "px-3")}>
            <SidebarNav sections={sections} root={homeHref} collapsed={collapsed} onExpand={() => setSidebar(false)} />
          </div>
          {switchTo && (
            <div className={cn("border-t border-border py-3", collapsed ? "px-2" : "px-3")}>
              <SwitchLink switchTo={switchTo} collapsed={collapsed} />
            </div>
          )}
        </aside>

        <main className={cn("min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:p-0", mobileTabs && "pb-24 lg:pb-8")}>
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[17rem] flex-col border-r border-border bg-sidebar shadow-2xl">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-border pl-4 pr-2">
              <Logo href={homeHref} markClassName="h-8" />
              <button
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Close menu"
                className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <SidebarNav sections={sections} root={homeHref} onNavigate={() => setDrawer(false)} />
            </div>
            <div className="space-y-2 border-t border-border p-3">
              <div className="sm:hidden">
                <ThemeToggle />
              </div>
              {switchTo && <SwitchLink switchTo={switchTo} />}
            </div>
          </aside>
        </div>
      )}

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
                className={cn("flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium", active ? "text-plum-600" : "text-muted-foreground")}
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
