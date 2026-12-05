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
  "blog",
  "catalogue",
  "content",
  "customers",
  "infrastructure",
  "inquiries",
  "integrations",
  "invoices",
  "orders",
  "settings",
  "subscribers",
  "support",
  "traffic",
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

/**
 * Cookie domain shared by baciid.com and its subdomains (".baciid.com"), derived
 * from NEXT_PUBLIC_PORTAL_URL so the server and the edge middleware always agree.
 * Undefined locally (http / localhost), where host-only cookies are used.
 */
export function sharedCookieDomain(): string | undefined {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_PORTAL_URL ?? "");
    const labels = url.hostname.split(".");
    if (url.protocol !== "https:" || labels.length < 3) return undefined;
    return "." + labels.slice(1).join(".");
  } catch {
    return undefined;
  }
}

/**
 * A post-login destination is only followed if it stays on our own sites:
 * a relative path, or an absolute URL on the main, portal or admin origin.
 */
export function safeReturnUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const u = new URL(value);
    const allowed = [MAIN_URL, PORTAL_URL, ADMIN_URL].filter(Boolean).map((x) => x!.origin);
    return allowed.includes(u.origin) ? u.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Where to send someone inside the client area / admin, as a URL that works from
 * any host. "/invoices/x" -> https://account.baciid.com/invoices/x in production,
 * /portal/invoices/x locally. Use for redirects from server actions, which cannot
 * follow the middleware's cross-host hop on their own.
 */
export function portalHref(path = "/"): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return PORTAL_URL ? new URL(p, PORTAL_URL.origin).toString() : `/portal${p === "/" ? "" : p}`;
}

export function adminHref(path = "/"): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return ADMIN_URL ? new URL(p, ADMIN_URL.origin).toString() : `/admin${p === "/" ? "" : p}`;
}
