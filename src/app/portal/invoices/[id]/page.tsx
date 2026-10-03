import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getPaymentMethod } from "@/lib/content/payments";
import { PaymentInstructions } from "@/components/portal/payment-instructions";

export const metadata: Metadata = { title: "Invoice" };

function money(minor: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(minor / 100);
}
function formatDate(d: Date | null) {
  if (!d) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

async function getInvoice(id: string, userId: string) {
  try {
    return await db.invoice.findFirst({
      where: { id, account: { userId } },
      select: {
        id: true, number: true, status: true, amount: true, currency: true,
        issuedAt: true, dueAt: true, paidAt: true,
        order: {
          select: {
            number: true,
            items: { select: { id: true, description: true, quantity: true, unitPrice: true, total: true, billingCycle: true } },
            payments: { select: { provider: true, status: true }, orderBy: { createdAt: "desc" }, take: 1 },
          },
        },
      },
    });
  } catch {
    return null;
  }
}

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const invoice = await getInvoice(id, session.user.id);
  if (!invoice) notFound();

  const paid = invoice.status === "PAID";
  const items = invoice.order?.items ?? [];
  const method = getPaymentMethod(invoice.order?.payments?.[0]?.provider);
  const planLabel = items[0]?.description ?? "your service";

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/portal/invoices" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to invoices
      </Link>

      <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Invoice #{invoice.number}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Issued {formatDate(invoice.issuedAt)} · Due {formatDate(invoice.dueAt)}
            </p>
          </div>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${paid ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/12 text-amber-600 dark:text-amber-400"}`}>
            {paid && <CheckCircle2 className="size-3.5" />}
            {invoice.status.toLowerCase()}
          </span>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Item</th>
                <th className="px-4 py-2.5 text-right font-semibold">Qty</th>
                <th className="px-4 py-2.5 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-4 text-center text-muted-foreground">No line items.</td></tr>
              ) : (
                items.map((it) => (
                  <tr key={it.id}>
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">{it.description}</span>
                      <span className="ml-1 text-xs capitalize text-muted-foreground">({it.billingCycle.toLowerCase()})</span>
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{it.quantity}</td>
                    <td className="px-4 py-3 text-right font-medium text-foreground">{money(it.total, invoice.currency)}</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot className="border-t border-border">
              <tr>
                <td colSpan={2} className="px-4 py-3 text-right font-semibold text-foreground">Total</td>
                <td className="px-4 py-3 text-right font-display font-bold text-foreground">{money(invoice.amount, invoice.currency)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {paid ? (
          <div className="mt-6 rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-4 text-sm text-emerald-700 dark:text-emerald-400">
            <p className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="size-4" /> Payment confirmed. {planLabel} is now active.
            </p>
            <p className="mt-1 text-emerald-700/80 dark:text-emerald-400/80">
              Paid on {formatDate(invoice.paidAt)}.{" "}
              <Link href="/portal/services" className="font-semibold underline">View your services</Link>.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
              <Clock className="mt-0.5 size-4 shrink-0" />
              <p>
                <span className="font-semibold">Awaiting payment confirmation.</span> After you pay and our
                team confirms it, your service is activated, usually within a few hours.
              </p>
            </div>
            {method && (
              <PaymentInstructions
                methodName={method.name}
                methodNumber={method.number}
                reference={invoice.number}
                amount={money(invoice.amount, invoice.currency)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
