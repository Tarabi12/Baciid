import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { replyTicketAdminAction } from "@/lib/admin/actions";
import { TicketStatusControl } from "@/components/admin/ticket-status";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Ticket" };

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
}

async function getTicket(id: string) {
  try {
    return await db.supportTicket.findUnique({
      where: { id },
      select: {
        id: true, number: true, subject: true, status: true, priority: true,
        account: { select: { userId: true, user: { select: { name: true, email: true } } } },
        messages: { orderBy: { createdAt: "asc" }, select: { id: true, authorId: true, body: true, createdAt: true } },
      },
    });
  } catch {
    return null;
  }
}

export default async function AdminTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = await getTicket(id);
  if (!ticket) notFound();

  const customerUserId = ticket.account.userId;

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/support" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to support
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">{ticket.subject}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            #{ticket.number} · {ticket.account.user.name || ticket.account.user.email} · {ticket.priority.toLowerCase()} priority
          </p>
        </div>
        <TicketStatusControl id={ticket.id} status={ticket.status} />
      </div>

      <div className="mt-6 space-y-4">
        {ticket.messages.map((m) => {
          const fromCustomer = m.authorId === customerUserId;
          return (
            <div key={m.id} className={fromCustomer ? "flex justify-start" : "flex justify-end"}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${fromCustomer ? "border border-border bg-surface text-foreground" : "bg-plum-600 text-white"}`}>
                <p className={`mb-1 text-xs font-semibold ${fromCustomer ? "text-muted-foreground" : "text-white/80"}`}>
                  {fromCustomer ? "Customer" : "You (Support)"} · {formatDate(m.createdAt)}
                </p>
                <p className="whitespace-pre-wrap leading-relaxed">{m.body}</p>
              </div>
            </div>
          );
        })}
      </div>

      <form action={replyTicketAdminAction} className="mt-6">
        <input type="hidden" name="ticketId" value={ticket.id} />
        <textarea
          name="body"
          required
          rows={3}
          placeholder="Reply to the customer…"
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12"
        />
        <div className="mt-3 flex justify-end">
          <Button type="submit">Send reply</Button>
        </div>
      </form>
    </div>
  );
}
