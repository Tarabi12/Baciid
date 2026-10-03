import type { Metadata } from "next";
import Link from "next/link";
import { Globe, ArrowRight } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { PageHeading } from "@/components/dashboard/page-heading";

export const metadata: Metadata = { title: "Domains" };

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  PENDING: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  SUSPENDED: "bg-red-500/12 text-red-600 dark:text-red-400",
  EXPIRED: "bg-red-500/12 text-red-600 dark:text-red-400",
  CANCELLED: "bg-slate-500/12 text-muted-foreground",
};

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
        <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-10 text-center">
          <p className="text-sm text-muted-foreground">You don&apos;t have any domains yet.</p>
          <Link href="/cloud/domains" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
            Search &amp; register a domain <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Domain</th>
                <th className="px-5 py-3 font-semibold">Renews</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold sr-only">DNS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {domains.map((d) => (
                <tr key={d.id} className="transition-colors hover:bg-surface-muted/50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-plum-600/10 text-plum-700">
                        <Globe className="size-[18px]" strokeWidth={1.9} />
                      </span>
                      <span className="font-semibold text-foreground">{d.label.replace(/ \(domain\)$/, "")}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground">{formatDate(d.renewsAt)}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[d.status] ?? "bg-surface-muted text-muted-foreground"}`}>
                      {d.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/portal/domains/${d.id}/dns`} className="text-sm font-semibold text-plum-700 hover:underline">
                      DNS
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
