import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { canAccessAdmin, isSuperAdmin } from "@/lib/auth/roles";
import { DashboardShell, type DashboardNavItem } from "@/components/dashboard/dashboard-shell";

const baseNav: DashboardNavItem[] = [
  { label: "Overview", href: "/admin", icon: "dashboard" },
  { label: "Customers", href: "/admin/customers", icon: "users" },
  { label: "Orders", href: "/admin/orders", icon: "orders" },
  { label: "Invoices", href: "/admin/invoices", icon: "invoice" },
  { label: "Support", href: "/admin/support", icon: "support" },
  { label: "Catalogue", href: "/admin/catalogue", icon: "catalogue" },
  { label: "Content", href: "/admin/content", icon: "content" },
];

const superNav: DashboardNavItem = { label: "Team & Roles", href: "/admin/users", icon: "shield" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) {
    redirect("/login");
  }

  const nav = isSuperAdmin(session.user.role) ? [...baseNav, superNav] : baseNav;

  return (
    <DashboardShell
      area="Administration"
      nav={nav}
      user={{ name: session.user.name, email: session.user.email ?? "", role: session.user.role }}
      switchTo={{ href: "/portal", label: "Client portal" }}
    >
      {children}
    </DashboardShell>
  );
}
