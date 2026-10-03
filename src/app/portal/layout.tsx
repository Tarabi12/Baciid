import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { canAccessAdmin } from "@/lib/auth/roles";
import { DashboardShell, type DashboardNavItem } from "@/components/dashboard/dashboard-shell";

const nav: DashboardNavItem[] = [
  { label: "Dashboard", href: "/portal", icon: "dashboard" },
  { label: "My Services", href: "/portal/services", icon: "server" },
  { label: "Domains", href: "/portal/domains", icon: "globe" },
  { label: "Invoices", href: "/portal/invoices", icon: "invoice" },
  { label: "Support", href: "/portal/support", icon: "support" },
  { label: "Notifications", href: "/portal/notifications", icon: "bell" },
  { label: "Settings", href: "/portal/settings", icon: "settings" },
];

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <DashboardShell
      area="Client Portal"
      nav={nav}
      user={{ name: session.user.name, email: session.user.email ?? "", role: session.user.role }}
      switchTo={canAccessAdmin(session.user.role) ? { href: "/admin", label: "Admin panel" } : null}
    >
      {children}
    </DashboardShell>
  );
}
