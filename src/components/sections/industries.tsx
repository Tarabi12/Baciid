import { industries } from "@/lib/content/industries";

export function IndustriesGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {industries.map((industry) => (
        <div
          key={industry.name}
          className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]"
        >
          <h3 className="font-display text-lg text-foreground">{industry.name}</h3>
          <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">
            {industry.description}
          </p>
        </div>
      ))}
    </div>
  );
}
