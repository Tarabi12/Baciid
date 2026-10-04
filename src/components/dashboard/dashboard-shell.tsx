"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Server,
  Globe,
  FileText,
  LifeBuoy,
  Bell,
  Settings,
  Users,
  ShoppingCart,
  Package,
  FileEdit,
  Shield,
  ArrowLeftRight,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { logoutAction } from "@/lib/auth/actions";

/**
 * Icon lookup so Server Components can pass a plain string key (serializable)
 * instead of a Lucide component function, which cannot cross the
 * server -> client boundary as a prop.
 */
const iconMap = {
  dashboard: LayoutDashboard,
  server: Server,
  globe: Globe,
  invoice: FileText,
  support: LifeBuoy,
  bell: Bell,
  settings: Settings,
  users: Users,
  orders: ShoppingCart,
  catalogue: Package,
  content: FileEdit,
  shield: Shield,
} as const;

export type DashboardIcon = keyof typeof iconMap;

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: DashboardIcon;
};

type User = { name?: string | null; email: string; role: string };

type Props = {
  area: string;
  nav: DashboardNavItem[];
  user: User;
  /** Optional link to switch between the portal and the admin area. */
  switchTo?: { href: string; label: string } | null;
  /** Where the Settings link in the user menu points. */
  settingsHref?: string;
  children: React.ReactNode;
};

function initials(name?: string | null, email?: string) {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/);
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2);
  return letters.toUpperCase();
}

function Avatar({ user, size = "md" }: { user: User; size?: "sm" | "md" }) {
  const dim = size === "sm" ? "size-8 text-xs" : "size-9 text-sm";
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-full bg-plum-600/12 font-bold text-plum-700", dim)}>
      {initials(user.name, user.email)}
    </span>
  );
}

function NavLinks({ nav, onNavigate }: { nav: DashboardNavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {nav.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/portal" && item.href !== "/admin" && pathname.startsWith(item.href));
        const Icon = iconMap[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              active
                ? "bg-plum-600 text-white shadow-[var(--shadow-soft)]"
                : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
            )}
          >
            <Icon className="size-[18px] shrink-0" strokeWidth={1.9} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SwitchLink({ switchTo }: { switchTo?: Props["switchTo"] }) {
  if (!switchTo) return null;
  return (
    <Link
      href={switchTo.href}
      className="flex items-center gap-3 rounded-xl border border-plum-600/30 bg-plum-600/8 px-3 py-2.5 text-sm font-semibold text-plum-700 transition-colors hover:bg-plum-600/14"
    >
      <ArrowLeftRight className="size-[18px] shrink-0" strokeWidth={1.9} />
      {switchTo.label}
    </Link>
  );
}

function UserMenu({ user, settingsHref }: { user: User; settingsHref: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-2.5 transition-colors hover:bg-surface-muted"
        aria-expanded={open}
      >
        <Avatar user={user} size="sm" />
        <span className="hidden max-w-[9rem] truncate text-sm font-semibold text-foreground sm:block">
          {user.name || user.email}
        </span>
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-lift)]">
          <div className="flex items-center gap-3 border-b border-border p-4">
            <Avatar user={user} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{user.name || "Account"}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              <span className="mt-1 inline-flex rounded-full bg-plum-600/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-plum-700">
                {user.role.toLowerCase()}
              </span>
            </div>
          </div>
          <div className="p-1.5">
            <Link href={settingsHref} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted">
              <Settings className="size-4 text-muted-foreground" /> Settings
            </Link>
            <Link href="/" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted">
              <ExternalLink className="size-4 text-muted-foreground" /> View website
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted">
                <LogOut className="size-4 text-muted-foreground" /> Sign out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function DashboardShell({ area, nav, user, switchTo, settingsHref = "/portal/settings", children }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Derive the current page title from the best-matching nav item.
  const current = [...nav]
    .sort((a, b) => b.href.length - a.href.length)
    .find((n) => pathname === n.href || pathname.startsWith(n.href + "/") || pathname.startsWith(n.href));
  const pageTitle = current?.label ?? area;

  const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      <div className="flex items-center justify-between">
        <Logo />
      </div>
      <p className="mt-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{area}</p>
      <div className="mt-5 flex-1 overflow-y-auto">
        <NavLinks nav={nav} onNavigate={onNavigate} />
      </div>
      <div className="pt-3">
        <SwitchLink switchTo={switchTo} />
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-border bg-surface p-5 lg:flex">
        <Sidebar />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-foreground"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>
        <Logo />
        <UserMenu user={user} settingsHref={settingsHref} />
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col border-r border-border bg-surface p-5">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-lg border border-border text-foreground"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      {/* Content */}
      <div className="flex min-w-0 flex-col">
        {/* Desktop top bar */}
        <header className="sticky top-0 z-30 hidden items-center justify-between border-b border-border bg-surface/80 px-8 py-4 backdrop-blur lg:flex">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{area}</p>
            <h1 className="font-display text-lg font-semibold text-foreground">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <UserMenu user={user} settingsHref={settingsHref} />
          </div>
        </header>
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
