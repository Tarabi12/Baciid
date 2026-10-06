import type { Metadata } from "next";
import { listPackageTypes } from "@/lib/twentyi/api";
import { safe } from "@/lib/twentyi/safe";
import { CATALOGUE, getPlanMap } from "@/lib/twentyi/plan-map";
import { savePlanMapAction } from "@/lib/admin/infrastructure";
import { Notice, Panel, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { Flash } from "@/components/admin/flash";

export const metadata: Metadata = { title: "Plan mapping" };
export const dynamic = "force-dynamic";

export default async function PlanMappingPage({ searchParams }: { searchParams: Promise<{ flash?: string; ok?: string }> }) {
  const sp = await searchParams;
  const [types, map] = await Promise.all([safe(listPackageTypes), getPlanMap()]);
  const options = types.data ?? [];
  const mapped = Object.keys(map).length;
  const total = CATALOGUE.reduce((n, g) => n + g.plans.length, 0);

  return (
    <div className="space-y-6">
      <Flash {...sp} />

      <Notice tone={mapped === total ? "success" : "info"} title={`${mapped} of ${total} plans mapped`}>
        Choose the 20i package type each Baciid plan is created as. When you provision a paid order, the matching type is selected for you.
        Create or edit package types (disk space, websites, mailboxes) in my.20i.com — they appear here automatically.
      </Notice>

      {types.error && (
        <Notice tone="danger" title="Couldn't load 20i package types">
          {types.error}
        </Notice>
      )}

      <form action={savePlanMapAction} className="space-y-6">
        {CATALOGUE.map((group) => (
          <Panel key={group.pool} title={group.pool} flush>
            <Table>
              <THead>
                <tr>
                  <Th>Baciid plan</Th>
                  <Th className="hidden md:table-cell">Includes</Th>
                  <Th className="hidden sm:table-cell text-right">Price</Th>
                  <Th>20i package type</Th>
                </tr>
              </THead>
              <TBody>
                {group.plans.map((plan) => (
                  <tr key={plan.id}>
                    <Td>
                      <span className="font-medium text-foreground">{plan.name}</span>
                      <span className="block font-mono text-[11px] text-muted-foreground">{plan.id}</span>
                    </Td>
                    <Td className="hidden max-w-[280px] text-[12px] text-muted-foreground md:table-cell">{plan.features.slice(0, 3).join(" · ")}</Td>
                    <Td className="hidden whitespace-nowrap text-right tabular-nums sm:table-cell">${plan.priceYearly}/yr</Td>
                    <Td>
                      <select
                        name={`plan:${plan.id}`}
                        defaultValue={map[plan.id] ?? ""}
                        className="h-9 w-full min-w-[200px] rounded-md border border-border bg-surface px-2.5 text-sm text-foreground outline-none focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
                      >
                        <option value="">Not mapped</option>
                        {options.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </Td>
                  </tr>
                ))}
              </TBody>
            </Table>
          </Panel>
        ))}
        <button className={btn("primary")}>Save mapping</button>
      </form>
    </div>
  );
}
