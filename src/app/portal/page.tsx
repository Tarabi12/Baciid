import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ChevronRight, CreditCard, Globe, LifeBuoy, RefreshCw, Server } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, getOverview, invoiceState, serviceHref, servicePrice, serviceTitle, domainName, type ActivityItem, displayStatus } from "@/lib/portal/data";
import { money, formatDate, relativeDays, daysUntil, timeAgo } from "@/lib/format";
import { PageHeader, Panel, SummaryStrip, Notice, Table, THead, TBody, Th, Td, RowLink, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = { title: "Overview" };

const activityDot: Record<ActivityItem["kind"], string> = {
  order: "bg-foreground",
  payment: "bg-emerald-500",
  service: "bg-plum-600",
  invoice: "bg-amber-500",
  ticket: "bg-muted-foreground/60",
};

export default async function PortalOverview() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const data = account
    ? await getOverview(account.id)
    : { services: [], invoices: [], openTickets: [], activity: [] as ActivityItem[] };

  const active = data.services.filter((s) => s.status === "ACTIVE");
  const domains = data.services.filter((s) => s.type === "DOMAIN");
  const hosting = data.services.filter((s) => s.type === "HOSTING");
  const unpaid = data.invoices.filter((i) => ["unpaid", "overdue"].includes(invoiceState(i)));
  const overdue = unpaid.filter((i) => invoiceState(i) === "overdue");
  const due = unpaid.reduce((n, i) => n + i.amount, 0);
  const currency = unpaid[0]?.currency ?? "USD";
  const awaitingReply = data.openTickets.filter((t) => t.status === "PENDING");

  const renewals = active
    .filter((s) => s.renewsAt && !s.cancelAtPeriodEnd)
    .map((s) => ({ s, days: daysUntil(s.renewsAt)! }))
    .filter((r) => r.days <= 60)
    .sort((a, b) => a.days - b.days);
  const soon = renewals.filter((r) => r.days <= 30);

  const nextDomainExpiry = domains
    .filter((d) => d.renewsAt)
    .sort((a, b) => a.renewsAt!.getTime() - b.renewsAt!.getTime())[0];

  const displayName = account?.company?.name || account?.user.name || session?.user?.name || "Your account";
  const since = account ? new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(account.createdAt) : null;

  // Contextual recommendations based on what the customer already has.
  const recommendations: { title: string; body: string; href: string; cta: string }[] = [];
  if (hosting.length === 0 && domains.length > 0) {
    recommendations.push({
      title: `Put ${domainName(domains[0])} online`,
      body: "Add hosting to publish a website and email on the domain you already own.",
      href: "/portal/hosting/packages",
      cta: "Compare hosting",
    });
  } else if (hosting.length === 0) {
    recommendations.push({
      title: "Host your website",
      body: "Shared hosting with free SSL and daily backups, billed yearly.",
      href: "/portal/hosting/packages",
      cta: "Compare hosting",
    });
  }
  if (hosting.length > 0 && domains.length === 0) {
    recommendations.push({
      title: "Connect a domain",
      body: "Give your hosting a professional address customers can remember.",
      href: "/portal/domains/register",
      cta: "Find a domain",
    });
  }
  if (!domains.some((d) => domainName(d).endsWith(".so"))) {
    recommendations.push({
      title: "Secure your .so name",
      body: "Protect your brand in Somalia before someone else registers it.",
      href: "/portal/domains/register",
      cta: "Search .so",
    });
  }
  recommendations.push({
    title: "Brand and media services",
    body: "Identity, content and marketing materials from the Baciid team.",
    href: "/portal/explore/branding",
    cta: "Learn more",
  });

  return (
    <>
      <PageHeader
        title="Overview"
        description={since ? `${displayName} · Customer since ${since}` : displayName}
        actions={
          <>
            <Link href="/portal/hosting/packages" className={btn("secondary")}>
              Order hosting
            </Link>
            <Link href="/portal/domains/register" className={btn("primary")}>
              Register a domain
            </Link>
          </>
        }
      />

      {/* What needs attention */}
      <div className="mb-6 space-y-2">
        {overdue.length > 0 ? (
          <Notice
            tone="danger"
            title={`${overdue.length} overdue invoice${overdue.length > 1 ? "s" : ""}`}
            action={<Link href={overdue.length === 1 ? `/portal/invoices/${overdue[0].id}` : "/portal/invoices?status=overdue"} className={btn("secondary", "sm")}>Pay now</Link>}
          >
            Services may be suspended if payment is not received.
          </Notice>
        ) : unpaid.length > 0 ? (
          <Notice
            tone="warning"
            title={`${money(due, currency)} awaiting payment`}
            action={<Link href={unpaid.length === 1 ? `/portal/invoices/${unpaid[0].id}` : "/portal/invoices?status=unpaid"} className={btn("secondary", "sm")}>View {unpaid.length === 1 ? "invoice" : "invoices"}</Link>}
          >
            {unpaid.length} unpaid invoice{unpaid.length > 1 ? "s" : ""} · next due {formatDate(unpaid[0].dueAt)}
          </Notice>
        ) : null}
        {soon.slice(0, 2).map(({ s, days }) => (
          <Notice
            key={s.id}
            tone={days <= 7 ? "danger" : "warning"}
            title={`${serviceTitle(s).name} renews ${relativeDays(s.renewsAt)}`}
            action={<Link href={serviceHref(s)} className={btn("secondary", "sm")}>Review</Link>}
          >
            {s.autoRenew ? "Auto-renew is on. " : "Auto-renew is off — renew to avoid interruption. "}
            Renewal date {formatDate(s.renewsAt)}.
          </Notice>
        ))}
        {awaitingReply.length > 0 && (
          <Notice
            tone="info"
            title={`${awaitingReply.length} support ticket${awaitingReply.length > 1 ? "s" : ""} awaiting your reply`}
            action={<Link href={`/portal/support/${awaitingReply[0].id}`} className={btn("secondary", "sm")}>Reply</Link>}
          >
            {awaitingReply[0].subject}
          </Notice>
        )}
        {overdue.length === 0 && unpaid.length === 0 && soon.length === 0 && awaitingReply.length === 0 && (
          <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted-foreground">
            <CheckCircle2 className="size-4 text-emerald-500" />
            Nothing needs your attention right now.
          </div>
        )}
      </div>

      <SummaryStrip
        items={[
          {
            label: "Active services",
            value: active.length,
            sub: `${hosting.length} hosting · ${domains.length} domain${domains.length === 1 ? "" : "s"}`,
            href: "/portal/services",
          },
          {
            label: "Domains",
            value: domains.length,
            sub: nextDomainExpiry ? `Next expiry ${formatDate(nextDomainExpiry.renewsAt)}` : "None registered",
            href: "/portal/domains",
          },
          {
            label: "Balance due",
            value: money(due, currency),
            sub: unpaid.length ? `${unpaid.length} unpaid invoice${unpaid.length > 1 ? "s" : ""}` : "All invoices paid",
            href: "/portal/invoices?status=unpaid",
            tone: overdue.length ? "danger" : "default",
          },
          {
            label: "Open tickets",
            value: data.openTickets.length,
            sub: awaitingReply.length ? `${awaitingReply.length} awaiting your reply` : "No replies needed",
            href: "/portal/support",
          },
        ]}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel
          title="Services"
          className="lg:col-span-2"
          flush
          actions={data.services.length > 0 ? <Link href="/portal/services" className="text-[13px] font-medium text-plum-700 hover:underline">View all</Link> : undefined}
        >
          {data.services.length === 0 ? (
            <EmptyState
              bare
              icon={Server}
              title="No active services yet"
              description="Your hosting, domains and other services will appear here with their status, renewal dates and billing in one place."
              action={{ label: "Explore hosting", href: "/portal/hosting/packages" }}
              secondaryAction={{ label: "Register a domain", href: "/portal/domains/register" }}
            />
          ) : (
            <Table>
              <THead>
                <tr>
                  <Th>Service</Th>
                  <Th>Status</Th>
                  <Th className="hidden sm:table-cell">Renews</Th>
                  <Th className="hidden md:table-cell text-right">Price</Th>
                  <Th className="w-8" />
                </tr>
              </THead>
              <TBody>
                {data.services.slice(0, 6).map((s) => {
                  const t = serviceTitle(s);
                  const p = servicePrice(s);
                  return (
                    <tr key={s.id}>
                      <Td>
                        <Link href={serviceHref(s)} className="block min-w-0">
                          <span className="block truncate font-medium text-foreground hover:text-plum-700">{t.name}</span>
                          <span className="block truncate text-[12px] text-muted-foreground">{t.detail}</span>
                        </Link>
                      </Td>
                      <Td><StatusBadge {...displayStatus(s)} /></Td>
                      <Td className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">{formatDate(s.renewsAt)}</Td>
                      <Td className="hidden whitespace-nowrap text-right tabular-nums text-foreground md:table-cell">
                        {money(p.minor, p.currency)}
                        <span className="text-muted-foreground">/{s.billingCycle === "MONTHLY" ? "mo" : "yr"}</span>
                      </Td>
                      <Td className="pr-4">
                        <Link href={serviceHref(s)} aria-label={`Manage ${t.name}`} className="text-muted-foreground hover:text-foreground">
                          <ChevronRight className="size-4" />
                        </Link>
                      </Td>
                    </tr>
                  );
                })}
              </TBody>
            </Table>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="Upcoming renewals" description="Next 60 days" flush>
            {renewals.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted-foreground">No renewals in the next 60 days.</p>
            ) : (
              <div className="divide-y divide-border">
                {renewals.slice(0, 5).map(({ s, days }) => (
                  <RowLink
                    key={s.id}
                    href={serviceHref(s)}
                    title={serviceTitle(s).name}
                    meta={`Renews ${formatDate(s.renewsAt)}`}
                    trailing={<span className={days <= 14 ? "font-medium text-amber-600 dark:text-amber-400" : ""}>{relativeDays(s.renewsAt)}</span>}
                  />
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Quick actions" flush>
            <div className="divide-y divide-border">
              {[
                { label: "Register a domain", href: "/portal/domains/register", icon: Globe },
                { label: "Order hosting", href: "/portal/hosting/packages", icon: Server },
                { label: "Renew a service", href: "/portal/domains/renewals", icon: RefreshCw },
                { label: "Pay an invoice", href: "/portal/invoices?status=unpaid", icon: CreditCard },
                { label: "Open a support ticket", href: "/portal/support/new", icon: LifeBuoy },
              ].map((a) => (
                <RowLink
                  key={a.label}
                  href={a.href}
                  leading={<a.icon className="size-4 text-muted-foreground" strokeWidth={1.8} />}
                  title={a.label}
                  trailing={<ChevronRight className="size-4" />}
                />
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Recent activity" className="lg:col-span-2" flush>
          {data.activity.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted-foreground">
              Orders, payments, renewals and support updates will be listed here as they happen.
            </p>
          ) : (
            <ol className="divide-y divide-border">
              {data.activity.map((a, i) => {
                const row = (
                  <div className="flex items-center gap-3 px-5 py-3">
                    <span className={`size-2 shrink-0 rounded-full ${activityDot[a.kind]}`} aria-hidden />
                    <p className="min-w-0 flex-1 truncate text-sm text-foreground">{a.text}</p>
                    <time className="shrink-0 text-[12px] tabular-nums text-muted-foreground" dateTime={a.at.toISOString()}>
                      {timeAgo(a.at)}
                    </time>
                  </div>
                );
                return (
                  <li key={i}>
                    {a.href ? (
                      <Link href={a.href} className="block transition-colors hover:bg-surface-muted/50">
                        {row}
                      </Link>
                    ) : (
                      row
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </Panel>

        <Panel title="Recommended for you" flush>
          <div className="divide-y divide-border">
            {recommendations.slice(0, 3).map((r) => (
              <div key={r.title} className="px-5 py-4">
                <p className="text-sm font-medium text-foreground">{r.title}</p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{r.body}</p>
                <Link href={r.href} className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-plum-700 hover:underline">
                  {r.cta} <ChevronRight className="size-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
