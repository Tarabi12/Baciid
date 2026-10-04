import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { replyTicketAction } from "@/lib/portal/support";
import { formatDate, formatDateTime } from "@/lib/format";
import { DetailList, Panel, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Ticket" };

const statusLabel: Record<string, string> = {
  OPEN: "Awaiting our reply",
  PENDING: "Awaiting your reply",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export default async function PortalTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const ticket = await db.supportTicket.findFirst({
    where: { id, account: { userId: session.user.id } },
    select: {
      id: true,
      number: true,
      subject: true,
      status: true,
      priority: true,
      createdAt: true,
      updatedAt: true,
      account: { select: { userId: true } },
      messages: { orderBy: { createdAt: "asc" }, select: { id: true, authorId: true, body: true, createdAt: true } },
    },
  });
  if (!ticket) notFound();

  const closed = ticket.status === "CLOSED";
  const customerUserId = ticket.account.userId;

  return (
    <>
      <Link href="/portal/support" className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Support
      </Link>

      <div className="mb-6">
        <h1 className="text-[22px] font-semibold tracking-tight text-foreground">{ticket.subject}</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
          <StatusBadge status={ticket.status} label={statusLabel[ticket.status]} />
          <span>{ticket.number}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <ol className="relative space-y-0 overflow-hidden rounded-lg border border-border bg-surface">
            {ticket.messages.map((m) => {
              const mine = m.authorId === customerUserId;
              return (
                <li key={m.id} className={cn("border-b border-border px-5 py-4 last:border-b-0", !mine && "bg-plum-600/[0.03]")}>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                        mine ? "bg-surface-muted text-foreground" : "bg-plum-600 text-white",
                      )}
                      aria-hidden
                    >
                      {mine ? "Y" : "B"}
                    </span>
                    <p className="text-sm font-medium text-foreground">{mine ? "You" : "Baciid support"}</p>
                    <p className="text-[12px] text-muted-foreground">{formatDateTime(m.createdAt)}</p>
                  </div>
                  <p className="mt-2.5 whitespace-pre-wrap pl-[38px] text-sm leading-relaxed text-foreground">{m.body}</p>
                </li>
              );
            })}
          </ol>

          {closed ? (
            <p className="mt-4 rounded-md border border-border bg-surface-muted px-4 py-3 text-sm text-muted-foreground">
              This ticket is closed.{" "}
              <Link href="/portal/support/new" className="font-medium text-plum-700 hover:underline">
                Open a new ticket
              </Link>{" "}
              if you need more help.
            </p>
          ) : (
            <form action={replyTicketAction} className="mt-4 rounded-lg border border-border bg-surface p-4">
              <input type="hidden" name="ticketId" value={ticket.id} />
              <label htmlFor="reply" className="text-[13px] font-medium text-foreground">
                Reply
              </label>
              <textarea
                id="reply"
                name="body"
                required
                rows={4}
                placeholder="Write your reply…"
                className="mt-1.5 w-full rounded-md border border-border bg-surface px-3 py-2.5 text-sm leading-relaxed text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
              />
              <div className="mt-3 flex justify-end">
                <button type="submit" className={btn("primary")}>
                  Send reply
                </button>
              </div>
            </form>
          )}
        </div>

        <Panel title="Details">
          <DetailList
            columns={1}
            items={[
              { label: "Ticket", value: ticket.number },
              { label: "Priority", value: <span className="capitalize">{ticket.priority.toLowerCase()}</span> },
              { label: "Opened", value: formatDate(ticket.createdAt) },
              { label: "Last update", value: formatDateTime(ticket.updatedAt) },
              { label: "Messages", value: ticket.messages.length },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
