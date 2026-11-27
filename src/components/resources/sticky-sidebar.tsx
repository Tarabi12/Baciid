"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Sticky sidebar that also works when it's taller than the screen: it scrolls
 * with the page until its bottom is in view, then stays put. Short sidebars
 * simply stick near the top.
 */
export function StickySidebar({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(96);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setTop(Math.min(96, window.innerHeight - el.offsetHeight - 24));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div ref={ref} className={className} style={{ top }}>
      {children}
    </div>
  );
}
