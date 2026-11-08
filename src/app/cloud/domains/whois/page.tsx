import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { CtaBand } from "@/components/sections/cta-band";
import { Icon, type IconName } from "@/components/ui/icon";
import { WhoisLookup } from "@/components/cloud/whois-lookup";

export const metadata: Metadata = {
  alternates: { canonical: "/cloud/domains/whois" },
  title: "Whois Lookup",
  description:
    "Look up domain registration details with Baciid Cloud: status, key dates and registrar.",
};

const shows: { title: string; description: string; icon: IconName }[] = [
  { title: "Registration status", description: "See whether a domain is registered or available.", icon: "check-circle" },
  { title: "Key dates", description: "Registration, update, and expiry dates for the domain.", icon: "refresh" },
  { title: "Registrar", description: "The registrar and name servers the domain uses.", icon: "server" },
];

export default function WhoisPage() {
  return (
    <>
      <PageHeader
        eyebrow="Domains"
        title="Look up domain details with Whois."
        description="Check registration information for any domain: its status, key dates and registrar."
      />

      <Section>
        <WhoisLookup />
      </Section>

      <Section muted>
        <SectionHeading eyebrow="What Whois shows" title="Registration details at a glance." className="mb-12 max-w-2xl" />
        <div className="grid gap-5 sm:grid-cols-3">
          {shows.map((s, i) => (
            <Reveal key={s.title} delay={i * 70}>
              <div className="group h-full rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                  <Icon name={s.icon} className="size-5" strokeWidth={1.9} />
                </span>
                <h3 className="mt-4 font-display font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <CtaBand
        eyebrow="Baciid Cloud"
        title="Found the domain you want?"
        description="Search availability and register it in a few steps."
        primary={{ label: "Buy a domain", href: "/cloud/domains" }}
        secondary={{ label: "Talk to Us", href: "/contact" }}
      />
    </>
  );
}
