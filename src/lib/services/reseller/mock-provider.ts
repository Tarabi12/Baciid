import { suggestedTlds, domainYearlyPrice } from "@/lib/content/hosting";
import type {
  DomainResult,
  DomainSearchResult,
  DnsRecord,
  HostingPlanSummary,
  ProvisionRequest,
  ProvisionResult,
  ResellerProvider,
} from "./types";

const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "USD";

/** Deterministic pseudo-hash so results are stable per name (no fake randomness). */
function hash(input: string) {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h << 5) - h + input.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function normalize(query: string) {
  const trimmed = query.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const hasTld = /\.[a-z]{2,}$/.test(trimmed);
  const base = hasTld ? trimmed.replace(/\.[a-z.]+$/, "") : trimmed;
  const tld = hasTld ? trimmed.slice(base.length) : ".com";
  return { base: base.replace(/[^a-z0-9-]/g, ""), tld };
}

function evaluate(base: string, tld: string): DomainResult {
  const h = hash(base + tld);
  // Demonstration logic ONLY, replace with a real reseller availability call.
  const isPremium = base.length <= 4 && h % 3 === 0;
  const isTaken = !isPremium && h % 5 === 0;
  const status = isPremium ? "premium" : isTaken ? "unavailable" : "available";
  // Premium names carry a higher price; regular names use the TLD's list price.
  const base_price = domainYearlyPrice(tld);
  const price = isPremium ? Math.round(base_price * 8 * 100) / 100 : base_price;
  return {
    domain: `${base}${tld}`,
    tld,
    status,
    price,
    currency: CURRENCY,
    premium: isPremium,
  };
}

export const mockProvider: ResellerProvider = {
  name: "mock",

  async searchDomains(query, tlds = suggestedTlds): Promise<DomainSearchResult> {
    const { base, tld } = normalize(query);
    if (!base) {
      return { query, exact: null, suggestions: [], provider: "mock" };
    }
    const exact = evaluate(base, tld);
    const suggestions = tlds
      .filter((t) => t !== tld)
      .map((t) => evaluate(base, t));
    return { query, exact, suggestions, provider: "mock" };
  },

  async listHostingPlans(): Promise<HostingPlanSummary[]> {
    // The mock provider defers to the DB/content catalogue; return empty so the
    // hosting service falls back to the editable catalogue in content/hosting.ts.
    return [];
  },

  async provisionHosting(request: ProvisionRequest): Promise<ProvisionResult> {
    return {
      reference: `MOCK-${Date.now().toString(36).toUpperCase()}`,
      status: "pending",
      message:
        "Provisioning is stubbed in the mock provider. Connect a reseller API to activate services.",
    };
  },

  async getDnsRecords(domain: string): Promise<DnsRecord[]> {
    // Demonstration records only, replace with a real reseller DNS API call.
    return [
      { id: "a-root", type: "A", name: "@", value: "203.0.113.10", ttl: 3600 },
      { id: "cname-www", type: "CNAME", name: "www", value: domain, ttl: 3600 },
      { id: "mx-1", type: "MX", name: "@", value: `mail.${domain}`, ttl: 3600, priority: 10 },
    ];
  },

  async setDnsRecords(): Promise<{ ok: boolean; message: string }> {
    return { ok: true, message: "DNS changes are stubbed in the mock provider." };
  },
};
