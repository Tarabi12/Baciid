import type { Metadata } from "next";
import Link from "next/link";
import { Users, ShoppingCart, FileText, LifeBuoy, ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Admin overview" };

type Stats = {
  customers: number;
  openOrders: number;
  unpaidInvoices: number;
  openTickets: number;
  newInquiries: number;
};

async function getStats(): Promise<Stats> {
  const empty: Stats = { customers: 0, openOrders: 0, unpaidInvoices: 0, openTickets: 0, newInquiries: 0 };
  try {
    const [customers, openOrders, unpaidInvoices, openTickets, newInquiries] = await Promise.all([
      db.customerAccount.count(),
      db.order.count({ where: { status: { in: ["PENDING", "PROVISIONING"] } } }),
      db.invoice.count({ where: { status: { in: ["ISSUED", "OVERDUE"] } } }),
      db.supportTicket.count({ where: { status: { in: ["OPEN", "PENDING"] } } }),
      db.contactInquiry.count({ where: { status: "NEW" } }),
    ]);
    return { customers, openOrders, unpaidInvoices, openTickets, newInquiries };
  } catch {
    return empty;
  }
}

const cards = [
  { key: "customers", label: "Customers", icon: Users, href: "/admin/customers" },
  { key: "openOrders", label: "Open orders", icon: ShoppingCart, href: "/admin/orders" },
  { key: "unpaidInvoices", label: "Unpaid invoices", icon: FileText, href: "/admin/invoices" },
  { key: "openTickets", label: "Open tickets", icon: LifeBuoy, href: "/admin/support" },
] as const;

export default async function AdminDashboard() {
  const stats = await getStats();

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Overview</h1>
        <p className="mt-1.5 text-muted-foreground">Operations across customers, commerce, and support.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.key}
              href={c.href}
              className="group rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:border-plum-600/40 hover:shadow-[var(--shadow-card)]"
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

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-foreground">Recent activity</h2>
            <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
              View orders <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-border bg-surface-muted p-8 text-center text-sm text-muted-foreground">
            Activity appears here once orders and tickets start coming in.
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
          <h2 className="font-display text-lg font-semibold text-foreground">Inbox</h2>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-surface-muted px-4 py-3">
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="size-4" /> New inquiries
            </span>
            <span className="font-display text-lg font-bold text-foreground">{stats.newInquiries}</span>
          </div>
          <Link href="/admin/inquiries" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
            Open inquiries <ArrowRight className="size-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}
