import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, listServices, siteInfo, serviceTitle, domainName, type SiteState } from "@/lib/portal/data";
import { Panel, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = { title: "SSL certificates" };

const label: Record<SiteState, string> = {
  active: "Active",
  pending: "Issued on setup",
  inactive: "Inactive",
  not_included: "None",
};

export default async function SslPage() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const all = account ? await listServices(account.id, { status: { not: "CANCELLED" } }) : [];
  const sites = all.filter((s) => s.type === "HOSTING");
  const hosted = new Set(sites.map((s) => s.hostingProduct?.primaryDomain).filter(Boolean));
  const bare = all.filter((s) => s.type === "DOMAIN" && !hosted.has(domainName(s)));
  const addHref = `/portal/support/new?subject=${encodeURIComponent("Add an SSL certificate")}`;

  if (sites.length === 0 && bare.length === 0) {
    return (
      <EmptyState
        icon={Lock}
        title="No certificates yet"
        description="An SSL certificate encrypts traffic to your website and shows the padlock in your visitors' browsers. Every Baciid hosting plan includes one free."
        action={{ label: "Choose a hosting plan", href: "/portal/hosting/packages" }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Panel
        title="Certificates"
        description="Free certificates renew automatically while hosting is active."
        actions={
          <Link href={addHref} className={btn("primary", "sm")}>
            Add SSL certificate
          </Link>
        }
        flush
      >
        <Table>
          <THead>
            <tr>
              <Th>Domain</Th>
              <Th>Status</Th>
              <Th className="hidden sm:table-cell">Certificate</Th>
              <Th className="hidden md:table-cell">Renewal</Th>
            </tr>
          </THead>
          <TBody>
            {sites.map((s) => {
              const site = siteInfo(s);
              return (
                <tr key={s.id}>
                  <Td>
                    <Link href={`/portal/hosting/${s.id}`} className="font-medium text-foreground hover:text-plum-600">
                      {site.domain ?? serviceTitle(s).name}
                    </Link>
                    {site.domain && <span className="block text-[12px] text-muted-foreground">Covers {site.domain} and www.{site.domain}</span>}
                  </Td>
                  <Td>
                    <StatusBadge status={site.ssl} label={label[site.ssl]} />
                  </Td>
                  <Td className="hidden text-muted-foreground sm:table-cell">{site.sslType}</Td>
                  <Td className="hidden text-muted-foreground md:table-cell">{site.ssl === "active" ? "Automatic" : "—"}</Td>
                </tr>
              );
            })}
            {bare.map((d) => (
              <tr key={d.id}>
                <Td>
                  <Link href={`/portal/domains/${d.id}`} className="font-medium text-foreground hover:text-plum-600">
                    {domainName(d)}
                  </Link>
                  <span className="block text-[12px] text-muted-foreground">Domain only, no hosting</span>
                </Td>
                <Td>
                  <StatusBadge status="not_included" label="No certificate" />
                </Td>
                <Td className="hidden text-muted-foreground sm:table-cell">—</Td>
                <Td className="hidden md:table-cell">
                  <Link href="/portal/hosting/packages" className="text-[13px] font-medium text-plum-600 hover:underline">
                    Add hosting to get free SSL
                  </Link>
                </Td>
              </tr>
            ))}
          </TBody>
        </Table>
      </Panel>

      <Panel title="Need a premium certificate?">
        <p className="text-sm text-muted-foreground">
          Organisation-validated (OV) and extended-validation (EV) certificates show your verified company details. Our team can arrange one for you.
        </p>
        <Link href={`/portal/support/new?subject=${encodeURIComponent("Premium SSL certificate")}`} className={btn("secondary", "sm", "mt-3")}>
          Ask about premium SSL
        </Link>
      </Panel>
    </div>
  );
}
