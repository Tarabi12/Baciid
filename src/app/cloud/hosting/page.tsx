import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { HostingPackages } from "@/components/cloud/hosting-packages";
import { DomainSearch } from "@/components/cloud/domain-search";
import { CtaBand } from "@/components/sections/cta-band";
import { Icon, type IconName } from "@/components/ui/icon";

export const metadata: Metadata = {
  alternates: { canonical: "/cloud/hosting" },
  title: "Web Hosting Packages",
  description:
    "Compare Baciid Cloud hosting packages, Starter, Business, and Professional/Enterprise. Reliable performance, free SSL, and professional support.",
};

const included: { title: string; icon: IconName; description: string }[] = [
  { title: "Free SSL", icon: "lock", description: "Secure every site with an included SSL certificate." },
  { title: "Professional support", icon: "support", description: "Help when you need it, from a team that understands business." },
  { title: "Reliable uptime", icon: "server", description: "Established infrastructure keeps your website available." },
  { title: "Scalable resources", icon: "rocket", description: "Move up as your traffic and needs grow." },
];

export default function HostingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Web Hosting"
        title="Hosting packages built for real websites."
        description="Choose the package that matches your website today, and scale up whenever you're ready. Switch between monthly and yearly billing."
      />

      <Section>
        <HostingPackages />
      </Section>

      {/* What's included */}
      <Section muted>
        <SectionHeading
          eyebrow="Included with every plan"
          title="A dependable foundation, by default."
          className="mb-12 max-w-2xl"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {included.map((item, i) => (
            <Reveal key={item.title} delay={i * 70}>
              <div className="group h-full rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                  <Icon name={item.icon} className="size-5" strokeWidth={1.9} />
                </span>
                <h3 className="mt-4 font-display font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Pair a domain */}
      <Section>
        <div className="rounded-2xl border border-border bg-surface-muted p-8 sm:p-12">
          <SectionHeading
            eyebrow="Need a domain too?"
            title="Register a domain with your hosting."
            align="center"
            className="mx-auto mb-8"
          />
          <div className="mx-auto max-w-3xl">
            <DomainSearch />
          </div>
        </div>
      </Section>

      <CtaBand
        eyebrow="Baciid Cloud"
        title="Ready to choose your plan?"
        description="Tell us about your website and we'll help you pick the right hosting package."
        primary={{ label: "Get Started", href: "/contact#start" }}
        secondary={{ label: "Compare on this page", href: "#top" }}
      />
    </>
  );
}
