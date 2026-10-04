import type { Metadata } from "next";
import Link from "next/link";
import { addHostingToCartAction } from "@/lib/cart/actions";
import { hostingPackages, vpsPackages, wordpressPackages } from "@/lib/content/hosting";
import { planResources } from "@/lib/portal/data";
import { PageHeader, btn } from "@/components/dashboard/kit";
import { HostingTabs } from "@/components/portal/section-tabs";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Hosting packages" };

const pools = {
  shared: { label: "Web hosting", blurb: "For business websites and email. Managed servers, nothing to maintain.", list: hostingPackages },
  wordpress: { label: "WordPress", blurb: "WordPress kept updated, cached and backed up for you.", list: wordpressPackages },
  vps: { label: "VPS", blurb: "Dedicated resources and root access for custom applications.", list: vpsPackages },
} as const;

type Pool = keyof typeof pools;

export default async function HostingPackagesPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const pool: Pool = type === "vps" || type === "wordpress" ? type : "shared";
  const { list, blurb } = pools[pool];

  // Rows: every resource label that appears in any plan of this pool.
  const specs = list.map((p) => planResources(p));
  const labels = Array.from(new Set(specs.flatMap((s) => s.map((r) => r.label))));

  return (
    <>
      <PageHeader title="Hosting packages" description="All plans are billed yearly and include free SSL, daily backups and support." />
      <HostingTabs active="packages" />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-md border border-border bg-surface p-0.5">
          {(Object.keys(pools) as Pool[]).map((k) => (
            <Link
              key={k}
              href={k === "shared" ? "/portal/hosting/packages" : `/portal/hosting/packages?type=${k}`}
              className={cn(
                "rounded px-3 py-1.5 text-[13px] font-medium transition-colors",
                k === pool ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {pools[k].label}
            </Link>
          ))}
        </div>
        <p className="text-[13px] text-muted-foreground">{blurb}</p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-surface">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="w-[28%] px-5 py-5 align-bottom text-[12px] font-medium text-muted-foreground">Plan</th>
              {list.map((p) => (
                <th key={p.id} className={cn("px-5 py-5 align-top font-normal", p.highlighted && "bg-plum-600/[0.04]")}>
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-semibold text-foreground">{p.name}</span>
                    {p.highlighted && <span className="rounded bg-plum-600 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-white">Popular</span>}
                  </div>
                  <p className="mt-1 text-[12px] leading-snug text-muted-foreground">{p.tagline}</p>
                  <p className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-[22px] font-semibold tabular-nums tracking-tight text-foreground">${p.priceYearly}</span>
                    <span className="text-[12px] text-muted-foreground">/yr</span>
                    {p.wasYearly > p.priceYearly && <span className="text-[12px] text-muted-foreground line-through">${p.wasYearly}</span>}
                  </p>
                  <form action={addHostingToCartAction} className="mt-3">
                    <input type="hidden" name="pool" value={pool} />
                    <input type="hidden" name="ref" value={p.id} />
                    <button type="submit" className={btn(p.highlighted ? "primary" : "secondary", "sm", "w-full")}>
                      Add to cart
                    </button>
                  </form>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {labels.map((label) => (
              <tr key={label}>
                <td className="px-5 py-3 text-muted-foreground">{label}</td>
                {specs.map((s, i) => (
                  <td key={list[i].id} className={cn("px-5 py-3 font-medium tabular-nums text-foreground", list[i].highlighted && "bg-plum-600/[0.04]")}>
                    {s.find((r) => r.label === label)?.value ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="px-5 py-4 align-top text-muted-foreground">Highlights</td>
              {list.map((p) => (
                <td key={p.id} className={cn("px-5 py-4 align-top", p.highlighted && "bg-plum-600/[0.04]")}>
                  <p className="mb-2 text-[12px] font-medium text-foreground">{p.includesHeading}</p>
                  <ul className="space-y-1.5 text-[13px] text-muted-foreground">
                    {p.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[13px] text-muted-foreground">
        Not sure which plan fits?{" "}
        <Link href="/portal/support/new?subject=Help%20choosing%20a%20hosting%20plan" className="font-medium text-plum-700 hover:underline">
          Ask our team
        </Link>{" "}
        and we&apos;ll recommend one based on your site.
      </p>
    </>
  );
}
