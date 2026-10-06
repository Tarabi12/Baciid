import { whyBaciid } from "@/lib/content/about";
import { Reveal } from "@/components/ui/reveal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { FooterPattern } from "@/components/layout/footer-pattern";

const pillars = ["Business systems", "Accounting & audit", "Brand & web", "Cloud & hosting"];

export function WhyBaciid() {
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
      {/* Intro, pinned while the points scroll past on large screens */}
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <Reveal>
            <span className="kicker">Why Baciid</span>
            <h2 className="mt-6 text-balance text-4xl leading-[1.06] sm:text-5xl">
              One partner. Multiple business needs.{" "}
              <span className="accent-italic">Practical solutions.</span>
            </h2>
            <p className="mt-6 max-w-md text-pretty leading-relaxed text-muted-foreground">
              We bring technology, finance, and brand together under one roof, so businesses move from fragmented
              processes toward connected systems and better decisions.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/contact" withArrow>
                Talk to us
              </Button>
              <Button href="/about#approach" variant="outline">
                How we work
              </Button>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="relative isolate mt-10 overflow-hidden rounded-2xl bg-[#140a22] p-7 text-white">
              <FooterPattern />
              <p className="relative text-[12px] font-medium uppercase tracking-[0.14em] text-plum-300">One connected partner</p>
              <p className="relative mt-3 font-display text-2xl leading-snug">Everything a growing business runs on, from one team.</p>
              <ul className="relative mt-6 flex flex-wrap gap-2">
                {pillars.map((p) => (
                  <li key={p} className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[13px] text-white/85">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Points: one surface, hairline dividers */}
      <div className="lg:col-span-7">
        <Reveal>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
            {whyBaciid.map((point, i) => (
              <div key={point.title} className="group relative bg-surface p-7 transition-colors duration-200 hover:bg-surface-muted sm:p-8">
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-plum-600 transition-transform duration-300 group-hover:scale-x-100"
                />
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                    <Icon name={point.icon} className="size-5" />
                  </span>
                  <span className="font-display text-sm tabular-nums text-muted-foreground/70">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-6 font-display text-xl text-foreground">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{point.description}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
