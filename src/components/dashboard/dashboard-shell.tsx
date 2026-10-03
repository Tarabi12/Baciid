"use client";

import { useState } from "react";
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

type Props = {
  area: string;
  nav: DashboardNavItem[];
  user: { name?: string | null; email: string; role: string };
  /** Optional link to switch between the portal and the admin area. */
  switchTo?: { href: string; label: string } | null;
  children: React.ReactNode;
};

function initials(name?: string | null, email?: string) {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/);
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2);
  return letters.toUpperCase();
}

function NavLinks({ nav, onNavigate }: { nav: DashboardNavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {nav.map((item) => {
        const active = pathname === item.href || (item.href !== "/portal" && item.href !== "/admin" && pathname.startsWith(item.href));
        const Icon = iconMap[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-plum-600 text-white"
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

function UserCard({ user }: { user: Props["user"] }) {
  return (
    <div className="border-t border-border pt-4">
      <div className="flex items-center gap-3 px-1">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-plum-600/12 text-sm font-bold text-plum-700">
          {initials(user.name, user.email)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{user.name || user.email}</p>
          <p className="truncate text-xs capitalize text-muted-foreground">{user.role.toLowerCase()}</p>
        </div>
      </div>
      <form action={logoutAction} className="mt-3">
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          <LogOut className="size-[18px] shrink-0" strokeWidth={1.9} />
          Sign out
        </button>
      </form>
    </div>
  );
}

function SwitchLink({ switchTo }: { switchTo?: Props["switchTo"] }) {
  if (!switchTo) return null;
  return (
    <Link
      href={switchTo.href}
      className="mb-3 flex items-center gap-3 rounded-xl border border-plum-600/30 bg-plum-600/8 px-3 py-2.5 text-sm font-semibold text-plum-700 transition-colors hover:bg-plum-600/14"
    >
      <ArrowLeftRight className="size-[18px] shrink-0" strokeWidth={1.9} />
      {switchTo.label}
    </Link>
  );
}

export function DashboardShell({ area, nav, user, switchTo, children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-border bg-surface p-5 lg:flex">
        <div className="flex items-center justify-between">
          <Logo />
        </div>
        <p className="mt-1 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{area}</p>
        <div className="mt-6 flex-1 overflow-y-auto">
          <NavLinks nav={nav} />
        </div>
        <SwitchLink switchTo={switchTo} />
        <UserCard user={user} />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-surface px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-foreground"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>
        <Logo />
        <ThemeToggle />
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col border-r border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-foreground"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="mt-1 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{area}</p>
            <div className="mt-6 flex-1 overflow-y-auto">
              <NavLinks nav={nav} onNavigate={() => setOpen(false)} />
            </div>
            <SwitchLink switchTo={switchTo} />
            <UserCard user={user} />
          </aside>
        </div>
      )}

      {/* Content */}
      <div className="flex flex-col">
        <div className="hidden items-center justify-end border-b border-border bg-surface px-8 py-3 lg:flex">
          <ThemeToggle />
        </div>
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
