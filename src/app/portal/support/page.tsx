import type { Metadata } from "next";
import Link from "next/link";
import { LifeBuoy } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getAccount } from "@/lib/portal/data";
import { timeAgo } from "@/lib/format";
import { PageHeader, Panel, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SupportTabs } from "@/components/portal/section-tabs";

export const metadata: Metadata = { title: "Support" };

const statusLabel: Record<string, string> = {
  OPEN: "Awaiting our reply",
  PENDING: "Awaiting your reply",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export default async function PortalSupportPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  const history = view === "history";

  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const tickets = account
    ? await db.supportTicket.findMany({
        where: { accountId: account.id },
        orderBy: { updatedAt: "desc" },
        select: { id: true, number: true, subject: true, status: true, priority: true, updatedAt: true, createdAt: true, _count: { select: { messages: true } } },
      })
    : [];

  const open = tickets.filter((t) => t.status === "OPEN" || t.status === "PENDING");
  const closed = tickets.filter((t) => t.status === "RESOLVED" || t.status === "CLOSED");
  const rows = history ? closed : open;

  return (
    <>
      <PageHeader
        title="Support"
        description="Talk to the Baciid team about your services, billing or anything else."
        actions={
          <Link href="/portal/support/new" className={btn("primary")}>
            Open a ticket
          </Link>
        }
      />
      <SupportTabs active={history ? "history" : "open"} openCount={open.length} />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div>
          {rows.length === 0 ? (
            <EmptyState
              icon={LifeBuoy}
              title={history ? "No past tickets" : "No open tickets"}
              description={
                history
                  ? "Resolved and closed conversations are kept here for reference."
                  : "If something isn't working or you have a question about your account, open a ticket and our team will reply here."
              }
              action={history ? undefined : { label: "Open a ticket", href: "/portal/support/new" }}
            />
          ) : (
            <Panel flush>
              <Table>
                <THead>
                  <tr>
                    <Th>Subject</Th>
                    <Th>Status</Th>
                    <Th className="hidden md:table-cell">Priority</Th>
                    <Th className="hidden sm:table-cell text-right">Updated</Th>
                  </tr>
                </THead>
                <TBody>
                  {rows.map((t) => (
                    <tr key={t.id}>
                      <Td>
                        <Link href={`/portal/support/${t.id}`} className="block truncate font-medium text-foreground hover:text-plum-700">
                          {t.subject}
                        </Link>
                        <span className="block text-[12px] text-muted-foreground">
                          {t.number} · {t._count.messages} message{t._count.messages === 1 ? "" : "s"}
                        </span>
                      </Td>
                      <Td>
                        <StatusBadge status={t.status} label={statusLabel[t.status]} />
                      </Td>
                      <Td className="hidden capitalize text-muted-foreground md:table-cell">{t.priority.toLowerCase()}</Td>
                      <Td className="hidden whitespace-nowrap text-right text-muted-foreground sm:table-cell">{timeAgo(t.updatedAt)}</Td>
                    </tr>
                  ))}
                </TBody>
              </Table>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel title="Before you open a ticket">
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                Payment not showing?{" "}
                <Link href="/portal/invoices?status=unpaid" className="font-medium text-plum-700 hover:underline">
                  Add your transaction reference
                </Link>{" "}
                on the invoice.
              </li>
              <li>
                Need DNS changes? Find your records under{" "}
                <Link href="/portal/domains/manage" className="font-medium text-plum-700 hover:underline">
                  DNS &amp; nameservers
                </Link>
                .
              </li>
            </ul>
          </Panel>
          <Panel title="Urgent problems">
            <p className="text-sm text-muted-foreground">
              If your website or email is down, open a ticket with <span className="font-medium text-foreground">Urgent</span> priority. Urgent tickets are handled first.
            </p>
          </Panel>
        </div>
      </div>
    </>
  );
}
