import type { Metadata } from "next";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { BusinessCycle } from "@/components/sections/business-cycle";
import { CtaBand } from "@/components/sections/cta-band";
import {
  timesheetCapabilities,
  timesheetSolutions,
} from "@/lib/content/timesheet";

export const metadata: Metadata = {
  alternates: { canonical: "/timesheet-accountant" },
  title: "TimeSheet Accountant",
  description:
    "TimeSheet Accountant is Baciid Enterprise's business and financial management product family, connecting daily operations with an organized accounting core.",
};

export default function TimesheetPage() {
  return (
    <>
      <PageHeader
        eyebrow="Product Family"
        title="TimeSheet Accountant"
        description="Turn everyday business activity into organized information. Our business and financial management product family connects daily operations with an organized accounting core."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href={site.timesheetAppUrl} variant="secondary" size="lg" withArrow>
            Explore TimeSheet Accountant
          </Button>
          <Button href="/contact#start" size="lg" variant="outline">
            Request a demo
          </Button>
        </div>
      </PageHeader>

      {/* Separate-system note */}
      <Section className="py-12">
        <Reveal>
          <div className="flex items-start gap-4 rounded-2xl border border-border bg-surface-muted p-6">
            <Icon name="alert" className="mt-0.5 size-6 shrink-0 text-plum-700" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">A separate application.</span>{" "}
              TimeSheet Accountant runs as its own business system with a dedicated login,
              independent from this corporate website. The button above opens the product
              experience. Specific modules are configured according to the agreed solution scope.
            </p>
          </div>
        </Reveal>
      </Section>

      {/* Solution categories */}
      <Section className="pt-4">
        <SectionHeading
          eyebrow="Solutions"
          title="Configured for how your business runs."
          description="Industry-focused solutions, with the flexibility to build custom systems around specific requirements."
          className="mb-12 max-w-2xl"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {timesheetSolutions.map((s, i) => (
            <Reveal key={s.name} delay={i * 70}>
              <div className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                  <Icon name={s.icon} className="size-6" strokeWidth={1.7} />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold">{s.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Capabilities */}
      <Section muted>
        <SectionHeading
          eyebrow="Core capabilities"
          title="Operations connected to an accounting core."
          description="Across the product family, everyday activity flows into organized financial information management can use."
          className="mb-12 max-w-2xl"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {timesheetCapabilities.map((c, i) => (
            <Reveal key={c.name} delay={i * 60}>
              <div className="group h-full rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                  <Icon name={c.icon} className="size-5" strokeWidth={1.9} />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold">{c.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{c.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Business cycle */}
      <Section>
        <div className="relative overflow-hidden rounded-2xl bg-ink-950 px-6 py-14 text-center sm:px-12">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.1]" aria-hidden />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-300">
              The business cycle
            </p>
            <h2 className="mx-auto mt-4 max-w-2xl text-balance text-2xl font-semibold text-white sm:text-3xl">
              From a single record to sustainable growth.
            </h2>
            <div className="mt-10">
              <BusinessCycle variant="dark" />
            </div>
            <p className="mx-auto mt-8 max-w-xl text-sm leading-relaxed text-white/60">
              The objective is not simply to record transactions, it is to turn everyday
              business activity into organized information that management can use.
            </p>
          </div>
        </div>
      </Section>

      <CtaBand
        eyebrow="TimeSheet Accountant"
        title="See how organized information changes decisions."
        description="Talk to us about the right TimeSheet Accountant solution for your business, retail, restaurants, real estate, or a customized system."
        primary={{ label: "Explore the product", href: site.timesheetAppUrl }}
        secondary={{ label: "Talk to Us", href: "/contact" }}
      />
    </>
  );
}
