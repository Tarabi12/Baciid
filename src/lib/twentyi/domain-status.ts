/**
 * Is a hosting domain actually live? A 20i package can exist for a domain that
 * nobody has registered, or one whose nameservers point somewhere else, so
 * this checks public DNS (and the registrar when DNS has nothing). Server-only.
 */
import { promises as dns } from "dns";
import { domainCan } from "./api";

export const HOSTING_NAMESERVERS = ["ns1.stackdns.com", "ns2.stackdns.com", "ns3.stackdns.com", "ns4.stackdns.com"];

export type DomainStatus =
  | { state: "live"; nameservers: string[] }
  | { state: "elsewhere"; nameservers: string[] }
  | { state: "unregistered" }
  | { state: "unknown" };

export async function domainStatus(domain: string): Promise<DomainStatus> {
  try {
    const ns = (await dns.resolveNs(domain)).map((n) => n.toLowerCase()).sort();
    return { state: ns.some((n) => n.endsWith(".stackdns.com")) ? "live" : "elsewhere", nameservers: ns };
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code !== "ENOTFOUND" && code !== "ENODATA") return { state: "unknown" };
    // No DNS at all: ask the registrar whether anyone owns it.
    const can = await domainCan(domain).catch(() => null);
    return can === "register" ? { state: "unregistered" } : { state: "unknown" };
  }
}
