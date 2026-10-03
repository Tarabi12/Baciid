import type { Metadata } from "next";
import { db } from "@/lib/db";
import { markOrderPaidAction } from "@/lib/admin/actions";
import { PageHeading } from "@/components/dashboard/page-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Invoices" };

const statusStyles: Record<string, string> = {
  PAID: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  ISSUED: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  OVERDUE: "bg-red-500/12 text-red-600 dark:text-red-400",
  DRAFT: "bg-slate-500/12 text-muted-foreground",
  VOID: "bg-slate-500/12 text-muted-foreground",
};

async function getInvoices() {
  try {
    return await db.invoice.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true, number: true, status: true, amount: true, currency: true, dueAt: true, orderId: true,
        account: { select: { user: { select: { name: true, email: true } } } },
      },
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

export default async function InvoicesPage() {
  const invoices = await getInvoices();

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading title="Invoices" description="Issue invoices and mark offline payments as paid." />

      {invoices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-10 text-center text-sm text-muted-foreground">
          No invoices yet. Invoices and manual (offline) payments arrive in Phase 2.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Invoice</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="hidden px-5 py-3 font-semibold sm:table-cell">Due</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold sr-only">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {invoices.map((i) => (
                <tr key={i.id} className="transition-colors hover:bg-surface-muted/50">
                  <td className="px-5 py-4 font-semibold text-foreground">#{i.number}</td>
                  <td className="px-5 py-4 text-muted-foreground">{i.account.user.name || i.account.user.email}</td>
                  <td className="hidden px-5 py-4 text-muted-foreground sm:table-cell">{formatDate(i.dueAt)}</td>
                  <td className="px-5 py-4 font-medium text-foreground">{money(i.amount, i.currency)}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[i.status] ?? "bg-surface-muted text-muted-foreground"}`}>
                      {i.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {(i.status === "ISSUED" || i.status === "OVERDUE") && i.orderId && (
                      <form action={markOrderPaidAction}>
                        <input type="hidden" name="orderId" value={i.orderId} />
                        <Button type="submit" size="sm">Approve</Button>
                      </form>
                    )}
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
