import {
  FilePlus2,
  Layers,
  Activity,
  TrendingUp,
  GitBranch,
  Check,
  type LucideIcon,
} from "lucide-react";

type Node = { title: string; sub: string; Icon: LucideIcon; pill: string };

const nodes: Node[] = [
  { title: "Record", sub: "Sales, purchases, payments", Icon: FilePlus2, pill: "Live" },
  { title: "Organize", sub: "Invoicing, inventory, payroll", Icon: Layers, pill: "Synced" },
  { title: "Monitor", sub: "Dashboards and reports", Icon: Activity, pill: "On" },
  { title: "Decide", sub: "Clear, informed choices", Icon: GitBranch, pill: "Ready" },
  { title: "Grow", sub: "Sustainable growth", Icon: TrendingUp, pill: "Up" },
];

function Card({ n }: { n: Node }) {
  return (
    <div className="relative w-full rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-soft)]">
      <span className="absolute -top-2.5 left-4 inline-flex items-center gap-1 rounded-full border border-plum-600/25 bg-plum-600/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-plum-700">
        <Check className="size-3" strokeWidth={3} />
        {n.pill}
      </span>
      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-plum-600/10 text-plum-700">
        <n.Icon className="size-5" strokeWidth={1.9} />
      </span>
      <h3 className="mt-3 font-display text-base text-foreground">{n.title}</h3>
      <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{n.sub}</p>
    </div>
  );
}

/** Wide product canvas for the hero: a connected workflow on a dotted grid. */
export function HeroFlow() {
  return (
    <div className="rounded-2xl border border-border bg-canvas p-6 shadow-[var(--shadow-card)] sm:p-8 lg:p-10">
      {/* Desktop: horizontal flow */}
      <div className="hidden items-center lg:flex">
        {nodes.map((n, i) => (
          <div key={n.title} className="flex flex-1 items-center">
            <div className="flex-1">
              <Card n={n} />
            </div>
            {i < nodes.length - 1 && (
              <svg width="40" height="12" viewBox="0 0 40 12" className="shrink-0" aria-hidden>
                <line x1="2" y1="6" x2="38" y2="6" stroke="var(--color-plum-600)" strokeWidth="1.5" />
              </svg>
            )}
          </div>
        ))}
      </div>

      {/* Mobile: vertical flow */}
      <div className="lg:hidden">
        {nodes.map((n, i) => (
          <div key={n.title}>
            <Card n={n} />
            {i < nodes.length - 1 && (
              <div className="flex justify-center">
                <svg width="12" height="30" aria-hidden>
                  <line x1="6" y1="2" x2="6" y2="28" stroke="var(--color-plum-600)" strokeWidth="1.5" />
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
