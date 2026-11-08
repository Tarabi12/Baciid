import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { HostingPackages } from "@/components/cloud/hosting-packages";
import { CtaBand } from "@/components/sections/cta-band";
import { Icon, type IconName } from "@/components/ui/icon";
import { vpsPackages } from "@/lib/content/hosting";

export const metadata: Metadata = {
  alternates: { canonical: "/cloud/hosting/vps" },
  title: "VPS Hosting",
  description:
    "Baciid Cloud VPS hosting: dedicated resources, full root access, and scalable performance for demanding projects.",
};

const included: { title: string; icon: IconName; description: string }[] = [
  { title: "Full root access", icon: "lock", description: "Complete control over your server and stack." },
  { title: "Dedicated resources", icon: "server", description: "Guaranteed CPU, RAM, and NVMe storage." },
  { title: "Scalable performance", icon: "rocket", description: "Move up a tier whenever you need more." },
  { title: "Professional support", icon: "support", description: "Help from a team that understands business." },
];

export default function VpsPage() {
  return (
    <>
      <PageHeader
        eyebrow="VPS Hosting"
        title="Dedicated resources and full control."
        description="A virtual private server with guaranteed resources and root access, billed yearly. Pick a plan below, or talk to us about a custom setup."
      />

      <Section>
        <HostingPackages plans={vpsPackages} pool="vps" />
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Included with every VPS"
          title="Built for control and performance."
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
        title="Ready to scale on a VPS?"
        description="Tell us about your project and we'll help you pick the right VPS plan."
        primary={{ label: "Get Started", href: "/contact#start" }}
        secondary={{ label: "Talk to Us", href: "/contact" }}
      />
    </>
  );
}
