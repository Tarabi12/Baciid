import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";
import { ApproachTimeline } from "@/components/sections/approach-timeline";
import { CtaBand } from "@/components/sections/cta-band";
import { FooterPattern } from "@/components/layout/footer-pattern";
import { coreValues, mission, vision, whatWeSolve } from "@/lib/content/about";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description:
    "Baciid Enterprise is a business technology and professional services company helping businesses become organized, digital, financially informed, and operationally efficient.",
};

const disciplines: { icon: IconName; title: string; text: string }[] = [
  { icon: "layers", title: "Business systems", text: "ERP, inventory and operations on one connected core." },
  { icon: "wallet", title: "Accounting & audit", text: "Records, reviews and year-end closing done properly." },
  { icon: "sparkles", title: "Brand & web", text: "Identity, websites and the digital presence around them." },
  { icon: "cloud", title: "Cloud & hosting", text: "Domains, hosting and email that stay online." },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-border">
        <Container className="py-16 sm:py-20 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="kicker text-plum-700">About Baciid Enterprise</span>
              <h1 className="mt-6 text-balance text-4xl leading-[1.04] sm:text-5xl lg:text-[3.6rem]">
                Building the systems, presence and financial structure{" "}
                <span className="accent-italic">businesses need.</span>
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-[1.05rem] leading-relaxed text-muted-foreground">
                We combine technology, digital solutions, branding, financial services and cloud into one practical
                business-services ecosystem, designed around the way businesses actually work.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/contact" withArrow>
                  Talk to us
                </Button>
                <Button href="/solutions" variant="outline">
                  Our solutions
                </Button>
              </div>
            </div>

            <Reveal delay={100} className="lg:col-span-5">
              <div className="relative isolate overflow-hidden rounded-2xl bg-[#140a22] p-7 text-white sm:p-8">
                <FooterPattern />
                <p className="relative text-[12px] font-medium uppercase tracking-[0.14em] text-plum-300">What we bring together</p>
                <ul className="relative mt-6 space-y-5">
                  {disciplines.map((d) => (
                    <li key={d.title} className="flex gap-4">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-plum-200">
                        <Icon name={d.icon} className="size-[18px]" />
                      </span>
                      <span>
                        <span className="block font-medium">{d.title}</span>
                        <span className="mt-0.5 block text-sm text-white/55">{d.text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Who we are + what we solve */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <span className="kicker">Who we are</span>
            <p className="mt-6 text-pretty font-display text-[1.6rem] leading-snug text-foreground sm:text-[1.85rem]">
              A business technology and professional services company focused on helping businesses become more
              organized, digital, financially informed and operationally efficient.
            </p>
            <p className="mt-6 max-w-xl leading-relaxed text-muted-foreground">
              We don&apos;t add complexity. We bring financial systems, website development, media services and
              professional audit and accounting together, helping businesses move from fragmented processes toward
              connected systems and better decisions.
            </p>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-6">
            <div className="rounded-2xl border border-border bg-surface">
              <p className="border-b border-border px-6 py-4 text-[13px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                What we solve
              </p>
              <ol className="divide-y divide-border">
                {whatWeSolve.map((item, i) => (
                  <li key={item} className="flex items-start gap-5 px-6 py-4">
                    <span className="mt-0.5 font-display text-sm tabular-nums text-plum-700">{String(i + 1).padStart(2, "0")}</span>
                    <span className="leading-relaxed text-foreground">{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Vision & Mission */}
      <section className="relative isolate overflow-hidden bg-[#140a22] text-white">
        <FooterPattern />
        <Container className="relative py-20 sm:py-24">
          <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-2">
            {[
              { label: "Vision", icon: "compass" as IconName, text: vision },
              { label: "Mission", icon: "target" as IconName, text: mission },
            ].map((item, i) => (
              <Reveal key={item.label} delay={i * 100} className="h-full">
                <div className="flex h-full flex-col bg-[#140a22]/95 p-8 sm:p-10">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/25 text-plum-200">
                    <Icon name={item.icon} className="size-5" />
                  </span>
                  <p className="mt-6 text-[12px] font-medium uppercase tracking-[0.14em] text-plum-300">Our {item.label.toLowerCase()}</p>
                  <p className="mt-3 text-pretty font-display text-[1.45rem] leading-snug text-white/95 sm:text-[1.6rem]">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Core values */}
      <Section>
        <SectionHeading eyebrow="Core values" title="The principles behind every engagement." className="mb-12 max-w-2xl" />
        <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {coreValues.map((value, i) => (
            <Reveal key={value.name} delay={i * 50} className="h-full">
              <div className="group h-full bg-surface p-7 transition-colors duration-200 hover:bg-surface-muted">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                  <Icon name={value.icon} className="size-5" strokeWidth={1.9} />
                </span>
                <h3 className="mt-5 font-display text-lg">{value.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{value.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Approach */}
      <Section muted id="approach">
        <SectionHeading eyebrow="Our approach" title="A structured, transparent way of working." className="mb-16 max-w-2xl" />
        <ApproachTimeline />
      </Section>

      <CtaBand
        title="Let's build something practical together."
        description="Whether you need systems, financial services, a brand, a website, or reliable cloud infrastructure, we're one partner for it all."
      />
    </>
  );
}
