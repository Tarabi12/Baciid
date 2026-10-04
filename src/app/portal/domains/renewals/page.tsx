import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, listServices, domainName, servicePrice } from "@/lib/portal/data";
import { renewServiceAction } from "@/lib/portal/service-actions";
import { daysUntil, formatDate, money, relativeDays } from "@/lib/format";
import { PageHeader, Panel, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DomainsTabs } from "@/components/portal/section-tabs";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Domain renewals" };

export default async function DomainRenewalsPage() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const domains = account ? await listServices(account.id, { type: "DOMAIN", status: { not: "CANCELLED" } }) : [];

  const rows = domains
    .filter((d) => d.renewsAt)
    .sort((a, b) => a.renewsAt!.getTime() - b.renewsAt!.getTime());
  const due = rows.filter((d) => (daysUntil(d.renewsAt) ?? 999) <= 30).length;

  return (
    <>
      <PageHeader
        title="Renewals"
        description="Domains ordered by expiry date. Renewing creates an invoice; the new term starts when your payment is confirmed."
      />
      <DomainsTabs active="renewals" counts={{ list: domains.length, renewals: due }} />

      {rows.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No renewals scheduled"
          description="When you register a domain, its expiry date shows up here so you can renew it before it lapses."
          action={{ label: "Register a domain", href: "/portal/domains/register" }}
        />
      ) : (
        <Panel flush>
          <Table>
            <THead>
              <tr>
                <Th>Domain</Th>
                <Th>Expires</Th>
                <Th className="hidden md:table-cell">Auto-renew</Th>
                <Th className="hidden sm:table-cell text-right">Renewal price</Th>
                <Th className="text-right">
                  <span className="sr-only">Renew</span>
                </Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((d) => {
                const n = daysUntil(d.renewsAt) ?? 999;
                const p = servicePrice(d);
                return (
                  <tr key={d.id}>
                    <Td>
                      <Link href={`/portal/domains/${d.id}`} className="font-medium text-foreground hover:text-plum-700">
                        {domainName(d)}
                      </Link>
                    </Td>
                    <Td className="whitespace-nowrap">
                      <span className={cn(n < 0 ? "font-medium text-red-600 dark:text-red-400" : n <= 30 ? "font-medium text-amber-700 dark:text-amber-400" : "text-foreground")}>
                        {formatDate(d.renewsAt)}
                      </span>
                      <span className="block text-[12px] text-muted-foreground">{n < 0 ? `Expired ${relativeDays(d.renewsAt)}` : relativeDays(d.renewsAt)}</span>
                    </Td>
                    <Td className="hidden text-muted-foreground md:table-cell">{d.autoRenew ? "On" : "Off"}</Td>
                    <Td className="hidden whitespace-nowrap text-right tabular-nums sm:table-cell">{money(p.minor, p.currency)}/yr</Td>
                    <Td className="text-right">
                      <form action={renewServiceAction}>
                        <input type="hidden" name="serviceId" value={d.id} />
                        <button type="submit" className={btn(n <= 30 ? "primary" : "secondary", "sm")}>
                          Renew 1 year
                        </button>
                      </form>
                    </Td>
                  </tr>
                );
              })}
            </TBody>
          </Table>
        </Panel>
      )}

      <p className="mt-4 text-[12px] text-muted-foreground">
        Pay renewal invoices before the expiry date shown to avoid any interruption to your website or email.
      </p>
    </>
  );
}
