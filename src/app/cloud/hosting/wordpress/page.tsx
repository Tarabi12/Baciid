import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { HostingPackages } from "@/components/cloud/hosting-packages";
import { CtaBand } from "@/components/sections/cta-band";
import { Icon, type IconName } from "@/components/ui/icon";
import { wordpressPackages } from "@/lib/content/hosting";

export const metadata: Metadata = {
  alternates: { canonical: "/cloud/hosting/wordpress" },
  title: "Hosting for WordPress",
  description:
    "Managed WordPress hosting from Baciid Cloud: automatic updates, staging, caching, and support optimized for WordPress.",
};

const included: { title: string; icon: IconName; description: string }[] = [
  { title: "Managed updates", icon: "refresh", description: "Core and plugin updates handled for you." },
  { title: "Built-in caching", icon: "zap", description: "Optimized performance out of the box." },
  { title: "Staging sites", icon: "layers", description: "Test changes safely before going live." },
  { title: "WordPress support", icon: "support", description: "Help from a team that knows WordPress." },
];

export default function WordpressPage() {
  return (
    <>
      <PageHeader
        eyebrow="Hosting for WordPress"
        title="Managed hosting, optimized for WordPress."
        description="Fast, secure, managed WordPress hosting, billed yearly. We can install WordPress for you, ready to publish."
      />

      <Section>
        <HostingPackages plans={wordpressPackages} pool="wordpress" />
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Included with every plan"
          title="Everything WordPress needs, managed."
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

      <CtaBand
        eyebrow="Baciid Cloud"
        title="Launch your WordPress site with confidence."
        description="Tell us about your site and we'll help you pick the right WordPress plan."
        primary={{ label: "Get Started", href: "/contact#start" }}
        secondary={{ label: "Talk to Us", href: "/contact" }}
      />
    </>
  );
}
