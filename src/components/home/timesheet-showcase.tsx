import Image from "next/image";
import { site } from "@/lib/site";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { timesheetCapabilities, timesheetSolutions } from "@/lib/content/timesheet";
import { TimesheetPricing } from "./timesheet-pricing";

export function TimesheetShowcase() {
  return (
    <section id="timesheet" className="border-y border-border bg-surface-muted py-24 sm:py-32">
      <Container>
        {/* Intro */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <span className="kicker text-plum-700">Product · TimeSheet Accountant</span>
            <h2 className="mt-6 text-balance text-[2.3rem] leading-[1.05] sm:text-[2.8rem] lg:text-[3.2rem]">
              Business intelligence for the whole business.
            </h2>
            <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
              TimeSheet Accountant is Baciid Enterprise&apos;s business and financial management
              product family. It connects everyday operations, sales, purchasing, inventory, and
              payroll, with an organized accounting core, so management always works from
              information it can trust.
            </p>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={100}>
            <p className="text-pretty leading-relaxed text-muted-foreground">
              Reporting and analytics dashboards turn daily activity into clear information across
              sales, inventory, finance, service, and people. Built for retail, restaurants, real
              estate, and fully customized business systems.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={site.timesheetAppUrl} withArrow>
                Explore TimeSheet Accountant
              </Button>
              <Button href="/request-demo" variant="outline">
                Request demo
              </Button>
            </div>
          </Reveal>
        </div>

        {/* Product screenshot, Linear-style frame (swaps with the theme) */}
        <Reveal className="mt-16" delay={120}>
          <div className="relative">
            <div
              className="pointer-events-none absolute -inset-6 -z-10 rounded-2xl bg-plum-600/8 blur-3xl"
              aria-hidden
            />
            <div className="overflow-hidden rounded-xl border border-border-strong bg-surface shadow-[var(--shadow-lift)]">
              {/* window chrome */}
              <div className="flex items-center gap-3 border-b border-border bg-surface-muted px-4 py-2.5">
                <div className="flex gap-1.5">
                  <span className="size-3 rounded-full bg-border-strong" />
                  <span className="size-3 rounded-full bg-border-strong" />
                  <span className="size-3 rounded-full bg-border-strong" />
                </div>
                <span className="mx-auto rounded-md bg-surface px-3 py-1 text-xs text-muted-foreground">
                  Timesheet Accountant · Reporting &amp; Analytics
                </span>
                <span className="w-9" aria-hidden />
              </div>
              <Image
                src="/timesheet-light.png"
                alt="TimeSheet Accountant reporting and analytics dashboard, light theme"
                width={1917}
                height={911}
                className="only-light-block h-auto w-full"
                sizes="(min-width: 1024px) 1120px, 100vw"
              />
              <Image
                src="/timesheet-dark.png"
                alt="TimeSheet Accountant reporting and analytics dashboard, dark theme"
                width={1917}
                height={907}
                className="only-dark-block h-auto w-full"
                sizes="(min-width: 1024px) 1120px, 100vw"
              />
            </div>
          </div>
        </Reveal>

        {/* Capabilities */}
        <div className="mt-20">
          <Reveal>
            <h3 className="font-display text-2xl text-foreground">One connected platform</h3>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Everything the business runs on, working together.
            </p>
          </Reveal>
          <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {timesheetCapabilities.map((cap, i) => (
              <Reveal key={cap.name} delay={i * 50}>
                <div className="h-full bg-surface p-6">
                  <h4 className="font-display text-lg text-foreground">{cap.name}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {cap.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Built for */}
        <Reveal className="mt-12">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="kicker">Built for</span>
            {timesheetSolutions.map((s, i) => (
              <span key={s.name} className="flex items-center gap-3">
                {i > 0 && <span className="h-1 w-1 rounded-full bg-plum-500" aria-hidden />}
                <span className="text-sm font-medium text-foreground">{s.name}</span>
              </span>
            ))}
          </div>
        </Reveal>

        {/* Plans */}
        <div className="mt-20">
          <Reveal>
            <h3 className="font-display text-2xl text-foreground">Plans for every stage</h3>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Start small and scale up as the business grows. Every plan includes a 14-day trial.
            </p>
          </Reveal>
          <div className="mt-8">
            <TimesheetPricing />
          </div>
        </div>
      </Container>
    </section>
  );
}
