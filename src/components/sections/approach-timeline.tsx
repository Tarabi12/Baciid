import { approachSteps } from "@/lib/content/about";
import { Reveal } from "@/components/ui/reveal";

export function ApproachTimeline() {
  return (
    <div className="relative">
      {/* connecting line (desktop) */}
      <div
        className="absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-border-strong to-transparent lg:block"
        aria-hidden
      />
      <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-7">
        {approachSteps.map((step, i) => (
          <Reveal as="li" key={step.title} delay={i * 60} className="relative">
            <div className="flex items-center gap-3 lg:flex-col lg:items-start">
              <span className="relative z-10 inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-surface font-display text-sm font-semibold text-foreground shadow-[var(--shadow-soft)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-base font-semibold lg:mt-4">{step.title}</h3>
            </div>
            <p className="mt-2 pl-[3.75rem] text-sm leading-relaxed text-muted-foreground lg:pl-0">
              {step.description}
            </p>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
