import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { cn, formatCurrency } from "@/lib/utils";
import { timesheetPlans } from "@/lib/content/timesheet-pricing";

export function TimesheetPricing() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {timesheetPlans.map((p, i) => (
        <Reveal key={p.id} delay={i * 70} className="h-full">
          <div
            className={cn(
              "flex h-full flex-col rounded-2xl border bg-surface p-6 shadow-[var(--shadow-soft)]",
              p.recommended ? "border-plum-600 ring-1 ring-plum-600" : "border-border",
            )}
          >
            <div className="flex items-center gap-2">
              <h4 className="font-display text-xl text-foreground">{p.name}</h4>
              {p.recommended && (
                <span className="rounded-full bg-plum-600/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-plum-700">
                  Recommended
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{p.subtitle}</p>

            <div className="mt-4 flex items-end justify-between gap-3">
              <div className="flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold text-foreground">
                  {formatCurrency(p.priceMonthly)}
                </span>
                <span className="text-sm text-muted-foreground">/mo</span>
              </div>
              <span className="text-right text-xs text-muted-foreground">
                {formatCurrency(p.priceYearly)}/yr
                <br />
                14-day trial
              </span>
            </div>

            {/* limits */}
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-border bg-surface-muted p-4 text-sm">
              {p.stats.map((s) => (
                <div key={s.label} className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">{s.label}</dt>
                  <dd className="font-semibold text-foreground">{s.value}</dd>
                </div>
              ))}
            </dl>

            {/* modules */}
            <p className="mt-5 kicker text-[0.6rem]">Modules</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {p.modules.map((m) => (
                <span
                  key={m}
                  className="rounded-md border border-border bg-surface-muted px-2 py-0.5 text-xs text-foreground"
                >
                  {m}
                </span>
              ))}
            </div>

            {/* capabilities */}
            <p className="mt-4 kicker text-[0.6rem]">Capabilities</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {p.capabilities.map((c) => (
                <span
                  key={c}
                  className="rounded-md border border-plum-600/25 bg-plum-600/10 px-2 py-0.5 text-xs font-medium text-plum-700"
                >
                  {c}
                </span>
              ))}
            </div>

            <Button
              href={site.timesheetAppUrl}
              variant={p.recommended ? "primary" : "outline"}
              className="mt-6 w-full"
            >
              Start 14-day trial
            </Button>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
