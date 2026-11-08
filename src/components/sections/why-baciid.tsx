import Link from "next/link";
import { whyBaciid } from "@/lib/content/about";
import { Reveal } from "@/components/ui/reveal";
import { Icon, type IconName } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { FooterPattern } from "@/components/layout/footer-pattern";

const pillars: { label: string; href: string; icon: IconName }[] = [
  { label: "Business systems", href: "/services/erp-solutions", icon: "layers" },
  { label: "Accounting & audit", href: "/services/audit-accounting", icon: "wallet" },
  { label: "Brand & web", href: "/services/branding", icon: "sparkles" },
  { label: "Cloud & hosting", href: "/cloud", icon: "cloud" },
];

/**
 * Why Baciid: a heading row, then a bento grid: one dark "connected partner"
 * card linking the four service pillars, beside six reason cards.
 */
export function WhyBaciid() {
  return (
    <div>
      {/* Heading row */}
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

      {/* Bento */}
      <div className="mt-14 grid gap-5 lg:grid-cols-3">
        <Reveal className="lg:row-span-3">
          <div className="relative isolate flex h-full flex-col overflow-hidden rounded-3xl bg-[#140a22] p-8 text-white shadow-[var(--shadow-lift)] sm:p-9">
            <FooterPattern />
            <div
              className="pointer-events-none absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-plum-600/40 blur-3xl"
              aria-hidden
            />
            <p className="relative text-[12px] font-medium uppercase tracking-[0.14em] text-plum-300">
              One connected partner
            </p>
            <p className="relative mt-4 font-display text-[1.7rem] leading-snug">
              Everything a growing business runs on, from one team.
            </p>

            <ul className="relative mt-8 space-y-2.5">
              {pillars.map((p) => (
                <li key={p.label}>
                  <Link
                    href={p.href}
                    className="group/pillar flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 transition-colors hover:border-plum-400/60 hover:bg-white/[0.08]"
                  >
                    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-plum-600/30 text-plum-200">
                      <Icon name={p.icon} className="size-[18px]" />
                    </span>
                    <span className="flex-1 text-[15px] text-white/90">{p.label}</span>
                    <Icon
                      name="arrow"
                      className="size-4 text-white/40 transition-transform group-hover/pillar:translate-x-0.5 group-hover/pillar:text-white"
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="relative mt-auto flex items-center gap-3 border-t border-white/10 pt-6 text-sm text-white/70">
              <Icon name="pin" className="size-4 text-plum-300" />
              Based in Somalia · Somali &amp; English
            </div>
          </div>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2 lg:row-span-3">
          {whyBaciid.map((point, i) => (
            <Reveal key={point.title} delay={i * 60}>
              <div className="group relative h-full overflow-hidden rounded-3xl border border-border bg-surface p-7 shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-0.5 hover:border-plum-600/50 hover:shadow-[var(--shadow-card)]">
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-5 top-3 font-display text-[4.5rem] leading-none text-foreground/[0.04] transition-colors duration-300 group-hover:text-plum-600/10"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="relative inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-plum-500 to-plum-700 text-white shadow-[0_8px_20px_-8px_var(--color-plum-600)]">
                  <Icon name={point.icon} className="size-5" />
                </span>
                <h3 className="relative mt-6 font-display text-xl text-foreground">{point.title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{point.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
