import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowLeft, CreditCard, Globe, LifeBuoy, Server, ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import { canAccessAdmin } from "@/lib/auth/roles";
import { ADMIN_URL, adminHref, portalHref, safeReturnUrl, siteHref } from "@/lib/hosts";
import { site } from "@/lib/site";
import { LoginForm } from "@/components/auth/auth-forms";
import { LogoMark } from "@/components/ui/logo";
import { FooterPattern } from "@/components/layout/footer-pattern";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Baciid Enterprise account to manage services, invoices, and support.",
  robots: { index: false, follow: true },
};

/** Sign-in pages stand alone: no marketing header, footer or announcement. */
const hideChrome = <style>{"[data-site-chrome]{display:none!important}"}</style>;

function BackToSite({ dark = false }: { dark?: boolean }) {
  return (
    <a
      href={siteHref("/")}
      className={
        dark
          ? "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-white"
          : "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
      }
    >
      <ArrowLeft className="size-3.5" />
      Go to website
    </a>
  );
}

const clientFeatures = [
  { icon: Server, title: "Websites & hosting", text: "Plans, resources and renewals for every site." },
  { icon: Globe, title: "Domains & DNS", text: "Register, renew and point your domains." },
  { icon: CreditCard, title: "Invoices & payments", text: "Pay with EVC Plus, eDahab, ZAAD or Premier Wallet." },
  { icon: LifeBuoy, title: "Support", text: "Open a ticket and follow every reply." },
];

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const [session, { callbackUrl }, h] = await Promise.all([auth(), searchParams, headers()]);
  const returnTo = safeReturnUrl(callbackUrl);
  if (session?.user) {
    redirect(returnTo ?? (canAccessAdmin(session.user.role) ? adminHref("/") : portalHref("/")));
  }

  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").toLowerCase();
  const isAdmin = (ADMIN_URL && host === ADMIN_URL.host) || /\/admin(\/|$|%2F)/i.test(callbackUrl ?? "");
  const year = new Date().getFullYear();

  if (isAdmin) {
    return (
      <>
        {hideChrome}
        <div className="relative isolate flex min-h-screen flex-col overflow-hidden bg-[#0b0b0e] text-white">
          <FooterPattern />
          <header className="relative flex items-center justify-between px-5 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <LogoMark inverse className="h-8" />
              <span className="rounded border border-white/15 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-white/60">
                Manage
              </span>
            </div>
            <BackToSite dark />
          </header>

          <div className="relative flex flex-1 items-center justify-center px-5 py-10">
            <div className="w-full max-w-[400px]">
              <div className="rounded-2xl border border-white/10 bg-[#121217]/90 p-7 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur sm:p-8">
                <span className="flex size-10 items-center justify-center rounded-lg bg-plum-600/20 text-plum-300">
                  <ShieldCheck className="size-5" strokeWidth={1.75} />
                </span>
                <h1 className="mt-5 text-xl font-semibold tracking-tight">Staff sign in</h1>
                <p className="mt-1 text-sm text-white/55">Baciid Manage is for team members only.</p>
                <div className="mt-7">
                  <LoginForm variant="admin" callbackUrl={returnTo ?? undefined} />
                </div>
              </div>
              <p className="mt-5 text-center text-[12px] text-white/40">Every sign-in is recorded with its IP address and device.</p>
            </div>
          </div>

          <footer className="relative px-5 py-5 text-center text-[12px] text-white/35 sm:px-8">© {year} {site.name}</footer>
        </div>
      </>
    );
  }

  return (
    <>
      {hideChrome}
      <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* Form side */}
        <div className="flex min-h-screen flex-col">
          <header className="flex items-center justify-between px-5 py-5 sm:px-8">
            <a href={siteHref("/")} aria-label={`${site.name} website`}>
              <LogoMark className="h-8" />
            </a>
            <BackToSite />
          </header>

          <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
            <div className="w-full max-w-[380px]">
              <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-plum-600">Client area</p>
              <h1 className="mt-2 font-display text-[30px] leading-tight text-foreground">Sign in to your account</h1>
              <p className="mt-2 text-sm text-muted-foreground">Manage your websites, domains, invoices and support in one place.</p>
              <div className="mt-8">
                <LoginForm callbackUrl={returnTo ?? undefined} />
              </div>
              <p className="mt-8 border-t border-border pt-6 text-sm text-muted-foreground">
                New to Baciid?{" "}
                <a href={siteHref("/contact")} className="font-medium text-plum-700 hover:underline">
                  Talk to our team
                </a>{" "}
                to open an account.
              </p>
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 text-[12px] text-muted-foreground sm:px-8">
            <span>© {year} {site.name}</span>
            <span className="flex gap-4">
              <a href={siteHref("/legal/privacy")} className="hover:text-foreground">
                Privacy
              </a>
              <a href={siteHref("/legal/terms")} className="hover:text-foreground">
                Terms
              </a>
            </span>
          </footer>
        </div>

        {/* Brand side */}
        <aside className="relative isolate hidden overflow-hidden bg-[#140a22] text-white lg:flex lg:flex-col lg:justify-center">
          <FooterPattern />
          <div className="relative mx-auto w-full max-w-md px-10 py-16">
            <h2 className="font-display text-[34px] leading-[1.1]">
              Everything your business runs online,
              <span className="text-plum-300"> in one place.</span>
            </h2>
            <ul className="mt-10 space-y-6">
              {clientFeatures.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-plum-200">
                    <Icon className="size-[18px]" strokeWidth={1.75} />
                  </span>
                  <span>
                    <span className="block text-[15px] font-medium text-white">{title}</span>
                    <span className="mt-0.5 block text-sm text-white/55">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
