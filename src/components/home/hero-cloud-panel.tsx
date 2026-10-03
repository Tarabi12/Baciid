import Link from "next/link";
import { DomainSearch } from "@/components/cloud/domain-search";

const plans = ["Starter", "Business", "Pro / Enterprise"];

/**
 * Hero centerpiece: a live domain search plus a hosting teaser, so a visitor
 * immediately understands domains & hosting are sold here.
 */
export function HeroCloudPanel() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 text-left shadow-[var(--shadow-card)] sm:p-7">
      <div className="mb-4 flex items-center justify-between">
        <span className="kicker text-[0.62rem]">Find your domain</span>
        <span className="text-xs text-muted-foreground">Powered by Baciid Cloud</span>
      </div>

      <DomainSearch />

      <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="kicker text-[0.62rem]">Hosting plans</span>
          <div className="flex gap-1.5">
            {plans.map((p) => (
              <Link
                key={p}
                href="/cloud/hosting"
                className="rounded-md border border-border px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-plum-600 hover:text-plum-700"
              >
                {p}
              </Link>
            ))}
          </div>
        </div>
        <Link
          href="/cloud/hosting"
          className="text-xs font-semibold text-plum-700 hover:text-plum-700"
        >
          Compare plans
        </Link>
      </div>
    </div>
  );
}
