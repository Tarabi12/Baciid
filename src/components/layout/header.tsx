"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, ShoppingCart, CircleUserRound } from "lucide-react";
import { primaryNav, type NavItem } from "@/lib/site";
import { PORTAL_URL } from "@/lib/hosts";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "./theme-toggle";

// Straight to the client area sign-in (account.baciid.com in production). A
// relative /login redirects there, and prefetching that cross-site redirect fails.
const LOGIN_HREF = PORTAL_URL ? new URL("/login", PORTAL_URL.origin).toString() : "/login";

function isActive(item: NavItem, pathname: string) {
  if (item.href) return item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
  if (item.children) return item.children.some((c) => pathname.startsWith(c.href));
  if (item.mega) return item.mega.some((col) => col.items.some((c) => pathname.startsWith(c.href)));
  return false;
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    setOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    fetch("/api/cart/count")
      .then((r) => r.json())
      .then((d) => {
        if (active) setCartCount(typeof d?.count === "number" ? d.count : 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const triggerClass = (item: NavItem) =>
    cn(
      "inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
      isActive(item, pathname) ? "text-foreground" : "text-muted-foreground hover:text-plum-700",
    );

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop nav */}
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {primaryNav.map((item) => {
            if (item.mega) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(item.label)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMenu((v) => (v === item.label ? null : item.label))}
                    aria-expanded={openMenu === item.label}
                    className={triggerClass(item)}
                  >
                    {item.label}
                    <ChevronDown className={cn("size-4 transition-transform", openMenu === item.label && "rotate-180")} />
                  </button>
                  <div
                    className={cn(
                      "absolute left-1/2 top-full w-[min(60rem,calc(100vw-2rem))] -translate-x-1/2 pt-2 transition-all",
                      openMenu === item.label ? "visible opacity-100" : "invisible translate-y-1 opacity-0",
                    )}
                  >
                    <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_15rem] gap-1 overflow-hidden rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-lift)]">
                      {item.mega.map((col) => (
                        <div key={col.title} className="p-1.5">
                          <p className="kicker px-2 !text-plum-700">{col.title}</p>
                          <div className="mt-2.5 flex flex-col">
                            {col.items.map((child) => (
                              <Link
                                key={child.label}
                                href={child.href}
                                className="group rounded-lg px-2 py-2 transition-colors hover:bg-surface-muted"
                              >
                                <span className="block text-sm font-bold text-foreground transition-colors group-hover:text-plum-700">
                                  {child.label}
                                </span>
                                {child.description && (
                                  <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                                    {child.description}
                                  </span>
                                )}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}

                      {/* CTA card */}
                      <div className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-plum-600 p-5 text-white">
                        <div className="cta-dots pointer-events-none absolute inset-0 opacity-70" aria-hidden />
                        <div className="relative">
                          <p className="kicker !text-white/70">Baciid Enterprise</p>
                          <p className="mt-2 font-display text-lg leading-snug">
                            Not sure where to start?
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                            Tell us what your business needs and we&apos;ll point you the right way.
                          </p>
                        </div>
                        <Button
                          href="/contact"
                          size="sm"
                          withArrow
                          className="relative mt-5 w-full bg-white text-plum-700 hover:bg-plum-50 hover:text-plum-800"
                        >
                          Talk to us
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }
            if (item.children) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(item.label)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMenu((v) => (v === item.label ? null : item.label))}
                    aria-expanded={openMenu === item.label}
                    className={triggerClass(item)}
                  >
                    {item.label}
                    <ChevronDown className={cn("size-4 transition-transform", openMenu === item.label && "rotate-180")} />
                  </button>
                  <div
                    className={cn(
                      "absolute left-0 top-full w-72 pt-2 transition-all",
                      openMenu === item.label ? "visible opacity-100" : "invisible translate-y-1 opacity-0",
                    )}
                  >
                    <div className="overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-[var(--shadow-lift)]">
                      {item.children.map((child) => (
                        <Link
                          key={child.label}
                          href={child.href}
                          className="group block rounded-lg px-3 py-2.5 transition-colors hover:bg-surface-muted"
                        >
                          <span className="block text-sm font-bold text-foreground transition-colors group-hover:text-plum-700">
                            {child.label}
                          </span>
                          {child.description && (
                            <span className="mt-0.5 block text-xs text-muted-foreground">{child.description}</span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <Link key={item.label} href={item.href!} className={triggerClass(item)}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/cart"
            aria-label={cartCount > 0 ? `Cart, ${cartCount} item${cartCount > 1 ? "s" : ""}` : "Cart"}
            className="relative inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-plum-700"
          >
            <ShoppingCart className="size-5" strokeWidth={1.9} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex min-w-[16px] items-center justify-center rounded-full bg-plum-600 px-1 text-[10px] font-bold leading-none text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <ThemeToggle />
          <Button href={LOGIN_HREF} size="sm">
            <CircleUserRound className="size-4" /> Client area
          </Button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-foreground"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "fixed inset-x-0 top-16 z-40 origin-top overflow-y-auto border-b border-border bg-background transition-all duration-300 lg:hidden",
          open ? "max-h-[85vh] opacity-100" : "pointer-events-none max-h-0 opacity-0",
        )}
      >
        <nav className="flex flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Mobile">
          {primaryNav.map((item) => {
            const group = item.mega
              ? item.mega.flatMap((c) => c.items)
              : item.children ?? null;
            if (group) {
              return (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => setExpanded((v) => (v === item.label ? null : item.label))}
                    className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-base font-medium text-foreground"
                  >
                    {item.label}
                    <ChevronDown className={cn("size-4 transition-transform", expanded === item.label && "rotate-180")} />
                  </button>
                  {expanded === item.label && (
                    <div className="ml-2 flex flex-col border-l border-border pl-3">
                      {group.map((child) => (
                        <Link
                          key={child.label}
                          href={child.href}
                          className="rounded-lg px-4 py-2.5 text-sm text-muted-foreground hover:text-plum-700"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <Link
                key={item.label}
                href={item.href!}
                className={cn(
                  "rounded-lg px-4 py-3 text-base font-medium transition-colors",
                  isActive(item, pathname)
                    ? "bg-surface-muted text-foreground"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-plum-700",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="mt-3 flex flex-col gap-2">
            <Button href={LOGIN_HREF} size="lg">
              <CircleUserRound className="size-4" /> Client area
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
