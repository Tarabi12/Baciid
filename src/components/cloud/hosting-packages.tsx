import { Check } from "lucide-react";
import { hostingPackages, type HostingPackage } from "@/lib/content/hosting";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { cn, formatCurrency } from "@/lib/utils";
import { addHostingToCartAction } from "@/lib/cart/actions";

/** Hosting plans, billed yearly. Pass `plans` to reuse for VPS / WordPress. */
export function HostingPackages({
  plans = hostingPackages,
  pool = "shared",
  showComparison = false,
}: {
  plans?: HostingPackage[];
  pool?: "shared" | "vps" | "wordpress";
  showComparison?: boolean;
}) {
  void showComparison;
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((p, i) => (
          <Reveal key={p.id} delay={i * 70} className="h-full">
            <div
              className={cn(
                "flex h-full flex-col rounded-2xl border bg-surface p-8 shadow-[var(--shadow-soft)]",
                p.highlighted ? "border-plum-600 ring-1 ring-plum-600" : "border-border",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-2xl text-foreground">{p.name}</h3>
                {p.highlighted && (
                  <span className="rounded-full bg-plum-600/10 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-wide text-plum-700">
                    Recommended
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.tagline}</p>

              <div className="mt-6 flex items-center gap-3">
                <span className="text-sm text-muted-foreground line-through">
                  Was {formatCurrency(p.wasYearly)}
                </span>
                <span className="rounded-full border border-plum-600/30 px-2 py-0.5 text-xs font-bold text-plum-700">
                  {p.discount}% OFF
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-display text-5xl font-bold text-foreground">
                  {formatCurrency(p.priceYearly)}
                </span>
                <span className="text-muted-foreground">/ year</span>
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Billed yearly. Renews at {formatCurrency(p.wasYearly)} per year.
              </p>

              <form action={addHostingToCartAction} className="mt-6">
                <input type="hidden" name="pool" value={pool} />
                <input type="hidden" name="ref" value={p.id} />
                <Button
                  type="submit"
                  variant={p.highlighted ? "primary" : "outline"}
                  className="w-full"
                >
                  {p.ctaLabel}
                </Button>
              </form>

              <p className="mt-7 kicker text-[0.62rem]">{p.includesHeading}</p>
              <ul className="mt-4 space-y-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-plum-600 text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span className="text-foreground">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Prices are placeholders shown for layout, billed yearly, and confirmed from our reseller
        catalogue before purchase.
      </p>
    </div>
  );
}
