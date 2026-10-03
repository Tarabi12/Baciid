import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ApproachTimeline } from "@/components/sections/approach-timeline";
import { CtaBand } from "@/components/sections/cta-band";
import {
  coreValues,
  mission,
  vision,
  whatWeSolve,
} from "@/lib/content/about";

export const metadata: Metadata = {
  title: "About",
  description:
    "Baciid Enterprise is a business technology and professional services company helping businesses become organized, digital, financially informed, and operationally efficient.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Baciid Enterprise"
        title="Building the systems, presence, and financial structure businesses need."
        description="We combine technology, digital solutions, branding, financial services, and cloud into one practical business-services ecosystem, designed around the way businesses actually work."
      >
        <Button href="/contact" withArrow>
          Talk to Us
        </Button>
      </PageHeader>

      {/* Who we are / approach / what we solve */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-soft)]">
              <h2 className="font-display text-2xl font-semibold">Who We Are</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Baciid Enterprise is a business technology and professional services
                company focused on helping businesses become more organized, digital,
                financially informed, and operationally efficient. We don't aim to add
                complexity, we build practical solutions around how businesses really work.
              </p>
              <h3 className="mt-8 font-display text-lg font-semibold">Our Approach</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                We bring financial systems, website development, media services, and
                professional audit and accounting together, helping businesses move from
                fragmented processes toward connected systems and better decisions.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-2xl border border-border bg-surface-muted p-8">
              <h2 className="font-display text-2xl font-semibold">What We Solve</h2>
              <ul className="mt-5 space-y-3.5">
                {whatWeSolve.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Icon name="check-circle" className="mt-0.5 size-5 shrink-0 text-plum-700" />
                    <span className="leading-relaxed text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Vision & Mission */}
      <Section muted>
        <div className="grid gap-6 lg:grid-cols-2">
          {[
            { label: "Vision", icon: "compass", text: vision },
            { label: "Mission", icon: "target", text: mission },
          ].map((item, i) => (
            <Reveal key={item.label} delay={i * 100}>
              <div className="flex h-full flex-col rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700">
                  <Icon name={item.icon as "compass"} className="size-6" />
                </span>
                <h2 className="mt-6 font-display text-2xl font-semibold">Our {item.label}</h2>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Core Values */}
      <Section>
        <SectionHeading
          eyebrow="Core Values"
          title="The principles behind every engagement."
          align="center"
          className="mx-auto mb-12"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {coreValues.map((value, i) => (
            <Reveal key={value.name} delay={i * 60}>
              <div className="group h-full rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                  <Icon name={value.icon} className="size-5" strokeWidth={1.9} />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold">{value.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {value.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Approach */}
      <Section muted id="approach">
        <SectionHeading
          eyebrow="Our Approach"
          title="A structured, transparent way of working."
          align="center"
          className="mx-auto mb-16"
        />
        <ApproachTimeline />
      </Section>

      <CtaBand
        title="Let's build something practical together."
        description="Whether you need systems, financial services, a brand, a website, or reliable cloud infrastructure, we're one partner for it all."
      />
    </>
  );
}
