import { suggestedTlds, domainYearlyPrice } from "@/lib/content/hosting";
import type {
  DnsRecord,
  DomainAvailabilityStatus,
  DomainResult,
  DomainSearchResult,
  HostingPlanSummary,
  ProvisionRequest,
  ProvisionResult,
  ResellerProvider,
} from "./types";

/**
 * 20i (https://www.20i.com) reseller provider.
 *
 * Confirmed from the official SDK (github.com/LunarDevelopment/20iRestModule):
 *   - Base URL: https://api.20i.com/
 *   - Auth:     Authorization: Bearer <base64(general API key)>
 *   - Domain search:  GET /domain-search/{term}
 *   - Domains:        GET /domain , GET /domain/{name}
 *   - Packages:       GET /package , POST /reseller/(star)/addWeb
 *   - Transfer:       POST /reseller/(star)/transferDomain
 *
 * Get the general API key at https://my.20i.com/reseller/api and set
 * TWENTYI_API_KEY (or RESELLER_API_KEY) in the environment.
 */
const BASE_URL = process.env.TWENTYI_API_BASE_URL || "https://api.20i.com";
const API_KEY = process.env.TWENTYI_API_KEY || process.env.RESELLER_API_KEY || "";
// 20i's panel shows a ready-made Bearer token for your key ("Authorization:
// Bearer <token>"). Paste that exact token (the part after "Bearer ") as
// TWENTYI_BEARER_TOKEN to use it verbatim; otherwise we base64-encode the key.
const BEARER_TOKEN = process.env.TWENTYI_BEARER_TOKEN || "";
const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "USD";

function authHeader(): string {
  if (BEARER_TOKEN) return `Bearer ${BEARER_TOKEN}`;
  return `Bearer ${Buffer.from(API_KEY).toString("base64")}`;
}

function ensureKey() {
  if (!API_KEY && !BEARER_TOKEN) {
    throw new Error("20i credentials missing. Set TWENTYI_BEARER_TOKEN or TWENTYI_API_KEY.");
  }
}

async function get<T = unknown>(path: string): Promise<T> {
  ensureKey();
  const res = await fetch(`${BASE_URL.replace(/\/$/, "")}${path}`, {
    headers: { Authorization: authHeader(), Accept: "application/json" },
    // Domain availability can change; don't let Next cache it aggressively.
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`20i GET ${path} failed: ${res.status}`);
  return (await res.json()) as T;
}

async function post<T = unknown>(path: string, body: unknown): Promise<T> {
  ensureKey();
  const res = await fetch(`${BASE_URL.replace(/\/$/, "")}${path}`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`20i POST ${path} failed: ${res.status}`);
  return (await res.json()) as T;
}

function splitDomain(query: string): { base: string; tld: string } {
  const trimmed = query.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const hasTld = /\.[a-z]{2,}$/.test(trimmed);
  const base = hasTld ? trimmed.replace(/\.[a-z.]+$/, "") : trimmed;
  const tld = hasTld ? trimmed.slice(base.length) : ".com";
  return { base: base.replace(/[^a-z0-9-]/g, ""), tld };
}

/** Map a 20i `can` value to our availability status. */
function statusFromCan(can: string): DomainAvailabilityStatus {
  const c = can.toLowerCase();
  if (c === "register") return "available";
  if (c.includes("premium")) return "premium";
  // "transfer?", "transfer", "no", "unavailable", etc. mean it's taken.
  return "unavailable";
}

export const twentyIProvider: ResellerProvider = {
  name: "20i",

  async searchDomains(query: string, tlds: string[] = suggestedTlds): Promise<DomainSearchResult> {
    const { base, tld } = splitDomain(query);
    if (!base) return { query, exact: null, suggestions: [], provider: "20i" };

    // 20i's bare /domain-search/{name} returns a UK-centric suggestion set, so
    // instead we check the exact domain per TLD: /domain-search/{name}.{tld}
    // returns { name: "<full domain>", can: "register" | ... }. We check the
    // searched TLD plus our preferred set, in parallel.
    const wanted = Array.from(new Set([tld, ...tlds]));

    const settled = await Promise.all(
      wanted.map(async (t): Promise<DomainResult | null> => {
        const domain = `${base}${t}`;
        try {
          const data = await get<unknown>(`/domain-search/${encodeURIComponent(domain)}`);
          let can = "";
          if (Array.isArray(data)) {
            const arr = data as Record<string, unknown>[];
            const match =
              arr.find((x) => x && String(x.name ?? "").toLowerCase() === domain) ??
              arr.find((x) => x && x.name === t); // fallback: suggestion-style entry
            if (match) can = String(match.can ?? "");
          }
          if (!can) return null; // TLD not offered / no result
          const status = statusFromCan(can);
          return {
            domain,
            tld: t,
            status,
            // 20i's search doesn't return price; show our TLD-table price.
            price: domainYearlyPrice(t),
            currency: CURRENCY,
            premium: status === "premium",
          };
        } catch {
          return null;
        }
      }),
    );

    const results = settled.filter((r): r is DomainResult => r !== null);
    const exact = results.find((r) => r.tld === tld) ?? null;
    const suggestions = results.filter((r) => r !== exact);

    return { query, exact, suggestions, provider: "20i" };
  },

  async listHostingPlans(): Promise<HostingPlanSummary[]> {
    // Defer to the editable catalogue in content/hosting.ts.
    return [];
  },

  async provisionHosting(request: ProvisionRequest): Promise<ProvisionResult> {
    // 20i: POST /reseller/*/addWeb to create a hosting package.
    try {
      const resp = await post<Record<string, unknown>>("/reseller/*/addWeb", {
        type: request.packageId,
        domain_name: request.domain,
        extra_domain_names: [],
      });
      return {
        reference: String(resp.result ?? resp.id ?? ""),
        status: "provisioning",
        message: "Hosting package submitted to 20i.",
      };
    } catch (e) {
      return { reference: "", status: "failed", message: (e as Error).message };
    }
  },

  async getDnsRecords(domain: string): Promise<DnsRecord[]> {
    // 20i DNS lives under the package managing the domain; the exact path is
    // confirmed during setup. Return [] until then rather than guessing wrong.
    const data = await get<unknown>(`/domain/${encodeURIComponent(domain)}/dns`).catch(() => null);
    if (!Array.isArray(data)) return [];
    return (data as Record<string, unknown>[]).map((r, i) => ({
      id: String(r.id ?? i),
      type: String(r.type ?? "A") as DnsRecord["type"],
      name: String(r.host ?? r.name ?? "@"),
      value: String(r.value ?? r.content ?? ""),
      ttl: Number(r.ttl ?? 3600),
      priority: r.priority != null ? Number(r.priority) : undefined,
    }));
  },

  async setDnsRecords(): Promise<{ ok: boolean; message: string }> {
    return { ok: false, message: "DNS editing for 20i is not enabled yet." };
  },
};
