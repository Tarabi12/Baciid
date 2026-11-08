import Image from "next/image";
import { site } from "@/lib/site";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Icon, type IconName } from "@/components/ui/icon";
import { timesheetCapabilities, timesheetSolutions } from "@/lib/content/timesheet";

const highlights: { label: string; icon: IconName }[] = [
  { label: "Live dashboards and management reports", icon: "chart" },
  { label: "One accounting core for every module", icon: "wallet" },
  { label: "Retail, restaurants, real estate and custom systems", icon: "building" },
];

export function TimesheetShowcase() {
  return (
    <section id="timesheet" className="border-y border-border bg-surface-muted py-24 sm:py-32">
      <Container>
        {/* Intro */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-plum-600/25 bg-plum-600/[0.07] py-1 pl-1 pr-3.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-plum-700 dark:text-plum-300">
              <span className="rounded-full bg-plum-600 px-2 py-0.5 text-[10px] tracking-[0.14em] text-white">Product</span>
              TimeSheet Accountant
            </span>
            <h2 className="mt-6 text-balance text-[2.3rem] leading-[1.05] sm:text-[2.8rem] lg:text-[3.2rem]">
              Business intelligence for <span className="accent-italic">the whole business.</span>
            </h2>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
              TimeSheet Accountant is Baciid Enterprise&apos;s business and financial management
              product family. It connects everyday operations, sales, purchasing, inventory, and
              payroll, with an organized accounting core, so management always works from
              information it can trust.
            </p>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={100}>
            <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-7 shadow-[var(--shadow-card)] sm:p-8">
              <div
                className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-plum-600/10 blur-2xl"
                aria-hidden
              />
              <p className="relative text-pretty leading-relaxed text-muted-foreground">
                Reporting and analytics dashboards turn daily activity into clear information across
                sales, inventory, finance, service, and people.
              </p>
              <ul className="relative mt-6 space-y-3">
                {highlights.map((h) => (
                  <li key={h.label} className="flex items-center gap-3 text-sm font-medium text-foreground">
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-plum-600/10 text-plum-700 dark:text-plum-300">
                      <Icon name={h.icon} className="size-4" />
                    </span>
                    {h.label}
                  </li>
                ))}
              </ul>
              <div className="relative mt-7 flex flex-wrap gap-3">
                <Button href={site.timesheetAppUrl} withArrow>
                  Explore TimeSheet Accountant
                </Button>
                <Button href="/request-demo" variant="outline">
                  Request demo
                </Button>
              </div>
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
                  Timesheet Accountant · Dashboard
                </span>
                <span className="w-9" aria-hidden />
              </div>
              <Image
                src="/timesheet-dashboard-light-v2.png"
                alt="TimeSheet Accountant business dashboard, light theme"
                width={1917}
                height={911}
                className="only-light-block h-auto w-full"
                sizes="(min-width: 1024px) 1120px, 100vw"
              />
              <Image
                src="/timesheet-dashboard-dark-v2.png"
                alt="TimeSheet Accountant business dashboard, dark theme"
                width={1917}
                height={912}
                className="only-dark-block h-auto w-full"
                sizes="(min-width: 1024px) 1120px, 100vw"
              />
            </div>
          </div>
        </Reveal>

        {/* Capabilities */}
        <div className="mt-24">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <Reveal className="lg:col-span-5">
              <span className="kicker">The platform</span>
              <h3 className="mt-4 font-display text-3xl leading-tight text-foreground sm:text-[2.2rem]">
                One connected <span className="accent-italic">platform.</span>
              </h3>
              <p className="mt-3 max-w-xl text-muted-foreground">
                Everything the business runs on, working together, with every module feeding the same
                accounting core.
              </p>
            </Reveal>
            <Reveal className="lg:col-span-7" delay={80}>
              <div className="flex flex-wrap gap-2 lg:justify-end">
                <span className="mr-1 self-center text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Built for
                </span>
                {timesheetSolutions.map((sol) => (
                  <span
                    key={sol.name}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm font-medium text-foreground shadow-[var(--shadow-soft)]"
                  >
                    <Icon name={sol.icon} className="size-4 text-plum-600" />
                    {sol.name}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {timesheetCapabilities.map((cap, i) => (
              <Reveal key={cap.name} delay={i * 50}>
                <div className="group relative h-full overflow-hidden rounded-3xl border border-border bg-surface p-7 shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-0.5 hover:border-plum-600/50 hover:shadow-[var(--shadow-card)]">
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-plum-500 to-plum-700 transition-transform duration-500 group-hover:scale-x-100"
                  />
                  <div className="flex items-start justify-between">
                    <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-plum-600/10 text-plum-700 transition-colors dark:text-plum-300 duration-300 group-hover:bg-plum-600 group-hover:text-white dark:group-hover:text-white">
                      <Icon name={cap.icon} className="size-5" />
                    </span>
                    <span className="font-display text-sm tabular-nums text-muted-foreground/60">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h4 className="mt-6 font-display text-xl text-foreground">{cap.name}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{cap.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

      </Container>
    </section>
  );
}
