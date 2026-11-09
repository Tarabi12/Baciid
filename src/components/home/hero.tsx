import Link from "next/link";
import { Container } from "@/components/ui/container";
import { DomainSearch } from "@/components/cloud/domain-search";
import { HeroGrid } from "./hero-grid";
import { DomainGlobe } from "./domain-globe";

const trust = ["Domain registration", "Reliable hosting", "Free SSL", "Professional support"];

export function Hero({ subtitle }: { subtitle?: string }) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <HeroGrid />
      <Container className="relative grid items-center gap-14 py-20 lg:grid-cols-12 lg:gap-10 lg:py-28">
        <div className="rise-in lg:col-span-6">
          <p className="kicker mb-5">Baciid Enterprise · Somalia</p>
          <h1 className="text-balance text-4xl leading-[1.02] sm:text-5xl lg:text-[3.4rem]">
            Run and <span className="accent-italic">grow</span> your business.
          </h1>

          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
            {subtitle ??
              "Baciid brings technology, financial systems, branding, and cloud together, so you can get online, stay organized, and grow with confidence."}
          </p>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <span className="kicker">Find your domain</span>
              <Link href="/cloud" className="text-sm font-semibold text-plum-700 hover:underline">
                Explore Baciid Cloud
              </Link>
            </div>
            <DomainSearch />
          </div>

          <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2">
            {trust.map((t, i) => (
              <span key={t} className="flex items-center gap-3">
                {i > 0 && <span className="h-1 w-1 rounded-full bg-plum-500" aria-hidden />}
                <span className="text-sm text-muted-foreground">{t}</span>
              </span>
            ))}
          </p>
        </div>

        <div className="rise-in lg:col-span-6" style={{ animationDelay: "140ms" }}>
          <DomainGlobe />
        </div>
      </Container>
    </section>
  );
}
