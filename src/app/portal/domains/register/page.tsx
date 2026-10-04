import type { Metadata } from "next";
import Link from "next/link";
import { genericTlds, countryTlds, domainYearlyPrice, domainRenewalPrice } from "@/lib/content/hosting";
import { PageHeader, Panel, Table, THead, TBody, Th, Td } from "@/components/dashboard/kit";
import { DomainsTabs } from "@/components/portal/section-tabs";
import { DomainFinder } from "@/components/portal/domain-finder";

export const metadata: Metadata = { title: "Register a domain" };

function usd(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

const featured = [".com", ".so", ".net", ".org", ".co", ".io"];

export default async function RegisterDomainPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const rows = featured.map((tld) => {
    const known = [...genericTlds, ...countryTlds].find((r) => r.tld === tld);
    return {
      tld,
      price: domainYearlyPrice(tld),
      renewal: domainRenewalPrice(tld),
      privacy: known?.privacy ?? false,
    };
  });

  return (
    <>
      <PageHeader title="Register a domain" description="Check availability across popular extensions and add the ones you want to your cart." />
      <DomainsTabs active="register" />

      <DomainFinder initialQuery={q ?? ""} />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <Panel title="Extension pricing" description="Yearly prices in USD. The first-year price applies to new registrations." flush>
          <Table>
            <THead>
              <tr>
                <Th>Extension</Th>
                <Th className="text-right">Register</Th>
                <Th className="text-right">Renew</Th>
                <Th className="hidden sm:table-cell">WHOIS privacy</Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((r) => (
                <tr key={r.tld}>
                  <Td className="font-medium text-foreground">{r.tld}</Td>
                  <Td className="text-right tabular-nums">{usd(r.price)}</Td>
                  <Td className="text-right tabular-nums text-muted-foreground">{usd(r.renewal)}</Td>
                  <Td className="hidden text-muted-foreground sm:table-cell">{r.privacy ? "Included" : "Not supported by registry"}</Td>
                </tr>
              ))}
            </TBody>
          </Table>
        </Panel>

        <div className="space-y-4">
          <Panel title="Included with every domain">
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>DNS management from your portal</li>
              <li>Nameserver changes handled by our team</li>
              <li>Expiry dates and renewals tracked on your dashboard</li>
              <li>One invoice for domains, hosting and services</li>
            </ul>
          </Panel>
          <Panel title="Already own a domain?">
            <p className="text-sm text-muted-foreground">
              Move it to Baciid to manage billing, DNS and hosting in one place.
            </p>
            <Link href="/cloud/domains/transfer" className="mt-3 inline-block text-sm font-medium text-plum-700 hover:underline">
              Start a transfer
            </Link>
          </Panel>
        </div>
      </div>
    </>
  );
}
