import net from "net";

/**
 * Live domain registration lookup for the public WHOIS page.
 *
 * 1. RDAP (the modern, JSON successor of WHOIS): the registry's server for the
 *    TLD comes from IANA's bootstrap file.
 * 2. Classic WHOIS on port 43 for TLDs without RDAP (for example .so): the
 *    server comes from whois.iana.org, and common fields are parsed out.
 */

export type WhoisResult = {
  domain: string;
  /** true = registered, false = available, null = the registry didn't say. */
  registered: boolean | null;
  registrar: string | null;
  created: string | null;
  updated: string | null;
  expires: string | null;
  status: string[];
  nameservers: string[];
  dnssec: boolean | null;
  source: "rdap" | "whois";
  /** Raw WHOIS text (port-43 lookups only), trimmed. */
  raw: string | null;
};

export class WhoisError extends Error {}

const DOMAIN_RE = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

/** "https://www.Example.com/page" -> "example.com"; null when not a domain. */
export function normalizeDomain(input: string): string | null {
  let d = input.trim().toLowerCase();
  d = d.replace(/^[a-z]+:\/\//, "").split(/[/?#]/)[0].replace(/:\d+$/, "").replace(/\.$/, "");
  if (d.startsWith("www.") && d.split(".").length > 2) d = d.slice(4);
  try {
    d = new URL(`http://${d}`).hostname; // converts non-Latin names to punycode
  } catch {
    return null;
  }
  return DOMAIN_RE.test(d) ? d : null;
}

const TIMEOUT_MS = 7_000;
const DAY_MS = 24 * 60 * 60 * 1000;

// ---------- RDAP ----------

let bootstrap: { at: number; map: Map<string, string> } | null = null;

async function rdapBase(tld: string): Promise<string | null> {
  if (!bootstrap || Date.now() - bootstrap.at > DAY_MS) {
    const res = await fetch("https://data.iana.org/rdap/dns.json", { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) throw new Error(`IANA bootstrap ${res.status}`);
    const json = (await res.json()) as { services: [string[], string[]][] };
    const map = new Map<string, string>();
    for (const [tlds, urls] of json.services) {
      const url = urls.find((u) => u.startsWith("https://")) ?? urls[0];
      for (const t of tlds) map.set(t.toLowerCase(), url.endsWith("/") ? url : `${url}/`);
    }
    bootstrap = { at: Date.now(), map };
  }
  return bootstrap.map.get(tld) ?? null;
}

type RdapEntity = { roles?: string[]; vcardArray?: [string, [string, unknown, string, unknown][]]; entities?: RdapEntity[] };
type RdapDomain = {
  status?: string[];
  events?: { eventAction: string; eventDate: string }[];
  entities?: RdapEntity[];
  nameservers?: { ldhName?: string }[];
  secureDNS?: { delegationSigned?: boolean };
};

function vcardName(e: RdapEntity): string | null {
  const fn = e.vcardArray?.[1]?.find((f) => f[0] === "fn");
  return typeof fn?.[3] === "string" && fn[3].trim() ? fn[3].trim() : null;
}

async function rdapLookup(domain: string, base: string): Promise<WhoisResult | null> {
  const res = await fetch(`${base}domain/${domain}`, {
    headers: { Accept: "application/rdap+json, application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    redirect: "follow",
  });
  if (res.status === 404) return empty(domain, false, "rdap");
  if (!res.ok) return null;
  const d = (await res.json()) as RdapDomain;
  const event = (name: string) => d.events?.find((e) => e.eventAction === name)?.eventDate ?? null;
  const registrar = d.entities?.find((e) => e.roles?.includes("registrar"));
  return {
    domain,
    registered: true,
    registrar: registrar ? vcardName(registrar) : null,
    created: event("registration"),
    updated: event("last changed"),
    expires: event("expiration"),
    status: d.status ?? [],
    nameservers: (d.nameservers ?? []).map((n) => (n.ldhName ?? "").toLowerCase()).filter(Boolean),
    dnssec: d.secureDNS?.delegationSigned ?? null,
    source: "rdap",
    raw: null,
  };
}

// ---------- Port-43 WHOIS ----------

function whoisQuery(server: string, query: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let out = "";
    const socket = net.connect(43, server, () => socket.write(`${query}\r\n`));
    socket.setTimeout(TIMEOUT_MS, () => {
      socket.destroy();
      out ? resolve(out) : reject(new Error("WHOIS timeout"));
    });
    socket.on("data", (chunk) => {
      out += chunk;
      if (out.length > 60_000) socket.destroy();
    });
    socket.on("error", reject);
    socket.on("close", () => resolve(out));
  });
}

const whoisServers = new Map<string, string | null>();

async function whoisServer(tld: string): Promise<string | null> {
  if (whoisServers.has(tld)) return whoisServers.get(tld)!;
  const iana = await whoisQuery("whois.iana.org", tld);
  const server = iana.match(/^whois:\s*(\S+)/im)?.[1] ?? null;
  whoisServers.set(tld, server);
  return server;
}

const FREE_RE = /no match|not found|no object found|does not exist|no data found|no entries found|status:\s*(free|available)|is available for registration/i;

function field(text: string, ...names: string[]): string | null {
  for (const n of names) {
    const m = text.match(new RegExp(`^\\s*${n}\\s*:\\s*(.+)$`, "im"));
    if (m && m[1].trim()) return m[1].trim();
  }
  return null;
}

function fields(text: string, ...names: string[]): string[] {
  const out: string[] = [];
  for (const n of names) {
    for (const m of text.matchAll(new RegExp(`^\\s*${n}\\s*:\\s*(.+)$`, "gim"))) out.push(m[1].trim());
  }
  return out;
}

async function portLookup(domain: string, tld: string): Promise<WhoisResult> {
  const server = await whoisServer(tld);
  if (!server) throw new WhoisError(`WHOIS isn't available for .${tld} domains.`);
  const text = (await whoisQuery(server, domain)).replace(/\r/g, "");
  if (!text.trim()) throw new WhoisError("The registry didn't answer. Please try again.");
  const raw = text.split(/\n>>>|\nNOTICE:|\nTERMS OF USE:/)[0].trim().slice(0, 6_000);

  if (FREE_RE.test(text) && !/creation date|registered on|registry domain id/i.test(text)) {
    return { ...empty(domain, false, "whois"), raw };
  }
  const registered = /registry domain id|creation date|created|registered on|registrar\s*:/i.test(text) ? true : null;
  const dnssec = field(text, "DNSSEC");
  return {
    domain,
    registered,
    registrar: field(text, "Registrar", "Sponsoring Registrar", "registrar name"),
    created: field(text, "Creation Date", "Created On", "Registered On", "created", "Registration Time"),
    updated: field(text, "Updated Date", "Last Updated On", "Last Modified", "changed", "last-update"),
    expires: field(text, "Registry Expiry Date", "Registrar Registration Expiration Date", "Expiry Date", "Expiration Date", "Expires On", "paid-till"),
    status: [...new Set(fields(text, "Domain Status", "Status").map((s) => s.split(/\s+/)[0]))],
    nameservers: [...new Set(fields(text, "Name Server", "nserver", "Nameservers?").map((s) => s.split(/\s+/)[0].toLowerCase()))],
    dnssec: dnssec ? !/unsigned|no/i.test(dnssec) : null,
    source: "whois",
    raw,
  };
}

function empty(domain: string, registered: boolean, source: WhoisResult["source"]): WhoisResult {
  return { domain, registered, registrar: null, created: null, updated: null, expires: null, status: [], nameservers: [], dnssec: null, source, raw: null };
}

// ---------- Public entry point ----------

const cache = new Map<string, { at: number; result: WhoisResult }>();
const CACHE_MS = 10 * 60 * 1000;

export async function lookupWhois(domain: string): Promise<WhoisResult> {
  const hit = cache.get(domain);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.result;

  const tld = domain.slice(domain.lastIndexOf(".") + 1);
  let result: WhoisResult | null = null;
  try {
    const base = await rdapBase(tld);
    if (base) result = await rdapLookup(domain, base);
  } catch {
    result = null; // fall back to port 43
  }
  if (!result) {
    try {
      result = await portLookup(domain, tld);
    } catch (e) {
      if (e instanceof WhoisError) throw e;
      throw new WhoisError("The registry didn't answer. Please try again in a moment.");
    }
  }

  if (cache.size > 500) cache.clear();
  cache.set(domain, { at: Date.now(), result });
  return result;
}
