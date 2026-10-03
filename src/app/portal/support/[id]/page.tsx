import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { replyTicketAction } from "@/lib/portal/support";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Ticket" };

const statusStyles: Record<string, string> = {
  OPEN: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  PENDING: "bg-plum-600/12 text-plum-700",
  RESOLVED: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  CLOSED: "bg-slate-500/12 text-muted-foreground",
};

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
}

async function getTicket(id: string, userId: string) {
  try {
    return await db.supportTicket.findFirst({
      where: { id, account: { userId } },
      select: {
        id: true, number: true, subject: true, status: true, priority: true,
        account: { select: { userId: true } },
        messages: { orderBy: { createdAt: "asc" }, select: { id: true, authorId: true, body: true, createdAt: true } },
      },
    });
  } catch {
    return null;
  }
}

export default async function PortalTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const ticket = await getTicket(id, session.user.id);
  if (!ticket) notFound();

  const closed = ticket.status === "CLOSED";
  const customerUserId = ticket.account.userId;

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/portal/support" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to support
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">{ticket.subject}</h1>
          <p className="mt-1 text-sm text-muted-foreground">#{ticket.number} · {ticket.priority.toLowerCase()} priority</p>
        </div>
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[ticket.status] ?? ""}`}>
          {ticket.status.toLowerCase()}
        </span>
      </div>

      <div className="mt-6 space-y-4">
        {ticket.messages.map((m) => {
          const mine = m.authorId === customerUserId;
          return (
            <div key={m.id} className={mine ? "flex justify-end" : "flex justify-start"}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${mine ? "bg-plum-600 text-white" : "border border-border bg-surface text-foreground"}`}>
                <p className={`mb-1 text-xs font-semibold ${mine ? "text-white/80" : "text-muted-foreground"}`}>
                  {mine ? "You" : "Support"} · {formatDate(m.createdAt)}
                </p>
                <p className="whitespace-pre-wrap leading-relaxed">{m.body}</p>
              </div>
            </div>
          );
        })}
      </div>

      {closed ? (
        <p className="mt-6 rounded-xl border border-border bg-surface-muted px-4 py-3 text-center text-sm text-muted-foreground">
          This ticket is closed. Open a new ticket if you need more help.
        </p>
      ) : (
        <form action={replyTicketAction} className="mt-6">
          <input type="hidden" name="ticketId" value={ticket.id} />
          <textarea
            name="body"
            required
            rows={3}
            placeholder="Write a reply…"
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12"
          />
          <div className="mt-3 flex justify-end">
            <Button type="submit">Send reply</Button>
          </div>
        </form>
      )}
    </div>
  );
}
