import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, listServices, siteInfo, serviceTitle, domainName, type SiteState } from "@/lib/portal/data";
import { PageHeader, Panel, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = { title: "Email" };

const label: Record<SiteState, string> = {
  active: "Ready",
  pending: "Being set up",
  inactive: "Inactive",
  not_included: "Not included",
};

export default async function EmailPage() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const all = account ? await listServices(account.id, { status: { not: "CANCELLED" } }) : [];
  const sites = all.filter((s) => s.type === "HOSTING");
  const hosted = new Set(sites.map((s) => s.hostingProduct?.primaryDomain).filter(Boolean));
  const bare = all.filter((s) => s.type === "DOMAIN" && !hosted.has(domainName(s)));

  return (
    <>
      <PageHeader
        title="Email"
        description="Professional email addresses on your own domain, like you@yourbusiness.so."
        actions={
          sites.length > 0 ? (
            <Link
              href={(() => {
                const ready = sites.find((x) => x.status === "ACTIVE" && x.hostingProduct?.providerReference);
                return ready ? `/portal/hosting/${ready.id}?tab=email` : `/portal/support/new?subject=${encodeURIComponent("Create a new mailbox")}`;
              })()}
              className={btn("primary")}
            >
              Create mailbox
            </Link>
          ) : undefined
        }
      />

      {sites.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="No business email yet"
          description="Email on your own domain looks professional and keeps customer conversations under your company's control. It's included with Baciid hosting."
          action={{ label: "Choose a hosting plan", href: "/portal/hosting/packages" }}
          secondaryAction={bare.length === 0 ? { label: "Find a domain", href: "/portal/domains/register" } : undefined}
        />
      ) : (
        <div className="space-y-6">
          <Panel title="Email domains" description="Each hosting plan provides email for its domain." flush>
            <Table>
              <THead>
                <tr>
                  <Th>Domain</Th>
                  <Th>Status</Th>
                  <Th className="hidden sm:table-cell">Mailboxes</Th>
                  <Th className="text-right">
                    <span className="sr-only">Actions</span>
                  </Th>
                </tr>
              </THead>
              <TBody>
                {sites.map((s) => {
                  const site = siteInfo(s);
                  const name = site.domain ?? serviceTitle(s).name;
                  return (
                    <tr key={s.id}>
                      <Td>
                        <span className="font-medium text-foreground">{site.domain ? `@${site.domain}` : name}</span>
                        <span className="block text-[12px] text-muted-foreground">{serviceTitle(s).detail}</span>
                      </Td>
                      <Td>
                        <StatusBadge status={site.email} label={label[site.email]} />
                      </Td>
                      <Td className="hidden text-muted-foreground sm:table-cell">{site.mailboxes ?? "—"}</Td>
                      <Td className="whitespace-nowrap text-right">
                        {site.email === "not_included" ? (
                          <Link href={`/portal/support/new?subject=${encodeURIComponent(`Add email: ${name}`)}`} className={btn("secondary", "sm")}>
                            Add email
                          </Link>
                        ) : (
                          <Link
                            href={site.provisioned && s.status === "ACTIVE" ? `/portal/hosting/${s.id}?tab=email` : `/portal/support/new?subject=${encodeURIComponent(`New mailbox on ${site.domain ?? name}`)}`}
                            className={btn("secondary", "sm")}
                          >
                            {site.provisioned && s.status === "ACTIVE" ? "Manage accounts" : "New mailbox"}
                          </Link>
                        )}
                      </Td>
                    </tr>
                  );
                })}
              </TBody>
            </Table>
          </Panel>

          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="Set up on your phone or computer">
              <p className="text-sm text-muted-foreground">
                Once a mailbox is created we send you its webmail address and the incoming (IMAP) and outgoing (SMTP) settings for Outlook, Gmail, iPhone and Android.
              </p>
            </Panel>
            <Panel title="Using email with another provider?">
              <p className="text-sm text-muted-foreground">
                If your email runs on Google Workspace or Zoho, keep it there — point your domain&apos;s MX records to that provider in{" "}
                <Link href="/portal/domains/manage" className="font-medium text-plum-600 hover:underline">
                  DNS settings
                </Link>
                .
              </p>
            </Panel>
          </div>

          {bare.length > 0 && (
            <Panel title="Domains without email" description="Add hosting to create mailboxes on these domains." flush>
              <ul className="divide-y divide-border">
                {bare.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <span className="font-medium text-foreground">@{domainName(d)}</span>
                    <Link href="/portal/hosting/packages" className={btn("secondary", "sm")}>
                      Add email
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      )}
    </>
  );
}
