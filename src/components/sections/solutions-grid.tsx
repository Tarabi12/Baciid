import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/content/services";
import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

/** The solution areas as elevated cards with staggered reveal; `limit` shows only the first few. */
export function SolutionsGrid({ className, limit }: { className?: string; limit?: number }) {
  return (
    <div className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {services.slice(0, limit).map((service, i) => (
        <Reveal key={service.slug} delay={i * 70} className="h-full">
          <Link
            href={`/services/${service.slug}`}
            className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                <Icon name={service.icon} className="size-5" strokeWidth={1.9} />
              </span>
              <span className="font-display text-sm font-bold text-muted-foreground/50">
                {service.index}
              </span>
            </div>

            <h3 className="mt-6 font-display text-xl text-foreground transition-colors duration-200 group-hover:text-plum-700">
              {service.name}
            </h3>
            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">
              {service.summary}
            </p>

            <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-plum-700">
              Learn more
              <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
