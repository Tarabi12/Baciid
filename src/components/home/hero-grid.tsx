"use client";

import { useEffect, useRef } from "react";

/**
 * Faint grid backdrop that brightens around the mouse cursor.
 * The highlight layer (::after in CSS) is masked to a soft circle that follows
 * the pointer. Disabled for reduced-motion and coarse (touch) pointers.
 */
export function HeroGrid() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    const section = el?.parentElement;
    if (!el || !section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let raf = 0;
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--mx", `${x}px`);
        el.style.setProperty("--my", `${y}px`);
        el.style.setProperty("--on", "1");
      });
    };
    const onLeave = () => el.style.setProperty("--on", "0");

    section.addEventListener("mousemove", onMove);
    section.addEventListener("mouseleave", onLeave);
    return () => {
      section.removeEventListener("mousemove", onMove);
      section.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="hero-grid pointer-events-none absolute inset-0 -z-0 mask-fade-edges"
      aria-hidden
    />
  );
}
