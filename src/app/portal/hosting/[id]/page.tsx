import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { auth } from "@/auth";
import { getOwnedService, planFor, planResources, servicePrice, serviceTitle, displayStatus } from "@/lib/portal/data";
import { renewServiceAction, requestPlanChangeAction, toggleAutoRenewAction, toggleCancelAction } from "@/lib/portal/service-actions";
import { hostingPackages, vpsPackages, wordpressPackages } from "@/lib/content/hosting";
import { formatDate, money, relativeDays } from "@/lib/format";
import { DetailList, Notice, Panel, SummaryStrip, TabNav, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { Flash } from "@/components/admin/flash";
import * as api from "@/lib/twentyi/api";
import { safe } from "@/lib/twentyi/safe";
import * as ftp from "@/lib/twentyi/ftp";
import { db } from "@/lib/db";
import { domainStatus, HOSTING_NAMESERVERS } from "@/lib/twentyi/domain-status";
import { addDomainToCartAction } from "@/lib/cart/actions";
import { domainYearlyPrice } from "@/lib/content/hosting";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  customerAddDnsAction,
  customerCreateMailboxAction,
  customerDeleteDnsAction,
  customerDeleteMailboxAction,
  customerAddWebsiteAction,
  customerUploadFilesAction,
  customerMakeFolderAction,
  customerDeletePathAction,
  customerInstallWordpressAction,
  customerRemoveWebsiteAction,
  customerOpenWebmailAction,
  customerSetHttpsAction,
  customerSetPhpAction,
} from "@/lib/portal/hosting-actions";
import { StatusBadge } from "@/components/dashboard/status-badge";

/** Webmail address: webmail.baciid.com once its proxy is set up, otherwise 20i's. */
const WEBMAIL_URL = process.env.NEXT_PUBLIC_WEBMAIL_URL || "https://webmail.stackmail.com";

export const metadata: Metadata = { title: "Manage hosting" };

type Tab = "overview" | "websites" | "files" | "email" | "dns" | "settings";

