import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { PageHeading } from "@/components/dashboard/page-heading";
import { InquiryStatusControl } from "@/components/admin/inquiry-status";

export const metadata: Metadata = { title: "Support" };

async function getInquiries() {
  try {
    return await db.contactInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  } catch {
    return [];
  }
}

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

function timeAgo(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
}

export default async function SupportPage() {
  const [inquiries, tickets] = await Promise.all([getInquiries(), getTickets()]);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeading title="Support" description="Customer tickets and contact inquiries." />

      <section className="mb-10">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">
          Contact inquiries {inquiries.length > 0 && <span className="text-muted-foreground">({inquiries.length})</span>}
        </h2>
        {inquiries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-8 text-center text-sm text-muted-foreground">
            No inquiries yet. Messages from the website contact form appear here.
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((q) => (
              <article key={q.id} className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">
                      {q.name}
                      {q.company && <span className="font-normal text-muted-foreground"> · {q.company}</span>}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Mail className="size-3.5" /> {q.email}</span>
                      {q.phone && <span className="inline-flex items-center gap-1"><Phone className="size-3.5" /> {q.phone}</span>}
                      <span>{timeAgo(q.createdAt)}</span>
                    </div>
                  </div>
                  <InquiryStatusControl id={q.id} status={q.status} />
                </div>
                {q.service && (
                  <p className="mt-3 inline-flex rounded-full bg-plum-600/10 px-2.5 py-1 text-xs font-semibold text-plum-700">
                    {q.service}
                  </p>
                )}
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{q.message}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">
          Support tickets {tickets.length > 0 && <span className="text-muted-foreground">({tickets.length})</span>}
        </h2>
        {tickets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-8 text-center text-sm text-muted-foreground">
            No tickets yet. Customer tickets from the portal will appear here (Phase 3).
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
