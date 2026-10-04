import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { auth } from "@/auth";
import { getOwnedService, planFor, planResources, servicePrice, serviceTitle } from "@/lib/portal/data";
import { renewServiceAction, requestPlanChangeAction, toggleAutoRenewAction, toggleCancelAction } from "@/lib/portal/service-actions";
import { hostingPackages, vpsPackages, wordpressPackages } from "@/lib/content/hosting";
import { formatDate, money, relativeDays } from "@/lib/format";
import { DetailList, Notice, Panel, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";

export const metadata: Metadata = { title: "Manage hosting" };

export default async function HostingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");
  const service = await getOwnedService(session.user.id, id, "HOSTING");
  if (!service) notFound();

  const t = serviceTitle(service);
  const plan = planFor(service);
  const price = servicePrice(service);
  const provisioned = Boolean(service.hostingProduct?.providerReference);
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
            <StatusBadge status={service.status} />
            <span>{t.detail}</span>
            {service.cancelAtPeriodEnd && <span className="text-amber-700 dark:text-amber-400">Cancels {formatDate(service.renewsAt)}</span>}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {provisioned ? (
            <Link href={`/portal/support/new?subject=${encodeURIComponent(`Control panel access: ${t.name}`)}`} className={btn("primary")}>
              Log in to control panel
            </Link>
          ) : (
            <button type="button" disabled className={btn("primary")} title="Available once your hosting is set up">
              Log in to control panel
            </button>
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
              {provisioned ? "Live usage figures are available in your control panel." : "Usage figures appear once the server is live."}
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
    </>
  );
}
