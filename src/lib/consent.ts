/**
 * Cookie consent, shared by the website and the client area. The choice lives
 * in the "baciid_consent" cookie on .baciid.com so it carries across
 * baciid.com and account.baciid.com.
 *
 *   "all"       analytics cookies allowed (PostHog with cookies + replays)
 *   "necessary" only what the site needs to work; PostHog stays off
 *   null        not decided yet (PostHog runs cookieless, without replays)
 */
export type Consent = "all" | "necessary";

const COOKIE = "baciid_consent";
const MAX_AGE = 60 * 60 * 24 * 180; // 6 months
export const CONSENT_EVENT = "baciid:consent";
export const OPEN_SETTINGS_EVENT = "baciid:cookie-settings";

export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(/(?:^|;\s*)baciid_consent=(all|necessary)/);
  return m ? (m[1] as Consent) : null;
}

export function writeConsent(value: Consent) {
  const host = window.location.hostname;
  const domain = host === "baciid.com" || host.endsWith(".baciid.com") ? "; domain=.baciid.com" : "";
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${value}; max-age=${MAX_AGE}; path=/; SameSite=Lax${domain}${secure}`;
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: value }));
}

/** Re-open the cookie banner (footer "Cookie settings" link). */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}
