import type { Metadata } from "next";
import Link from "next/link";
import { getBalance, getGlobalFtpAcl, getReseller, isConfigured, listDomains, listPackages, listPackageTypes, serverPublicIp } from "@/lib/twentyi/api";
import { enableFileAccessAction } from "@/lib/admin/infrastructure";
import { SubmitButton } from "@/components/admin/submit-button";
import { safe } from "@/lib/twentyi/safe";
import { provisioningQueue } from "@/lib/twentyi/queries";
import { db } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { DetailList, Notice, Panel, SummaryStrip, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Flash } from "@/components/admin/flash";

export const metadata: Metadata = { title: "Infrastructure" };
export const dynamic = "force-dynamic";

export default async function InfrastructureOverview({ searchParams }: { searchParams: Promise<{ flash?: string; ok?: string }> }) {
  const sp = await searchParams;

  if (!isConfigured()) {
    return (
      <Notice tone="warning" title="20i is not connected">
        Add TWENTYI_API_KEY (your 20i general API key) to the server&apos;s .env and restart the app.
      </Notice>
    );
  }

  const started = Date.now();
  const [reseller, balance, packages, types, domains, queue, events, ftpAcl, serverIp] = await Promise.all([
    safe(getReseller),
    safe(getBalance),
    safe(listPackages),
    safe(listPackageTypes),
    safe(listDomains),
    provisioningQueue(),
    db.providerEvent.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    safe(getGlobalFtpAcl),
    safe(serverPublicIp),
  ]);
  const fileAccess = Boolean(serverIp.data && ftpAcl.data?.includes(serverIp.data));
  const latency = Date.now() - started;
  const reachable = !reseller.error;
  const pk = packages.data ?? [];
  const enabled = pk.filter((p) => p.enabled).length;

  return (
    <div className="space-y-6">
      <Flash {...sp} />

      {!reachable && (
        <Notice tone="danger" title="Can't reach the 20i API">
          {reseller.error}
        </Notice>
      )}

      <SummaryStrip
        items={[
          {
            label: "Reseller balance",
            value: balance.data != null ? balance.data : "—",
            sub: "Top up at my.20i.com",
            tone: balance.data != null && Number(balance.data) <= 0 ? "warning" : "default",
          },
          { label: "Hosting packages", value: pk.length, sub: `${enabled} enabled · ${pk.length - enabled} suspended`, href: "/admin/infrastructure/packages" },
          {
            label: "Awaiting provisioning",
            value: queue.length,
            sub: queue.length ? "Paid hosting without a package" : "All caught up",
            tone: queue.length ? "warning" : "default",
            href: "/admin/infrastructure/provisioning",
          },
          { label: "Domains at 20i", value: domains.data?.length ?? "—", href: "/admin/infrastructure/domains" },
        ]}
      />

      {queue.length > 0 && (
        <Notice
          tone="warning"
          title={`${queue.length} paid hosting service${queue.length === 1 ? "" : "s"} waiting for a package`}
          action={
            <Link href="/admin/infrastructure/provisioning" className={btn("secondary", "sm")}>
              Provision now
            </Link>
          }
        >
          Customers can&apos;t use their hosting until a 20i package is created and linked to their service.
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Panel
          title="Recent activity"
          actions={
            <Link href="/admin/infrastructure/activity" className={btn("ghost", "sm")}>
              View all
            </Link>
          }
          flush
        >
          {events.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted-foreground">
              No actions yet. Everything done here (packages, DNS, email, suspensions) is recorded with who did it.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {events.map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-4 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-foreground">{e.message}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      {e.action}
                      {e.target ? ` · ${e.target}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={e.ok ? "succeeded" : "failed"} label={e.ok ? "OK" : "Failed"} />
                    <span className="text-[11px] text-muted-foreground">{timeAgo(e.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="Connection">
            <DetailList
              columns={1}
              items={[
                {
                  label: "API",
                  value: <StatusBadge status={reachable ? "active" : "failed"} label={reachable ? `Connected · ${latency} ms` : "Unreachable"} />,
                },
                { label: "Reseller ID", value: reseller.data?.id ?? "—" },
                { label: "Plan", value: reseller.data?.spec ?? "—" },
                { label: "Default location", value: reseller.data?.defaultLocation?.replace("dc_location-", "").toUpperCase() ?? "—" },
                { label: "Platforms", value: reseller.data?.platformTypes?.join(", ") ?? "—" },
              ]}
            />
            <a href="https://my.20i.com" target="_blank" rel="noreferrer" className={btn("secondary", "sm", "mt-4")}>
              Open my.20i.com
            </a>
          </Panel>

          <Panel
            title="File manager access"
            description="Customers' file manager reaches their hosting over FTP from this server."
            actions={<StatusBadge status={fileAccess ? "active" : "pending"} label={fileAccess ? "Enabled" : "Off"} />}
          >
            <p className="text-sm text-muted-foreground">
              20i only allows FTP from listed IP addresses. This server: <span className="font-mono text-foreground">{serverIp.data ?? "unknown"}</span>
            </p>
            {!fileAccess && (
              <form action={enableFileAccessAction} className="mt-3">
                <SubmitButton pendingLabel="Enabling…">Enable file manager</SubmitButton>
              </form>
            )}
          </Panel>

          <Panel title="Package types" flush>
            <ul className="divide-y divide-border">
              {(types.data ?? []).map((t) => (
                <li key={t.id} className="flex items-center justify-between px-5 py-2.5 text-sm">
                  <span className="text-foreground">{t.label}</span>
                  <span className="font-mono text-[12px] text-muted-foreground">{t.id}</span>
                </li>
              ))}
              {types.error && <li className="px-5 py-3 text-sm text-red-600 dark:text-red-400">{types.error}</li>}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
