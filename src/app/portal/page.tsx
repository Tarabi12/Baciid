import type { Metadata } from "next";
import Link from "next/link";
import { Server, Globe, FileText, Bell, ArrowRight, ArrowUpRight, Sparkles, Palette, LifeBuoy } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { DomainSearch } from "@/components/cloud/domain-search";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Dashboard" };

type Stats = { services: number; domains: number; openInvoices: number; unread: number };

async function getStats(userId: string): Promise<Stats> {
  const empty: Stats = { services: 0, domains: 0, openInvoices: 0, unread: 0 };
  try {
    const account = await db.customerAccount.findUnique({ where: { userId }, select: { id: true } });
    if (!account) return empty;
    const [services, domains, openInvoices, unread] = await Promise.all([
      db.customerService.count({ where: { accountId: account.id, status: "ACTIVE" } }),
      db.customerService.count({ where: { accountId: account.id, type: "DOMAIN" } }),
      db.invoice.count({ where: { accountId: account.id, status: { in: ["ISSUED", "OVERDUE"] } } }),
      db.notification.count({ where: { accountId: account.id, read: false } }),
    ]);
    return { services, domains, openInvoices, unread };
  } catch {
    return empty;
  }
}

const statCards = [
  { key: "services", label: "Active services", icon: Server, href: "/portal/services" },
  { key: "domains", label: "Domains", icon: Globe, href: "/portal/domains" },
  { key: "openInvoices", label: "Open invoices", icon: FileText, href: "/portal/invoices" },
  { key: "unread", label: "Unread alerts", icon: Bell, href: "/portal/notifications" },
] as const;

const growCards = [
  { title: "Web hosting", desc: "Fast, reliable hosting for your sites.", icon: Server, href: "/cloud/hosting" },
  { title: "Domains", desc: "Register the perfect domain name.", icon: Globe, href: "/cloud/domains" },
  { title: "Branding & media", desc: "Build a brand that stands out.", icon: Palette, href: "/services/branding" },
  { title: "Get support", desc: "Our team is one message away.", icon: LifeBuoy, href: "/portal/support" },
];

export default async function PortalDashboard() {
  const session = await auth();
  const stats = session?.user
    ? await getStats(session.user.id)
    : { services: 0, domains: 0, openInvoices: 0, unread: 0 };
  const firstName = (session?.user?.name || "").split(" ")[0];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            Hi{firstName ? `, ${firstName}` : " there"} 👋
          </h1>
          <p className="mt-1.5 text-muted-foreground">Here is what&apos;s happening with your account.</p>
        </div>
        <Button href="/cloud/hosting" size="sm" withArrow>Add a service</Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.key}
              href={c.href}
              className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:border-plum-600/40 hover:shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                  <Icon className="size-5" strokeWidth={1.9} />
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground/40 transition-colors group-hover:text-plum-700" />
              </div>
              <p className="mt-4 font-display text-3xl font-bold text-foreground">{stats[c.key]}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{c.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Services + domain search */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-foreground">Your services</h2>
            <Link href="/portal/services" className="inline-flex items-center gap-1 text-sm font-semibold text-plum-700 hover:underline">
              View all <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-border bg-surface-muted p-8 text-center">
            <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700">
              <Server className="size-5" strokeWidth={1.9} />
            </span>
            <p className="mt-3 text-sm text-muted-foreground">You don&apos;t have any active services yet.</p>
            <Link href="/cloud/hosting" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
              Browse hosting plans <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] lg:col-span-2">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-plum-700" />
            <h2 className="font-display text-lg font-semibold text-foreground">Find a domain</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Search and register your next domain.</p>
          <div className="mt-4">
            <DomainSearch compact />
          </div>
        </section>
      </div>

      {/* Grow */}
      <section>
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Grow your business</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {growCards.map((g) => {
            const Icon = g.icon;
            return (
              <Link
                key={g.title}
                href={g.href}
                className="group rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:border-plum-600/40 hover:shadow-[var(--shadow-card)]"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                  <Icon className="size-5" strokeWidth={1.9} />
                </span>
                <h3 className="mt-4 font-display font-semibold text-foreground">{g.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{g.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
