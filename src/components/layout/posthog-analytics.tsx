"use client";

import { useEffect } from "react";
import posthog from "posthog-js";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
// e.g. https://us.i.posthog.com or https://eu.i.posthog.com (the project's region)
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

/**
 * PostHog product analytics: page views, clicks, scroll depth and session
 * replays, so we can see how visitors use the site. Runs on the public website
 * and the client area, never on the admin back office or in local dev, and only
 * when NEXT_PUBLIC_POSTHOG_KEY is set.
 *
 * Events go through our own /ingest path (proxied to PostHog in next.config)
 * so ad blockers don't drop them. Form inputs are masked in replays.
 */
export function PostHogAnalytics() {
  useEffect(() => {
    if (!KEY) return;
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1" || host.startsWith("manage.")) return;
    if (window.location.pathname.startsWith("/admin")) return;

    posthog.init(KEY, {
      api_host: "/ingest",
      ui_host: HOST.replace(".i.posthog.com", ".posthog.com"),
      defaults: "2025-05-24",
      capture_pageview: "history_change",
      capture_pageleave: true,
      person_profiles: "identified_only",
      session_recording: { maskAllInputs: true },
    });
  }, []);

  return null;
}
