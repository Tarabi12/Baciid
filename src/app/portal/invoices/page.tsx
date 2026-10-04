import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ArrowRight } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { PageHeading } from "@/components/dashboard/page-heading";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";

export const metadata: Metadata = { title: "Invoices" };

async function getInvoices(userId: string) {
  try {
    const account = await db.customerAccount.findUnique({ where: { userId }, select: { id: true } });
    if (!account) return [];
    return await db.invoice.findMany({
      where: { accountId: account.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, number: true, status: true, amount: true, currency: true, dueAt: true },
    });
  } catch {
    return [];
  }
}

function money(minor: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(minor / 100);
}
function formatDate(d: Date | null) {
  if (!d) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export default async function PortalInvoicesPage() {
  const session = await auth();
  const invoices = session?.user ? await getInvoices(session.user.id) : [];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading title="Invoices" description="View your invoices and payment status." />

      {invoices.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No invoices yet"
          description="Invoices for your orders will appear here once you make a purchase."
          action={{ label: "Browse hosting & domains", href: "/cloud/hosting" }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Invoice</th>
                <th className="hidden px-5 py-3.5 font-semibold sm:table-cell">Due</th>
                <th className="px-5 py-3.5 font-semibold">Amount</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold sr-only">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {invoices.map((i) => (
                <tr key={i.id} className="transition-colors hover:bg-surface-muted/40">
                  <td className="px-5 py-4 font-semibold text-foreground">#{i.number}</td>
                  <td className="hidden px-5 py-4 text-muted-foreground sm:table-cell">{formatDate(i.dueAt)}</td>
                  <td className="px-5 py-4 font-medium text-foreground">{money(i.amount, i.currency)}</td>
                  <td className="px-5 py-4"><StatusBadge status={i.status} /></td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/portal/invoices/${i.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-plum-700 hover:underline">
                      View <ArrowRight className="size-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
