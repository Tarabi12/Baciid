"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// document.referrer never changes during in-app navigation, so send it once.
let firstView = true;

/**
 * Records a page view on the public website (see /api/track). Skips the client
 * portal and admin (their own hosts or /portal, /admin paths) and local dev.
 */
export function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const host = window.location.hostname;
    if (host === "localhost" || host.startsWith("account.") || host.startsWith("manage.") || host.startsWith("webmail.")) return;
    if (pathname.startsWith("/portal") || pathname.startsWith("/admin")) return;

    const params = new URLSearchParams(window.location.search);
    const payload = JSON.stringify({
      p: pathname,
      r: firstView ? document.referrer : "",
      s: params.get("utm_source") ?? params.get("ref") ?? "",
    });
    firstView = false;
    try {
      if (!navigator.sendBeacon?.("/api/track", new Blob([payload], { type: "application/json" }))) {
        void fetch("/api/track", { method: "POST", body: payload, keepalive: true, headers: { "Content-Type": "application/json" } });
      }
    } catch {
      // ignore
    }
  }, [pathname]);

  return null;
}
