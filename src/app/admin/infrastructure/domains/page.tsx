import type { Metadata } from "next";
import Link from "next/link";
import { listDomains } from "@/lib/twentyi/api";
import { safe } from "@/lib/twentyi/safe";
import { customerName, domainServices } from "@/lib/twentyi/queries";
import { formatDate } from "@/lib/format";
import { Notice, Panel, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";

export const metadata: Metadata = { title: "Domains at 20i" };
export const dynamic = "force-dynamic";

export default async function InfraDomainsPage() {
  const [domains, sold] = await Promise.all([safe(listDomains), domainServices()]);
  const at20i = new Set((domains.data ?? []).map((d) => String(d.name).toLowerCase()));
  const toRegister = sold.filter((s) => !at20i.has(s.label.replace(/\s*\(domain\)\s*$/i, "").toLowerCase()));

  return (
    <div className="space-y-6">
      {toRegister.length > 0 && (
        <Panel
          title="Sold but not registered at 20i"
          description="Domains customers paid for that aren't in the 20i account yet. Register each one; it then moves to the list below."
          actions={
            <Link href="/admin/infrastructure/domains/register" className={btn("secondary", "sm")}>
              Register a domain
            </Link>
          }
          flush
        >
          <Table>
            <THead>
              <tr>
                <Th>Domain</Th>
                <Th>Customer</Th>
                <Th className="hidden sm:table-cell">Ordered</Th>
                <Th className="text-right">
                  <span className="sr-only">Register</span>
                </Th>
              </tr>
            </THead>
            <TBody>
              {toRegister.map((s) => (
                <tr key={s.id}>
                  <Td className="font-mono text-[13px] text-foreground">{s.label.replace(/\s*\(domain\)\s*$/i, "")}</Td>
                  <Td>
                    <Link href={`/admin/customers/${s.account.id}`} className="text-foreground hover:text-plum-600">
                      {customerName(s.account)}
                    </Link>
                  </Td>
                  <Td className="hidden text-muted-foreground sm:table-cell">{formatDate(s.createdAt)}</Td>
                  <Td className="text-right">
                    <Link href={`/admin/infrastructure/domains/register?service=${s.id}`} className={btn("primary", "sm")}>
                      Register
                    </Link>
                  </Td>
                </tr>
              ))}
            </TBody>
          </Table>
        </Panel>
      )}

      {domains.error ? (
        <Notice tone="danger" title="Couldn't load domains from 20i">
          {domains.error}
        </Notice>
      ) : (
        <Panel title="Domains in the 20i account" description={`${domains.data?.length ?? 0} domain${domains.data?.length === 1 ? "" : "s"}`} flush>
          {(domains.data ?? []).length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted-foreground">
              No domains are registered through 20i yet. Domains hosted on a package (like baciid.com) appear under Packages instead.
            </p>
          ) : (
            <Table>
              <THead>
                <tr>
                  <Th>Domain</Th>
                  <Th>Status</Th>
                  <Th className="hidden sm:table-cell">Expires</Th>
                </tr>
              </THead>
              <TBody>
                {(domains.data ?? []).map((d) => (
                  <tr key={String(d.id)}>
                    <Td className="font-mono text-[13px] text-foreground">{d.name}</Td>
                    <Td>
                      <StatusBadge status={d.enabled === false ? "suspended" : "active"} />
                    </Td>
                    <Td className="hidden text-muted-foreground sm:table-cell">{d.expiryDate ? formatDate(new Date(d.expiryDate)) : "—"}</Td>
                  </tr>
                ))}
              </TBody>
            </Table>
          )}
        </Panel>
      )}
    </div>
  );
}
