import type { Metadata } from "next";
import Link from "next/link";
import { AppWindow } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, listServices, domainName, serviceTitle, siteInfo, type SiteState } from "@/lib/portal/data";
import { formatDate } from "@/lib/format";
import { PageHeader, Panel, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = { title: "Websites" };

const stateLabel: Record<SiteState, string> = {
  active: "Active",
  pending: "Pending setup",
  inactive: "Inactive",
  not_included: "Not included",
};

export default async function WebsitesPage() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const all = account ? await listServices(account.id, { status: { not: "CANCELLED" } }) : [];

  const sites = all.filter((s) => s.type === "HOSTING");
  const hostedDomains = new Set(sites.map((s) => s.hostingProduct?.primaryDomain).filter(Boolean));
  const bareDomains = all.filter((s) => s.type === "DOMAIN" && !hostedDomains.has(domainName(s)));

  return (
    <>
      <PageHeader
        title="Websites"
        description="Every website you host with Baciid — its address, plan, security and email in one place."
        actions={
          <Link href="/portal/hosting/packages" className={btn("primary")}>
            Add a website
          </Link>
        }
      />

      {sites.length === 0 && bareDomains.length === 0 ? (
        <EmptyState
          icon={AppWindow}
          title="No websites yet"
          description="To put a website online you need a hosting plan and a domain. Once you have hosting, your sites appear here with quick access to manage them."
          action={{ label: "Choose a hosting plan", href: "/portal/hosting/packages" }}
          secondaryAction={{ label: "Find a domain", href: "/portal/domains/register" }}
        />
      ) : (
        <div className="space-y-8">
          {sites.length > 0 ? (
            <div className="space-y-4">
              {sites.map((s) => {
                const site = siteInfo(s);
                const t = serviceTitle(s);
                const address = site.domain ?? "No domain connected";
                return (
                  <Panel key={s.id} flush>
                    <div className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted text-[15px] font-semibold uppercase text-foreground">
                          {(site.domain ?? "?").slice(0, 1)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <Link href={`/portal/hosting/${s.id}`} className="truncate text-[15px] font-semibold text-foreground hover:text-plum-600">
                              {address}
                            </Link>
                            <StatusBadge status={site.provisioned || s.status !== "ACTIVE" ? s.status : "pending"} label={!site.provisioned && s.status === "ACTIVE" ? "Being set up" : undefined} />
                          </div>
                          <p className="mt-0.5 text-[13px] text-muted-foreground">{t.detail}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {site.domain && (
                          <a href={`https://${site.domain}`} target="_blank" rel="noreferrer" className={btn("secondary", "sm")}>
                            Visit site
                          </a>
                        )}
                        {site.provisioned ? (
                          <Link href={`/portal/support/new?subject=${encodeURIComponent(`Control panel access: ${address}`)}`} className={btn("secondary", "sm")}>
                            Control panel
                          </Link>
                        ) : (
                          <button type="button" disabled title="Available once the site is set up" className={btn("secondary", "sm")}>
                            Control panel
                          </button>
                        )}
                        <Link href={`/portal/hosting/${s.id}`} className={btn("primary", "sm")}>
                          Manage
                        </Link>
                      </div>
                    </div>
                    <dl className="grid grid-cols-2 border-t border-border text-sm md:grid-cols-4">
                      {[
                        { label: "SSL certificate", value: <StatusBadge status={site.ssl} label={stateLabel[site.ssl]} />, href: "/portal/security/ssl" },
                        { label: "Malware protection", value: <StatusBadge status={site.malware} label={stateLabel[site.malware]} />, href: "/portal/security" },
                        { label: "Email", value: <StatusBadge status={site.email} label={stateLabel[site.email]} />, href: "/portal/email" },
                        { label: "Renews", value: <span className="text-foreground">{formatDate(s.renewsAt)}</span>, href: `/portal/hosting/${s.id}` },
                      ].map((it, i) => (
                        <Link
                          key={it.label}
                          href={it.href}
                          className={`block px-5 py-3 transition-colors hover:bg-surface-muted/50 ${i % 2 === 1 ? "border-l border-border" : ""} ${i >= 2 ? "border-t border-border md:border-t-0" : ""} ${i > 0 ? "md:border-l" : ""}`}
                        >
                          <dt className="text-[12px] text-muted-foreground">{it.label}</dt>
                          <dd className="mt-1">{it.value}</dd>
                        </Link>
                      ))}
                    </dl>
                  </Panel>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={AppWindow}
              title="No hosted websites yet"
              description="You have a domain but no hosting. Add a hosting plan to publish a website and create email addresses on your domain."
              action={{ label: "Choose a hosting plan", href: "/portal/hosting/packages" }}
            />
          )}

          {bareDomains.length > 0 && (
            <Panel title="Domains without a website" description="These domains are registered but not connected to hosting yet." flush>
              <ul className="divide-y divide-border">
                {bareDomains.map((d) => (
                  <li key={d.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <Link href={`/portal/domains/${d.id}`} className="font-medium text-foreground hover:text-plum-600">
                        {domainName(d)}
                      </Link>
                      <p className="text-[12px] text-muted-foreground">Expires {formatDate(d.renewsAt)}</p>
                    </div>
                    <Link href="/portal/hosting/packages" className={btn("secondary", "sm")}>
                      Add hosting
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <p className="text-[13px] text-muted-foreground">
            Looking for invoices or renewals for everything on your account?{" "}
            <Link href="/portal/services" className="font-medium text-plum-600 hover:underline">
              View all services
            </Link>
          </p>
        </div>
      )}
    </>
  );
}
