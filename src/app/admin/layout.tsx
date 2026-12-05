import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { canAccessAdmin, isSuperAdmin } from "@/lib/auth/roles";
import { DashboardShell, type NavSection } from "@/components/dashboard/dashboard-shell";
import { db } from "@/lib/db";

// Back office: keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) {
    redirect("/login");
  }

  const superAdmin = isSuperAdmin(session.user.role);
  // New website form submissions, shown as a badge on Inquiries.
  const newInquiries = await db.contactInquiry.count({ where: { status: "NEW" } }).catch(() => 0);

  const sections: NavSection[] = [
    {
      items: [{ label: "Overview", href: "/admin", icon: "dashboard" }],
    },
    {
      title: "Customers",
      items: [
        { label: "Customers", href: "/admin/customers", icon: "users" },
        { label: "Inquiries", href: "/admin/inquiries", icon: "inbox", badge: newInquiries || undefined },
        { label: "Support", href: "/admin/support", icon: "support" },
      ],
    },
    {
      title: "Sales",
      items: [
        { label: "Orders", href: "/admin/orders", icon: "orders" },
        { label: "Invoices", href: "/admin/invoices", icon: "invoice" },
        { label: "Catalogue", href: "/admin/catalogue", icon: "catalogue" },
      ],
    },
    {
      title: "Website",
      items: [
        { label: "Traffic", href: "/admin/traffic", icon: "chart" },
        { label: "Blog", href: "/admin/blog", icon: "content" },
        { label: "Content", href: "/admin/content", icon: "websites" },
        { label: "Subscribers", href: "/admin/subscribers", icon: "mail" },
        { label: "Site settings", href: "/admin/settings", icon: "settings" },
      ],
    },
    {
      title: "System",
      items: [
        { label: "Infrastructure", href: "/admin/infrastructure", icon: "server" },
        { label: "Integrations", href: "/admin/integrations", icon: "plug" },
        ...(superAdmin ? [{ label: "Team & roles", href: "/admin/users", icon: "shield" as const }] : []),
      ],
    },
  ];

  return (
    <DashboardShell
      area="Administration"
      homeHref="/admin"
      sections={sections}
      user={{ name: session.user.name, email: session.user.email ?? "", role: session.user.role }}
      switchTo={{ href: "/portal", label: "Client portal" }}
      settingsHref="/portal/account"
      searchHref={null}
      notificationsHref={null}
    >
      {children}
    </DashboardShell>
  );
}
