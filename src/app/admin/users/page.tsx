import type { Metadata } from "next";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { PageHeading } from "@/components/dashboard/page-heading";
import { RoleControl } from "@/components/admin/role-control";

export const metadata: Metadata = { title: "Team & Roles" };

async function getUsers() {
  try {
    return await db.user.findMany({
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
  } catch {
    return [];
  }
}

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export default async function AdminUsersPage() {
  const session = await auth();
  const users = await getUsers();

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeading title="Team & Roles" description="Manage who can access the admin back office." />

      <div className="mb-6 rounded-xl border border-plum-600/25 bg-plum-600/5 px-4 py-3 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">Staff</span>, <span className="font-semibold text-foreground">Admin</span> and{" "}
        <span className="font-semibold text-foreground">Superadmin</span> can reach <code>/admin</code>. Only Superadmin can change roles.
        New team members register first, then you promote them here.
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-semibold">User</th>
              <th className="hidden px-5 py-3 font-semibold sm:table-cell">Joined</th>
              <th className="px-5 py-3 font-semibold">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => (
              <tr key={u.id} className="transition-colors hover:bg-surface-muted/50">
                <td className="px-5 py-4">
                  <p className="font-semibold text-foreground">{u.name || "—"}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </td>
                <td className="hidden px-5 py-4 text-muted-foreground sm:table-cell">{formatDate(u.createdAt)}</td>
                <td className="px-5 py-4">
                  <RoleControl userId={u.id} role={u.role} disabled={u.id === session?.user?.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
