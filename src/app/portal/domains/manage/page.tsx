import type { Metadata } from "next";
import Link from "next/link";
import { Globe } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, listServices, domainName } from "@/lib/portal/data";
import { PageHeader, Panel, btn } from "@/components/dashboard/kit";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { DomainsTabs } from "@/components/portal/section-tabs";

export const metadata: Metadata = { title: "DNS & nameservers" };

export default async function DomainManagePage() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const domains = account ? await listServices(account.id, { type: "DOMAIN" }) : [];

  return (
    <>
      <PageHeader
        title="DNS & nameservers"
        description="Choose a domain to view its DNS records, point it to other nameservers, or review its contacts."
      />
      <DomainsTabs active="manage" counts={{ list: domains.length }} />

      {domains.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="No domains to manage"
          description="DNS records connect your domain to your website and email. Register a domain first, then manage it here."
          action={{ label: "Register a domain", href: "/portal/domains/register" }}
        />
      ) : (
        <Panel flush>
          <ul className="divide-y divide-border">
            {domains.map((d) => (
              <li key={d.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{domainName(d)}</p>
                  <StatusBadge status={d.status} className="mt-0.5" />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/portal/domains/${d.id}/dns`} className={btn("secondary", "sm")}>
                    DNS records
                  </Link>
                  <Link href={`/portal/domains/${d.id}/nameservers`} className={btn("secondary", "sm")}>
                    Nameservers
                  </Link>
                  <Link href={`/portal/domains/${d.id}/contacts`} className={btn("ghost", "sm")}>
                    Contacts
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
