import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { canAccessAdmin } from "@/lib/auth/roles";
import { services } from "@/lib/content/services";
import { DashboardShell, type NavSection, type MobileTab } from "@/components/dashboard/dashboard-shell";

// Private client area: keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

async function unreadCount(userId: string) {
  try {
    return await db.notification.count({ where: { read: false, account: { userId } } });
  } catch {
    return 0;
  }
}

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const unread = await unreadCount(session.user.id);

  const sections: NavSection[] = [
    {
      items: [
        { label: "Dashboard", href: "/portal", icon: "dashboard" },
        { label: "Websites", href: "/portal/websites", icon: "websites" },
      ],
    },
    {
      title: "Products",
      items: [
        {
          label: "Domains",
          icon: "globe",
          children: [
            { label: "My domains", href: "/portal/domains" },
            { label: "Register a domain", href: "/portal/domains/register" },
            { label: "Renewals", href: "/portal/domains/renewals" },
            { label: "DNS & nameservers", href: "/portal/domains/manage" },
          ],
        },
        {
          label: "Hosting",
          icon: "server",
          children: [
            { label: "Active hosting", href: "/portal/hosting" },
            { label: "Hosting packages", href: "/portal/hosting/packages" },
          ],
        },
        { label: "Email", href: "/portal/email", icon: "mail" },
        {
          label: "Security",
          icon: "security",
          children: [
            { label: "Malware protection", href: "/portal/security" },
            { label: "SSL certificates", href: "/portal/security/ssl" },
          ],
        },
      ],
    },
    {
      title: "Billing",
      items: [
        { label: "Invoices", href: "/portal/invoices", icon: "invoice" },
        { label: "Payments", href: "/portal/payments", icon: "billing" },
      ],
    },
    {
      title: "Help",
      items: [
        {
          label: "Support",
          icon: "support",
          children: [
            { label: "Tickets", href: "/portal/support" },
            { label: "Open a ticket", href: "/portal/support/new" },
          ],
        },
        { label: "Notifications", href: "/portal/notifications", icon: "bell", badge: unread || undefined },
      ],
    },
    {
      title: "Account",
      items: [
        {
          label: "Account",
          icon: "account",
          children: [
            { label: "Profile", href: "/portal/account" },
            { label: "Security", href: "/portal/account/security" },
            { label: "Preferences", href: "/portal/account/preferences" },
          ],
        },
      ],
    },
    {
      title: "Baciid",
      items: [
        {
          label: "Services",
          icon: "briefcase",
          children: [
            { label: "All services", href: "/portal/explore" },
            ...services.map((s) => ({ label: s.name, href: `/portal/explore/${s.slug}` })),
            { label: "Timesheet Accountant", href: "/portal/explore/timesheet-accountant" },
          ],
        },
      ],
    },
  ];

  const mobileTabs: MobileTab[] = [
    { label: "Home", href: "/portal", icon: "dashboard" },
    { label: "Websites", href: "/portal/websites", icon: "websites" },
    { label: "Domains", href: "/portal/domains", icon: "globe" },
    { label: "Billing", href: "/portal/invoices", icon: "invoice" },
  ];

  return (
    <DashboardShell
      area="Client portal"
      homeHref="/portal"
      sections={sections}
      user={{ name: session.user.name, email: session.user.email ?? "", role: session.user.role }}
      switchTo={canAccessAdmin(session.user.role) ? { href: "/admin", label: "Switch to admin" } : null}
      settingsHref="/portal/account"
      searchHref="/portal/search"
      searchPlaceholder="Search services, domains, invoices…"
      notificationsHref="/portal/notifications"
      unreadCount={unread}
      mobileTabs={mobileTabs}
    >
      {children}
    </DashboardShell>
  );
}
