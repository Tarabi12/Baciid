import net from "net";
import { promises as dns } from "dns";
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

/**
 * Map a 20i `can` value to our availability status. A registered .so (and some
 * other ccTLDs) comes back as `can: null`, so an empty value means taken.
 */
function statusFromCan(can: string): DomainAvailabilityStatus {
  const c = can.toLowerCase();
  if (!c) return "unavailable";
  if (c === "register") return "available";
  if (c.includes("premium")) return "premium";
  // "transfer?", "transfer", "no", "unavailable", etc. mean it's taken.
  return "unavailable";
}

/*
 * Speed: 20i answers each lookup in 2-20 s, so a search checks, in order:
 *  1. DNS: a name with nameservers is registered, so "taken" (~50 ms).
 *  2. The registry's own WHOIS: registered or not, straight from the source
 *     (~0.4 s). Registered .so names often have no DNS, so this step matters.
 *  3. 20i, briefly: only it knows premium names. If it doesn't answer quickly,
 *     WHOIS's answer stands.
 * 20i answers are cached for a few minutes. Adding to the cart is `strict` and
 * always waits for 20i's own answer (premium, or a registry 20i can't sell).
 */
const CACHE_MS = 5 * 60_000;
const PREMIUM_WAIT_MS = 1_500;
const FALLBACK_WAIT_MS = 3_000;
const STRICT_WAIT_MS = 20_000;

/** Registry WHOIS servers for the TLDs we search most. */
const WHOIS_SERVERS: Record<string, string> = {
  ".com": "whois.verisign-grs.com",
  ".net": "whois.verisign-grs.com",
  ".org": "whois.publicinterestregistry.org",
  ".co": "whois.registry.co",
  ".biz": "whois.nic.biz",
  ".so": "whois.nic.so",
  ".io": "whois.nic.io",
  ".me": "whois.nic.me",
  ".ai": "whois.nic.ai",
  ".dev": "whois.nic.google",
  ".app": "whois.nic.google",
  ".co.uk": "whois.nic.uk",
};
const WHOIS_FREE_RE = /no match|not found|no object found|does not exist|no data found|status:\s*(free|available)/i;
const WHOIS_TAKEN_RE = /registry domain id|creation date|registered on|registrar:/i;

/** "taken" | "free" from the registry, or null when WHOIS can't tell. */
function whoisStatus(domain: string, tld: string): Promise<"taken" | "free" | null> {
  const server = WHOIS_SERVERS[tld];
  if (!server) return Promise.resolve(null);
  return new Promise((resolve) => {
    let out = "";
    const done = (v: "taken" | "free" | null) => {
      socket.destroy();
      resolve(v);
    };
    const socket = net.connect(43, server, () => socket.write(domain + "\r\n"));
    socket.setTimeout(2_500, () => done(null));
    socket.on("data", (d) => {
      out += d;
      if (out.length > 20_000) done(null);
    });
    socket.on("error", () => done(null));
    socket.on("close", () => resolve(WHOIS_FREE_RE.test(out) ? "free" : WHOIS_TAKEN_RE.test(out) ? "taken" : null));
  });
}

const wait = <T>(ms: number, value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));
const cache = new Map<string, { at: number; status: DomainAvailabilityStatus | null }>();

async function hasNameservers(domain: string): Promise<boolean> {
  try {
    const ns = await Promise.race([
      dns.resolveNs(domain),
      new Promise<string[]>((resolve) => setTimeout(() => resolve([]), 2_000)),
    ]);
    return ns.length > 0;
  } catch {
    return false; // NXDOMAIN / no NS records: let the registrar decide
  }
}

async function registrarStatus(domain: string, t: string): Promise<DomainAvailabilityStatus | null> {
  const hit = cache.get(domain);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.status;
  const data = await Promise.race([
    get<unknown>(`/domain-search/${encodeURIComponent(domain)}`),
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), STRICT_WAIT_MS)),
  ]);
  let status: DomainAvailabilityStatus | null = null;
  if (Array.isArray(data)) {
    const arr = data as Record<string, unknown>[];
    const match =
      arr.find((x) => x && String(x.name ?? "").toLowerCase() === domain) ??
      arr.find((x) => x && x.name === t); // fallback: suggestion-style entry
    if (match) status = statusFromCan(String(match.can ?? ""));
  }
  cache.set(domain, { at: Date.now(), status });
  if (cache.size > 2000) cache.delete(cache.keys().next().value as string);
  return status;
}

/** DNS, then registry WHOIS, then a short wait for 20i (see the note above). */
async function lookup(domain: string, t: string, strict: boolean): Promise<DomainAvailabilityStatus | null> {
  // Started at once; when abandoned below it still finishes and fills the cache.
  const registrar = registrarStatus(domain, t);
  registrar.catch(() => undefined);
  if (strict) {
    if (await hasNameservers(domain)) return "unavailable";
    return registrar;
  }

  const [ns, whois] = await Promise.all([hasNameservers(domain), whoisStatus(domain, t)]);
  if (ns || whois === "taken") return "unavailable";
  const answer = await Promise.race([registrar.catch(() => null), wait(whois === "free" ? PREMIUM_WAIT_MS : FALLBACK_WAIT_MS, "slow" as const)]);
  if (answer !== "slow" && answer !== null) return answer;
  // 20i slow or failing: the registry's answer stands (the cart re-checks with 20i).
  return whois === "free" ? "available" : null;
}

export const twentyIProvider: ResellerProvider = {
  name: "20i",

  async searchDomains(query: string, tlds: string[] = suggestedTlds, opts?: { strict?: boolean }): Promise<DomainSearchResult> {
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
          const status = await lookup(domain, t, Boolean(opts?.strict));
          if (!status) return null; // TLD not offered / no result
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
