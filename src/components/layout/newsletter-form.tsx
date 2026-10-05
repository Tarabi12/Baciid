"use client";

import { useActionState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { subscribeAction, type SubscribeState } from "@/lib/newsletter/actions";

export function NewsletterForm() {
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
      <div className="flex flex-col gap-2 sm:flex-row sm:gap-0 sm:rounded-lg sm:border sm:border-white/15 sm:bg-white/[0.04] sm:p-1 sm:focus-within:border-plum-400/70">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          className="h-11 min-w-0 flex-1 rounded-lg border border-white/15 bg-white/[0.04] px-4 text-[15px] text-white outline-none placeholder:text-white/35 focus:border-plum-400/70 sm:h-10 sm:rounded-md sm:border-0 sm:bg-transparent sm:px-3"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-plum-100 disabled:opacity-70 sm:h-10 sm:rounded-md"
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
