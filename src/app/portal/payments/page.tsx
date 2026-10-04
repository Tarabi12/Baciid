import type { Metadata } from "next";
import Link from "next/link";
import { Wallet } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getPaymentMethod, paymentMethods } from "@/lib/content/payments";
import { getAccount, listInvoices, invoiceState } from "@/lib/portal/data";
import { formatDateTime, money } from "@/lib/format";
import { PageHeader, Panel, SummaryStrip, Table, THead, TBody, Th, Td } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { BillingTabs } from "@/components/portal/section-tabs";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentsPage() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const [payments, invoices] = account
    ? await Promise.all([
        db.payment.findMany({
          where: { accountId: account.id },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            amount: true,
            currency: true,
            status: true,
            provider: true,
            providerRef: true,
            createdAt: true,
            updatedAt: true,
            invoice: { select: { id: true, number: true } },
            order: { select: { number: true, invoice: { select: { id: true, number: true } } } },
          },
        }),
        listInvoices(account.id),
      ])
    : [[], []];

  const succeeded = payments.filter((p) => p.status === "SUCCEEDED");
  const pending = payments.filter((p) => p.status === "PENDING");
  const balance = invoices.filter((i) => ["unpaid", "overdue"].includes(invoiceState(i))).reduce((s, i) => s + i.amount, 0);

  return (
    <>
      <PageHeader title="Billing" description="Payments you've made, how you can pay, and your account balance." />
      <BillingTabs active="payments" />

      <div className="mb-6">
        <SummaryStrip
          items={[
            { label: "Total paid", value: money(succeeded.reduce((s, p) => s + p.amount, 0)), sub: `${succeeded.length} payment${succeeded.length === 1 ? "" : "s"}` },
            { label: "Awaiting confirmation", value: pending.length, tone: pending.length ? "warning" : "default", sub: pending.length ? money(pending.reduce((s, p) => s + p.amount, 0)) : "None" },
            { label: "Balance due", value: money(balance), tone: balance ? "warning" : "default", href: "/portal/invoices?status=unpaid", sub: "Unpaid invoices" },
            { label: "Account credit", value: money(0), sub: "No credit on account" },
          ]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          {payments.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No payments yet"
              description="When you pay an invoice and send us the transaction reference, the payment appears here with its confirmation status."
              action={{ label: "View invoices", href: "/portal/invoices" }}
            />
          ) : (
            <Panel title="Payment history" flush>
              <Table>
                <THead>
                  <tr>
                    <Th>Date</Th>
                    <Th>Method</Th>
                    <Th className="hidden md:table-cell">Invoice</Th>
                    <Th className="text-right">Amount</Th>
                    <Th>Status</Th>
                  </tr>
                </THead>
                <TBody>
                  {payments.map((p) => {
                    const inv = p.invoice ?? p.order?.invoice ?? null;
                    return (
                      <tr key={p.id}>
                        <Td className="whitespace-nowrap text-muted-foreground">{formatDateTime(p.createdAt)}</Td>
                        <Td>
                          <span className="block text-foreground">{getPaymentMethod(p.provider)?.name ?? p.provider ?? "—"}</span>
                          {p.providerRef && <span className="block font-mono text-[12px] text-muted-foreground">{p.providerRef}</span>}
                        </Td>
                        <Td className="hidden md:table-cell">
                          {inv ? (
                            <Link href={`/portal/invoices/${inv.id}`} className="text-foreground hover:text-plum-700">
                              {inv.number}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </Td>
                        <Td className="whitespace-nowrap text-right font-medium tabular-nums">{money(p.amount, p.currency)}</Td>
                        <Td>
                          <StatusBadge status={p.status} label={p.status === "PENDING" ? (p.providerRef ? "Confirming" : "Awaiting payment") : undefined} />
                        </Td>
                      </tr>
                    );
                  })}
                </TBody>
              </Table>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel title="Accepted methods" description="Mobile money, confirmed by our team.">
            <ul className="divide-y divide-border">
              {paymentMethods.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                  <span>
                    <span className="font-medium text-foreground">{m.name}</span>
                    <span className="block text-[12px] text-muted-foreground">{m.hint}</span>
                  </span>
                  <span className="font-mono text-[13px] tabular-nums text-foreground">{m.number}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Card payments">
            <p className="text-sm text-muted-foreground">Online card payments are not available yet. Pay any invoice with mobile money in the meantime.</p>
          </Panel>
        </div>
      </div>
    </>
  );
}
