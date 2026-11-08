import { GRATICULE, HOME, LAND_DOTS, OCEAN_DOTS } from "./globe-data";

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
 * in dots, a marker on Mogadishu and floating domain-extension labels. On
 * hover the globe lifts, the land brightens and rings spread out from Somalia
 * (CSS only). The map is precomputed (scripts/generate-globe.mjs): no JS.
 */
export function DomainGlobe() {
  return (
    <div className="group relative mx-auto aspect-square w-full max-w-md">
      {/* soft ground shadow */}
      <div
        className="absolute inset-x-[18%] bottom-[8%] h-8 rounded-[100%] bg-foreground/10 blur-xl transition-transform duration-700 ease-out group-hover:scale-x-90"
        aria-hidden
      />

      <div className="absolute inset-[11%] rounded-full transition-transform duration-700 ease-out motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:scale-[1.04]">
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
          <g
            className="text-plum-600 opacity-90 transition-opacity duration-700 group-hover:opacity-100 dark:text-plum-500"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            {LAND_DOTS.map((d, i) => (
              <path key={i} d={d} opacity={LAND_OPACITY[i]} />
            ))}
          </g>

          {/* rings spreading from Somalia, on hover only */}
          <g className="text-plum-500 dark:text-plum-400" stroke="currentColor" fill="none">
            {["0s", "0.8s", "1.6s"].map((delay) => (
              <circle
                key={delay}
                cx={HOME.at[0]}
                cy={HOME.at[1]}
                r="3"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                className="origin-center opacity-0 [transform-box:fill-box] motion-safe:group-hover:animate-[globe-ripple_2.4s_ease-out_infinite]"
                style={{ animationDelay: delay }}
              />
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
