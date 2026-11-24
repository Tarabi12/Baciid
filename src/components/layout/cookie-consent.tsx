"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { OPEN_SETTINGS_EVENT, readConsent, writeConsent, type Consent } from "@/lib/consent";
import { cn } from "@/lib/utils";

/**
 * Cookie banner (bottom-left card). Shows until the visitor chooses, and again
 * from the footer's "Cookie settings" link. "Manage cookies" lets them switch
 * analytics on or off; necessary cookies are always on.
 */
export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [manage, setManage] = useState(false);
  const [analytics, setAnalytics] = useState(true);

  useEffect(() => {
    const host = window.location.hostname;
    if (host.startsWith("manage.") || window.location.pathname.startsWith("/admin")) return;

    const current = readConsent();
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!current) timer = setTimeout(() => setOpen(true), 1200);

    const reopen = () => {
      const c = readConsent();
      setAnalytics(c !== "necessary");
      setManage(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener(OPEN_SETTINGS_EVENT, reopen);
    };
  }, []);

  function choose(value: Consent) {
    writeConsent(value);
    setOpen(false);
    setManage(false);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
      className="fixed inset-x-3 bottom-3 z-[90] sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[380px] motion-safe:animate-[riseIn_0.35s_ease-out]"
    >
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.35)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-plum-600/10 text-plum-700 dark:text-plum-300">
            <Cookie className="size-4" />
          </span>
          <h2 id="cookie-title" className="font-display text-lg text-foreground">
            We use cookies
          </h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          We use cookies to keep the site working and, with your permission, to understand how it is used so we can
          improve it. Read our{" "}
          <Link href="/legal/privacy" className="font-medium text-foreground underline underline-offset-2">
            privacy policy
          </Link>
          .
        </p>

        {manage && (
          <div className="mt-4 divide-y divide-border rounded-xl border border-border">
            <div className="flex items-center justify-between gap-4 p-3.5">
              <div>
                <p className="text-sm font-medium text-foreground">Necessary</p>
                <p className="text-xs text-muted-foreground">Sign-in, cart and security. Always on.</p>
              </div>
              <span className="text-xs font-medium text-muted-foreground">Always on</span>
            </div>
            <label className="flex cursor-pointer items-center justify-between gap-4 p-3.5">
              <div>
                <p className="text-sm font-medium text-foreground">Analytics</p>
                <p className="text-xs text-muted-foreground">Visits, clicks and session replays (PostHog).</p>
              </div>
              <span className="relative inline-flex shrink-0">
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="peer sr-only"
                />
                <span className="h-6 w-11 rounded-full bg-border-strong transition-colors peer-checked:bg-plum-600 peer-focus-visible:ring-2 peer-focus-visible:ring-plum-600/40" />
                <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
              </span>
            </label>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {manage ? (
            <>
              <button
                type="button"
                onClick={() => choose("necessary")}
                className="h-10 rounded-lg text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
              >
                Decline all
              </button>
              <button
                type="button"
                onClick={() => choose(analytics ? "all" : "necessary")}
                className="h-10 rounded-lg bg-plum-600 text-sm font-bold text-white transition-colors hover:bg-foreground hover:text-background"
              >
                Save choices
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => choose("necessary")}
                className="h-10 rounded-lg text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => choose("all")}
                className="h-10 rounded-lg bg-plum-600 text-sm font-bold text-white transition-colors hover:bg-foreground hover:text-background"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={() => setManage(true)}
                className={cn(
                  "col-span-2 h-10 rounded-lg border border-border-strong text-sm font-semibold text-foreground transition-colors",
                  "hover:border-foreground",
                )}
              >
                Manage cookies
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Footer link that re-opens the banner. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
      className={className}
    >
      Cookie settings
    </button>
  );
}
