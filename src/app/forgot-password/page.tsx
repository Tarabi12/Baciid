import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Reset your Baciid Enterprise account password.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <section className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-border bg-surface p-8 shadow-[var(--shadow-lift)] sm:p-10">
        <h1 className="font-display text-2xl font-bold text-foreground">Reset your password</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Password reset by email is being set up. In the meantime, contact our team and we will help you regain access.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Link href="/contact" className="text-sm font-semibold text-plum-700 hover:underline">
            Contact support
          </Link>
          <Link href="/login" className="text-sm font-semibold text-plum-700 hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </section>
  );
}
