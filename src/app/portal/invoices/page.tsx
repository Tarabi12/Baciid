import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, listInvoices, invoiceState, type InvoiceState } from "@/lib/portal/data";
import { formatDate, money, relativeDays } from "@/lib/format";
import { PageHeader, Panel, SummaryStrip, TabNav, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { BillingTabs } from "@/components/portal/section-tabs";

export const metadata: Metadata = { title: "Invoices" };

type Filter = "all" | "unpaid" | "paid" | "overdue";

const emptyCopy: Record<Filter, { title: string; description: string }> = {
  all: {
    title: "No invoices yet",
    description: "Every order and renewal creates an invoice. They'll be listed here with their due dates and payment status.",
  },
  unpaid: { title: "Nothing to pay", description: "You have no unpaid invoices. New invoices appear here when you order or renew a service." },
  paid: { title: "No paid invoices yet", description: "Once a payment is confirmed, the invoice moves here as your receipt." },
  overdue: { title: "No overdue invoices", description: "All your invoices are within their due dates." },
};

export default async function PortalInvoicesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter: Filter = (["unpaid", "paid", "overdue"].includes(status ?? "") ? status : "all") as Filter;

  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const invoices = account ? await listInvoices(account.id) : [];

  const withState = invoices.map((i) => ({ ...i, state: invoiceState(i) as InvoiceState }));
  const unpaid = withState.filter((i) => i.state === "unpaid" || i.state === "overdue");
  const overdue = withState.filter((i) => i.state === "overdue");
  const paid = withState.filter((i) => i.state === "paid");
  const balance = unpaid.reduce((s, i) => s + i.amount, 0);
  const paidThisYear = paid
    .filter((i) => i.paidAt && i.paidAt.getFullYear() === new Date().getFullYear())
    .reduce((s, i) => s + i.amount, 0);
  const nextDue = unpaid.filter((i) => i.dueAt).sort((a, b) => a.dueAt!.getTime() - b.dueAt!.getTime())[0];

  const rows =
    filter === "unpaid" ? withState.filter((i) => i.state === "unpaid") : filter === "paid" ? paid : filter === "overdue" ? overdue : withState;

  return (
    <>
      <PageHeader title="Billing" description="Invoices for your orders and renewals, and the payments made against them." />
      <BillingTabs active="invoices" />

      <div className="mb-6">
        <SummaryStrip
          items={[
            { label: "Balance due", value: money(balance), tone: overdue.length ? "danger" : balance ? "warning" : "default", sub: `${unpaid.length} unpaid` },
            { label: "Next due", value: nextDue ? formatDate(nextDue.dueAt) : "—", sub: nextDue ? relativeDays(nextDue.dueAt) : "Nothing due" },
            { label: "Overdue", value: overdue.length, tone: overdue.length ? "danger" : "default", sub: overdue.length ? money(overdue.reduce((s, i) => s + i.amount, 0)) : "None" },
            { label: `Paid in ${new Date().getFullYear()}`, value: money(paidThisYear), sub: `${paid.length} paid invoice${paid.length === 1 ? "" : "s"}` },
          ]}
        />
      </div>

      <TabNav
        tabs={[
          { label: "All", href: "/portal/invoices", active: filter === "all", count: withState.length },
          { label: "Unpaid", href: "/portal/invoices?status=unpaid", active: filter === "unpaid", count: withState.filter((i) => i.state === "unpaid").length },
          { label: "Overdue", href: "/portal/invoices?status=overdue", active: filter === "overdue", count: overdue.length },
          { label: "Paid", href: "/portal/invoices?status=paid", active: filter === "paid", count: paid.length },
        ]}
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={FileText}
          {...emptyCopy[filter]}
          action={filter === "all" ? { label: "Browse hosting plans", href: "/portal/hosting/packages" } : undefined}
        />
      ) : (
        <Panel flush>
          <Table>
            <THead>
              <tr>
                <Th>Invoice</Th>
                <Th className="hidden md:table-cell">Issued</Th>
                <Th className="hidden sm:table-cell">Due</Th>
                <Th className="text-right">Amount</Th>
                <Th>Status</Th>
                <Th className="text-right">
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((i) => (
                <tr key={i.id}>
                  <Td>
                    <Link href={`/portal/invoices/${i.id}`} className="font-medium text-foreground hover:text-plum-700">
                      {i.number}
                    </Link>
                  </Td>
                  <Td className="hidden whitespace-nowrap text-muted-foreground md:table-cell">{formatDate(i.issuedAt ?? i.createdAt)}</Td>
                  <Td className="hidden whitespace-nowrap sm:table-cell">
                    <span className={i.state === "overdue" ? "font-medium text-red-600 dark:text-red-400" : "text-muted-foreground"}>{formatDate(i.dueAt)}</span>
                  </Td>
                  <Td className="whitespace-nowrap text-right font-medium tabular-nums">{money(i.amount, i.currency)}</Td>
                  <Td>
                    <StatusBadge status={i.state} />
                  </Td>
                  <Td className="text-right">
                    <Link href={`/portal/invoices/${i.id}`} className={btn(i.state === "unpaid" || i.state === "overdue" ? "primary" : "secondary", "sm")}>
                      {i.state === "unpaid" || i.state === "overdue" ? "Pay" : "View"}
                    </Link>
                  </Td>
                </tr>
              ))}
            </TBody>
          </Table>
        </Panel>
      )}
    </>
  );
}
