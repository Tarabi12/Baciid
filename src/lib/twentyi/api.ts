/**
 * 20i reseller API client for the admin "Infrastructure" area. Server-only.
 *
 * Read endpoints below were verified against the live account. Write payloads
 * follow 20i's reseller API ({"value": …} setters, addWeb, userStatus, dns
 * "new"/"delete"); any 20i error message is surfaced to the admin unchanged.
 *
 * Auth: Authorization: Bearer base64(general API key) — see TWENTYI_API_KEY.
 */

const BASE_URL = (process.env.TWENTYI_API_BASE_URL || "https://api.20i.com").replace(/\/$/, "");

function token(): string {
  const bearer = process.env.TWENTYI_BEARER_TOKEN;
  if (bearer) return bearer;
  const key = process.env.TWENTYI_API_KEY || process.env.RESELLER_API_KEY;
  if (!key) throw new TwentyIError("20i is not configured. Set TWENTYI_API_KEY on the server.", 0);
  return Buffer.from(key.trim()).toString("base64");
}

export class TwentyIError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token()}`,
      Accept: "application/json",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  const apiError = data && typeof data === "object" && "error" in data ? (data as { error?: { message?: string } }).error : null;
  if (!res.ok || apiError) {
    const msg = apiError?.message || (typeof data === "string" && data) || `HTTP ${res.status}`;
    throw new TwentyIError(`20i ${method} ${path}: ${msg}`, res.status);
  }
  return data as T;
}

const get = <T>(path: string) => call<T>("GET", path);
const post = <T>(path: string, body: unknown) => call<T>("POST", path, body);
const pkg = (id: string | number) => `/package/${encodeURIComponent(String(id))}`;

/* ------------------------------------------------------------------ */
/* Types (only the fields we use)                                      */
/* ------------------------------------------------------------------ */

export type Reseller = { id: number; spec: string; defaultLocation: string; platformTypes: string[] };
export type PackageType = { id: number; label: string; platform: string };

export type PackageSummary = {
  id: number;
  name: string;
  names: string[];
  enabled: boolean;
  created: string;
  packageTypeName: string;
  platform: string;
  location?: string;
  typeRef: number;
  isWordpress?: boolean;
};

export type WebInfo = {
  id: number;
  name: string;
  names: string[];
  packageTypeName: string;
  platform: string;
  setupComplete: boolean;
  typeRef: number;
  ftpUsers: { Id: number; Username: string }[];
  info: {
    ftpserver?: string;
    ip4Address?: string;
    ip6Address?: string;
    zone?: string;
    homeDirectory?: string;
    temporaryUrls?: Record<string, string>;
    statsUrls?: Record<string, string>;
  };
};

export type WebUsage = {
  Bandwidth?: { MbIn: number; MbOut: number; Hits: number };
  DiskMb?: number;
  FtpAccounts?: number;
  MySqlDatabases?: number;
  MySqlUsers?: number;
  CronJobs?: number;
  SshPublicKeys?: number;
  ServerAliases?: number;
};

export type DnsRecord = {
  ref: string | number | null;
  host: string;
  type: string;
  ip?: string;
  ipv6?: string;
  target?: string;
  txt?: string;
  pri?: number;
  [k: string]: unknown;
};

export type EmailDomain = {
  domain?: { id: string };
  mailbox: { id: string; local: string; quotaMB?: number; receive?: boolean; send?: boolean }[];
  forward: { id: string; local: string; remote: string }[];
  responder: unknown[];
  catchall: unknown[];
  primaryDomain?: string;
};

export type Domain20i = { id: number | string; name: string; expiryDate?: string; enabled?: boolean; [k: string]: unknown };

/* ------------------------------------------------------------------ */
/* Reads                                                               */
/* ------------------------------------------------------------------ */

export async function getReseller(): Promise<Reseller | null> {
  const list = await get<Reseller[]>("/reseller");
  return Array.isArray(list) ? (list[0] ?? null) : null;
}

export async function getBalance(): Promise<string> {
  const r = await get<{ balance: string }>("/reseller/*/accountBalance");
  return r?.balance ?? "0.00";
}

export async function listPackageTypes(): Promise<PackageType[]> {
  const list = await get<PackageType[]>("/reseller/*/packageTypes");
  return (list ?? []).map((t) => ({ id: t.id, label: t.label, platform: t.platform }));
}

export async function listPackages(): Promise<PackageSummary[]> {
  return (await get<PackageSummary[]>("/package")) ?? [];
}

export async function getPackageStatus(id: string | number): Promise<{ enabled: boolean; names: string[]; created: string; typeRef: number }> {
  const p = await get<{ enabled: boolean; names: string[]; created: string; typeRef: number }>(pkg(id));
  return { enabled: Boolean(p.enabled), names: p.names ?? [], created: p.created, typeRef: p.typeRef };
}

/** Web details. 20i also returns FTP passwords here; they are dropped and never leave this function. */
export async function getWeb(id: string | number): Promise<WebInfo> {
  const w = await get<WebInfo & { ftp_credentials?: unknown }>(`${pkg(id)}/web`);
  const { ftp_credentials: _secret, ...safe } = w;
  void _secret;
  return safe;
}

export const getUsage = (id: string | number) => get<WebUsage>(`${pkg(id)}/web/usage`);
export const getPhpVersion = (id: string | number) => get<string>(`${pkg(id)}/web/phpVersion`);
export const getForceSsl = (id: string | number) => get<boolean>(`${pkg(id)}/web/forceSSL`);
export const getCertificates = (id: string | number) => get<unknown[]>(`${pkg(id)}/web/certificates`);
export const getLogs = (id: string | number) => get<{ access_log?: string; error_log?: string }>(`${pkg(id)}/web/logs`);
export const getDatabases = (id: string | number) => get<unknown[]>(`${pkg(id)}/web/mysqlDatabases`);

export async function getDns(id: string | number): Promise<Record<string, DnsRecord[]>> {
  const d = await get<Record<string, { records: DnsRecord[] }>>(`${pkg(id)}/dns`);
  const out: Record<string, DnsRecord[]> = {};
  for (const [domain, v] of Object.entries(d ?? {})) out[domain] = v?.records ?? [];
  return out;
}

export async function getEmail(id: string | number): Promise<Record<string, EmailDomain>> {
  const domains = Object.keys((await get<Record<string, unknown>>(`${pkg(id)}/email`)) ?? {});
  const entries = await Promise.all(
    domains.map(async (d) => [d, await get<EmailDomain>(`${pkg(id)}/email/${encodeURIComponent(d)}`)] as const),
  );
  return Object.fromEntries(entries);
}

export async function listDomains(): Promise<Domain20i[]> {
  return (await get<Domain20i[]>("/domain")) ?? [];
}

/* ------------------------------------------------------------------ */
/* Writes                                                              */
/* ------------------------------------------------------------------ */

/** Create a hosting package. Returns the new 20i package id. */
export async function createPackage(input: { type: number; domain: string; extraDomains?: string[]; label?: string }): Promise<string> {
  const r = await post<unknown>("/reseller/*/addWeb", {
    type: input.type,
    domain_name: input.domain,
    extra_domain_names: input.extraDomains ?? [],
    ...(input.label ? { label: input.label } : {}),
  });
  const id = typeof r === "object" && r && "result" in r ? (r as { result: unknown }).result : r;
  if (id == null || id === false) throw new TwentyIError("20i did not return a package id.", 200);
  return String(id);
}

/** Enable (unsuspend) or disable (suspend) a package. */
export const setPackageEnabled = (id: string | number, enabled: boolean) =>
  post(`${pkg(id)}/userStatus`, { includeRepeated: true, subservices: { default: enabled } });

export const deletePackage = (id: string | number) => post("/reseller/*/deleteWeb", { "delete-id": [String(id)] });

export const changePackageType = (id: string | number, typeRef: number) =>
  post("/reseller/*/updatePackage", { id: [String(id)], packageBundleTypes: { [String(id)]: typeRef } });

export const setPhpVersion = (id: string | number, version: string) => post(`${pkg(id)}/web/phpVersion`, { value: version });
export const setForceSsl = (id: string | number, value: boolean) => post(`${pkg(id)}/web/forceSSL`, { value });

/** Add one DNS record. `fields` holds the type-specific value (ip, ipv6, target, txt, pri…). */
export const addDnsRecord = (id: string | number, type: string, record: Record<string, string | number>) =>
  post(`${pkg(id)}/dns`, { new: { [type]: [record] } });

export const deleteDnsRecord = (id: string | number, ref: string) => post(`${pkg(id)}/dns`, { delete: [ref] });

// Email routes take the DOMAIN NAME (not the "d123…" id). Verified against the live API:
// create {new:{mailbox:{…}}}, delete {delete:[mailboxId]}, webmail SSO {id: mailboxId}.
export const createMailbox = (id: string | number, domain: string, local: string, password: string) =>
  post(`${pkg(id)}/email/${encodeURIComponent(domain)}`, {
    new: { mailbox: { local, receive: true, send: true, password } },
  });

export const deleteMailbox = (id: string | number, domain: string, mailboxId: string) =>
  post(`${pkg(id)}/email/${encodeURIComponent(domain)}`, { delete: [mailboxId] });

/** One-time link that signs straight into webmail for a mailbox. */
export async function webmailLoginUrl(id: string | number, domain: string, mailboxId: string): Promise<string> {
  const r = await post<{ result?: { SsoLink?: string } }>(`${pkg(id)}/email/${encodeURIComponent(domain)}/webmail`, { id: mailboxId });
  const link = r?.result?.SsoLink;
  if (!link) throw new TwentyIError("20i did not return a webmail link.", 200);
  // Serve it from webmail.<our domain> when that proxy is configured.
  const own = process.env.NEXT_PUBLIC_WEBMAIL_URL;
  if (own) {
    const u = new URL(link);
    return new URL(u.pathname + u.search, own).toString();
  }
  return link;
}

/** PHP versions offered in the admin selector. */
export const PHP_VERSIONS = ["php74", "php80", "php81", "php82", "php83"] as const;

export function isConfigured(): boolean {
  return Boolean(process.env.TWENTYI_BEARER_TOKEN || process.env.TWENTYI_API_KEY || process.env.RESELLER_API_KEY);
}

export type RegistrantContact = {
  name: string;
  organisation?: string;
  address: string;
  city: string;
  sp: string; // state / region
  pc: string; // postcode
  cc: string; // ISO country code, e.g. "SO"
  telephone: string; // +252.617561444
  email: string;
};

/** Register a domain at 20i, billed to the reseller balance. */
export const registerDomain = (input: { name: string; years: number; contact: RegistrantContact; privacy: boolean; nameservers?: string[] }) =>
  post<unknown>("/reseller/*/addDomain", {
    name: input.name,
    years: input.years,
    contact: input.contact,
    privacyService: input.privacy,
    ...(input.nameservers?.length ? { nameservers: input.nameservers } : {}),
  });

/** Registration periods (years) 20i offers per TLD, e.g. { ".com": [1..10] }. */
export const getDomainPeriods = () => get<Record<string, number[]>>("/domain-period");

/* Domains (websites) on a package. Verified: POST /names {add:[…]} / {rem:[…]} returns the new list. */
export const getNames = (id: string | number) => get<string[]>(`${pkg(id)}/names`);

export async function addSiteDomain(id: string | number, domain: string): Promise<string[]> {
  const r = await post<{ result?: string[] }>(`${pkg(id)}/names`, { add: [domain] });
  const names = r?.result ?? [];
  if (!names.map((n) => n.toLowerCase()).includes(domain.toLowerCase())) {
    throw new TwentyIError(`20i didn't add ${domain}. It may already be used on another package.`, 200);
  }
  return names;
}

