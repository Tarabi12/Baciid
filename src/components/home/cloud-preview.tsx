import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { DomainSearch } from "@/components/cloud/domain-search";

const points = [
  "Domain registration",
  "Reliable web hosting",
  "Free SSL included",
  "Professional support",
];

export function CloudPreview() {
  return (
    <Container>
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <span className="kicker">Baciid Cloud</span>
          <h2 className="mt-6 text-balance text-4xl leading-[1.05] sm:text-5xl">
            Find the right domain for your <span className="accent-italic">business.</span>
          </h2>
          <p className="mt-6 max-w-md text-pretty leading-relaxed text-muted-foreground">
            Search, register, and manage domains, then choose reliable hosting to match. A
            dependable foundation for your online presence.
          </p>
          <ul className="mt-7 grid max-w-md grid-cols-2 gap-x-8 gap-y-3 border-t border-border pt-6">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm text-foreground">
                <span className="h-1 w-1 rounded-full bg-plum-500" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Button href="/cloud" variant="outline" withArrow>
              Explore Cloud Services
            </Button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl border border-border bg-surface p-6 sm:p-7">
            <DomainSearch />
          </div>
        </div>
      </div>
    </Container>
  );
}
