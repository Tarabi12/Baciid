import { TabNav } from "@/components/dashboard/kit";

/** Section-level tabs shared by the portal's product and billing areas. */

export function DomainsTabs({ active, counts }: { active: "list" | "register" | "renewals" | "manage"; counts?: { list?: number; renewals?: number } }) {
  return (
    <TabNav
      tabs={[
        { label: "My domains", href: "/portal/domains", active: active === "list", count: counts?.list },
        { label: "Register", href: "/portal/domains/register", active: active === "register" },
        { label: "Renewals", href: "/portal/domains/renewals", active: active === "renewals", count: counts?.renewals },
        { label: "DNS & nameservers", href: "/portal/domains/manage", active: active === "manage" },
      ]}
    />
  );
}

export function HostingTabs({ active, count }: { active: "list" | "packages"; count?: number }) {
  return (
    <TabNav
      tabs={[
        { label: "Active hosting", href: "/portal/hosting", active: active === "list", count },
        { label: "Hosting packages", href: "/portal/hosting/packages", active: active === "packages" },
      ]}
    />
  );
}

export function BillingTabs({ active }: { active: "invoices" | "payments" }) {
  return (
    <TabNav
      tabs={[
        { label: "Invoices", href: "/portal/invoices", active: active === "invoices" },
        { label: "Payments", href: "/portal/payments", active: active === "payments" },
      ]}
    />
  );
}

export function SupportTabs({ active, openCount }: { active: "open" | "history" | "new"; openCount?: number }) {
  return (
    <TabNav
      tabs={[
        { label: "Open tickets", href: "/portal/support", active: active === "open", count: openCount },
        { label: "History", href: "/portal/support?view=history", active: active === "history" },
        { label: "Open a ticket", href: "/portal/support/new", active: active === "new" },
      ]}
    />
  );
}
