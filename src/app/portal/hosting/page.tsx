import type { Metadata } from "next";
import Link from "next/link";
import { Server } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, listServices, planFor, planResources, servicePrice, serviceTitle, displayStatus } from "@/lib/portal/data";
import { formatDate, money, relativeDays } from "@/lib/format";
import { PageHeader, Panel, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { HostingTabs } from "@/components/portal/section-tabs";

export const metadata: Metadata = { title: "Hosting" };

export default async function HostingListPage() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const plans = account ? await listServices(account.id, { type: "HOSTING" }) : [];

  return (
    <>
      <PageHeader
        title="Hosting"
        description="Your hosting plans, their resources and renewal dates."
        actions={
          <Link href="/portal/hosting/packages" className={btn("primary")}>
            Order hosting
          </Link>
        }
      />
      <HostingTabs active="list" count={plans.length} />

      {plans.length === 0 ? (
        <EmptyState
          icon={Server}
          title="No hosting on your account"
          description="Hosting is where your website and business email live. Every plan includes free SSL, daily backups and support from our team."
          action={{ label: "Compare hosting plans", href: "/portal/hosting/packages" }}
          secondaryAction={{ label: "Talk to sales", href: "/contact" }}
        />
      ) : (
        <div className="space-y-4">
          {plans.map((s) => {
            const t = serviceTitle(s);
            const plan = planFor(s);
            const p = servicePrice(s);
            return (
              <Panel key={s.id} flush>
                <div className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Link href={`/portal/hosting/${s.id}`} className="truncate text-[15px] font-semibold text-foreground hover:text-plum-700">
                        {t.name}
                      </Link>
                      <StatusBadge {...displayStatus(s)} />
                    </div>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">{t.detail}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/portal/hosting/${s.id}`} className={btn("primary", "sm")}>
                      Manage
                    </Link>
                  </div>
                </div>
                <dl className="grid grid-cols-2 border-t border-border text-sm sm:grid-cols-4">
                  {[
                    { label: "Websites", value: plan ? String(plan.websites) : "—" },
                    { label: "Storage", value: (plan && planResources(plan).find((r) => r.label === "Storage")?.value) || "—" },
                    { label: "Renews", value: s.renewsAt ? `${formatDate(s.renewsAt)}` : "—", sub: s.renewsAt ? relativeDays(s.renewsAt) : undefined },
                    { label: "Price", value: `${money(p.minor, p.currency)}/yr` },
                  ].map((it, i) => (
                    <div key={it.label} className={`px-5 py-3 ${i > 0 ? "sm:border-l sm:border-border" : ""} ${i % 2 === 1 ? "border-l border-border" : ""} ${i >= 2 ? "border-t border-border sm:border-t-0" : ""}`}>
                      <dt className="text-[12px] text-muted-foreground">{it.label}</dt>
                      <dd className="mt-0.5 font-medium tabular-nums text-foreground">{it.value}</dd>
                      {it.sub && <dd className="text-[12px] text-muted-foreground">{it.sub}</dd>}
                    </div>
                  ))}
                </dl>
              </Panel>
            );
          })}
        </div>
      )}
    </>
  );
}
