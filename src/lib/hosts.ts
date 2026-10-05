/**
 * Subdomain routing for the client portal and admin area.
 *
 * In production the portal is served at https://account.baciid.com and the
 * admin at https://manage.baciid.com, while the code keeps living under
 * /portal and /admin (middleware rewrites account.baciid.com/domains to
 * /portal/domains). Set NEXT_PUBLIC_PORTAL_URL and NEXT_PUBLIC_ADMIN_URL to
 * enable it; without them everything stays path-based (localhost).
 *
 * Edge-safe: imported by the middleware.
 */

function parse(value?: string): URL | null {
  if (!value) return null;
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

export const MAIN_URL = parse(process.env.NEXT_PUBLIC_SITE_URL) ?? new URL("https://baciid.com");
export const PORTAL_URL = parse(process.env.NEXT_PUBLIC_PORTAL_URL);
export const ADMIN_URL = parse(process.env.NEXT_PUBLIC_ADMIN_URL);
export const SUBDOMAINS_ENABLED = Boolean(PORTAL_URL && ADMIN_URL);

/** Top-level route segments under /portal and /admin. Keep in sync with src/app. */
export const PORTAL_SEGMENTS = new Set([
  "account",
  "domains",
  "email",
  "explore",
  "hosting",
  "invoices",
  "notifications",
  "payments",
  "search",
  "security",
  "services",
  "settings",
  "support",
  "websites",
]);

export const ADMIN_SEGMENTS = new Set([
  "catalogue",
  "content",
  "customers",
  "infrastructure",
  "integrations",
  "invoices",
  "orders",
  "settings",
  "subscribers",
  "support",
  "users",
]);

/** Paths every host serves unchanged (sign-in, APIs, cart). */
export const SHARED_PREFIXES = ["/login", "/register", "/forgot-password", "/api", "/cart", "/checkout", "/newsletter"];

export function isShared(pathname: string) {
  return SHARED_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

/** "/portal/domains" -> "/domains", "/portal" -> "/". */
export function stripBase(pathname: string, base: string) {
  const rest = pathname.slice(base.length);
  return rest === "" ? "/" : rest;
}

/** Absolute URL on the public website (for links that leave the portal/admin). */
export function siteHref(path: string) {
  return new URL(path, MAIN_URL).toString();
}
