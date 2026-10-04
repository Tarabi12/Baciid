import type { Metadata } from "next";
import Link from "next/link";
import { Globe } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, listServices, domainName } from "@/lib/portal/data";
import { daysUntil, formatDate, relativeDays } from "@/lib/format";
import { PageHeader, Panel, Table, THead, TBody, Th, Td, Notice, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { DomainsTabs } from "@/components/portal/section-tabs";

export const metadata: Metadata = { title: "My domains" };

export default async function PortalDomainsPage() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const domains = account ? await listServices(account.id, { type: "DOMAIN" }) : [];

  const expiring = domains.filter((d) => {
    const n = daysUntil(d.renewsAt);
    return n !== null && n <= 30 && d.status !== "CANCELLED";
  });

  return (
    <>
      <PageHeader
        title="Domains"
        description="Registration, renewal dates and DNS for every domain on your account."
        actions={
          <Link href="/portal/domains/register" className={btn("primary")}>
            Register a domain
          </Link>
        }
      />
      <DomainsTabs active="list" counts={{ list: domains.length, renewals: expiring.length }} />

      {expiring.length > 0 && (
        <div className="mb-6">
          <Notice
            tone="warning"
            title={`${expiring.length} domain${expiring.length === 1 ? "" : "s"} expire${expiring.length === 1 ? "s" : ""} within 30 days`}
            action={
              <Link href="/portal/domains/renewals" className={btn("secondary", "sm")}>
                Review renewals
              </Link>
            }
          >
            An expired domain stops your website and email from working. Renew early to keep it.
          </Notice>
        </div>
      )}

      {domains.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="You don't own any domains yet"
          description="A domain is the address customers type to find you, and it powers your business email. Search for a name and register it in a few minutes."
          action={{ label: "Find a domain", href: "/portal/domains/register" }}
          secondaryAction={{ label: "Transfer a domain", href: "/cloud/domains/transfer" }}
        />
      ) : (
        <Panel flush>
          <Table>
            <THead>
              <tr>
                <Th>Domain</Th>
                <Th>Status</Th>
                <Th className="hidden sm:table-cell">Expires</Th>
                <Th className="hidden md:table-cell">Auto-renew</Th>
                <Th className="text-right">
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </THead>
            <TBody>
              {domains.map((d) => {
                const n = daysUntil(d.renewsAt);
                const soon = n !== null && n <= 30;
                return (
                  <tr key={d.id}>
                    <Td>
                      <Link href={`/portal/domains/${d.id}`} className="font-medium text-foreground hover:text-plum-700">
                        {domainName(d)}
                      </Link>
                      <span className="block text-[12px] text-muted-foreground">Registered {formatDate(d.startsAt ?? d.createdAt)}</span>
                    </Td>
                    <Td>
                      <StatusBadge status={d.status} />
                    </Td>
                    <Td className="hidden whitespace-nowrap sm:table-cell">
                      <span className={soon ? "font-medium text-amber-700 dark:text-amber-400" : "text-foreground"}>{formatDate(d.renewsAt)}</span>
                      {d.renewsAt && <span className="block text-[12px] text-muted-foreground">{relativeDays(d.renewsAt)}</span>}
                    </Td>
                    <Td className="hidden text-muted-foreground md:table-cell">{d.autoRenew ? "On" : "Off"}</Td>
                    <Td className="whitespace-nowrap text-right">
                      <Link href={`/portal/domains/${d.id}/dns`} className={btn("ghost", "sm", "hidden lg:inline-flex")}>
                        DNS
                      </Link>
                      <Link href={`/portal/domains/${d.id}`} className={btn("secondary", "sm")}>
                        Manage
                      </Link>
                    </Td>
                  </tr>
                );
              })}
            </TBody>
          </Table>
        </Panel>
      )}
    </>
  );
}