export const removeSiteDomain = (id: string | number, domain: string) => post<{ result?: string[] }>(`${pkg(id)}/names`, { rem: [domain] });

/*
 * FTP lock. 20i locks FTP to listed IPs by default, and the account-wide list
 * (/global_ftp_acl) is read-only over the API. A timed unlock on the package's
 * FTP user is accepted (VERIFIED: the array form below), so the file manager
 * unlocks the package for a short while each time it is used.
 */
export type FtpUser = { Id: number; Username: string; IsLocked: boolean; UnlockedUntil: string | null; isPrimary?: number };

export async function getFtpUsers(id: string | number): Promise<FtpUser[]> {
  const r = await get<(FtpUser & { Password?: string })[]>(`${pkg(id)}/web/ftpusers`);
  // Never hand the FTP password to callers.
  return (Array.isArray(r) ? r : []).map(({ Password: _secret, ...u }) => u);
}

export async function unlockFtp(id: string | number, minutes: number): Promise<void> {
  const users = await getFtpUsers(id);
  const user = users.find((u) => u.isPrimary) ?? users[0];
  if (!user) throw new TwentyIError("This hosting has no file access account yet.", 0);
  const until = Math.floor(Date.now() / 1000) + minutes * 60;
  const r = await post<{ result?: { Id: number; IsLocked: boolean }[] }>(`${pkg(id)}/web/ftpusers`, {
    update: { ftp: [{ id: user.Id, user: { UnlockedUntil: until } }] },
  });
  if (r?.result?.find((u) => u.Id === user.Id)?.IsLocked !== false) throw new TwentyIError("20i didn't unlock file access.", 200);
}

/*
 * One-click apps. POST /web/oneclick installs into the site's web root (VERIFIED for
 * WordPress: creates a "wordpress-…" database and the files; the owner then finishes
 * at /wp-admin/install.php). 20i's wordpressIsInstalled route returns Not Found on
 * standard Linux packages, so "installed" is read from the database name instead.
 */
export const installWordpress = (id: string | number, domain: string) =>
  post<unknown>(`${pkg(id)}/web/oneclick`, { domain, httpsDomain: domain, oneclick: "wordpress", directory: "" });

export async function hasWordpress(id: string | number): Promise<boolean> {
  const dbs = await get<{ name?: string }[]>(`${pkg(id)}/web/mysqlDatabases`);
  return (Array.isArray(dbs) ? dbs : []).some((d) => /^wordpress-/i.test(d.name ?? ""));
}

/** 20i's registrar view of one domain (VERIFIED): "register" means nobody owns it yet. */
export async function domainCan(domain: string): Promise<string | null> {
  const r = await get<{ name?: string; can?: string }[]>(`/domain-search/${encodeURIComponent(domain)}`);
  return (Array.isArray(r) ? r : []).find((x) => x.name?.toLowerCase() === domain.toLowerCase())?.can ?? null;
}
