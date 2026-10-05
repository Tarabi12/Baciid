import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { customerName, linkedServices, provisioningQueue } from "@/lib/twentyi/queries";
import { formatDate, timeAgo } from "@/lib/format";
import { Panel, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Flash } from "@/components/admin/flash";

export const metadata: Metadata = { title: "Provisioning" };
export const dynamic = "force-dynamic";

export default async function ProvisioningPage({ searchParams }: { searchParams: Promise<{ flash?: string; ok?: string }> }) {
  const sp = await searchParams;
  const [queue, linked] = await Promise.all([provisioningQueue(), linkedServices()]);
  const done = Array.from(linked.entries());

  return (
    <div className="space-y-6">
      <Flash {...sp} />

      {queue.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="Nothing waiting"
          description="When a customer's hosting order is paid, it appears here until a 20i package is created and linked."
        />
      ) : (
        <Panel title="Waiting for a package" description="Paid hosting services. Provisioning creates the package on 20i and notifies the customer." flush>
          <Table>
            <THead>
              <tr>
                <Th>Customer</Th>
                <Th>Service</Th>
                <Th className="hidden md:table-cell">Waiting</Th>
                <Th className="text-right">
                  <span className="sr-only">Provision</span>
                </Th>
              </tr>
            </THead>
            <TBody>
              {queue.map((s) => (
                <tr key={s.id}>
                  <Td>
                    <Link href={`/admin/customers/${s.account.id}`} className="font-medium text-foreground hover:text-plum-600">
                      {customerName(s.account)}
                    </Link>
                    <span className="block text-[12px] text-muted-foreground">{s.account.user.email}</span>
                  </Td>
                  <Td>
                    <span className="block text-foreground">{s.label}</span>
                    <StatusBadge status={s.status} />
                  </Td>
                  <Td className="hidden whitespace-nowrap text-muted-foreground md:table-cell">{timeAgo(s.createdAt)}</Td>
                  <Td className="text-right">
                    <Link href={`/admin/infrastructure/packages/new?service=${s.id}`} className={btn("primary", "sm")}>
                      Provision
                    </Link>
                  </Td>
                </tr>
              ))}
            </TBody>
          </Table>
        </Panel>
      )}

      {done.length > 0 && (
        <Panel title="Linked services" description="Customer hosting that is connected to a 20i package." flush>
          <Table>
            <THead>
              <tr>
                <Th>Customer</Th>
                <Th>Domain</Th>
                <Th className="hidden md:table-cell">Since</Th>
                <Th className="text-right">
                  <span className="sr-only">Package</span>
                </Th>
              </tr>
            </THead>
            <TBody>
              {done.map(([pkgId, s]) => (
                <tr key={s.id}>
                  <Td className="text-foreground">{customerName(s.account)}</Td>
                  <Td className="font-mono text-[13px] text-foreground">{s.hostingProduct?.primaryDomain ?? "—"}</Td>
                  <Td className="hidden text-muted-foreground md:table-cell">{formatDate(s.createdAt)}</Td>
                  <Td className="text-right">
                    <Link href={`/admin/infrastructure/packages/${pkgId}`} className={btn("secondary", "sm")}>
                      #{pkgId}
                    </Link>
                  </Td>
                </tr>
              ))}
            </TBody>
          </Table>
        </Panel>
      )}
    </div>
  );
}
