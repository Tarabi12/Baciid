"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useAreaPathname } from "./use-area-pathname";

/** Underline tabs whose active state follows the current path (for layouts). */
export function PathTabs({ tabs }: { tabs: { label: string; href: string }[] }) {
  const root = "/" + (tabs[0]?.href.split("/")[1] ?? "");
  const pathname = useAreaPathname(root);
  // The longest matching href wins, so "/x/dns" beats "/x".
  const active = tabs
    .map((t) => t.href)
    .filter((h) => pathname === h || pathname.startsWith(h + "/"))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <nav className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0" aria-label="Sections">
      <div className="flex min-w-max gap-6 border-b border-border">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.href === active ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 pb-3 text-sm font-medium transition-colors",
              t.href === active ? "border-plum-600 text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
