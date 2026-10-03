import type { Metadata } from "next";
import Link from "next/link";
import { Server, Globe, FileText, Bell, ArrowRight } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { PageHeading } from "@/components/dashboard/page-heading";

export const metadata: Metadata = { title: "Dashboard" };

type Stats = { services: number; domains: number; openInvoices: number; unread: number };

async function getStats(userId: string): Promise<Stats> {
  const empty: Stats = { services: 0, domains: 0, openInvoices: 0, unread: 0 };
  try {
    const account = await db.customerAccount.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!account) return empty;

    const [services, domains, openInvoices, unread] = await Promise.all([
      db.customerService.count({ where: { accountId: account.id, status: "ACTIVE" } }),
      db.customerService.count({ where: { accountId: account.id, type: "DOMAIN" } }),
      db.invoice.count({ where: { accountId: account.id, status: { in: ["ISSUED", "OVERDUE"] } } }),
      db.notification.count({ where: { accountId: account.id, read: false } }),
    ]);
    return { services, domains, openInvoices, unread };
  } catch {
    // Database not reachable yet (e.g. Supabase env not configured). Show zeros.
    return empty;
  }
}

const cards = [
  { key: "services", label: "Active services", icon: Server, href: "/portal/services" },
  { key: "domains", label: "Domains", icon: Globe, href: "/portal/domains" },
  { key: "openInvoices", label: "Open invoices", icon: FileText, href: "/portal/invoices" },
  { key: "unread", label: "Unread alerts", icon: Bell, href: "/portal/notifications" },
] as const;

export default async function PortalDashboard() {
  const session = await auth();
  const stats = session?.user ? await getStats(session.user.id) : { services: 0, domains: 0, openInvoices: 0, unread: 0 };
  const firstName = (session?.user?.name || "").split(" ")[0];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading
        title={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        description="Here is an overview of your account, services, and billing."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.key}
              href={c.href}
              className="group rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                <Icon className="size-5" strokeWidth={1.9} />
              </span>
              <p className="mt-4 font-display text-3xl font-bold text-foreground">{stats[c.key]}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{c.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] lg:col-span-2">
          <h2 className="font-display text-lg font-semibold text-foreground">Your services</h2>
          <div className="mt-4 rounded-xl border border-dashed border-border bg-surface-muted p-8 text-center">
            <p className="text-sm text-muted-foreground">
              You don&apos;t have any active services yet.
            </p>
            <Link
              href="/cloud/hosting"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline"
            >
              Browse hosting &amp; domains
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
          <h2 className="font-display text-lg font-semibold text-foreground">Get started</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-plum-600/12 text-[11px] font-bold text-plum-700">1</span>
              <span className="text-muted-foreground">Complete your <Link href="/portal/settings" className="font-medium text-plum-700 hover:underline">profile &amp; company</Link> details.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-plum-600/12 text-[11px] font-bold text-plum-700">2</span>
              <span className="text-muted-foreground">Register a <Link href="/cloud/domains" className="font-medium text-plum-700 hover:underline">domain</Link> or set up hosting.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-plum-600/12 text-[11px] font-bold text-plum-700">3</span>
              <span className="text-muted-foreground">Reach our team anytime from <Link href="/portal/support" className="font-medium text-plum-700 hover:underline">Support</Link>.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
