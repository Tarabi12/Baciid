import { GRATICULE, HOME, LAND_DOTS, OCEAN_DOTS, ROUTES } from "./globe-data";

const tlds: { ext: string; pos: string; delay: string }[] = [
  { ext: ".com", pos: "left-[6%] top-[16%]", delay: "0s" },
  { ext: ".so", pos: "right-[4%] top-[8%]", delay: "0.9s" },
  { ext: ".net", pos: "left-0 top-[50%]", delay: "1.5s" },
  { ext: ".org", pos: "right-0 top-[44%]", delay: "0.5s" },
  { ext: ".uk", pos: "left-[14%] bottom-[10%]", delay: "1.2s" },
  { ext: ".co", pos: "right-[12%] bottom-[6%]", delay: "0.7s" },
];

/** Land dot brightness from the centre of the globe to its edge. */
const LAND_OPACITY = [0.95, 0.78, 0.56, 0.32];

/**
 * Dotted globe facing Somalia: Africa, the Middle East, Europe and Asia drawn
 * in dots, with routes from Mogadishu and floating domain-extension labels.
 * The map is precomputed (scripts/generate-globe.mjs), so this ships no JS.
 */
export function DomainGlobe() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md">
      {/* soft ground shadow */}
      <div className="absolute inset-x-[18%] bottom-[8%] h-8 rounded-[100%] bg-foreground/10 blur-xl" aria-hidden />

      <div className="absolute inset-[11%] rounded-full">
        {/* sphere sheen */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(60% 55% at 34% 30%, color-mix(in srgb, var(--surface) 70%, transparent), transparent 62%), radial-gradient(closest-side, transparent 78%, color-mix(in srgb, var(--color-plum-600) 7%, transparent))",
          }}
          aria-hidden
        />
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
          {/* sea and grid */}
          <path d={OCEAN_DOTS} className="text-foreground" stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" opacity="0.13" />
          <path d={GRATICULE} className="text-border-strong" stroke="currentColor" strokeWidth="0.4" opacity="0.55" />

          {/* continents */}
          <g className="text-plum-600 dark:text-plum-500" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
            {LAND_DOTS.map((d, i) => (
              <path key={i} d={d} opacity={LAND_OPACITY[i]} />
            ))}
          </g>

          {/* routes from Mogadishu */}
          <g className="text-plum-500 dark:text-plum-300" stroke="currentColor" strokeLinecap="round">
            {ROUTES.map((r, i) => (
              <g key={r.name}>
                <path d={r.d} strokeWidth="0.45" opacity="0.28" />
                <path
                  d={r.d}
                  pathLength={1}
                  strokeDasharray="1"
                  strokeWidth="0.9"
                  className="motion-safe:animate-[route-draw_7s_ease-in-out_infinite]"
                  style={{ animationDelay: `${(i * 0.7).toFixed(1)}s` }}
                />
                <circle cx={r.at[0]} cy={r.at[1]} r="1.5" fill="currentColor" stroke="none" />
              </g>
            ))}
          </g>

          {/* Mogadishu */}
          <g className="text-plum-600 dark:text-plum-300">
            <circle
              cx={HOME.at[0]}
              cy={HOME.at[1]}
              r="3"
              fill="currentColor"
              opacity="0.35"
              className="origin-center [transform-box:fill-box] motion-safe:animate-[globe-pulse_2.4s_ease-out_infinite]"
            />
            <circle cx={HOME.at[0]} cy={HOME.at[1]} r="2.3" fill="currentColor" />
            <circle cx={HOME.at[0]} cy={HOME.at[1]} r="0.9" className="fill-surface" />
          </g>

          <circle cx="100" cy="100" r="98.5" className="text-border-strong" stroke="currentColor" strokeWidth="0.75" opacity="0.8" />
        </svg>
      </div>

      {/* floating domain labels */}
      {tlds.map((t) => (
        <span
          key={t.ext}
          className={`absolute ${t.pos} inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 shadow-[var(--shadow-card)] motion-safe:animate-[floaty_6s_ease-in-out_infinite]`}
          style={{ animationDelay: t.delay }}
        >
          <span className="size-1.5 rounded-full bg-plum-600" aria-hidden />
          <span className="font-display text-sm font-bold text-foreground">{t.ext}</span>
        </span>
      ))}
    </div>
  );
}
