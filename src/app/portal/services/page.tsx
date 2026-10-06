import type { Metadata } from "next";
import Link from "next/link";
import { Globe, Layers, LayoutTemplate, Server } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, listServices, serviceHref, servicePrice, serviceTitle, type ServiceRow, displayStatus } from "@/lib/portal/data";
import { formatDate, money } from "@/lib/format";
import { PageHeader, Panel, TabNav, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = { title: "My services" };

type Filter = "all" | "hosting" | "domains" | "website" | "other";

const empty: Record<Filter, Parameters<typeof EmptyState>[0]> = {
  all: {
    icon: Layers,
    title: "No services yet",
    description: "Hosting, domains and Baciid services you order appear here with their status, renewal dates and billing.",
    action: { label: "Explore hosting", href: "/portal/hosting/packages" },
    secondaryAction: { label: "Register a domain", href: "/portal/domains/register" },
  },
  hosting: {
    icon: Server,
    title: "No hosting plans",
    description: "A hosting plan gives your website fast storage, free SSL and daily backups. Plans are billed yearly.",
    action: { label: "Compare hosting plans", href: "/portal/hosting/packages" },
  },
  domains: {
    icon: Globe,
    title: "No domains yet",
    description: "Your domain is your address online. Search for one that fits your business and register it in minutes.",
    action: { label: "Find a domain", href: "/portal/domains/register" },
  },
  website: {
    icon: LayoutTemplate,
    title: "No website projects",
    description: "Website design, development and maintenance engagements with Baciid appear here once a project is active.",
    action: { label: "Request a quote", href: "/request-demo" },
    secondaryAction: { label: "View our services", href: "/portal/explore" },
  },
  other: {
    icon: Layers,
    title: "No other services",
    description: "Branding, ERP and consulting engagements are listed here while they are active.",
    action: { label: "Talk to our team", href: "/contact" },
  },
};

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const filter: Filter = (["hosting", "domains", "website", "other"].includes(type ?? "") ? type : "all") as Filter;

  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const all: ServiceRow[] = account ? await listServices(account.id) : [];
  const hosting = all.filter((s) => s.type === "HOSTING");
  const domains = all.filter((s) => s.type === "DOMAIN");

  const rows = filter === "hosting" ? hosting : filter === "domains" ? domains : filter === "all" ? all : [];

  return (
    <>
      <PageHeader
        title="My services"
        description="Everything on your account, with status, renewal dates and pricing."
        actions={
          <Link href="/portal/hosting/packages" className={btn("primary")}>
            Add a service
          </Link>
        }
      />

      <TabNav
        tabs={[
          { label: "All", href: "/portal/services", active: filter === "all", count: all.length },
          { label: "Hosting", href: "/portal/services?type=hosting", active: filter === "hosting", count: hosting.length },
          { label: "Domains", href: "/portal/services?type=domains", active: filter === "domains", count: domains.length },
          { label: "Website services", href: "/portal/services?type=website", active: filter === "website", count: 0 },
          { label: "Other", href: "/portal/services?type=other", active: filter === "other", count: 0 },
        ]}
      />

      {rows.length === 0 ? (
        <EmptyState {...empty[filter]} />
      ) : (
        <Panel flush>
          <Table>
            <THead>
              <tr>
                <Th>Service</Th>
                <Th>Status</Th>
                <Th className="hidden lg:table-cell">Started</Th>
                <Th className="hidden sm:table-cell">Renews</Th>
                <Th className="hidden md:table-cell text-right">Price</Th>
                <Th className="text-right">
                  <span className="sr-only">Manage</span>
                </Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((s) => {
                const t = serviceTitle(s);
                const p = servicePrice(s);
                return (
                  <tr key={s.id}>
                    <Td>
                      <span className="block truncate font-medium text-foreground">{t.name}</span>
                      <span className="block truncate text-[12px] text-muted-foreground">{t.detail}</span>
                    </Td>
                    <Td>
                      <StatusBadge {...displayStatus(s)} />
                      {s.cancelAtPeriodEnd && (
                        <span className="mt-0.5 block text-[12px] text-muted-foreground">Cancels {formatDate(s.renewsAt)}</span>
                      )}
                    </Td>
                    <Td className="hidden whitespace-nowrap text-muted-foreground lg:table-cell">{formatDate(s.startsAt)}</Td>
                    <Td className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">{formatDate(s.renewsAt)}</Td>
                    <Td className="hidden whitespace-nowrap text-right tabular-nums md:table-cell">
                      {money(p.minor, p.currency)}
                      <span className="text-muted-foreground">/{s.billingCycle === "MONTHLY" ? "mo" : "yr"}</span>
                    </Td>
                    <Td className="text-right">
                      <Link href={serviceHref(s)} className={btn("secondary", "sm")}>
                        Manage
                      </Link>
                    </Td>
                  </tr>
                );
              })}
            </TBody>
          </Table>
        </Panel>
      )}
    </>
  );
}
