import type { Metadata } from "next";
import Link from "next/link";
import { Inbox, Mail, MessageCircle, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { site } from "@/lib/site";
import { INQUIRY_SOURCES, type InquirySource } from "@/lib/inquiries";
import { PageHeader, TabNav } from "@/components/dashboard/kit";
import { EmptyState } from "@/components/dashboard/empty-state";
import { InquiryStatusControl } from "@/components/admin/inquiry-status";

export const metadata: Metadata = { title: "Inquiries" };
export const dynamic = "force-dynamic";

const STATUS_TABS = { open: ["NEW", "IN_PROGRESS"], closed: ["CLOSED"] } as const;

function fmt(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d);
}

/** Somali numbers typed as 61…, 061… or +252… → a wa.me link. */
function whatsapp(phone: string): string | null {
  let d = phone.replace(/[^\d]/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  if (d.length === 9) d = `252${d}`;
  return d.length >= 11 ? `https://wa.me/${d}` : null;
}

export default async function InquiriesPage({ searchParams }: { searchParams: Promise<{ form?: string; show?: string }> }) {
  const { form, show } = await searchParams;
  const source: InquirySource = form === "demo" ? "demo" : "contact";
  const view: keyof typeof STATUS_TABS = show === "closed" ? "closed" : "open";
  const current = INQUIRY_SOURCES.find((s) => s.key === source)!;

  const [rows, openCounts] = await Promise.all([
    db.contactInquiry.findMany({
      where: { source, status: { in: [...STATUS_TABS[view]] } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    db.contactInquiry.groupBy({ by: ["source"], where: { status: { in: ["NEW", "IN_PROGRESS"] } }, _count: { _all: true } }),
  ]);
  const openCount = (s: InquirySource) => openCounts.find((c) => c.source === s)?._count._all ?? 0;
  const href = (s: InquirySource, v: keyof typeof STATUS_TABS = "open") => `/admin/inquiries?form=${s}${v === "closed" ? "&show=closed" : ""}`;
  const notifyTo = process.env.CONTACT_NOTIFY_EMAIL || site.email;

  return (
    <>
      <PageHeader
        title="Inquiries"
        description={
          <>
            What people send from the forms on baciid.com: the contact form (<span className="font-mono text-[12px]">/contact</span>) and the
            demo request form (<span className="font-mono text-[12px]">/request-demo</span>). Each new one is also emailed to{" "}
            <span className="text-foreground">{notifyTo}</span>.
          </>
        }
      />

      <TabNav
        tabs={INQUIRY_SOURCES.map((s) => ({ label: s.label, href: href(s.key), active: s.key === source, count: openCount(s.key) }))}
      />

      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-[13px] text-muted-foreground">
          From <span className="font-mono text-[12px] text-foreground">baciid.com{current.page}</span>
        </p>
        <div className="flex gap-1 rounded-md border border-border bg-surface p-0.5 text-[13px]">
          {(["open", "closed"] as const).map((v) => (
            <Link
              key={v}
              href={href(source, v)}
              aria-current={view === v ? "page" : undefined}
              className={
                view === v
                  ? "rounded px-2.5 py-1 font-medium text-foreground bg-surface-muted"
                  : "rounded px-2.5 py-1 text-muted-foreground hover:text-foreground"
              }
            >
              {v === "open" ? "Open" : "Closed"}
            </Link>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface">
          <EmptyState
            bare
            icon={Inbox}
            title={view === "open" ? `No open ${source === "demo" ? "demo requests" : "messages"}` : "Nothing closed yet"}
            description={view === "open" ? `New submissions from baciid.com${current.page} appear here.` : undefined}
          />
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((q) => {
            const wa = q.phone ? whatsapp(q.phone) : null;
            return (
              <li key={q.id} className="rounded-lg border border-border bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm">
                      <span className="font-semibold text-foreground">{q.name}</span>
                      {q.company && <span className="text-muted-foreground"> · {q.company}</span>}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
                      <a href={`mailto:${q.email}`} className="inline-flex items-center gap-1.5 hover:text-foreground">
                        <Mail className="size-3.5" /> {q.email}
                      </a>
                      {q.phone && (
                        <a href={`tel:${q.phone}`} className="inline-flex items-center gap-1.5 hover:text-foreground">
                          <Phone className="size-3.5" /> {q.phone}
                        </a>
                      )}
                      {wa && (
                        <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground">
                          <MessageCircle className="size-3.5" /> WhatsApp
                        </a>
                      )}
                      <span>{fmt(q.createdAt)}</span>
                    </div>
                  </div>
                  <InquiryStatusControl id={q.id} status={q.status} />
                </div>
                {q.service && (
                  <p className="mt-3 inline-flex rounded bg-plum-600/10 px-2 py-0.5 text-[12px] font-medium text-plum-700 dark:text-plum-300">
                    {q.service}
                  </p>
                )}
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/80">{q.message}</p>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
