"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONSENT_EVENT, readConsent } from "@/lib/consent";
import { promoVersion, type Promo } from "@/lib/promo";

const SEEN_KEY = "baciid_promo_seen";
const HIDDEN_PATHS = ["/admin", "/portal", "/cart", "/checkout", "/login", "/forgot-password", "/legal"];

/**
 * Promotion popup on the public website (content from Admin → Site settings).
 * Opens once per visitor per version of the content, after the cookie banner
 * has been answered and the configured delay has passed. baciid.com/?promo=preview
 * shows it right away, even while it is switched off.
 */
export function PromoPopup({ promo }: { promo: Promo }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const version = promoVersion(promo);

  useEffect(() => {
    const host = window.location.hostname;
    if (host.startsWith("account.") || host.startsWith("manage.")) return;
    const path = window.location.pathname;
    if (HIDDEN_PATHS.some((p) => path === p || path.startsWith(`${p}/`))) return;

    if (new URLSearchParams(window.location.search).get("promo") === "preview") {
      setOpen(true);
      return;
    }
    if (!promo.enabled) return;
    try {
      if (localStorage.getItem(SEEN_KEY) === version) return;
    } catch {
      // storage blocked: still show it once on this page
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if (!timer) timer = setTimeout(() => setOpen(true), promo.delay * 1000);
    };
    // Wait for the cookie banner so the two never stack.
    if (readConsent()) schedule();
    window.addEventListener(CONSENT_EVENT, schedule);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener(CONSENT_EVENT, schedule);
    };
  }, [promo.enabled, promo.delay, version]);

  const close = useCallback(() => {
    setOpen(false);
    try {
      localStorage.setItem(SEEN_KEY, version);
    } catch {
      // ignore
    }
  }, [version]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] motion-safe:animate-[fadeIn_0.2s_ease-out]" onClick={close} aria-hidden />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-title"
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-4xl overflow-y-auto overflow-x-hidden rounded-3xl bg-surface shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)] motion-safe:animate-[riseIn_0.35s_ease-out]"
      >
        {promo.ribbon && (
          <div className="pointer-events-none absolute -right-[70px] top-[34px] w-[240px] rotate-45 bg-plum-600 py-1.5 text-center text-[13px] font-bold uppercase tracking-[0.12em] text-white shadow-md">
            {promo.ribbon}
          </div>
        )}
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute left-4 top-4 z-10 inline-flex size-9 items-center justify-center rounded-full bg-surface-muted text-muted-foreground transition-colors hover:bg-foreground hover:text-background"
        >
          <X className="size-4" />
        </button>

        <div className="grid md:grid-cols-[1.25fr_1fr]">
          {/* Offer */}
          <div className="p-7 pt-16 sm:p-10 sm:pt-16">
            <h2 id="promo-title" className={`text-balance font-display text-[1.75rem] leading-tight text-foreground sm:text-[2rem] ${promo.ribbon ? "pr-12 md:pr-0" : ""}`}>
              {promo.title}
            </h2>
            {promo.features.length > 0 && (
              <ul className="mt-6 divide-y divide-border">
                {promo.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 py-2.5 text-[15px] text-foreground">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-plum-600 text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Price and actions */}
          <div className="flex flex-col justify-center border-t border-border bg-surface-muted p-7 sm:p-10 md:border-l md:border-t-0">
            {promo.headline && <p className="font-display text-4xl leading-none text-foreground sm:text-5xl">{promo.headline}</p>}
            {promo.subheadline && <p className="mt-3 font-semibold text-foreground">{promo.subheadline}</p>}
            {promo.note && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{promo.note}</p>}
            <div className="mt-7 flex flex-col gap-3">
              {promo.primaryLabel && promo.primaryHref && (
                <Button href={promo.primaryHref} size="lg" withArrow onClick={close} className="w-full">
                  {promo.primaryLabel}
                </Button>
              )}
              {promo.secondaryLabel && promo.secondaryHref && (
                <Button href={promo.secondaryHref} size="lg" variant="outline" onClick={close} className="w-full">
                  {promo.secondaryLabel}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
