"use client";

import { useEffect } from "react";
import posthog from "posthog-js";

export type PostHogRegion = "us" | "eu";

/**
 * PostHog product analytics: page views, clicks and session replays, so we can
 * see how visitors use the site. The project key and region are set in
 * Admin → Integrations. Runs on the public website and the client area, never on
 * the admin back office or in local dev.
 *
 * Events go through our own /ingest (US) or /ingest-eu (EU) path, proxied to
 * PostHog in next.config, so ad blockers don't drop them. Form inputs are
 * masked in replays.
 */
export function PostHogAnalytics({ projectKey, region }: { projectKey: string; region: PostHogRegion }) {
  useEffect(() => {
    if (!projectKey) return;
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1" || host.startsWith("manage.")) return;
    if (window.location.pathname.startsWith("/admin")) return;

    posthog.init(projectKey, {
      api_host: region === "eu" ? "/ingest-eu" : "/ingest",
      ui_host: region === "eu" ? "https://eu.posthog.com" : "https://us.posthog.com",
      defaults: "2025-05-24",
      capture_pageview: "history_change",
      capture_pageleave: true,
      person_profiles: "identified_only",
      session_recording: { maskAllInputs: true },
    });
  }, [projectKey, region]);

  return null;
}
