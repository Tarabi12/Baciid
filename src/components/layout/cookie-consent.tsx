"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { OPEN_SETTINGS_EVENT, readConsent, writeConsent, type Consent } from "@/lib/consent";
import { cn } from "@/lib/utils";

/**
 * Cookie banner: a full-width bar along the bottom of the page. Shows until the
 * visitor chooses, and again from the footer's "Cookie settings" link.
 * "Reject" and "Accept" carry equal weight, as consent rules expect; closing
 * with × counts as rejecting the optional cookies. "Manage cookies" opens the
 * per-category switches in the same bar. Necessary cookies are always on.
 */
export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [manage, setManage] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const host = window.location.hostname;
    if (host.startsWith("manage.") || window.location.pathname.startsWith("/admin")) return;

    const current = readConsent();
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!current) timer = setTimeout(() => setOpen(true), 1200);

    const reopen = () => {
      setAnalytics(readConsent() === "all");
      setManage(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener(OPEN_SETTINGS_EVENT, reopen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && choose("necessary");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function choose(value: Consent) {
    writeConsent(value);
    setOpen(false);
    setManage(false);
  }

  if (!open) return null;

  const solid =
    "inline-flex h-11 items-center justify-center rounded-lg bg-plum-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-plum-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600/40 focus-visible:ring-offset-2";
  const outline =
    "inline-flex h-11 items-center justify-center rounded-lg border border-border-strong bg-surface px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600/40 focus-visible:ring-offset-2";

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
      aria-describedby="cookie-text"
      className="fixed inset-x-0 bottom-0 z-[90] border-t border-border bg-surface shadow-[0_-12px_40px_-16px_rgba(0,0,0,0.25)] motion-safe:animate-[riseIn_0.35s_ease-out]"
    >
      <div className="relative mx-auto max-h-[85vh] max-w-7xl overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <button
          type="button"
          onClick={() => choose("necessary")}
          aria-label="Close and reject optional cookies"
          title="Close"
          className="absolute right-2 top-2 inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground sm:right-4 sm:top-4"
        >
          <X className="size-5" />
        </button>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center xl:gap-10 xl:pr-10">
          <div className="pr-8 xl:pr-0">
            <h2 id="cookie-title" className="font-display text-lg text-foreground sm:text-xl">
              This website uses cookies
            </h2>
            <p id="cookie-text" className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Essential cookies keep baciid.com working, such as your sign-in and cart, and are always on. With your
              permission we also use analytics cookies to learn how the site is used so we can improve it. They stay off
              until you choose, and you can change your mind any time under Cookie settings in the footer.{" "}
              <Link href="/legal/privacy" className="font-medium text-foreground underline underline-offset-2">
                Read our privacy policy
              </Link>
              .
            </p>

            {manage && (
              <div className="mt-4 grid max-w-3xl gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
                <div className="flex items-center justify-between gap-4 bg-surface p-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Essential</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">Sign-in, cart and security.</p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-muted-foreground">Always on</span>
                </div>
                <label className="flex cursor-pointer items-center justify-between gap-4 bg-surface p-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Analytics</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">Visits, clicks and session replays (PostHog).</p>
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
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap xl:flex-nowrap">
            {manage ? (
              <>
                <button type="button" onClick={() => choose("necessary")} className={outline}>
                  Reject all
                </button>
                <button type="button" onClick={() => choose(analytics ? "all" : "necessary")} className={solid}>
                  Save my choices
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => setManage(true)} className={outline}>
                  Manage cookies
                </button>
                <button type="button" onClick={() => choose("necessary")} className={cn(solid)}>
                  Reject additional cookies
                </button>
                <button type="button" onClick={() => choose("all")} className={solid}>
                  Accept additional cookies
                </button>
              </>
            )}
          </div>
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
