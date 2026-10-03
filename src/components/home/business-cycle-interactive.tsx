"use client";

import { useEffect, useRef, useState } from "react";
import {
  FilePlus2,
  Layers,
  Activity,
  BarChart3,
  GitBranch,
  TrendingUp,
  Check,
  type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

type Stage = { n: string; name: string; lead: string; Icon: LucideIcon };

const stages: Stage[] = [
  { n: "01", name: "Record", lead: "Capture everyday activity", Icon: FilePlus2 },
  { n: "02", name: "Manage", lead: "Keep operations organized", Icon: Layers },
  { n: "03", name: "Monitor", lead: "See what is happening", Icon: Activity },
  { n: "04", name: "Analyze", lead: "Understand performance", Icon: BarChart3 },
  { n: "05", name: "Decide", lead: "Act with confidence", Icon: GitBranch },
  { n: "06", name: "Grow", lead: "Build for the long term", Icon: TrendingUp },
];

type State = "done" | "active" | "todo";

function StageCard({
  s,
  state,
  onClick,
}: {
  s: Stage;
  state: State;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={state === "active"}
      className={cn(
        "relative w-full rounded-xl border bg-surface p-4 text-left transition-all duration-300",
        state === "active"
          ? "border-plum-600 shadow-[var(--shadow-card)] ring-2 ring-plum-600/25"
          : "border-border shadow-[var(--shadow-soft)] hover:border-plum-600/60",
      )}
    >
      <span
        className={cn(
          "absolute -top-2.5 left-4 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide",
          state === "done" && "border-plum-600/25 bg-plum-600/10 text-plum-700",
          state === "active" && "border-plum-600 bg-plum-600 text-white",
          state === "todo" && "border-border bg-surface text-muted-foreground",
          state === "active" && "motion-safe:animate-[flowPulse_1.8s_ease-in-out_infinite]",
        )}
      >
        {state === "done" && <Check className="size-3" strokeWidth={3} />}
        {state === "done" ? "Completed" : state === "active" ? "Active" : "Pending"}
      </span>

      <div className="flex items-start gap-3">
        <span
          className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
            state === "todo"
              ? "bg-surface-muted text-muted-foreground"
              : "bg-plum-600/10 text-plum-700",
          )}
        >
          <s.Icon className="size-5" strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <h3 className="font-display text-base text-foreground">{s.name}</h3>
            <span className="font-display text-xs font-bold text-muted-foreground/40">{s.n}</span>
          </div>
          <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{s.lead}</p>
        </div>
      </div>
    </button>
  );
}

function HLine({ filled, flowing }: { filled: boolean; flowing: boolean }) {
  return (
    <div className="w-14 shrink-0 self-center px-0.5">
      <svg viewBox="0 0 100 12" preserveAspectRatio="none" className="h-3 w-full">
        <line
          x1="2"
          y1="6"
          x2="98"
          y2="6"
          stroke={filled ? "var(--color-plum-600)" : "var(--border-strong)"}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        {flowing && (
          <line
            x1="2"
            y1="6"
            x2="98"
            y2="6"
            stroke="var(--color-plum-600)"
            strokeWidth="2"
            strokeDasharray="5 7"
            vectorEffect="non-scaling-stroke"
            style={{ animation: "flowDash 0.7s linear infinite" }}
          />
        )}
      </svg>
    </div>
  );
}

function VLine({ filled, flowing }: { filled: boolean; flowing: boolean }) {
  return (
    <svg width="12" height="44" className="my-1" aria-hidden>
      <line
        x1="6"
        y1="2"
        x2="6"
        y2="42"
        stroke={filled ? "var(--color-plum-600)" : "var(--border-strong)"}
        strokeWidth="1.5"
      />
      {flowing && (
        <line
          x1="6"
          y1="2"
          x2="6"
          y2="42"
          stroke="var(--color-plum-600)"
          strokeWidth="2"
          strokeDasharray="5 7"
          style={{ animation: "flowDash 0.7s linear infinite" }}
        />
      )}
    </svg>
  );
}

export function BusinessCycleInteractive() {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % stages.length), 3200);
    return () => clearInterval(id);
  }, [inView, resetKey]);

  const select = (i: number) => {
    setActive(i);
    setResetKey((k) => k + 1);
  };

  const stateOf = (i: number): State => (i === active ? "active" : i < active ? "done" : "todo");
  // A connector into card `target` is filled once the flow has reached it.
  const filledTo = (target: number) => target <= active;
  const flowingTo = (target: number) => target === active;

  const row1 = [0, 1, 2];
  const row2 = [3, 4, 5];

  return (
    <section
      id="business-cycle"
      className="border-y border-border bg-surface py-24 sm:py-28"
    >
      <Container>
        <div className="max-w-2xl">
          <span className="kicker text-plum-700">TimeSheet Accountant · Business cycle</span>
          <h2 className="mt-6 text-balance text-4xl leading-[1.05] sm:text-5xl">
            From record to <span className="accent-italic">growth.</span>
          </h2>
          <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
            TimeSheet Accountant connects everyday business activity with organized financial
            information, so businesses can monitor performance, make better decisions, and grow.
          </p>
        </div>

        {/* Desktop: node-graph canvas */}
        <div ref={ref} className="mt-14 hidden lg:block">
          <div className="rounded-2xl border border-border bg-canvas p-10">
            {/* Row 1 (left to right) */}
            <div className="flex items-stretch">
              {row1.map((idx, k) => (
                <div key={idx} className="flex flex-1 items-stretch">
                  <div className="flex-1">
                    <StageCard s={stages[idx]} state={stateOf(idx)} onClick={() => select(idx)} />
                  </div>
                  {k < row1.length - 1 && (
                    <HLine filled={filledTo(idx + 1)} flowing={flowingTo(idx + 1)} />
                  )}
                </div>
              ))}
            </div>

            {/* Wrap connector, aligned under the last card of row 1 */}
            <div className="flex items-center">
              <div className="flex-1" />
              <div className="w-14 shrink-0" />
              <div className="flex-1" />
              <div className="w-14 shrink-0" />
              <div className="flex flex-1 justify-center">
                <VLine filled={filledTo(3)} flowing={flowingTo(3)} />
              </div>
            </div>

            {/* Row 2 (visually right to left via reverse) */}
            <div className="flex flex-row-reverse items-stretch">
              {row2.map((idx, k) => (
                <div key={idx} className="flex flex-1 flex-row-reverse items-stretch">
                  <div className="flex-1">
                    <StageCard s={stages[idx]} state={stateOf(idx)} onClick={() => select(idx)} />
                  </div>
                  {k < row2.length - 1 && (
                    <HLine filled={filledTo(idx + 1)} flowing={flowingTo(idx + 1)} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile: vertical node flow */}
        <div className="mt-12 lg:hidden">
          <div className="rounded-2xl border border-border bg-canvas p-5">
            {stages.map((s, i) => (
              <div key={s.n}>
                <StageCard s={s} state={stateOf(i)} onClick={() => select(i)} />
                {i < stages.length - 1 && (
                  <div className="flex justify-center">
                    <VLine filled={filledTo(i + 1)} flowing={flowingTo(i + 1)} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
