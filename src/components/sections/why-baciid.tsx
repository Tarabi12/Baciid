import { whyBaciid } from "@/lib/content/about";
import { Reveal } from "@/components/ui/reveal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

/** Why Baciid: a short intro, then six reasons in a plain three-column list. */
export function WhyBaciid() {
  return (
    <div>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <Reveal className="lg:col-span-7">
          <span className="kicker">Why Baciid</span>
          <h2 className="mt-6 text-balance text-4xl leading-[1.06] sm:text-5xl">
            One partner. Multiple business needs. <span className="accent-italic">Practical solutions.</span>
          </h2>
        </Reveal>
        <Reveal className="lg:col-span-5" delay={80}>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            We bring technology, finance, and brand together under one roof, so businesses move from fragmented
            processes toward connected systems and better decisions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/contact" withArrow>
              Talk to us
            </Button>
            <Button href="/about#approach" variant="outline">
              How we work
            </Button>
          </div>
        </Reveal>
      </div>

      <div className="mt-16 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {whyBaciid.map((point, i) => (
          <Reveal key={point.title} delay={i * 50}>
            <div className="border-t border-border pt-6">
              <Icon name={point.icon} className="size-5 text-plum-600" />
              <h3 className="mt-4 font-display text-lg text-foreground">{point.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{point.description}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
