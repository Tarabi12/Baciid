import { hostingPackages } from "@/lib/content/hosting";
import { getResellerProvider } from "./reseller";
import type { HostingPlanSummary, ProvisionRequest } from "./reseller";

/**
 * Hosting service, merges the editable catalogue (content/hosting.ts, later a
 * database table) with any plans a reseller provider exposes. The corporate
 * site reads packages through here so pricing/specs can move to the DB or a
 * reseller without changing the UI.
 */
export async function getHostingPlans(): Promise<HostingPlanSummary[]> {
  const provider = getResellerProvider();
  const remote = await provider.listHostingPlans();
  if (remote.length > 0) return remote;

  // Fallback to the editable catalogue.
  return hostingPackages.map((p) => ({
    id: p.id,
    name: p.name,
    currency: process.env.NEXT_PUBLIC_CURRENCY || "USD",
    monthly: null,
    yearly: p.priceYearly,
  }));
}

export async function provisionHosting(request: ProvisionRequest) {
  const provider = getResellerProvider();
  return provider.provisionHosting(request);
}
