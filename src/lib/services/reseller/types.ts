/**
 * Reseller provider abstraction.
 *
 * The corporate site never talks to a specific domain/hosting vendor directly.
 * Instead it depends on this interface, and a concrete provider (mock today,
 * ResellerClub / eNom / Namecheap / etc. later) is selected at runtime via
 * RESELLER_PROVIDER. This keeps vendor logic out of the frontend and lets the
 * infrastructure be connected or replaced without rebuilding the website.
 */

export type DomainAvailabilityStatus = "available" | "unavailable" | "premium";

export interface DomainResult {
  domain: string;
  tld: string;
  status: DomainAvailabilityStatus;
  /** Registration price for the first term, or null when not yet configured. */
  price: number | null;
  currency: string;
  premium: boolean;
}

export interface DomainSearchResult {
  query: string;
  /** The exact domain the user searched (best match). */
  exact: DomainResult | null;
  /** Alternate TLD suggestions for the same name. */
  suggestions: DomainResult[];
  provider: string;
}

export interface HostingPlanSummary {
  id: string;
  name: string;
  currency: string;
  monthly: number | null;
  yearly: number | null;
}

export interface ProvisionRequest {
  packageId: string;
  domain?: string;
  billingCycle: "monthly" | "yearly";
}

export interface ProvisionResult {
  reference: string;
  status: "pending" | "provisioning" | "active" | "failed";
  message: string;
}

export type DnsRecordType = "A" | "AAAA" | "CNAME" | "MX" | "TXT" | "NS";

export interface DnsRecord {
  id: string;
  type: DnsRecordType;
  /** Host/subdomain, e.g. "@", "www", "mail". */
  name: string;
  value: string;
  ttl: number;
  /** Priority for MX records. */
  priority?: number;
}

export interface ResellerProvider {
  readonly name: string;
  /** Check availability + pricing for a domain query across suggested TLDs. */
  /**
   * `strict`: wait for the registrar's own answer (used before a domain goes in
   * the cart). Otherwise a slow registrar may be skipped in favour of DNS.
   */
  searchDomains(query: string, tlds?: string[], opts?: { strict?: boolean }): Promise<DomainSearchResult>;
  /** List hosting plans exposed by the provider (may be merged with DB catalogue). */
  listHostingPlans(): Promise<HostingPlanSummary[]>;
  /** Kick off provisioning for an order item. Stub until real API is wired. */
  provisionHosting(request: ProvisionRequest): Promise<ProvisionResult>;
  /** DNS records for a domain the customer owns. */
  getDnsRecords(domain: string): Promise<DnsRecord[]>;
  /** Replace the DNS records for a domain. */
  setDnsRecords(domain: string, records: DnsRecord[]): Promise<{ ok: boolean; message: string }>;
}
