import { getResellerProvider } from "./reseller";
import type { DomainSearchResult, DnsRecord } from "./reseller";

/**
 * Domain service, the single entry point the app uses for domain operations.
 * It delegates to whichever reseller provider is configured. API routes and
 * server components should call this, never a vendor SDK directly.
 */
export async function searchDomains(
  query: string,
  tlds?: string[],
  opts?: { strict?: boolean },
): Promise<DomainSearchResult> {
  const provider = getResellerProvider();
  return provider.searchDomains(query, tlds, opts);
}

/** DNS records for a domain, via the configured reseller provider. */
export async function getDnsRecords(domain: string): Promise<DnsRecord[]> {
  const provider = getResellerProvider();
  return provider.getDnsRecords(domain);
}
