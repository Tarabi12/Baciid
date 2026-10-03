import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { markOrderPaidAction } from "@/lib/admin/actions";
import { PageHeading } from "@/components/dashboard/page-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Orders" };

const statusStyles: Record<string, string> = {
  PAID: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  ACTIVE: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  PENDING: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  PROVISIONING: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  CART: "bg-slate-500/12 text-muted-foreground",
  CANCELLED: "bg-red-500/12 text-red-600 dark:text-red-400",
  REFUNDED: "bg-red-500/12 text-red-600 dark:text-red-400",
};

async function getOrders() {
  try {
    return await db.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true, number: true, status: true, total: true, currency: true, createdAt: true,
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
function formatDate(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export default async function OrdersPage() {
  const orders = await getOrders();

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading title="Orders" description="All orders and their fulfilment status." />

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-10 text-center text-sm text-muted-foreground">
          No orders yet. Orders appear here once customers check out (Phase 2).
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="hidden px-5 py-3 font-semibold sm:table-cell">Date</th>
                <th className="px-5 py-3 font-semibold">Total</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold sr-only">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-surface-muted/50">
                  <td className="px-5 py-4">
                    <Link href={`/admin/orders/${o.id}`} className="font-semibold text-plum-700 hover:underline">
                      #{o.number}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground">{o.account.user.name || o.account.user.email}</td>
                  <td className="hidden px-5 py-4 text-muted-foreground sm:table-cell">{formatDate(o.createdAt)}</td>
                  <td className="px-5 py-4 font-medium text-foreground">{money(o.total, o.currency)}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[o.status] ?? "bg-surface-muted text-muted-foreground"}`}>
                      {o.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {(o.status === "PENDING" || o.status === "PROVISIONING") && (
                      <form action={markOrderPaidAction}>
                        <input type="hidden" name="orderId" value={o.id} />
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
