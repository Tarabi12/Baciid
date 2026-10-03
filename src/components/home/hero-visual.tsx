import { businessCycle } from "@/lib/content/timesheet";

/**
 * Original editorial emblem, an abstract "record → grow" trajectory drawn in
 * hairlines with plum nodes (echoing the two plum dots in the wordmark).
 * Flat, custom, and brand-specific: no glass panels, gradients, or stock icons.
 */
export function HeroVisual() {
  const points = [
    [40, 300],
    [110, 268],
    [180, 288],
    [250, 214],
    [320, 176],
    [380, 96],
  ];
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
  const area = `${line} L 380 340 L 40 340 Z`;

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <span className="kicker">The business cycle</span>
          <span className="font-display text-sm italic text-plum-700">connected</span>
        </div>

        <div className="relative p-5">
          <svg viewBox="0 0 420 360" className="w-full" role="img" aria-label="Record to grow trajectory">
            {/* baseline + left axis */}
            <line x1="40" y1="340" x2="400" y2="340" stroke="var(--border-strong)" strokeWidth="1" />
            <line x1="40" y1="40" x2="40" y2="340" stroke="var(--border-strong)" strokeWidth="1" />
            {/* faint horizontal guides */}
            {[110, 180, 250].map((y) => (
              <line key={y} x1="40" y1={y} x2="400" y2={y} stroke="var(--border)" strokeWidth="1" />
            ))}
            {/* trajectory */}
            <path d={area} fill="var(--color-plum-600)" fillOpacity="0.06" />
            <path d={line} fill="none" stroke="var(--foreground)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {/* nodes, first & last emphasized in plum */}
            {points.map((p, i) => {
              const emphasized = i === 0 || i === points.length - 1;
              return (
                <circle
                  key={i}
                  cx={p[0]}
                  cy={p[1]}
                  r={emphasized ? 5.5 : 3.5}
                  fill={emphasized ? "var(--color-plum-600)" : "var(--surface)"}
                  stroke={emphasized ? "var(--color-plum-600)" : "var(--foreground)"}
                  strokeWidth="2"
                />
              );
            })}
          </svg>

          <div className="mt-2 flex items-center justify-between px-1">
            <span className="font-display text-[0.95rem] text-foreground">{businessCycle[0]}</span>
            <span className="font-display text-[0.95rem] text-plum-700">
              {businessCycle[businessCycle.length - 1]}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-border border-t border-border">
          {[
            { k: "Operations", v: "Organized" },
            { k: "Finance", v: "In view" },
            { k: "Decisions", v: "Informed" },
          ].map((cell) => (
            <div key={cell.k} className="px-4 py-4">
              <p className="kicker text-[0.62rem]">{cell.k}</p>
              <p className="mt-1 font-display text-lg text-foreground">{cell.v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
