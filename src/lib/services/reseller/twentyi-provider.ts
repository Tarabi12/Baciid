import { suggestedTlds, domainYearlyPrice } from "@/lib/content/hosting";
import type {
  DnsRecord,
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

/**
 * Map one entry of 20i's /domain-search response to our DomainResult.
 * 20i returns a list of per-domain results; field names are normalised
 * defensively here and confirmed against a live response during setup.
 */
function toDomainResult(domain: string, raw: Record<string, unknown>): DomainResult {
  const tld = domain.slice(domain.indexOf("."));
  const available =
    raw.available === true || raw.canRegister === true || raw.status === "available";
  const premium = raw.premium === true || raw.isPremium === true;
  const rawPrice = Number(raw.price ?? raw.registrationPrice ?? raw.cost);
  const price = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : domainYearlyPrice(tld);
  return {
    domain,
    tld,
    status: premium ? "premium" : available ? "available" : "unavailable",
    price,
    currency: CURRENCY,
    premium,
  };
}

export const twentyIProvider: ResellerProvider = {
  name: "20i",

  async searchDomains(query: string, tlds: string[] = suggestedTlds): Promise<DomainSearchResult> {
    const { base, tld } = splitDomain(query);
    if (!base) return { query, exact: null, suggestions: [], provider: "20i" };

    // GET /domain-search/{term} returns availability across TLDs for the term.
    const data = await get<unknown>(`/domain-search/${encodeURIComponent(base)}`);

    // 20i returns either an array of results or an object keyed by domain name.
    const entries: { domain: string; raw: Record<string, unknown> }[] = [];
    if (Array.isArray(data)) {
      for (const item of data as Record<string, unknown>[]) {
        const name = String(item.name ?? item.domain ?? "");
        if (name) entries.push({ domain: name.toLowerCase(), raw: item });
      }
    } else if (data && typeof data === "object") {
      for (const [name, raw] of Object.entries(data as Record<string, unknown>)) {
        if (name.includes(".")) entries.push({ domain: name.toLowerCase(), raw: raw as Record<string, unknown> });
      }
    }

    const results = entries.map((e) => toDomainResult(e.domain, e.raw));
    const wantTlds = new Set([tld, ...tlds]);
    const exact = results.find((r) => r.domain === `${base}${tld}`) ?? null;
    const suggestions = results.filter((r) => r.domain !== `${base}${tld}` && wantTlds.has(r.tld));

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
        domainName: request.domain,
        extraDomainNames: [],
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
