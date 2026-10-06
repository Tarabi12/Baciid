"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction, type AuthState } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";

const field =
  "h-12 w-full rounded-2xl border border-border bg-surface px-4 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12";
const label = "mb-1.5 block text-sm font-semibold text-foreground";

function ErrorNote({ state }: { state: AuthState }) {
  if (!state?.error) return null;
  return (
    <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
      {state.error}
    </p>
  );
}

type LoginVariant = "client" | "admin";

const loginStyles: Record<LoginVariant, { label: string; input: string; link: string; button: string; error: string }> = {
  client: {
    label: "block text-[13px] font-medium text-foreground",
    input:
      "mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-[15px] text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12",
    link: "text-[13px] font-medium text-plum-700 hover:underline",
    button:
      "inline-flex h-11 w-full items-center justify-center rounded-lg bg-plum-600 text-sm font-semibold text-white transition-colors hover:bg-plum-700 disabled:opacity-70",
    error: "rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-600 dark:text-red-400",
  },
  admin: {
    label: "block text-[13px] font-medium text-white/80",
    input:
      "mt-1.5 h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3.5 text-[15px] text-white outline-none transition placeholder:text-white/30 focus:border-plum-400 focus:ring-4 focus:ring-plum-500/15",
    link: "text-[13px] font-medium text-plum-300 hover:underline",
    button:
      "inline-flex h-11 w-full items-center justify-center rounded-lg bg-white text-sm font-semibold text-black transition-colors hover:bg-plum-100 disabled:opacity-70",
    error: "rounded-lg border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300",
  },
};

export function LoginForm({ variant = "client", callbackUrl }: { variant?: LoginVariant; callbackUrl?: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const st = loginStyles[variant];
  return (
    <form action={action} className="space-y-5">
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      {state?.error && (
        <p className={st.error} role="alert">
          {state.error}
        </p>
      )}
      <label className={st.label}>
        Email
        <input name="email" type="email" autoComplete="email" required placeholder="you@company.com" className={st.input} />
      </label>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="password" className={st.label}>
            Password
          </label>
          <Link href="/forgot-password" className={st.link}>
            Forgot password?
          </Link>
        </div>
        <input id="password" name="password" type="password" autoComplete="current-password" required placeholder="••••••••" className={st.input} />
      </div>
      <button type="submit" className={st.button} disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, undefined);
  return (
    <form action={action} className="space-y-5">
      <ErrorNote state={state} />
      <div>
        <label htmlFor="name" className={label}>
          Full name
        </label>
        <input id="name" name="name" type="text" autoComplete="name" required placeholder="Your name" className={field} />
      </div>
      <div>
        <label htmlFor="company" className={label}>
          Company <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input id="company" name="company" type="text" autoComplete="organization" placeholder="Your business" className={field} />
      </div>
      <div>
        <label htmlFor="email" className={label}>
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" className={field} />
      </div>
      <div>
        <label htmlFor="password" className={label}>
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" className={field} />
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-plum-700 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
