import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { timesheetCapabilities } from "@/lib/content/timesheet";

export function Capabilities() {
  return (
    <section className="py-24 sm:py-28">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <span className="kicker text-plum-700">Capabilities</span>
                <h2 className="mt-6 text-balance text-4xl leading-[1.06] sm:text-[2.9rem]">
                  One connected core for the whole business.
                </h2>
                <p className="mt-6 text-pretty leading-relaxed text-muted-foreground">
                  Baciid brings operations and finance into a single, organized system, so daily
                  work turns into information leadership can act on.
                </p>
                <div className="mt-8">
                  <Button href="/timesheet-accountant" variant="outline" withArrow>
                    Explore TimeSheet Accountant
                  </Button>
                </div>
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-8">
            <dl className="border-t border-border-strong">
              {timesheetCapabilities.map((cap, i) => (
                <Reveal key={cap.name} delay={i * 60}>
                  <div className="group grid grid-cols-[auto_1fr] items-baseline gap-x-6 border-b border-border py-6 transition-colors sm:grid-cols-[3rem_14rem_1fr]">
                    <dt className="font-display text-sm font-bold text-plum-700">
                      {String(i + 1).padStart(2, "0")}
                    </dt>
                    <dt className="font-display text-xl text-foreground transition-colors group-hover:text-plum-700">
                      {cap.name}
                    </dt>
                    <dd className="col-span-2 mt-1 text-pretty leading-relaxed text-muted-foreground sm:col-span-1 sm:mt-0">
                      {cap.description}
                    </dd>
                  </div>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </Container>
    </section>
  );
}
