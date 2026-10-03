const tlds: { ext: string; pos: string; delay: string }[] = [
  { ext: ".com", pos: "left-[6%] top-[16%]", delay: "0s" },
  { ext: ".so", pos: "right-[4%] top-[8%]", delay: "0.9s" },
  { ext: ".net", pos: "left-0 top-[50%]", delay: "1.5s" },
  { ext: ".org", pos: "right-0 top-[44%]", delay: "0.5s" },
  { ext: ".uk", pos: "left-[14%] bottom-[10%]", delay: "1.2s" },
  { ext: ".co", pos: "right-[12%] bottom-[6%]", delay: "0.7s" },
];

/**
 * Decorative dotted globe with floating domain-extension labels, echoing the
 * "operations around the world" motif but for Baciid Cloud domains.
 */
export function DomainGlobe() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md">
      {/* soft ground shadow */}
      <div
        className="absolute inset-x-[18%] bottom-[8%] h-8 rounded-[100%] bg-foreground/10 blur-xl"
        aria-hidden
      />

      {/* globe */}
      <div className="absolute inset-[11%] rounded-full">
        <div className="globe-dots absolute inset-0 rounded-full" aria-hidden />
        {/* sphere sheen */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(60% 55% at 34% 30%, color-mix(in srgb, var(--surface) 65%, transparent), transparent 60%)",
          }}
          aria-hidden
        />
        {/* wireframe */}
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 h-full w-full text-border-strong"
          fill="none"
          aria-hidden
        >
          <circle cx="100" cy="100" r="99" stroke="currentColor" strokeWidth="0.75" opacity="0.7" />
          <ellipse cx="100" cy="100" rx="99" ry="34" stroke="currentColor" strokeWidth="0.6" opacity="0.45" />
          <ellipse cx="100" cy="100" rx="99" ry="70" stroke="currentColor" strokeWidth="0.6" opacity="0.35" />
          <ellipse cx="100" cy="100" rx="34" ry="99" stroke="currentColor" strokeWidth="0.6" opacity="0.45" />
          <ellipse cx="100" cy="100" rx="70" ry="99" stroke="currentColor" strokeWidth="0.6" opacity="0.35" />
          <line x1="1" y1="100" x2="199" y2="100" stroke="currentColor" strokeWidth="0.6" opacity="0.4" />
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
