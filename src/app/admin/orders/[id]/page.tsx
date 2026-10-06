import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { markOrderPaidAction } from "@/lib/admin/actions";
import { getPaymentMethod } from "@/lib/content/payments";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Order" };

function money(minor: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(minor / 100);
}
function formatDate(d: Date | null) {
  if (!d) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

async function getOrder(id: string) {
  try {
    return await db.order.findUnique({
      where: { id },
      select: {
        id: true, number: true, status: true, total: true, currency: true, createdAt: true,
        account: { select: { id: true, user: { select: { name: true, email: true } } } },
        items: {
          select: {
            id: true, description: true, type: true, quantity: true, total: true, billingCycle: true, reference: true,
            service: { select: { id: true, type: true, label: true, hostingProduct: { select: { providerReference: true, primaryDomain: true } } } },
          },
        },
        invoice: { select: { id: true, number: true, status: true, paidAt: true } },
        payments: { select: { provider: true, providerRef: true, status: true }, orderBy: { createdAt: "desc" }, take: 1 },
      },
    });
  } catch {
    return null;
  }
}

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  const paid = order.invoice?.status === "PAID";
  const method = getPaymentMethod(order.payments?.[0]?.provider);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/orders" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Order #{order.number}</h1>
          <p className="mt-1 text-muted-foreground">
            {order.account.user.name || order.account.user.email} · {formatDate(order.createdAt)}
          </p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${paid ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/12 text-amber-600 dark:text-amber-400"}`}>
          {paid && <CheckCircle2 className="size-3.5" />}
          {order.status.toLowerCase()}
        </span>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-semibold">Item</th>
              <th className="px-5 py-3 text-right font-semibold">Qty</th>
              <th className="px-5 py-3 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {order.items.map((it) => (
              <tr key={it.id}>
                <td className="px-5 py-3">
                  <span className="font-medium text-foreground">{it.description}</span>
                  <span className="ml-1 text-xs capitalize text-muted-foreground">({it.billingCycle.toLowerCase()})</span>
                </td>
                <td className="px-5 py-3 text-right text-muted-foreground">{it.quantity}</td>
                <td className="px-5 py-3 text-right font-medium text-foreground">{money(it.total, order.currency)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-border">
            <tr>
              <td colSpan={2} className="px-5 py-3 text-right font-semibold text-foreground">Total</td>
              <td className="px-5 py-3 text-right font-display font-bold text-foreground">{money(order.total, order.currency)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">
              Invoice {order.invoice ? `#${order.invoice.number}` : ""}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {paid
                ? `Paid on ${formatDate(order.invoice?.paidAt ?? null)}.`
                : `Customer chose ${method?.name ?? "a payment method"} · awaiting confirmation.`}
            </p>
            {!paid && (
              <p className="mt-1 text-sm">
                {order.payments?.[0]?.providerRef ? (
                  <>
                    <span className="text-muted-foreground">Transaction reference: </span>
                    <span className="font-mono font-medium text-foreground">{order.payments[0].providerRef}</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">No transaction reference submitted yet.</span>
                )}
              </p>
            )}
          </div>
          {!paid && order.invoice && (
            <form action={markOrderPaidAction}>
              <input type="hidden" name="orderId" value={order.id} />
              <Button type="submit" withArrow>Approve payment</Button>
            </form>
          )}
        </div>
        {!paid && (
          <p className="mt-3 text-xs text-muted-foreground">
            Approving confirms the {method?.name ?? "manual"} payment, activates the customer&apos;s services, marks the invoice paid, and creates the
            hosting on 20i when its plan is mapped (Infrastructure → Plan mapping).
          </p>
        )}
      </div>

      {paid && order.items.some((i) => i.service) && (
        <div className="mt-6 rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">Delivery</h2>
          <ul className="mt-4 divide-y divide-border">
            {order.items
              .filter((i) => i.service)
              .map((i) => {
                const svc = i.service!;
                const pkg = svc.hostingProduct?.providerReference;
                return (
                  <li key={i.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm text-foreground">{svc.label}</span>
                    {svc.type === "HOSTING" ? (
                      pkg ? (
                        <Link href={`/admin/infrastructure/packages/${pkg}`} className="text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400">
                          On 20i · #{pkg}{svc.hostingProduct?.primaryDomain ? ` · ${svc.hostingProduct.primaryDomain}` : ""}
                        </Link>
                      ) : (
                        <Link href={`/admin/infrastructure/packages/new?service=${svc.id}`} className="text-sm font-medium text-amber-600 hover:underline dark:text-amber-400">
                          Waiting for 20i — provision now
                        </Link>
                      )
                    ) : (
                      <Link href="/admin/infrastructure/domains" className="text-sm font-medium text-plum-700 hover:underline">
                        Register at 20i
                      </Link>
                    )}
                  </li>
                );
              })}
          </ul>
        </div>
      )}
    </div>
  );
}
