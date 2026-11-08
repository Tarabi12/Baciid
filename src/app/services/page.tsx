import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Section, Reveal } from "@/components/ui/section";
import { CtaBand } from "@/components/sections/cta-band";
import { Icon } from "@/components/ui/icon";
import { services } from "@/lib/content/services";

export const metadata: Metadata = {
  alternates: { canonical: "/services" },
  title: "Services",
  description:
    "Detailed services from Baciid Enterprise across ERP Solutions, Audit & Accounting, Branding, Web Development, and Cloud Services.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Practical services, delivered end to end."
        description="Explore each service in detail, what it covers, who it's for, the benefits, and how we deliver it."
      />

      <Section>
        <div className="space-y-5">
          {services.map((service, i) => (
            <Reveal key={service.slug} delay={i * 60}>
              <Link
                href={`/services/${service.slug}`}
                className="group grid gap-6 rounded-xl border border-border bg-surface p-7 transition-colors duration-200 hover:border-plum-600 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-8"
              >
                <div className="flex items-center gap-5">
                  <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-plum-600/10 text-plum-700">
                    <Icon name={service.icon} className="size-7" strokeWidth={1.5} />
                  </span>
                  <span className="font-display text-2xl font-semibold tracking-widest text-muted-foreground/40 sm:hidden">
                    {service.index}
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <span className="hidden font-display text-sm font-semibold tracking-widest text-muted-foreground/50 sm:inline">
                      {service.index}
                    </span>
                    <h2 className="text-xl font-semibold">{service.name}</h2>
                  </div>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {service.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-plum-700">
                  Learn More
                  <Icon
                    name="arrow"
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
