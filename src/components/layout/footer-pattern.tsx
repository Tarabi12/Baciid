"use client";

import { useEffect, useRef } from "react";

/**
 * Dot-grid backdrop for the footer. A faint grid covers the whole area; a
 * brighter copy of the grid is revealed in a soft circle that follows the
 * pointer, and the grid drifts slightly with it. Pure CSS layers driven by two
 * custom properties, updated once per animation frame. Static when the user
 * prefers reduced motion or has no pointer.
 */
export function FooterPattern() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      el.style.setProperty("--fx", `${x}px`);
      el.style.setProperty("--fy", `${y}px`);
      el.style.setProperty("--shift-x", `${((x / host.clientWidth) - 0.5) * -14}px`);
      el.style.setProperty("--shift-y", `${((y / host.clientHeight) - 0.5) * -14}px`);
    };
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      el.style.setProperty("--glow", "1");
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => el.style.setProperty("--glow", "0");

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const grid = "radial-gradient(circle, currentColor 1px, transparent 1.4px)";

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ ["--fx" as string]: "50%", ["--fy" as string]: "30%", ["--glow" as string]: "0" }}
    >
      {/* Faint base grid that drifts with the pointer */}
      <div
        className="absolute -inset-4 text-white/[0.07] transition-transform duration-700 ease-out"
        style={{ backgroundImage: grid, backgroundSize: "22px 22px", transform: "translate(var(--shift-x, 0), var(--shift-y, 0))" }}
      />
      {/* Brighter grid revealed around the pointer */}
      <div
        className="absolute -inset-4 text-plum-300/60 transition-opacity duration-500"
        style={{
          backgroundImage: grid,
          backgroundSize: "22px 22px",
          transform: "translate(var(--shift-x, 0), var(--shift-y, 0))",
          opacity: "var(--glow)",
          WebkitMaskImage: "radial-gradient(260px circle at var(--fx) var(--fy), #000 0%, transparent 70%)",
          maskImage: "radial-gradient(260px circle at var(--fx) var(--fy), #000 0%, transparent 70%)",
        }}
      />
      {/* Soft colour wash under the pointer */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: "var(--glow)",
          background: "radial-gradient(420px circle at var(--fx) var(--fy), rgba(154, 77, 255, 0.10), transparent 70%)",
        }}
      />
    </div>
  );
}
