import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ExternalLink } from "lucide-react";
import * as api from "@/lib/twentyi/api";
import { safe } from "@/lib/twentyi/safe";
import { customerName, linkedServices, provisioningQueue } from "@/lib/twentyi/queries";
import {
  addDnsAction,
  changeTypeAction,
  createMailboxAction,
  deleteDnsAction,
  deleteMailboxAction,
  deletePackageAction,
  installWordpressAction,
  linkServiceAction,
  setEnabledAction,
  setForceSslAction,
  setPhpVersionAction,
  unlinkServiceAction,
} from "@/lib/admin/infrastructure";
import { formatDate } from "@/lib/format";
import { DetailList, Notice, Panel, SummaryStrip, TabNav, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Flash } from "@/components/admin/flash";
import { SubmitButton } from "@/components/admin/submit-button";
import { domainStatus, HOSTING_NAMESERVERS } from "@/lib/twentyi/domain-status";


export const metadata: Metadata = { title: "Hosting package" };
export const dynamic = "force-dynamic";

type Tab = "overview" | "dns" | "email" | "settings" | "logs";

const field =
  "h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15";

function mb(n?: number) {
  if (n == null) return "—";
  return n >= 1024 ? `${(n / 1024).toFixed(2)} GB` : `${n.toFixed(n < 1 ? 3 : 1)} MB`;
}

function phpLabel(v?: string | null) {
  return v ? v.replace("php", "").replace(/^(\d)(\d)$/, "$1.$2") : "—";
}

function recordValue(r: api.DnsRecord) {
  if (r.type === "MX") return `${r.pri ?? ""} ${r.target ?? ""}`.trim();
  if (r.type === "SOA") return `${String(r.mname ?? "")} ${String(r.rname ?? "")}`;
  return String(r.ip ?? r.ipv6 ?? r.target ?? r.txt ?? r.value ?? "");
}

export default async function PackagePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; flash?: string; ok?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const tab: Tab = (["dns", "email", "settings", "logs"].includes(sp.tab ?? "") ? sp.tab : "overview") as Tab;
  const base = `/admin/infrastructure/packages/${id}`;

  const [status, web] = await Promise.all([safe(() => api.getPackageStatus(id)), safe(() => api.getWeb(id))]);

  if (status.error) {
    return (
      <div>
        <Link href="/admin/infrastructure/packages" className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground">
          <ChevronLeft className="size-4" /> Packages
        </Link>
        <Notice tone="danger" title={`Couldn't load package #${id}`}>
          {status.error}
        </Notice>
      </div>
    );
  }

  const s = status.data!;
  const w = web.data;
  const name = w?.name ?? s.names[0] ?? `#${id}`;
  const tempUrl = w?.info.temporaryUrls ? Object.values(w.info.temporaryUrls)[0] : undefined;

  return (
    <div>
      <Link href="/admin/infrastructure/packages" className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Packages
      </Link>
      <Flash flash={sp.flash} ok={sp.ok} />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h2 className="truncate text-[20px] font-semibold tracking-tight text-foreground">{name}</h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
            <StatusBadge status={s.enabled ? "active" : "suspended"} />
            <span>{w?.packageTypeName ?? "Hosting"}</span>
            <span className="font-mono">#{id}</span>
            <span>Created {formatDate(new Date(s.created))}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`https://${name}`} target="_blank" rel="noreferrer" className={btn("secondary", "sm")}>
            Visit site <ExternalLink className="size-3.5" />
          </a>
          {tempUrl && (
            <a href={`https://${tempUrl}`} target="_blank" rel="noreferrer" className={btn("secondary", "sm")}>
              Temporary URL <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      </div>

      <TabNav
        tabs={(["overview", "dns", "email", "settings", "logs"] as Tab[]).map((t) => ({
          label: { overview: "Overview", dns: "DNS", email: "Email", settings: "Settings", logs: "Logs" }[t],
          href: t === "overview" ? base : `${base}?tab=${t}`,
          active: tab === t,
        }))}
      />

      {tab === "overview" && <Overview id={id} names={s.names} web={w} />}
      {tab === "dns" && <Dns id={id} />}
      {tab === "email" && <Email id={id} />}
      {tab === "settings" && <Settings id={id} name={name} enabled={s.enabled} typeRef={s.typeRef} />}
      {tab === "logs" && <Logs id={id} />}
    </div>
  );
}

