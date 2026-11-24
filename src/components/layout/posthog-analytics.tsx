"use client";

import { useEffect } from "react";
import posthog from "posthog-js";
import { CONSENT_EVENT, readConsent, type Consent } from "@/lib/consent";

export type PostHogRegion = "us" | "eu";

/**
 * PostHog product analytics: page views, clicks and session replays, so we can
 * see how visitors use the site. The project key and region are set in
 * Admin → Integrations. Runs on the public website and the client area, never on
 * the admin back office or in local dev.
 *
 * Follows the cookie banner:
 *   not decided yet  -> cookieless (in-memory) page views, no session replays
 *   accepted         -> cookies + session replays (form inputs masked)
 *   declined         -> not loaded at all, or opted out if already running
 *
 * Events go through our own /ingest (US) or /ingest-eu (EU) path, proxied to
 * PostHog in next.config, so ad blockers don't drop them.
 */
export function PostHogAnalytics({ projectKey, region }: { projectKey: string; region: PostHogRegion }) {
  useEffect(() => {
    if (!projectKey) return;
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1" || host.startsWith("manage.")) return;
    if (window.location.pathname.startsWith("/admin")) return;

    let started = false;
    const start = (consent: Consent | null) => {
      started = true;
      posthog.init(projectKey, {
        api_host: region === "eu" ? "/ingest-eu" : "/ingest",
        ui_host: region === "eu" ? "https://eu.posthog.com" : "https://us.posthog.com",
        defaults: "2025-05-24",
        capture_pageview: "history_change",
        capture_pageleave: true,
        person_profiles: "identified_only",
        persistence: consent === "all" ? "localStorage+cookie" : "memory",
        disable_session_recording: consent !== "all",
        session_recording: { maskAllInputs: true },
      });
      // A visitor who declined earlier and has now accepted: lift the stored opt-out.
      if (consent === "all" && posthog.has_opted_out_capturing()) posthog.opt_in_capturing();
    };

    const initial = readConsent();
    if (initial !== "necessary") start(initial);

    const onConsent = (e: Event) => {
      const consent = (e as CustomEvent<Consent>).detail;
      if (consent === "all") {
        if (!started) return start("all");
        posthog.opt_in_capturing();
        posthog.set_config({ persistence: "localStorage+cookie" });
        posthog.startSessionRecording();
      } else if (started) {
        posthog.stopSessionRecording();
        posthog.opt_out_capturing();
      }
    };
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, [projectKey, region]);

  return null;
}
