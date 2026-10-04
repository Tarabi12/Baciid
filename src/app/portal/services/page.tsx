import type { Metadata } from "next";
import { Server, Globe } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { PageHeading } from "@/components/dashboard/page-heading";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";

export const metadata: Metadata = { title: "My Services" };

async function getServices(userId: string) {
  try {
    const account = await db.customerAccount.findUnique({ where: { userId }, select: { id: true } });
    if (!account) return [];
    return await db.customerService.findMany({
      where: { accountId: account.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, type: true, label: true, status: true, billingCycle: true, renewsAt: true },
    });
  } catch {
    return [];
  }
}

function formatDate(d: Date | null) {
  if (!d) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export default async function ServicesPage() {
  const session = await auth();
  const services = session?.user ? await getServices(session.user.id) : [];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading title="My Services" description="Your hosting and domain services and their renewal dates." />

      {services.length === 0 ? (
        <EmptyState
          icon={Server}
          title="No services yet"
          description="Browse our hosting plans and domains to get your business online."
          action={{ label: "Browse hosting & domains", href: "/cloud/hosting" }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Service</th>
                <th className="px-5 py-3.5 font-semibold">Billing</th>
                <th className="px-5 py-3.5 font-semibold">Renews</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {services.map((s) => {
                const Icon = s.type === "DOMAIN" ? Globe : Server;
                return (
                  <tr key={s.id} className="transition-colors hover:bg-surface-muted/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex size-9 items-center justify-center rounded-lg bg-plum-600/10 text-plum-700">
                          <Icon className="size-[18px]" strokeWidth={1.9} />
                        </span>
                        <span className="font-semibold text-foreground">{s.label}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 capitalize text-muted-foreground">{s.billingCycle.toLowerCase()}</td>
                    <td className="px-5 py-4 text-muted-foreground">{formatDate(s.renewsAt)}</td>
                    <td className="px-5 py-4"><StatusBadge status={s.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