/* -------------------------------- Overview -------------------------------- */

async function Overview({ id, names, web }: { id: string; names: string[]; web: api.WebInfo | null }) {
  const [usage, linked, queue, dom] = await Promise.all([
    safe(() => api.getUsage(id)),
    linkedServices(),
    provisioningQueue(),
    names[0] ? domainStatus(names[0]) : Promise.resolve(null),
  ]);
  const svc = linked.get(id);
  const u = usage.data;

  return (
    <div className="space-y-6">
      {dom?.state === "unregistered" && (
        <Notice
          tone="warning"
          title={`${names[0]} isn't registered`}
          action={
            <Link href={`/admin/infrastructure/domains/register?domain=${encodeURIComponent(names[0])}`} className={btn("primary", "sm")}>
              Register domain
            </Link>
          }
        >
          The package exists, but nobody owns this domain, so the site isn&apos;t reachable. Registering it at 20i points it here automatically.
        </Notice>
      )}
      {dom?.state === "elsewhere" && (
        <Notice tone="info" title={`${names[0]} doesn't point here yet`}>
          Nameservers are {dom.nameservers.join(", ")}. Set them to {HOSTING_NAMESERVERS.join(", ")} at the domain&apos;s registrar.
        </Notice>
      )}
      <SummaryStrip
        items={[
          { label: "Disk used", value: mb(u?.DiskMb) },
          { label: "Bandwidth out", value: mb(u?.Bandwidth?.MbOut), sub: `${u?.Bandwidth?.Hits ?? 0} hits this period` },
          { label: "Databases", value: u?.MySqlDatabases ?? "—", sub: `${u?.MySqlUsers ?? 0} users` },
          { label: "FTP accounts", value: u?.FtpAccounts ?? "—" },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="Server">
            <DetailList
              items={[
                { label: "Location", value: web?.info.zone ?? "—" },
                { label: "Platform", value: web?.platform ?? "—" },
                { label: "IPv4", value: <span className="font-mono text-[13px]">{web?.info.ip4Address ?? "—"}</span> },
                { label: "IPv6", value: <span className="font-mono text-[13px]">{web?.info.ip6Address ?? "—"}</span> },
                { label: "FTP server", value: <span className="font-mono text-[13px]">{web?.info.ftpserver ?? "—"}</span> },
                { label: "FTP users", value: web?.ftpUsers.map((f) => f.Username).join(", ") || "—" },
                { label: "Home directory", value: <span className="font-mono text-[12px]">{web?.info.homeDirectory ?? "—"}</span> },
                { label: "Setup", value: web?.setupComplete ? "Complete" : "In progress" },
              ]}
            />
            <p className="mt-4 text-[12px] text-muted-foreground">FTP passwords are never shown here. Reset them in StackCP if needed.</p>
          </Panel>

          <Panel title="Domains on this package" flush>
            <ul className="divide-y divide-border">
              {names.map((n) => (
                <li key={n} className="flex items-center justify-between px-5 py-2.5 text-sm">
                  <span className="font-mono text-foreground">{n}</span>
                  <a href={`https://${n}`} target="_blank" rel="noreferrer" className="text-[13px] text-plum-600 hover:underline">
                    Open
                  </a>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Customer">
            {svc ? (
              <>
                <p className="text-sm font-medium text-foreground">{customerName(svc.account)}</p>
                <p className="text-[13px] text-muted-foreground">{svc.label}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/admin/customers/${svc.account.id}`} className={btn("secondary", "sm")}>
                    Open customer
                  </Link>
                  <form action={unlinkServiceAction}>
                    <input type="hidden" name="packageId" value={id} />
                    <button className={btn("ghost", "sm")}>Unlink</button>
                  </form>
                </div>
              </>
            ) : queue.length > 0 ? (
              <form action={linkServiceAction} className="space-y-3">
                <input type="hidden" name="packageId" value={id} />
                <input type="hidden" name="domain" value={names[0] ?? ""} />
                <p className="text-sm text-muted-foreground">Not linked. Link it to a paid hosting service so the customer sees it.</p>
                <select name="serviceId" required className={field}>
                  {queue.map((q) => (
                    <option key={q.id} value={q.id}>
                      {customerName(q.account)} — {q.label}
                    </option>
                  ))}
                </select>
                <button className={btn("primary", "sm")}>Link to customer</button>
              </form>
            ) : (
              <p className="text-sm text-muted-foreground">Not linked to a customer. There are no paid hosting services waiting for a package.</p>
            )}
          </Panel>

          {web?.info.statsUrls && (
            <Panel title="Statistics">
              <div className="flex flex-wrap gap-2">
                {Object.entries(web.info.statsUrls).map(([label, url]) => (
                  <a key={label} href={url} target="_blank" rel="noreferrer" className={btn("secondary", "sm")}>
                    {label} <ExternalLink className="size-3.5" />
                  </a>
                ))}
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- DNS ---------------------------------- */

async function Dns({ id }: { id: string }) {
  const dns = await safe(() => api.getDns(id));
  if (dns.error) return <Notice tone="danger" title="Couldn't load DNS">{dns.error}</Notice>;
  const zones = Object.entries(dns.data ?? {});

  return (
    <div className="space-y-6">
      <Notice tone="info" title="These records apply only if the domain uses 20i nameservers">
        If a domain&apos;s nameservers point elsewhere (for example Cloudflare), change its DNS there instead.
      </Notice>

      <Panel title="Add a record">
        <form action={addDnsAction} className="grid gap-3 sm:grid-cols-[110px_1fr_1.4fr_80px_auto] sm:items-end">
          <input type="hidden" name="packageId" value={id} />
          <label className="block text-[12px] font-medium text-muted-foreground">
            Type
            <select name="type" className={`${field} mt-1`}>
              {["A", "AAAA", "CNAME", "MX", "TXT"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="block text-[12px] font-medium text-muted-foreground">
            Host
            <input name="host" required placeholder={`www.${zones[0]?.[0] ?? "example.so"}`} className={`${field} mt-1 font-mono`} />
          </label>
          <label className="block text-[12px] font-medium text-muted-foreground">
            Value
            <input name="value" required placeholder="IP address, hostname or text" className={`${field} mt-1 font-mono`} />
          </label>
          <label className="block text-[12px] font-medium text-muted-foreground">
            MX priority
            <input name="pri" type="number" defaultValue={10} className={`${field} mt-1`} />
          </label>
          <button className={btn("primary")}>Add</button>
        </form>
      </Panel>

      {zones.map(([zone, records]) => (
        <Panel key={zone} title={zone} description={`${records.length} records`} flush>
          <Table>
            <THead>
              <tr>
                <Th>Type</Th>
                <Th>Host</Th>
                <Th>Value</Th>
                <Th className="text-right">
                  <span className="sr-only">Delete</span>
                </Th>
              </tr>
            </THead>
            <TBody>
              {records.map((r, i) => (
                <tr key={`${r.ref ?? "x"}-${i}`}>
                  <Td>
                    <span className="inline-flex min-w-12 justify-center rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] font-medium">{r.type}</span>
                  </Td>
                  <Td className="font-mono text-[12px] text-foreground">{r.host}</Td>
                  <Td className="max-w-[360px] break-all font-mono text-[12px] text-muted-foreground">{recordValue(r)}</Td>
                  <Td className="text-right">
                    {r.ref != null ? (
                      <form action={deleteDnsAction}>
                        <input type="hidden" name="packageId" value={id} />
                        <input type="hidden" name="ref" value={String(r.ref)} />
                        <input type="hidden" name="label" value={`${r.type} ${r.host}`} />
                        <button className={btn("ghost", "sm", "text-red-600 dark:text-red-400")}>Delete</button>
                      </form>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">System</span>
                    )}
                  </Td>
                </tr>
              ))}
            </TBody>
          </Table>
        </Panel>
      ))}
    </div>
  );
}

/* --------------------------------- Email --------------------------------- */

async function Email({ id }: { id: string }) {
  const email = await safe(() => api.getEmail(id));
  if (email.error) return <Notice tone="danger" title="Couldn't load email">{email.error}</Notice>;
  const domains = Object.entries(email.data ?? {});

  return (
    <div className="space-y-6">
      {domains.map(([domain, e]) => (
        <Panel key={domain} title={`@${domain}`} description={`${e.mailbox.length} mailbox${e.mailbox.length === 1 ? "" : "es"} · ${e.forward.length} forwarder${e.forward.length === 1 ? "" : "s"}`} flush>
          {e.mailbox.length > 0 && (
            <ul className="divide-y divide-border">
              {e.mailbox.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                  <span className="font-mono text-[13px] text-foreground">
                    {m.local}@{domain}
                  </span>
                  <form action={deleteMailboxAction}>
                    <input type="hidden" name="packageId" value={id} />
                    <input type="hidden" name="emailDomainId" value={e.domain?.id ?? domain} />
                    <input type="hidden" name="mailboxId" value={m.id} />
                    <input type="hidden" name="address" value={`${m.local}@${domain}`} />
                    <button className={btn("ghost", "sm", "text-red-600 dark:text-red-400")}>Delete</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          {e.forward.length > 0 && (
            <ul className="divide-y divide-border border-t border-border">
              {e.forward.map((f) => (
                <li key={f.id} className="px-5 py-2.5 font-mono text-[12px] text-muted-foreground">
                  {f.local}@{domain} → {f.remote}
                </li>
              ))}
            </ul>
          )}
          <form action={createMailboxAction} className="grid gap-3 border-t border-border p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <input type="hidden" name="packageId" value={id} />
            <input type="hidden" name="emailDomainId" value={e.domain?.id ?? domain} />
            <input type="hidden" name="domain" value={domain} />
            <label className="block text-[12px] font-medium text-muted-foreground">
              New mailbox
              <div className="mt-1 flex items-center gap-1.5">
                <input name="local" required placeholder="info" className={`${field} font-mono`} />
                <span className="shrink-0 font-mono text-[12px] text-muted-foreground">@{domain}</span>
              </div>
            </label>
            <label className="block text-[12px] font-medium text-muted-foreground">
              Password
              <input name="password" type="password" required minLength={10} autoComplete="new-password" placeholder="At least 10 characters" className={`${field} mt-1`} />
            </label>
            <button className={btn("primary")}>Create mailbox</button>
          </form>
        </Panel>
      ))}
      <p className="text-[12px] text-muted-foreground">Webmail: https://webmail.stackmail.com · IMAP/SMTP: imap.stackmail.com / smtp.stackmail.com</p>
    </div>
  );
}

/* -------------------------------- Settings -------------------------------- */

async function Settings({ id, name, enabled, typeRef }: { id: string; name: string; enabled: boolean; typeRef: number }) {
  const [php, forceSsl, types, wp, web] = await Promise.all([
    safe(() => api.getPhpVersion(id)),
    safe(() => api.getForceSsl(id)),
    safe(api.listPackageTypes),
    safe(() => api.hasWordpress(id)),
    safe(() => api.getWeb(id)),
  ]);
  const tempUrl = web.data?.info?.temporaryUrls?.[name];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="PHP version" description={`Currently ${phpLabel(php.data)}`}>
        <form action={setPhpVersionAction} className="flex gap-2">
          <input type="hidden" name="packageId" value={id} />
          <select name="version" defaultValue={php.data ?? "php82"} className={field}>
            {api.PHP_VERSIONS.map((v) => (
              <option key={v} value={v}>
                PHP {phpLabel(v)}
              </option>
            ))}
          </select>
          <button className={btn("secondary")}>Apply</button>
        </form>
      </Panel>

      <Panel title="Force HTTPS" description={forceSsl.data ? "Visitors are redirected to https://" : "Sites also load over plain http://"}>
        <form action={setForceSslAction}>
          <input type="hidden" name="packageId" value={id} />
          <input type="hidden" name="value" value={forceSsl.data ? "0" : "1"} />
          <button className={btn(forceSsl.data ? "secondary" : "primary")}>{forceSsl.data ? "Stop forcing HTTPS" : "Force HTTPS"}</button>
        </form>
      </Panel>

      <Panel title="WordPress" description={wp.data ? "Installed on this package." : "One-click install into the main site's web root."}>
        {wp.data ? (
          <div className="flex flex-wrap gap-2">
            <a href={`https://${name}/wp-admin/`} target="_blank" rel="noreferrer" className={btn("secondary", "sm")}>
              wp-admin <ExternalLink className="size-3.5" />
            </a>
            {tempUrl && (
              <a href={`https://${tempUrl}/wp-admin/install.php`} target="_blank" rel="noreferrer" className={btn("ghost", "sm")}>
                Setup via temporary URL <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        ) : (
          <form action={installWordpressAction}>
            <input type="hidden" name="packageId" value={id} />
            <input type="hidden" name="domain" value={name} />
            <SubmitButton pendingLabel="Installing…">Install WordPress</SubmitButton>
          </form>
        )}
      </Panel>

      <Panel title="Package type" description="Moves the package to another plan on 20i.">
        <form action={changeTypeAction} className="flex gap-2">
          <input type="hidden" name="packageId" value={id} />
          <select name="typeRef" defaultValue={typeRef} className={field}>
            {(types.data ?? []).map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <button className={btn("secondary")}>Change</button>
        </form>
      </Panel>

      <Panel title={enabled ? "Suspend package" : "Package suspended"} description={enabled ? "Takes the website and email offline until re-enabled." : "The website and email are offline."}>
        <form action={setEnabledAction}>
          <input type="hidden" name="packageId" value={id} />
          <input type="hidden" name="enabled" value={enabled ? "0" : "1"} />
          <button className={btn(enabled ? "danger" : "primary")}>{enabled ? "Suspend" : "Re-enable"}</button>
        </form>
      </Panel>

      <div className="lg:col-span-2">
        <Panel title="Delete package" description="Permanently removes the website files, databases and email at 20i. This cannot be undone.">
          <form action={deletePackageAction} className="flex flex-col gap-2 sm:flex-row">
            <input type="hidden" name="packageId" value={id} />
            <input type="hidden" name="expected" value={name} />
            <input name="confirm" required placeholder={`Type ${name} to confirm`} className={`${field} font-mono sm:max-w-sm`} />
            <button className={btn("danger")}>Delete permanently</button>
          </form>
        </Panel>
      </div>
    </div>
  );
}

/* ---------------------------------- Logs ---------------------------------- */

async function Logs({ id }: { id: string }) {
  const logs = await safe(() => api.getLogs(id));
  if (logs.error) return <Notice tone="danger" title="Couldn't load logs">{logs.error}</Notice>;
  return (
    <div className="space-y-6">
      {(["access_log", "error_log"] as const).map((k) => (
        <Panel key={k} title={k === "access_log" ? "Access log" : "Error log"} flush>
          <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap break-all p-5 font-mono text-[12px] leading-relaxed text-muted-foreground">
            {logs.data?.[k] || "Empty"}
          </pre>
        </Panel>
      ))}
    </div>
  );
}
