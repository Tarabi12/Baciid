import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getOwnedService, domainName } from "@/lib/portal/data";
import { getDnsRecords } from "@/lib/services/domains";
import type { DnsRecord } from "@/lib/services/reseller";
import { Notice, Panel, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = { title: "DNS records" };

const typeHelp: Record<string, string> = {
  A: "Points a name to an IPv4 address",
  AAAA: "Points a name to an IPv6 address",
  CNAME: "Alias of another hostname",
  MX: "Mail server for this domain",
  TXT: "Verification and email security (SPF, DKIM)",
  NS: "Nameserver delegation",
};

export default async function DnsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");
  const service = await getOwnedService(session.user.id, id, "DOMAIN");
  if (!service) notFound();

  const domain = domainName(service);
  let records: DnsRecord[] = [];
  let error: string | null = null;
  try {
    records = await getDnsRecords(domain);
  } catch (e) {
    error = (e as Error).message;
  }

  const types = Array.from(new Set(records.map((r) => r.type)));

  return (
    <div className="space-y-6">
      {error ? (
        <Notice
          tone="warning"
          title="DNS records couldn't be loaded"
          action={
            <Link href={`/portal/support/new?subject=${encodeURIComponent(`DNS change: ${domain}`)}`} className={btn("secondary", "sm")}>
              Request a change
            </Link>
          }
        >
          We couldn&apos;t reach the registry for {domain} right now. You can still ask our team to update records for you.
        </Notice>
      ) : records.length === 0 ? (
        <EmptyState
          title="No DNS records yet"
          description={`Records tell the internet where to find the website and email for ${domain}. They are created when hosting or email is connected, or you can ask us to add them.`}
          action={{ label: "Request a DNS change", href: `/portal/support/new?subject=${encodeURIComponent(`DNS change: ${domain}`)}` }}
        />
      ) : (
        <Panel
          title="DNS records"
          description={`${records.length} record${records.length === 1 ? "" : "s"} · ${types.join(", ")}`}
          actions={
            <Link href={`/portal/support/new?subject=${encodeURIComponent(`DNS change: ${domain}`)}`} className={btn("secondary", "sm")}>
              Request a change
            </Link>
          }
          flush
        >
          <Table>
            <THead>
              <tr>
                <Th>Type</Th>
                <Th>Name</Th>
                <Th>Value</Th>
                <Th className="hidden text-right sm:table-cell">TTL</Th>
              </tr>
            </THead>
            <TBody>
              {records.map((r) => (
                <tr key={r.id}>
                  <Td>
                    <span className="inline-flex min-w-12 justify-center rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[12px] font-medium text-foreground" title={typeHelp[r.type]}>
                      {r.type}
                    </span>
                  </Td>
                  <Td className="font-mono text-[13px] text-foreground">{r.name}</Td>
                  <Td className="max-w-[320px] break-all font-mono text-[12px] text-muted-foreground">
                    {r.priority != null ? <span className="mr-1.5 text-foreground">{r.priority}</span> : null}
                    {r.value}
                  </Td>
                  <Td className="hidden text-right tabular-nums text-muted-foreground sm:table-cell">{r.ttl}</Td>
                </tr>
              ))}
            </TBody>
          </Table>
        </Panel>
      )}

      <Panel title="Record types">
        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {Object.entries(typeHelp).map(([t, help]) => (
            <div key={t} className="flex gap-3 text-sm">
              <dt className="w-14 shrink-0 font-mono text-[12px] font-medium text-foreground">{t}</dt>
              <dd className="text-muted-foreground">{help}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[12px] text-muted-foreground">
          Changes are applied by our team and usually take effect within a few hours. Global propagation can take up to 24 hours.
        </p>
      </Panel>
    </div>
  );
}
