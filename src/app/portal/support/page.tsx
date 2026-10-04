import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LifeBuoy } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { PageHeading } from "@/components/dashboard/page-heading";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { NewTicketForm } from "@/components/portal/new-ticket-form";

export const metadata: Metadata = { title: "Support" };

async function getTickets(userId: string) {
  try {
    const account = await db.customerAccount.findUnique({ where: { userId }, select: { id: true } });
    if (!account) return [];
    return await db.supportTicket.findMany({
      where: { accountId: account.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, number: true, subject: true, status: true, priority: true, updatedAt: true, _count: { select: { messages: true } } },
    });
  } catch {
    return [];
  }
}

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
}

export default async function PortalSupportPage() {
  const session = await auth();
  const tickets = session?.user ? await getTickets(session.user.id) : [];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeading title="Support" description="Open a ticket and message our team." />

      <section className="mb-10">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Your tickets</h2>
        {tickets.length === 0 ? (
          <EmptyState icon={LifeBuoy} title="No tickets yet" description="Have a question or an issue? Open a ticket below and we'll help." />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
            <ul className="divide-y divide-border">
              {tickets.map((t) => (
                <li key={t.id}>
                  <Link href={`/portal/support/${t.id}`} className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-surface-muted/40">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">{t.subject}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        #{t.number} · {t._count.messages} message{t._count.messages > 1 ? "s" : ""} · {formatDate(t.updatedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={t.status} />
                      <ArrowRight className="size-4 text-muted-foreground" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">New ticket</h2>
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <NewTicketForm />
        </div>
      </section>
    </div>
  );
}
