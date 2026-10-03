import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading } from "@/components/ui/section";
import { DomainSearch } from "@/components/cloud/domain-search";
import { TldPricingTable } from "@/components/cloud/tld-pricing-table";
import { CtaBand } from "@/components/sections/cta-band";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = {
  title: "Domain Registration",
  description:
    "Search and register domains with Baciid Cloud. Check availability across popular extensions and secure the right domain for your business.",
};

const statuses = [
  { label: "Available", icon: "check-circle", className: "text-plum-700 bg-plum-600/10" },
  { label: "Unavailable", icon: "x", className: "text-rose-600 bg-rose-500/10" },
  { label: "Premium Domain", icon: "star", className: "text-amber-600 bg-amber-500/12" },
] as const;

export default function DomainsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Domain Registration"
        title="Find the right domain for your business."
        description="Search your domain, compare extensions, and add the ones you want to your cart. Availability and pricing are provided by our reseller network."
      />

      <Section>
        <div className="rounded-2xl border border-border bg-surface-muted p-8 sm:p-12">
          <div className="mx-auto max-w-3xl">
            <DomainSearch />
          </div>
        </div>

        {/* Status legend */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {statuses.map((s) => (
            <span
              key={s.label}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm"
            >
              <span className={`inline-flex size-6 items-center justify-center rounded-md ${s.className}`}>
                <Icon name={s.icon} className="size-3.5" />
              </span>
              {s.label}
            </span>
          ))}
        </div>
      </Section>

      {/* TLD pricing */}
      <Section muted>
        <SectionHeading
          eyebrow="Extensions"
          title="Top-level domains available."
          description="A selection of the extensions we support, with placeholder pricing. Final availability and pricing are confirmed from our reseller catalogue at checkout."
          align="center"
          className="mx-auto mb-10"
        />
        <TldPricingTable />
      </Section>

      <CtaBand
        eyebrow="Baciid Cloud"
        title="Secured your domain? Add reliable hosting."
        description="Pair your new domain with a hosting package built for your website."
        primary={{ label: "View hosting packages", href: "/cloud/hosting" }}
        secondary={{ label: "Talk to Us", href: "/contact" }}
      />
    </>
  );
}
