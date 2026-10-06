import { db } from "@/lib/db";
import { hostingPackages, vpsPackages, wordpressPackages } from "@/lib/content/hosting";

/** Which 20i package type each Baciid catalogue plan is provisioned as. Stored in CmsContent. */
export const PLAN_MAP_KEY = "infra.planMap";

export type PlanMap = Record<string, number>;

export const CATALOGUE = [
  { pool: "Web hosting", plans: hostingPackages },
  { pool: "WordPress hosting", plans: wordpressPackages },
  { pool: "VPS", plans: vpsPackages },
].map((g) => ({ pool: g.pool, plans: g.plans.map((p) => ({ id: p.id, name: p.name, priceYearly: p.priceYearly, features: p.features })) }));

export async function getPlanMap(): Promise<PlanMap> {
  try {
    const row = await db.cmsContent.findUnique({ where: { key: PLAN_MAP_KEY }, select: { value: true } });
    const v = row?.value;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const out: PlanMap = {};
      for (const [k, n] of Object.entries(v as Record<string, unknown>)) if (Number(n) > 0) out[k] = Number(n);
      return out;
    }
  } catch {
    // fall through
  }
  return {};
}
