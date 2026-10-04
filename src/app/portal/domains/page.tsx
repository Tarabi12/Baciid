import type { Metadata } from "next";
import Link from "next/link";
import { Globe } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { PageHeading } from "@/components/dashboard/page-heading";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";

export const metadata: Metadata = { title: "Domains" };

async function getDomains(userId: string) {
  try {
    const account = await db.customerAccount.findUnique({ where: { userId }, select: { id: true } });
    if (!account) return [];
    return await db.customerService.findMany({
      where: { accountId: account.id, type: "DOMAIN" },
      orderBy: { createdAt: "desc" },
      select: { id: true, label: true, status: true, renewsAt: true },
    });
  } catch {
    return [];
  }
}

function formatDate(d: Date | null) {
  if (!d) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export default async function PortalDomainsPage() {
  const session = await auth();
  const domains = session?.user ? await getDomains(session.user.id) : [];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading title="Domains" description="Your registered domains and their renewal dates." />

      {domains.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="No domains yet"
          description="Search for the perfect name and register your domain in a few steps."
          action={{ label: "Search & register a domain", href: "/cloud/domains" }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Domain</th>
                <th className="px-5 py-3.5 font-semibold">Renews</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold sr-only">DNS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {domains.map((d) => (
                <tr key={d.id} className="transition-colors hover:bg-surface-muted/40">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-plum-600/10 text-plum-700">
                        <Globe className="size-[18px]" strokeWidth={1.9} />
                      </span>
                      <span className="font-semibold text-foreground">{d.label.replace(/ \(domain\)$/, "")}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground">{formatDate(d.renewsAt)}</td>
                  <td className="px-5 py-4"><StatusBadge status={d.status} /></td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/portal/domains/${d.id}/dns`} className="text-sm font-semibold text-plum-700 hover:underline">
                      Manage DNS
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
