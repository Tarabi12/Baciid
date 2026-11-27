"use client";

import { useActionState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { subscribeAction, type SubscribeState } from "@/lib/newsletter/actions";

/** stacked: input above a full-width button (narrow cards like the blog sidebar). */
export function NewsletterForm({ stacked = false }: { stacked?: boolean } = {}) {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribeAction, undefined);

  if (state?.ok) {
    return (
      <p className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white/80" role="status">
        <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" />
        {state.message}
      </p>
    );
  }

  return (
    <form action={action} className="w-full" noValidate>
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      {/* Honeypot, hidden from people */}
      <input type="text" name="company_site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className={stacked ? "flex flex-col gap-2.5" : "flex flex-col gap-2 sm:flex-row sm:gap-0 sm:rounded-lg sm:border sm:border-white/15 sm:bg-white/[0.04] sm:p-1 sm:focus-within:border-plum-400/70"}>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          className={stacked ? "h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 text-[15px] text-white outline-none backdrop-blur placeholder:text-white/40 focus:border-plum-300/80 focus:bg-white/[0.09]" : "h-11 min-w-0 flex-1 rounded-lg border border-white/15 bg-white/[0.04] px-4 text-[15px] text-white outline-none placeholder:text-white/35 focus:border-plum-400/70 sm:h-10 sm:rounded-md sm:border-0 sm:bg-transparent sm:px-3"}
        />
        <button
          type="submit"
          disabled={pending}
          className={stacked ? "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-black shadow-[0_8px_24px_-10px_rgba(0,0,0,0.6)] transition-colors hover:bg-plum-100 disabled:opacity-70" : "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-plum-100 disabled:opacity-70 sm:h-10 sm:rounded-md"}
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          Subscribe
          {!pending && <ArrowRight className="size-4" />}
        </button>
      </div>
      <p className={`mt-2.5 text-[12px] ${state?.error ? "text-red-400" : "text-white/40"}`} role={state?.error ? "alert" : undefined}>
        {state?.error ?? "A couple of emails a month at most. Unsubscribe any time."}
      </p>
    </form>
  );
}
