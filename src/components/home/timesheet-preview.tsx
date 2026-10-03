import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { timesheetSolutions } from "@/lib/content/timesheet";

export function TimesheetPreview() {
  return (
    <section id="timesheet" className="border-y border-border bg-ink-950 py-24 text-white sm:py-28">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <span className="kicker text-plum-300">Product · TimeSheet Accountant</span>
            <h2 className="mt-6 text-balance text-4xl leading-[1.04] text-white sm:text-5xl">
              Turn everyday business activity into{" "}
              <span className="font-display italic text-plum-300">organized information.</span>
            </h2>
            <p className="mt-6 max-w-lg text-pretty leading-relaxed text-white/60">
              Our business and financial management product family connects daily operations
              like sales, purchasing, inventory, and payroll with an organized accounting core,
              so management always has information it can use.
            </p>
            <div className="mt-9">
              <Button href="/timesheet-accountant" variant="secondary" size="lg" withArrow>
                Explore TimeSheet Accountant
              </Button>
              <p className="mt-4 text-sm text-white/45">
                A separate business application that runs independently from this website.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="kicker text-white/40">Built for</p>
            <ul className="mt-5 border-t border-white/12">
              {timesheetSolutions.map((s) => (
                <li
                  key={s.name}
                  className="flex items-baseline justify-between gap-6 border-b border-white/12 py-5"
                >
                  <span className="font-display text-xl text-white sm:text-2xl">{s.name}</span>
                  <span className="max-w-xs text-right text-sm leading-relaxed text-white/55">
                    {s.description}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
