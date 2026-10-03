import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { canAccessAdmin } from "@/lib/auth/roles";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Baciid Enterprise account to manage services, invoices, and support.",
};

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect(canAccessAdmin(session.user.role) ? "/admin" : "/portal");
  }

  return (
    <section className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-border bg-surface p-8 shadow-[var(--shadow-lift)] sm:p-10">
        <h1 className="font-display text-2xl font-bold text-foreground">Welcome back</h1>
        <p className="mt-1.5 mb-8 text-sm text-muted-foreground">
          Sign in to manage your services and account.
        </p>
        <LoginForm />
      </div>
    </section>
  );
}
