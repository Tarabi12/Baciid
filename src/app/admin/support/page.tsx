import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { PageHeading } from "@/components/dashboard/page-heading";

export const metadata: Metadata = { title: "Support" };

async function getTickets() {
  try {
    return await db.supportTicket.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        number: true,
        subject: true,
        status: true,
        priority: true,
        createdAt: true,
        account: { select: { user: { select: { email: true } } } },
      },
    });
  } catch {
    return [];
  }
}

export default async function SupportPage() {
  const tickets = await getTickets();

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeading title="Support" description="Tickets opened by clients from the client area." />

      <p className="mb-8 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted-foreground">
        Messages from the website contact form and demo requests are in{" "}
        <Link href="/admin/inquiries" className="font-medium text-plum-700 hover:underline">
          Inquiries
        </Link>
        .
      </p>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">
          Support tickets {tickets.length > 0 && <span className="text-muted-foreground">({tickets.length})</span>}
        </h2>
        {tickets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-8 text-center text-sm text-muted-foreground">
            No tickets yet. Tickets clients open from the client area appear here.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-semibold">Ticket</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Priority</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tickets.map((t) => (
                  <tr key={t.id} className="transition-colors hover:bg-surface-muted/50">
                    <td className="px-5 py-4">
                      <Link href={`/admin/support/tickets/${t.id}`} className="font-semibold text-plum-700 hover:underline">
                        #{t.number}
                      </Link>{" "}
                      {t.subject}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">{t.account.user.email}</td>
                    <td className="px-5 py-4 capitalize text-muted-foreground">{t.priority.toLowerCase()}</td>
                    <td className="px-5 py-4 capitalize text-muted-foreground">{t.status.toLowerCase()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
