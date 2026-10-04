import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getPaymentMethod, paymentMethods } from "@/lib/content/payments";
import { getAccount, invoiceState } from "@/lib/portal/data";
import { formatDate, money, relativeDays } from "@/lib/format";
import { Notice, Panel } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { PaymentReferenceForm, PrintButton } from "@/components/portal/invoice-actions";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Invoice" };

async function getInvoice(id: string, userId: string) {
  return db.invoice.findFirst({
    where: { id, account: { userId } },
    select: {
      id: true,
      number: true,
      status: true,
      amount: true,
      currency: true,
      issuedAt: true,
      dueAt: true,
      paidAt: true,
      createdAt: true,
      order: {
        select: {
          number: true,
          subtotal: true,
          tax: true,
          items: { select: { id: true, description: true, quantity: true, unitPrice: true, total: true, billingCycle: true } },
          payments: { select: { provider: true, providerRef: true, status: true }, orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
      payments: { select: { provider: true, providerRef: true, status: true, updatedAt: true }, orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
}

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [invoice, account] = await Promise.all([getInvoice(id, session.user.id), getAccount(session.user.id)]);
  if (!invoice) notFound();

  const state = invoiceState(invoice);
  const open = state === "unpaid" || state === "overdue";
  const items = invoice.order?.items ?? [];
  const payment = invoice.payments[0] ?? invoice.order?.payments?.[0];
  const method = getPaymentMethod(payment?.provider);
  const amount = money(invoice.amount, invoice.currency);
  const subtotal = invoice.order?.subtotal ?? invoice.amount;
  const tax = invoice.order?.tax ?? 0;

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
        <Link href="/portal/invoices" className="inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground">
          <ChevronLeft className="size-4" /> Invoices
        </Link>
        <PrintButton />
      </div>

      {open && (
        <div className="mb-6 print:hidden">
          <Notice
            tone={state === "overdue" ? "danger" : "warning"}
            title={state === "overdue" ? `This invoice was due ${relativeDays(invoice.dueAt)}` : `${amount} due ${formatDate(invoice.dueAt)}`}
          >
            {payment?.providerRef
              ? "We've received your payment reference and are confirming it. Your service is activated as soon as it's confirmed."
              : "Pay with mobile money using the details below, then send us the transaction reference so we can confirm it."}
          </Notice>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] print:block">
        {/* The invoice document */}
        <article className="rounded-lg border border-border bg-surface print:border-0">
          <header className="flex flex-col gap-6 border-b border-border p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8">
            <div>
              <Logo className="w-28" />
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                Baciid Enterprise
                <br />
                baciid.com
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-[12px] font-medium uppercase tracking-wider text-muted-foreground">Invoice</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{invoice.number}</p>
              <div className="mt-2 sm:flex sm:justify-end">
                <StatusBadge status={state} />
              </div>
            </div>
          </header>

          <div className="grid gap-6 border-b border-border p-6 text-sm sm:grid-cols-3 sm:p-8">
            <div>
              <p className="text-[12px] font-medium text-muted-foreground">Billed to</p>
              <p className="mt-1 font-medium text-foreground">{account?.company?.name || account?.user.name || "—"}</p>
              {account?.company?.name && account.user.name && <p className="text-muted-foreground">{account.user.name}</p>}
              <p className="text-muted-foreground">{account?.user.email}</p>
              {account?.company?.country && <p className="text-muted-foreground">{account.company.country}</p>}
            </div>
            <div>
              <p className="text-[12px] font-medium text-muted-foreground">Issued</p>
              <p className="mt-1 text-foreground">{formatDate(invoice.issuedAt ?? invoice.createdAt)}</p>
              <p className="mt-3 text-[12px] font-medium text-muted-foreground">Due</p>
              <p className="mt-1 text-foreground">{formatDate(invoice.dueAt)}</p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-muted-foreground">Order</p>
              <p className="mt-1 text-foreground">{invoice.order?.number ?? "—"}</p>
              {invoice.paidAt && (
                <>
                  <p className="mt-3 text-[12px] font-medium text-muted-foreground">Paid</p>
                  <p className="mt-1 text-foreground">{formatDate(invoice.paidAt)}</p>
                </>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[12px] text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="px-6 py-3 font-medium sm:px-8">Description</th>
                  <th className="px-4 py-3 text-right font-medium">Qty</th>
                  <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Unit price</th>
                  <th className="px-6 py-3 text-right font-medium sm:px-8">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-muted-foreground sm:px-8">
                      Services
                    </td>
                  </tr>
                ) : (
                  items.map((it) => (
                    <tr key={it.id}>
                      <td className="px-6 py-3.5 sm:px-8">
                        <span className="font-medium text-foreground">{it.description}</span>
                        <span className="block text-[12px] text-muted-foreground">Billed {it.billingCycle === "MONTHLY" ? "monthly" : "yearly"}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums text-muted-foreground">{it.quantity}</td>
                      <td className="hidden px-4 py-3.5 text-right tabular-nums text-muted-foreground sm:table-cell">{money(it.unitPrice, invoice.currency)}</td>
                      <td className="px-6 py-3.5 text-right font-medium tabular-nums text-foreground sm:px-8">{money(it.total, invoice.currency)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end border-t border-border p-6 sm:p-8">
            <dl className="w-full max-w-[260px] space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums text-foreground">{money(subtotal, invoice.currency)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tax</dt>
                <dd className="tabular-nums text-foreground">{money(tax, invoice.currency)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base">
                <dt className="font-semibold text-foreground">Total</dt>
                <dd className="font-semibold tabular-nums text-foreground">{amount}</dd>
              </div>
              {state === "paid" && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                  <dt>Amount paid</dt>
                  <dd className="tabular-nums">{amount}</dd>
                </div>
              )}
            </dl>
          </div>
        </article>

        {/* Payment side panel */}
        <div className="space-y-6 print:hidden">
          {state === "paid" ? (
            <Panel title="Payment received">
              <p className="text-sm text-muted-foreground">
                Paid on {formatDate(invoice.paidAt)}
                {method ? ` with ${method.name}` : ""}. The services on this invoice are active.
              </p>
              <Link href="/portal/services" className="mt-3 inline-block text-sm font-medium text-plum-700 hover:underline">
                View your services
              </Link>
            </Panel>
          ) : open ? (
            <>
              <Panel title="How to pay">
                <ol className="space-y-2 text-sm text-muted-foreground">
                  <li>
                    <span className="font-medium text-foreground">1.</span> Send <span className="font-medium text-foreground">{amount}</span> to one of the numbers below.
                  </li>
                  <li>
                    <span className="font-medium text-foreground">2.</span> Use <span className="font-mono text-foreground">{invoice.number}</span> as the reference if your wallet allows it.
                  </li>
                  <li>
                    <span className="font-medium text-foreground">3.</span> Enter the transaction reference below.
                  </li>
                </ol>
                <ul className="mt-4 divide-y divide-border rounded-md border border-border">
                  {paymentMethods.map((m) => (
                    <li key={m.id} className={`flex items-center justify-between gap-3 px-3 py-2.5 text-sm ${m.id === method?.id ? "bg-plum-600/[0.05]" : ""}`}>
                      <span>
                        <span className="font-medium text-foreground">{m.name}</span>
                        <span className="block text-[12px] text-muted-foreground">{m.id === method?.id ? "Your chosen method" : m.hint}</span>
                      </span>
                      <span className="font-mono text-[13px] tabular-nums text-foreground">{m.number}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel title="Confirm your payment">
                <PaymentReferenceForm
                  invoiceId={invoice.id}
                  methods={paymentMethods.map((m) => ({ id: m.id, name: m.name }))}
                  defaultMethod={method?.id}
                  submittedRef={payment?.providerRef}
                />
              </Panel>
            </>
          ) : (
            <Panel title="Invoice status">
              <p className="text-sm text-muted-foreground">This invoice is {state === "void" ? "void and does not need to be paid" : "a draft and hasn't been issued yet"}.</p>
            </Panel>
          )}

          <p className="text-[12px] text-muted-foreground">
            Questions about this invoice?{" "}
            <Link href={`/portal/support/new?subject=${encodeURIComponent(`Invoice ${invoice.number}`)}`} className="font-medium text-plum-700 hover:underline">
              Contact billing
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
