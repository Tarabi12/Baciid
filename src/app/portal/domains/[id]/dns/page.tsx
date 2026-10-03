import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getDnsRecords } from "@/lib/services/domains";
import type { DnsRecord } from "@/lib/services/reseller";

export const metadata: Metadata = { title: "DNS records" };

function domainFromLabel(label: string) {
  return label.replace(/ \(domain\)$/, "").trim();
}

export default async function DnsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const service = await db.customerService.findFirst({
    where: { id, type: "DOMAIN", account: { userId: session.user.id } },
    select: { id: true, label: true },
  });
  if (!service) notFound();

  const domain = domainFromLabel(service.label);
  let records: DnsRecord[] = [];
  let error: string | null = null;
  try {
    records = await getDnsRecords(domain);
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/portal/domains" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to domains
      </Link>

      <h1 className="font-display text-2xl font-bold text-foreground">DNS records</h1>
      <p className="mt-1 text-muted-foreground">{domain}</p>

      {error ? (
        <div className="mt-6 rounded-2xl border border-amber-500/25 bg-amber-500/8 p-6 text-sm text-amber-700 dark:text-amber-400">
          DNS management connects to the reseller API. {error}
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Value</th>
                <th className="px-5 py-3 font-semibold">TTL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-3 font-semibold text-foreground">{r.type}</td>
                  <td className="px-5 py-3 text-muted-foreground">{r.name}</td>
                  <td className="px-5 py-3 font-mono text-xs text-foreground">
                    {r.priority != null ? `${r.priority} ` : ""}{r.value}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{r.ttl}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        Records shown are provided by the reseller network. Editing is enabled once the reseller API is connected.
      </p>
    </div>
  );
}
