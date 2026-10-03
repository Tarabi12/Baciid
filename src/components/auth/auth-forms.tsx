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

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="space-y-5">
      <ErrorNote state={state} />
      <div>
        <label htmlFor="email" className={label}>
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" className={field} />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="password" className={label + " mb-0"}>
            Password
          </label>
          <Link href="/forgot-password" className="text-sm font-medium text-plum-700 hover:underline">
            Forgot?
          </Link>
        </div>
        <input id="password" name="password" type="password" autoComplete="current-password" required placeholder="••••••••" className={field} />
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Need an account?{" "}
        <Link href="/contact" className="font-semibold text-plum-700 hover:underline">
          Contact our team
        </Link>
      </p>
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
