import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";
import { DomainSearch } from "@/components/cloud/domain-search";
import { HostingPackages } from "@/components/cloud/hosting-packages";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata: Metadata = {
  alternates: { canonical: "/cloud" },
  title: "Cloud, Hosting & Domains",
  description:
    "Baciid Cloud: search and register domains, choose reliable web hosting packages, and manage your services, a dependable foundation for your online presence.",
};

const flow: { step: string; label: string; icon: IconName }[] = [
  { step: "01", label: "Search domain", icon: "search" },
  { step: "02", label: "Select domain", icon: "globe" },
  { step: "03", label: "Choose hosting", icon: "server" },
  { step: "04", label: "Configure package", icon: "puzzle" },
  { step: "05", label: "Add to cart", icon: "cart" },
  { step: "06", label: "Checkout & pay", icon: "wallet" },
  { step: "07", label: "Confirmation", icon: "check-circle" },
];

const portal: { label: string; icon: IconName }[] = [
  { label: "My Services", icon: "layers" },
  { label: "Domains", icon: "globe" },
  { label: "Hosting", icon: "server" },
  { label: "Invoices", icon: "receipt" },
  { label: "Payments", icon: "wallet" },
  { label: "Renewals", icon: "refresh" },
  { label: "Support Tickets", icon: "support" },
  { label: "Account Settings", icon: "users" },
];

export default function CloudPage() {
  return (
    <>
      <PageHeader
        eyebrow="Baciid Cloud"
        title="Reliable hosting and domains for your business."
        description="Everything you need for a dependable online presence, register a domain, choose a hosting package, and manage renewals from one account."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/cloud/hosting" withArrow>
            View hosting packages
          </Button>
          <Button href="/cloud/domains" variant="outline">
            Search domains
          </Button>
        </div>
      </PageHeader>

      {/* Domain search */}
      <Section id="domains">
        <div className="rounded-2xl border border-border bg-surface-muted p-8 sm:p-12">
          <SectionHeading
            eyebrow="Domain registration"
            title="Find the right domain for your business."
            description="Search across popular extensions and add domains to your cart. Availability and pricing come from our reseller network."
            align="center"
            className="mx-auto mb-8"
          />
          <div className="mx-auto max-w-3xl">
            <DomainSearch />
          </div>
        </div>
      </Section>

      {/* Hosting packages */}
      <Section id="packages" muted>
        <SectionHeading
          eyebrow="Hosting packages"
          title="Choose a package that fits your website."
          description="From a first small website to scalable infrastructure for larger organizations."
          align="center"
          className="mx-auto mb-4"
        />
        <div className="mt-10">
          <HostingPackages />
        </div>
      </Section>

      {/* Commerce flow */}
      <Section>
        <SectionHeading
          eyebrow="How it works"
          title="A clean, simple checkout flow."
          description="From search to confirmation, designed to work beautifully on desktop and mobile."
          className="mb-12 max-w-2xl"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {flow.map((f, i) => (
            <Reveal key={f.step} delay={i * 50}>
              <div className="flex h-full items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-soft)] lg:flex-col lg:items-start lg:gap-4">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700">
                  <Icon name={f.icon} className="size-5" />
                </span>
                <div>
                  <p className="font-display text-xs font-semibold text-muted-foreground/60">{f.step}</p>
                  <p className="text-sm font-medium">{f.label}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Customer portal preview */}
      <Section muted>
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <Reveal>
            <div>
              <SectionHeading
                eyebrow="Customer portal"
                title="Manage everything in one place."
                description="A dedicated customer portal for your cloud services, separate from the TimeSheet Accountant application."
              />
              <p className="mt-5 text-sm text-muted-foreground">Coming soon as part of Baciid Cloud.</p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {portal.map((p) => (
                <div key={p.label} className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-soft)]">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700">
                    <Icon name={p.icon} className="size-5" />
                  </span>
                  <span className="text-sm font-medium leading-tight">{p.label}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Baciid Cloud"
        title="Get your business online with confidence."
        description="Register a domain, choose hosting, and let us handle the reliable foundation, so you can focus on your business."
        primary={{ label: "Get Started", href: "/cloud/hosting" }}
        secondary={{ label: "Talk to Us", href: "/contact" }}
      />
    </>
  );
}
