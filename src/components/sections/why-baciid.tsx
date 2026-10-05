import { whyBaciid } from "@/lib/content/about";
import { Reveal } from "@/components/ui/reveal";

export function WhyBaciid() {
  return (
    <div>
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <span className="kicker">Why Baciid</span>
            <h2 className="mt-6 max-w-2xl text-balance text-4xl leading-[1.06] sm:text-5xl">
              One partner. Multiple business needs.{" "}
              <span className="accent-italic">Practical solutions.</span>
            </h2>
          </div>
          <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground lg:col-span-5">
            We bring technology, finance, and brand together under one roof, so businesses
            move from fragmented processes toward connected systems and better decisions.
          </p>
        </div>
      </Reveal>

      <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {whyBaciid.map((point, i) => (
          <Reveal key={point.title} delay={i * 70} className="h-full">
            <div className="h-full rounded-2xl border border-border bg-surface p-7 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]">
              <span className="font-display text-3xl font-bold text-plum-700">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-5 font-display text-lg text-foreground">{point.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {point.description}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
