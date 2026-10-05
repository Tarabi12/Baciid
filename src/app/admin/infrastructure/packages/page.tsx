import type { Metadata } from "next";
import Link from "next/link";
import { Server } from "lucide-react";
import { listPackages } from "@/lib/twentyi/api";
import { safe } from "@/lib/twentyi/safe";
import { customerName, linkedServices } from "@/lib/twentyi/queries";
import { formatDate } from "@/lib/format";
import { Notice, Panel, Table, THead, TBody, Th, Td, TabNav, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Flash } from "@/components/admin/flash";

export const metadata: Metadata = { title: "Hosting packages" };
export const dynamic = "force-dynamic";

type Filter = "all" | "enabled" | "suspended" | "unlinked";

export default async function PackagesPage({ searchParams }: { searchParams: Promise<{ q?: string; f?: string; flash?: string; ok?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const filter: Filter = (["enabled", "suspended", "unlinked"].includes(sp.f ?? "") ? sp.f : "all") as Filter;

  const [packages, linked] = await Promise.all([safe(listPackages), linkedServices()]);
  const all = packages.data ?? [];

  const rows = all
    .filter((p) => !q || p.names.some((n) => n.toLowerCase().includes(q)) || String(p.id).includes(q))
    .filter((p) =>
      filter === "enabled" ? p.enabled : filter === "suspended" ? !p.enabled : filter === "unlinked" ? !linked.has(String(p.id)) : true,
    );

  const href = (f: Filter) => `/admin/infrastructure/packages?${new URLSearchParams({ ...(q ? { q } : {}), ...(f !== "all" ? { f } : {}) })}`;

  return (
    <div>
      <Flash flash={sp.flash} ok={sp.ok} />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form className="flex w-full max-w-sm gap-2">
          {filter !== "all" && <input type="hidden" name="f" value={filter} />}
          <input
            name="q"
            defaultValue={sp.q}
            placeholder="Search by domain or package ID"
            className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
          />
          <button className={btn("secondary")}>Search</button>
        </form>
        <Link href="/admin/infrastructure/packages/new" className={btn("primary")}>
          Create package
        </Link>
      </div>

      <TabNav
        tabs={[
          { label: "All", href: href("all"), active: filter === "all", count: all.length },
          { label: "Enabled", href: href("enabled"), active: filter === "enabled", count: all.filter((p) => p.enabled).length },
          { label: "Suspended", href: href("suspended"), active: filter === "suspended", count: all.filter((p) => !p.enabled).length },
          { label: "Not linked to a customer", href: href("unlinked"), active: filter === "unlinked", count: all.filter((p) => !linked.has(String(p.id))).length },
        ]}
      />

      {packages.error ? (
        <Notice tone="danger" title="Couldn't load packages from 20i">
          {packages.error}
        </Notice>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={Server}
          title={all.length === 0 ? "No hosting packages yet" : "No packages match"}
          description={all.length === 0 ? "Create a package for a customer's domain, or provision one from the queue of paid orders." : "Try another search or filter."}
          action={all.length === 0 ? { label: "Create package", href: "/admin/infrastructure/packages/new" } : undefined}
        />
      ) : (
        <Panel flush>
          <Table>
            <THead>
              <tr>
                <Th>Package</Th>
                <Th>Status</Th>
                <Th className="hidden md:table-cell">Type</Th>
                <Th className="hidden lg:table-cell">Customer</Th>
                <Th className="hidden sm:table-cell">Created</Th>
                <Th className="text-right">
                  <span className="sr-only">Manage</span>
                </Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((p) => {
                const svc = linked.get(String(p.id));
                return (
                  <tr key={p.id}>
                    <Td>
                      <Link href={`/admin/infrastructure/packages/${p.id}`} className="font-medium text-foreground hover:text-plum-600">
                        {p.name}
                      </Link>
                      <span className="block font-mono text-[11px] text-muted-foreground">
                        #{p.id}
                        {p.names.length > 1 ? ` · +${p.names.length - 1} domain${p.names.length > 2 ? "s" : ""}` : ""}
                      </span>
                    </Td>
                    <Td>
                      <StatusBadge status={p.enabled ? "active" : "suspended"} />
                    </Td>
                    <Td className="hidden text-muted-foreground md:table-cell">{p.packageTypeName}</Td>
                    <Td className="hidden lg:table-cell">
                      {svc ? (
                        <Link href={`/admin/customers/${svc.account.id}`} className="text-foreground hover:text-plum-600">
                          {customerName(svc.account)}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">Not linked</span>
                      )}
                    </Td>
                    <Td className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">{formatDate(new Date(p.created))}</Td>
                    <Td className="text-right">
                      <Link href={`/admin/infrastructure/packages/${p.id}`} className={btn("secondary", "sm")}>
                        Manage
                      </Link>
                    </Td>
                  </tr>
                );
              })}
            </TBody>
          </Table>
        </Panel>
      )}
    </div>
  );
}
