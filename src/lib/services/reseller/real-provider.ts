import type {
  DnsRecord,
  DomainSearchResult,
  HostingPlanSummary,
  ProvisionRequest,
  ProvisionResult,
  ResellerProvider,
} from "./types";

/**
 * Skeleton for a real reseller integration (ResellerClub / eNom / Namecheap /
 * etc.). It is selected when RESELLER_PROVIDER is set to this provider's name
 * and reads credentials from the environment. The HTTP calls are intentionally
 * left as clearly-marked TODOs: fill in the vendor's endpoints and response
 * mapping, and the rest of the app (cart, checkout, DNS UI) works unchanged
 * because everything depends on the ResellerProvider interface, not the vendor.
 */
const config = {
  name: process.env.RESELLER_PROVIDER || "real",
  baseUrl: process.env.RESELLER_API_BASE_URL || "",
  apiKey: process.env.RESELLER_API_KEY || "",
  apiSecret: process.env.RESELLER_API_SECRET || "",
  resellerId: process.env.RESELLER_RESELLER_ID || "",
};

function ensureConfigured() {
  if (!config.baseUrl || !config.apiKey) {
    throw new Error(
      "Reseller API is not configured. Set RESELLER_API_BASE_URL and RESELLER_API_KEY (and implement the calls in real-provider.ts), or set RESELLER_PROVIDER=mock.",
    );
  }
}

// Example helper for authenticated calls once endpoints are known.
async function api<T>(path: string, init?: RequestInit): Promise<T> {
  ensureConfigured();
  const res = await fetch(`${config.baseUrl.replace(/\/$/, "")}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`Reseller API ${path} failed: ${res.status}`);
  return (await res.json()) as T;
}

export const realProvider: ResellerProvider = {
  name: config.name,

  async searchDomains(): Promise<DomainSearchResult> {
    ensureConfigured();
    // TODO: call the vendor availability endpoint and map to DomainSearchResult.
    throw new Error("real-provider.searchDomains not implemented yet.");
  },

  async listHostingPlans(): Promise<HostingPlanSummary[]> {
    // Optional: return [] to fall back to the editable catalogue in content/hosting.ts.
    return [];
  },

  async provisionHosting(_request: ProvisionRequest): Promise<ProvisionResult> {
    ensureConfigured();
    // TODO: call the vendor provisioning endpoint and map to ProvisionResult.
    throw new Error("real-provider.provisionHosting not implemented yet.");
  },

  async getDnsRecords(_domain: string): Promise<DnsRecord[]> {
    ensureConfigured();
    // TODO: GET the vendor DNS records and map to DnsRecord[].
    throw new Error("real-provider.getDnsRecords not implemented yet.");
  },

  async setDnsRecords(): Promise<{ ok: boolean; message: string }> {
    ensureConfigured();
    // TODO: PUT/POST the DNS records to the vendor.
    throw new Error("real-provider.setDnsRecords not implemented yet.");
  },
};

// Silence "unused" until the calls above are implemented with `api`.
void api;