export default async function HostingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; flash?: string; ok?: string; path?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const session = await auth();
  if (!session?.user) redirect("/login");
  const service = await getOwnedService(session.user.id, id, "HOSTING");
  if (!service) notFound();

  const t = serviceTitle(service);
  const plan = planFor(service);
  const price = servicePrice(service);
  const packageId = service.hostingProduct?.providerReference ?? null;
  const provisioned = Boolean(packageId);
  const manageable = provisioned && service.status === "ACTIVE";
  const requested = (["websites", "files", "email", "dns", "settings"].includes(sp.tab ?? "") ? sp.tab : "overview") as Tab;
  const tab: Tab = manageable ? requested : "overview";
  const base = `/portal/hosting/${service.id}`;
  const domain = service.hostingProduct?.primaryDomain || null;
  const pool = plan?.pool ?? "shared";
  const siblings = pool === "vps" ? vpsPackages : pool === "wordpress" ? wordpressPackages : hostingPackages;

  return (
    <>
      <Link href="/portal/hosting" className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Hosting
      </Link>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-[22px] font-semibold tracking-tight text-foreground">{t.name}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
            <StatusBadge {...displayStatus(service)} />
            <span>{t.detail}</span>
            {service.cancelAtPeriodEnd && <span className="text-amber-700 dark:text-amber-400">Cancels {formatDate(service.renewsAt)}</span>}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {domain && manageable && (
            <a href={`https://${domain}`} target="_blank" rel="noreferrer" className={btn("secondary")}>
              Visit website <ExternalLink className="size-3.5" />
            </a>
          )}
          {manageable && (
            <a href={WEBMAIL_URL} target="_blank" rel="noreferrer" className={btn("primary")}>
              Open webmail <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      </div>

      {!provisioned && service.status !== "CANCELLED" && (
        <div className="mb-6">
          <Notice tone="info" title="Your hosting is being prepared">
            Our team sets up the server after payment is confirmed. Server details and control panel access appear here as soon as it&apos;s ready.
          </Notice>
        </div>
      )}

      <Flash flash={sp.flash} ok={sp.ok} />

      {manageable && (
        <TabNav
          tabs={[
            { label: "Overview", href: base, active: tab === "overview" },
            { label: "Websites", href: `${base}?tab=websites`, active: tab === "websites" },
            { label: "File manager", href: `${base}?tab=files`, active: tab === "files" },
            { label: "Email accounts", href: `${base}?tab=email`, active: tab === "email" },
            { label: "DNS", href: `${base}?tab=dns`, active: tab === "dns" },
            { label: "Settings", href: `${base}?tab=settings`, active: tab === "settings" },
          ]}
        />
      )}

      {tab === "websites" && packageId && (
        <WebsitesTab
          serviceId={service.id}
          packageId={packageId}
          limit={plan?.websites ?? 1}
          primary={domain}
          planName={plan?.name ?? "current"}
          wordpress={pool !== "vps"}
        />
      )}
      {tab === "files" && packageId && <FileManager serviceId={service.id} path={sp.path ?? "/"} />}
      {tab === "email" && packageId && <EmailTab serviceId={service.id} packageId={packageId} />}
      {tab === "dns" && packageId && <DnsTab serviceId={service.id} packageId={packageId} />}
      {tab === "settings" && packageId && <SettingsTab serviceId={service.id} packageId={packageId} />}

      {(tab === "overview" || tab === "websites") && manageable && domain && <DomainNotice domain={domain} />}
      {tab === "overview" && manageable && packageId && <UsageStrip packageId={packageId} />}

      {tab === "overview" && (
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Panel title="Plan & billing">
            <DetailList
              items={[
                { label: "Plan", value: plan ? plan.name : service.label },
                { label: "Type", value: t.detail.split(" · ")[0] },
                { label: "Started", value: formatDate(service.startsAt ?? service.createdAt) },
                { label: "Next renewal", value: service.renewsAt ? `${formatDate(service.renewsAt)} (${relativeDays(service.renewsAt)})` : "—" },
                { label: "Billing cycle", value: service.billingCycle === "MONTHLY" ? "Monthly" : "Yearly" },
                { label: "Price", value: `${money(price.minor, price.currency)}/${service.billingCycle === "MONTHLY" ? "mo" : "yr"}` },
              ]}
            />
          </Panel>

          <Panel title="Resources" description="Limits included with your plan.">
            {plan ? (
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-3">
                {planResources(plan).map((r) => (
                  <div key={r.label} className="bg-surface px-4 py-3">
                    <dt className="text-[12px] text-muted-foreground">{r.label}</dt>
                    <dd className="mt-0.5 font-medium tabular-nums text-foreground">{r.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">Plan limits are available from our team.</p>
            )}
            <p className="mt-3 text-[12px] text-muted-foreground">
              {provisioned ? "Live usage is shown at the top of this page." : "Usage figures appear once the server is live."}
            </p>
          </Panel>

          <Panel title="Server">
            <DetailList
              items={[
                { label: "Primary domain", value: service.hostingProduct?.primaryDomain || "Not set" },
                { label: "Account reference", value: service.hostingProduct?.providerReference || "Assigned on setup" },
                { label: "SSL certificate", value: provisioned ? "Free SSL, auto-renewing" : "Issued on setup" },
                { label: "Backups", value: "Daily" },
              ]}
            />
          </Panel>

          {plan && plan.features.length > 0 && (
            <Panel title="What's included">
              <ul className="grid gap-x-6 gap-y-2 text-sm text-muted-foreground sm:grid-cols-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-plum-600" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel title="Renewal">
            <p className="text-sm text-muted-foreground">
              {service.renewsAt ? `Renews on ${formatDate(service.renewsAt)}.` : "No renewal date set."} Renewing early adds a year to the current term.
            </p>
            <form action={renewServiceAction} className="mt-3">
              <input type="hidden" name="serviceId" value={service.id} />
              <button type="submit" className={btn("secondary", "sm")}>
                Renew now
              </button>
            </form>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
              <div>
                <p className="text-sm font-medium text-foreground">Auto-renew</p>
                <p className="text-[12px] text-muted-foreground">{service.autoRenew ? "On" : "Off"}</p>
              </div>
              <form action={toggleAutoRenewAction}>
                <input type="hidden" name="serviceId" value={service.id} />
                <button type="submit" className={btn("ghost", "sm")}>
                  {service.autoRenew ? "Turn off" : "Turn on"}
                </button>
              </form>
            </div>
          </Panel>

          <Panel title="Change plan">
            <form action={requestPlanChangeAction} className="space-y-3">
              <input type="hidden" name="serviceId" value={service.id} />
              <label className="block">
                <span className="text-[13px] font-medium text-foreground">Move to</span>
                <select
                  name="plan"
                  defaultValue=""
                  className="mt-1.5 h-9 w-full rounded-md border border-border bg-surface px-2.5 text-sm text-foreground outline-none focus:border-plum-600"
                >
                  <option value="" disabled>
                    Choose a plan
                  </option>
                  {siblings
                    .filter((p) => p.id !== plan?.id)
                    .map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} — ${p.priceYearly}/yr
                      </option>
                    ))}
                </select>
              </label>
              <textarea
                name="note"
                rows={2}
                placeholder="Anything we should know (optional)"
                className="w-full rounded-md border border-border bg-surface px-2.5 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-plum-600"
              />
              <button type="submit" className={btn("secondary", "sm")}>
                Request change
              </button>
            </form>
          </Panel>

          <Panel title="Cancel hosting">
            <p className="text-sm text-muted-foreground">
              {service.cancelAtPeriodEnd
                ? `Scheduled to end on ${formatDate(service.renewsAt)}. Your site stays online until then.`
                : "Cancellation takes effect at the end of the paid term. Download any files and email you need before then."}
            </p>
            <form action={toggleCancelAction} className="mt-3">
              <input type="hidden" name="serviceId" value={service.id} />
              <button type="submit" className={btn(service.cancelAtPeriodEnd ? "secondary" : "danger", "sm")}>
                {service.cancelAtPeriodEnd ? "Keep my hosting" : "Cancel at end of term"}
              </button>
            </form>
          </Panel>
        </div>
      </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Self-service tabs (data from 20i, scoped to this customer's package) */
/* ------------------------------------------------------------------ */

const field =
  "h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15";

/** Warn when the hosting's domain can't show the website yet (not registered, or pointed elsewhere). */
async function DomainNotice({ domain }: { domain: string }) {
  const status = await domainStatus(domain);
  if (status.state === "unregistered") {
    const tld = domain.slice(domain.indexOf("."));
    return (
      <div className="mb-6">
        <Notice
          tone="warning"
          title={`${domain} isn't registered yet`}
          action={
            <form action={addDomainToCartAction}>
              <input type="hidden" name="domain" value={domain} />
              <input type="hidden" name="tld" value={tld} />
              <button className={btn("primary", "sm")}>Register · ${domainYearlyPrice(tld).toFixed(2)}/yr</button>
            </form>
          }
        >
          Your hosting is ready, but nobody owns this domain yet, so visitors can&apos;t reach your website. Register it and it goes live
          automatically. Until then, use the temporary address under Websites.
        </Notice>
      </div>
    );
  }
  if (status.state === "elsewhere") {
    return (
      <div className="mb-6">
        <Notice tone="info" title={`Point ${domain} to your hosting`}>
          <span className="block">
            It uses other nameservers ({status.nameservers.join(", ")}). Where you bought the domain, change its nameservers to{" "}
            <span className="font-mono text-foreground">{HOSTING_NAMESERVERS.join(", ")}</span>. It can take up to 24 hours to go live.
          </span>
        </Notice>
      </div>
    );
  }
  return null;
}

function mb(n?: number | null) {
  if (n == null) return "0 MB";
  return n >= 1024 ? `${(n / 1024).toFixed(2)} GB` : `${n < 1 ? n.toFixed(2) : n.toFixed(0)} MB`;
}

async function UsageStrip({ packageId }: { packageId: string }) {
  const usage = await safe(() => api.getUsage(packageId));
  if (usage.error || !usage.data) return null;
  const u = usage.data;
  return (
    <div className="mb-6">
      <SummaryStrip
        items={[
          { label: "Disk used", value: mb(u.DiskMb) },
          { label: "Bandwidth this month", value: mb((u.Bandwidth?.MbOut ?? 0) + (u.Bandwidth?.MbIn ?? 0)), sub: `${u.Bandwidth?.Hits ?? 0} visits` },
          { label: "Databases", value: u.MySqlDatabases ?? 0 },
          { label: "Domains & aliases", value: u.ServerAliases ?? 0 },
        ]}
      />
    </div>
  );
}

async function EmailTab({ serviceId, packageId }: { serviceId: string; packageId: string }) {
  const email = await safe(() => api.getEmail(packageId));
  if (email.error) {
    return (
      <Notice tone="danger" title="We couldn't load your email accounts">
        Please try again in a moment. If it keeps happening, contact support.
      </Notice>
    );
  }
  const domains = Object.entries(email.data ?? {});

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {domains.map(([domain, e]) => (
          <Panel key={domain} title={`@${domain}`} description={`${e.mailbox.length} email account${e.mailbox.length === 1 ? "" : "s"}`} flush>
            {e.mailbox.length === 0 ? (
              <p className="px-5 py-5 text-sm text-muted-foreground">No email accounts yet. Create your first one below, for example info@{domain}.</p>
            ) : (
              <ul className="divide-y divide-border">
                {e.mailbox.map((m) => (
                  <li key={m.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-mono text-[13px] text-foreground">
                      {m.local}@{domain}
                    </span>
                    <div className="flex items-center gap-2">
                    <form action={customerOpenWebmailAction}>
                      <input type="hidden" name="serviceId" value={serviceId} />
                      <input type="hidden" name="mailboxId" value={m.id} />
                      <input type="hidden" name="address" value={`${m.local}@${domain}`} />
                      <button className={btn("secondary", "sm")}>
                        Open inbox <ExternalLink className="size-3.5" />
                      </button>
                    </form>
                    <form action={customerDeleteMailboxAction} className="flex items-center gap-3">
                      <input type="hidden" name="serviceId" value={serviceId} />
                      <input type="hidden" name="emailDomainId" value={e.domain?.id ?? domain} />
                      <input type="hidden" name="mailboxId" value={m.id} />
                      <input type="hidden" name="address" value={`${m.local}@${domain}`} />
                      <label className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                        <input type="checkbox" name="confirm" value="yes" className="size-3.5 accent-red-600" /> Confirm
                      </label>
                      <button className={btn("ghost", "sm", "text-red-600 dark:text-red-400")}>Delete</button>
                    </form>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <form action={customerCreateMailboxAction} className="grid gap-3 border-t border-border p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <input type="hidden" name="serviceId" value={serviceId} />
              <input type="hidden" name="emailDomainId" value={e.domain?.id ?? domain} />
              <input type="hidden" name="domain" value={domain} />
              <label className="block text-[12px] font-medium text-muted-foreground">
                New email address
                <div className="mt-1 flex items-center gap-1.5">
                  <input name="local" required placeholder="info" autoComplete="off" className={`${field} font-mono`} />
                  <span className="shrink-0 font-mono text-[12px] text-muted-foreground">@{domain}</span>
                </div>
              </label>
              <label className="block text-[12px] font-medium text-muted-foreground">
                Password
                <input
                  name="password"
                  type="password"
                  required
                  minLength={10}
                  autoComplete="new-password"
                  placeholder="10+ characters, letters and numbers"
                  className={`${field} mt-1`}
                />
              </label>
              <button className={btn("primary", "md", "h-10")}>Create</button>
            </form>
          </Panel>
        ))}
        {domains.length === 0 && (
          <Notice tone="info" title="Email isn't set up on this hosting yet">
            Contact support and our team will enable email for your domain.
          </Notice>
        )}
      </div>

      <div className="space-y-6">
        <Panel title="Read your email">
          <p className="text-sm text-muted-foreground">
            Use <span className="font-medium text-foreground">Open inbox</span> next to an account to go straight in, or sign in with the full email address and its password.
          </p>
          <a href={WEBMAIL_URL} target="_blank" rel="noreferrer" className={btn("primary", "sm", "mt-3")}>
            Open webmail <ExternalLink className="size-3.5" />
          </a>
        </Panel>
        <Panel title="Phone and Outlook settings">
          <DetailList
            columns={1}
            items={[
              { label: "Incoming (IMAP)", value: <span className="font-mono text-[12px]">imap.stackmail.com · port 993 · SSL</span> },
              { label: "Outgoing (SMTP)", value: <span className="font-mono text-[12px]">smtp.stackmail.com · port 465 · SSL</span> },
              { label: "Username", value: "Your full email address" },
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}

function recordValue(r: api.DnsRecord) {
  if (r.type === "MX") return `${r.pri ?? ""} ${r.target ?? ""}`.trim();
  return String(r.ip ?? r.ipv6 ?? r.target ?? r.txt ?? "");
}

async function DnsTab({ serviceId, packageId }: { serviceId: string; packageId: string }) {
  const dns = await safe(() => api.getDns(packageId));
  if (dns.error) {
    return (
      <Notice tone="danger" title="We couldn't load your DNS records">
        Please try again in a moment. If it keeps happening, contact support.
      </Notice>
    );
  }
  const zones = Object.entries(dns.data ?? {});

  return (
    <div className="space-y-6">
      <Notice tone="info" title="Change DNS carefully">
        These records point your domain to your website and email. They apply when your domain uses our nameservers, and changes can take up to an hour.
      </Notice>

      {zones.map(([zone, records]) => {
        const visible = records.filter((r) => r.type !== "SOA");
        return (
          <Panel key={zone} title={zone} description={`${visible.length} records`} flush>
            <form action={customerAddDnsAction} className="grid gap-3 border-b border-border p-5 sm:grid-cols-[100px_1fr_1.4fr_80px_auto] sm:items-end">
              <input type="hidden" name="serviceId" value={serviceId} />
              <input type="hidden" name="zone" value={zone} />
              <label className="block text-[12px] font-medium text-muted-foreground">
                Type
                <select name="type" className={`${field} mt-1`}>
                  {["A", "AAAA", "CNAME", "MX", "TXT"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label className="block text-[12px] font-medium text-muted-foreground">
                Name
                <input name="host" placeholder="@ or www" className={`${field} mt-1 font-mono`} />
              </label>
              <label className="block text-[12px] font-medium text-muted-foreground">
                Value
                <input name="value" required placeholder="IP address, hostname or text" className={`${field} mt-1 font-mono`} />
              </label>
              <label className="block text-[12px] font-medium text-muted-foreground">
                Priority
                <input name="pri" type="number" defaultValue={10} className={`${field} mt-1`} />
              </label>
              <button className={btn("primary", "md", "h-10")}>Add record</button>
            </form>
            <Table>
              <THead>
                <tr>
                  <Th>Type</Th>
                  <Th>Name</Th>
                  <Th>Value</Th>
                  <Th className="text-right">
                    <span className="sr-only">Delete</span>
                  </Th>
                </tr>
              </THead>
              <TBody>
                {visible.map((r, i) => (
                  <tr key={`${r.ref ?? "sys"}-${i}`}>
                    <Td>
                      <span className="inline-flex min-w-12 justify-center rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] font-medium">
                        {r.type}
                      </span>
                    </Td>
                    <Td className="font-mono text-[12px] text-foreground">{r.host}</Td>
                    <Td className="max-w-[340px] break-all font-mono text-[12px] text-muted-foreground">{recordValue(r)}</Td>
                    <Td className="text-right">
                      {r.ref != null ? (
                        <form action={customerDeleteDnsAction}>
                          <input type="hidden" name="serviceId" value={serviceId} />
                          <input type="hidden" name="ref" value={String(r.ref)} />
                          <input type="hidden" name="label" value={`${r.type} record for ${r.host}`} />
                          <button className={btn("ghost", "sm", "text-red-600 dark:text-red-400")}>Delete</button>
                        </form>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">Managed</span>
                      )}
                    </Td>
                  </tr>
                ))}
              </TBody>
            </Table>
          </Panel>
        );
      })}
    </div>
  );
}

async function SettingsTab({ serviceId, packageId }: { serviceId: string; packageId: string }) {
  const [php, https] = await Promise.all([safe(() => api.getPhpVersion(packageId)), safe(() => api.getForceSsl(packageId))]);
  const phpLabel = (v?: string | null) => (v ? v.replace("php", "").replace(/^(\d)(\d)$/, "$1.$2") : "—");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel
        title="Always use HTTPS"
        description={https.data ? "On — visitors are always sent to the secure https:// address." : "Off — your site also loads over plain http://."}
      >
        <form action={customerSetHttpsAction}>
          <input type="hidden" name="serviceId" value={serviceId} />
          <input type="hidden" name="value" value={https.data ? "0" : "1"} />
          <button className={btn(https.data ? "secondary" : "primary")}>{https.data ? "Turn off" : "Turn on"}</button>
        </form>
      </Panel>

      <Panel title="PHP version" description={`Currently PHP ${phpLabel(php.data)}. Newer versions are faster and more secure; check your site after changing.`}>
        <form action={customerSetPhpAction} className="flex gap-2">
          <input type="hidden" name="serviceId" value={serviceId} />
          <select name="version" defaultValue={php.data ?? "php82"} className={field}>
            {api.PHP_VERSIONS.map((v) => (
              <option key={v} value={v}>
                PHP {phpLabel(v)}
              </option>
            ))}
          </select>
          <button className={btn("secondary", "md", "h-10")}>Apply</button>
        </form>
      </Panel>

      <div className="lg:col-span-2">
        <Panel title="Need something else?">
          <p className="text-sm text-muted-foreground">For file uploads, databases, WordPress installs or backups, our team will set it up for you.</p>
          <Link href={`/portal/support/new?subject=${encodeURIComponent("Hosting help")}`} className={btn("secondary", "sm", "mt-3")}>
            Ask our team
          </Link>
        </Panel>
      </div>
    </div>
  );
}

async function WebsitesTab({
  serviceId,
  packageId,
  limit,
  primary,
  planName,
  wordpress,
}: {
  serviceId: string;
  packageId: string;
  limit: number;
  primary: string | null;
  planName: string;
  wordpress: boolean;
}) {
  const [names, wp, web] = await Promise.all([
    safe(() => api.getNames(packageId)),
    wordpress ? safe(() => api.hasWordpress(packageId)) : Promise.resolve({ data: null, error: null }),
    wordpress ? safe(() => api.getWeb(packageId)) : Promise.resolve({ data: null, error: null }),
  ]);
  // Before the domain points here, the site is reachable on 20i's temporary address.
  const tempHost = primary ? web.data?.info?.temporaryUrls?.[primary] : undefined;
  const siteHost = tempHost ?? primary;
  if (names.error) {
    return (
      <Notice tone="danger" title="We couldn't load your websites">
        Please try again in a moment.
      </Notice>
    );
  }
  const list = names.data ?? [];
  const full = list.length >= limit;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Panel title="Websites on this hosting" description={`${list.length} of ${limit} used on your ${planName} plan`} flush>
        <div className="px-5 pt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
            <div className="h-full rounded-full bg-plum-600" style={{ width: `${Math.min(100, (list.length / limit) * 100)}%` }} />
          </div>
        </div>
        <ul className="mt-4 divide-y divide-border border-t border-border">
          {list.map((d) => {
            const isPrimary = d.toLowerCase() === primary?.toLowerCase();
            return (
              <li key={d} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[13px] text-foreground">{d}</span>
                  {isPrimary && <span className="rounded bg-plum-600/10 px-1.5 py-0.5 text-[11px] font-medium text-plum-700">Main</span>}
                </span>
                <div className="flex items-center gap-2">
                  <a href={`https://${d}`} target="_blank" rel="noreferrer" className={btn("secondary", "sm")}>
                    Visit <ExternalLink className="size-3.5" />
                  </a>
                  {!isPrimary && (
                    <form action={customerRemoveWebsiteAction} className="flex items-center gap-2">
                      <input type="hidden" name="serviceId" value={serviceId} />
                      <input type="hidden" name="domain" value={d} />
                      <label className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                        <input type="checkbox" name="confirm" value="yes" className="size-3.5 accent-red-600" /> Confirm
                      </label>
                      <button className={btn("ghost", "sm", "text-red-600 dark:text-red-400")}>Remove</button>
                    </form>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {full ? (
          <div className="flex flex-col gap-3 border-t border-border p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">You&apos;ve used all {limit} websites on your plan.</p>
            <Link href={`/portal/hosting/${serviceId}`} className={btn("primary", "sm")}>
              Upgrade plan
            </Link>
          </div>
        ) : (
          <form action={customerAddWebsiteAction} className="flex flex-col gap-3 border-t border-border p-5 sm:flex-row">
            <input type="hidden" name="serviceId" value={serviceId} />
            <input name="domain" required placeholder="anotherbusiness.so" autoComplete="off" className={`${field} font-mono`} />
            <button className={btn("primary", "md", "h-10 shrink-0")}>Add website</button>
          </form>
        )}
      </Panel>

      <div className="space-y-6">
        {wordpress && primary && (
          <Panel title="WordPress" description={wp.data ? `Installed on ${primary}` : `Install WordPress on ${primary} in one click.`}>
            {wp.data ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  New install? Finish setup to choose your site title and admin login. After that, sign in at wp-admin.
                </p>
                <div className="flex flex-wrap gap-2">
                  <a href={`https://${siteHost}/wp-admin/install.php`} target="_blank" rel="noreferrer" className={btn("primary", "sm")}>
                    Finish WordPress setup <ExternalLink className="size-3.5" />
                  </a>
                  <a href={`https://${siteHost}/wp-admin/`} target="_blank" rel="noreferrer" className={btn("secondary", "sm")}>
                    WordPress admin <ExternalLink className="size-3.5" />
                  </a>
                </div>
                {tempHost && (
                  <p className="text-[12px] text-muted-foreground">
                    These links use a temporary address until {primary} points to your hosting.
                  </p>
                )}
              </div>
            ) : wp.error ? (
              <p className="text-sm text-muted-foreground">We couldn&apos;t check WordPress right now. Please try again in a moment.</p>
            ) : (
              <form action={customerInstallWordpressAction} className="space-y-3">
                <input type="hidden" name="serviceId" value={serviceId} />
                <label className="flex items-start gap-2 text-sm text-muted-foreground">
                  <input type="checkbox" name="confirm" value="yes" className="mt-0.5 size-4 accent-plum-600" />
                  <span>WordPress goes into public_html. Files there with the same names are replaced.</span>
                </label>
                <SubmitButton pendingLabel="Installing… (about a minute)">Install WordPress</SubmitButton>
              </form>
            )}
          </Panel>
        )}

        <Panel title="After adding a website">
          <ol className="space-y-2.5 text-sm text-muted-foreground">
            <li>
              <span className="font-medium text-foreground">1.</span> Point the domain&apos;s nameservers to ns1–ns4.stackdns.com (or ask us to).
            </li>
            <li>
              <span className="font-medium text-foreground">2.</span> Upload its files in the File manager.
            </li>
            <li>
              <span className="font-medium text-foreground">3.</span> Create email accounts for it under Email accounts.
            </li>
          </ol>
        </Panel>
      </div>
    </div>
  );
}

function fileSize(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

async function FileManager({ serviceId, path }: { serviceId: string; path: string }) {
  const service = await db.customerService.findFirst({ where: { id: serviceId }, select: { hostingProduct: { select: { providerReference: true } } } });
  const packageId = service?.hostingProduct?.providerReference;
  if (!packageId) return null;

  const dir = ftp.safePath(path);
  let entries: ftp.Entry[] = [];
  let problem: "locked" | "error" | null = null;
  try {
    entries = await ftp.listDir(packageId, dir);
  } catch (e) {
    problem = e instanceof ftp.FtpLockedError ? "locked" : "error";
  }

  if (problem) {
    return (
      <Notice tone={problem === "locked" ? "info" : "danger"} title={problem === "locked" ? "File access is starting up" : "We couldn't open your files"}>
        {problem === "locked"
          ? "We're unlocking file access for your hosting. Refresh this page in a minute. If it keeps showing, contact support."
          : `Please try again in a moment. If it keeps happening, contact support.`}
      </Notice>
    );
  }

  const crumbs = dir === "/" ? [] : dir.slice(1).split("/");
  const href = (p: string) => `/portal/hosting/${serviceId}?tab=files&path=${encodeURIComponent(p)}`;
  const parent = dir === "/" ? null : dir.split("/").slice(0, -1).join("/") || "/";

  return (
    <div className="space-y-6">
      <Panel
        title={
          <span className="flex flex-wrap items-center gap-1 font-mono text-[13px] font-normal">
            <Link href={href("/")} className="text-plum-700 hover:underline">
              home
            </Link>
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-1">
                <span className="text-muted-foreground">/</span>
                <Link href={href(`/${crumbs.slice(0, i + 1).join("/")}`)} className="text-plum-700 hover:underline">
                  {c}
                </Link>
              </span>
            ))}
          </span>
        }
        description={`${entries.length} item${entries.length === 1 ? "" : "s"}${dir === "/" ? " · your website lives in public_html" : ""}`}
        flush
      >
        <Table>
          <THead>
            <tr>
              <Th>Name</Th>
              <Th className="hidden text-right sm:table-cell">Size</Th>
              <Th className="text-right">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </THead>
          <TBody>
            {parent && (
              <tr>
                <Td>
                  <Link href={href(parent)} className="font-mono text-[13px] text-muted-foreground hover:text-foreground">
                    ../
                  </Link>
                </Td>
                <Td className="hidden sm:table-cell" />
                <Td />
              </tr>
            )}
            {entries.length === 0 && (
              <tr>
                <Td className="text-sm text-muted-foreground">This folder is empty.</Td>
                <Td className="hidden sm:table-cell" />
                <Td />
              </tr>
            )}
            {entries.map((e) => (
              <tr key={e.path}>
                <Td>
                  {e.isDir ? (
                    <Link href={href(e.path)} className="font-mono text-[13px] font-medium text-foreground hover:text-plum-700">
                      {e.name}/
                    </Link>
                  ) : (
                    <span className="font-mono text-[13px] text-foreground">{e.name}</span>
                  )}
                </Td>
                <Td className="hidden whitespace-nowrap text-right tabular-nums text-muted-foreground sm:table-cell">{e.isDir ? "—" : fileSize(e.size)}</Td>
                <Td className="whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    {!e.isDir && (
                      <a href={`/api/portal/files?service=${serviceId}&path=${encodeURIComponent(e.path)}`} className={btn("ghost", "sm")}>
                        Download
                      </a>
                    )}
                    {!(dir === "/" && e.name === "public_html") && (
                      <form action={customerDeletePathAction} className="flex items-center gap-2">
                        <input type="hidden" name="serviceId" value={serviceId} />
                        <input type="hidden" name="dir" value={dir} />
                        <input type="hidden" name="target" value={e.path} />
                        <input type="hidden" name="isDir" value={e.isDir ? "1" : "0"} />
                        <label className="flex items-center gap-1 text-[12px] text-muted-foreground">
                          <input type="checkbox" name="confirm" value="yes" className="size-3.5 accent-red-600" />
                          <span className="sr-only">Confirm</span>
                        </label>
                        <button className={btn("ghost", "sm", "text-red-600 dark:text-red-400")}>Delete</button>
                      </form>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </TBody>
        </Table>
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Upload files" description={`Into ${dir === "/" ? "home" : dir}. Up to 20 MB at a time.`}>
          <form action={customerUploadFilesAction} className="space-y-3">
            <input type="hidden" name="serviceId" value={serviceId} />
            <input type="hidden" name="dir" value={dir} />
            <input
              type="file"
              name="files"
              multiple
              required
              className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-plum-600 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-plum-700"
            />
            <SubmitButton pendingLabel="Uploading…">Upload</SubmitButton>
          </form>
        </Panel>
        <Panel title="New folder">
          <form action={customerMakeFolderAction} className="flex gap-2">
            <input type="hidden" name="serviceId" value={serviceId} />
            <input type="hidden" name="dir" value={dir} />
            <input name="name" required placeholder="images" className={field} />
            <button className={btn("secondary", "md", "h-10 shrink-0")}>Create</button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
