import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { getAccount, searchAccount, serviceHref, serviceTitle, invoiceState, displayStatus } from "@/lib/portal/data";
import { money } from "@/lib/format";
import { PageHeader, Panel, RowLink, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";

export const metadata: Metadata = { title: "Search" };

export default async function PortalSearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q: raw } = await searchParams;
  const q = (raw ?? "").trim().slice(0, 100);

  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const results = account && q ? await searchAccount(account.id, q) : { services: [], invoices: [], tickets: [] };
  const total = results.services.length + results.invoices.length + results.tickets.length;
  const looksLikeDomain = /^[a-z0-9-]+(\.[a-z.]{2,})?$/i.test(q);

  return (
    <>
      <PageHeader title="Search" description={q ? `${total} result${total === 1 ? "" : "s"} for “${q}”` : "Search your services, invoices and tickets."} />

      <form action="/portal/search" className="mb-6 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Domain, invoice number or ticket subject"
          className="h-10 flex-1 rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
        />
        <button type="submit" className={btn("primary", "md", "h-10")}>
          Search
        </button>
      </form>

      {q && (
        <div className="space-y-6">
          {results.services.length > 0 && (
            <Panel title="Services" flush>
              <div className="divide-y divide-border">
                {results.services.map((s) => {
                  const t = serviceTitle(s);
                  return <RowLink key={s.id} href={serviceHref(s)} title={t.name} meta={t.detail} trailing={<StatusBadge {...displayStatus(s)} />} />;
                })}
              </div>
            </Panel>
          )}
          {results.invoices.length > 0 && (
            <Panel title="Invoices" flush>
              <div className="divide-y divide-border">
                {results.invoices.map((i) => (
                  <RowLink
                    key={i.id}
                    href={`/portal/invoices/${i.id}`}
                    title={i.number}
                    meta={money(i.amount, i.currency)}
                    trailing={<StatusBadge status={invoiceState(i)} />}
                  />
                ))}
              </div>
            </Panel>
          )}
          {results.tickets.length > 0 && (
            <Panel title="Tickets" flush>
              <div className="divide-y divide-border">
                {results.tickets.map((t) => (
                  <RowLink key={t.id} href={`/portal/support/${t.id}`} title={t.subject} meta={t.number} trailing={<StatusBadge status={t.status} />} />
                ))}
              </div>
            </Panel>
          )}

          {looksLikeDomain && (
            <Panel>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Looking for a new domain? Check if <span className="font-medium text-foreground">{q.includes(".") ? q : `${q}.com`}</span> is available.
                </p>
                <Link href={`/portal/domains/register?q=${encodeURIComponent(q)}`} className={btn("secondary", "sm")}>
                  Check availability
                </Link>
              </div>
            </Panel>
          )}

          {total === 0 && !looksLikeDomain && (
            <p className="text-sm text-muted-foreground">Nothing on your account matches “{q}”. Try a domain name, invoice number (INV-…) or ticket number (TKT-…).</p>
          )}
        </div>
      )}
    </>
  );
}
