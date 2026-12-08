import NextAuth, { type NextAuthRequest } from "next-auth";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { authConfig } from "@/auth.config";
import { canAccessAdmin } from "@/lib/auth/roles";
import {
  ADMIN_SEGMENTS,
  ADMIN_URL,
  MAIN_URL,
  PORTAL_SEGMENTS,
  PORTAL_URL,
  SUBDOMAINS_ENABLED,
  isShared,
  stripBase,
} from "@/lib/hosts";

const { auth } = NextAuth(authConfig);

function redirectTo(base: URL, path: string, search = "") {
  return NextResponse.redirect(new URL(path + search, base.origin));
}

function loginRedirect(base: URL, returnTo: string) {
  return redirectTo(base, "/login", `?callbackUrl=${encodeURIComponent(returnTo)}`);
}

/**
 * Edge middleware:
 *  - guards /portal (signed in) and /admin (staff),
 *  - when subdomains are configured, serves the portal at the account host and
 *    the admin at the manage host by rewriting to /portal and /admin, and
 *    redirects the old baciid.com/portal and /admin URLs there.
 */
function route(req: NextAuthRequest, original: URL) {
  const { pathname, search } = original;
  const signedIn = Boolean(req.auth?.user);
  const role = req.auth?.user?.role;

  // ---- Path-based mode (localhost, or subdomains not configured) ----
  if (!SUBDOMAINS_ENABLED || !PORTAL_URL || !ADMIN_URL) {
    const inAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
    const inPortal = pathname === "/portal" || pathname.startsWith("/portal/");
    if ((inAdmin && !(signedIn && canAccessAdmin(role))) || (inPortal && !signedIn)) {
      // Behind a proxy (Hostinger's LiteSpeed) the request origin is the internal
      // address (0.0.0.0:3000), so build links from the public site URL and pass
      // the return path, not a full URL.
      const login = new URL("/login", MAIN_URL?.origin ?? original.origin);
      login.searchParams.set("callbackUrl", pathname + search);
      return NextResponse.redirect(login);
    }
    return NextResponse.next();
  }

  // ---- Subdomain mode ----
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").toLowerCase();
  const area = host === PORTAL_URL.host ? "portal" : host === ADMIN_URL.host ? "admin" : "main";

  const underPortal = pathname === "/portal" || pathname.startsWith("/portal/");
  const underAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  // Old URLs and cross-area links always land on the right host, with clean paths.
  if (underPortal) return redirectTo(PORTAL_URL, stripBase(pathname, "/portal"), search);
  if (underAdmin) return redirectTo(ADMIN_URL, stripBase(pathname, "/admin"), search);

  // Sign-in lives on the client area host, so the session cookie and design match.
  if (area === "main" && pathname === "/login") return redirectTo(PORTAL_URL, "/login", search);

  if (area === "main" || isShared(pathname)) return NextResponse.next();

  const base = area === "portal" ? PORTAL_URL : ADMIN_URL;
  const segments = area === "portal" ? PORTAL_SEGMENTS : ADMIN_SEGMENTS;
  const first = pathname.split("/")[1] ?? "";

  // Anything that isn't part of this area belongs to the public website.
  if (pathname !== "/" && !segments.has(first)) return redirectTo(MAIN_URL, pathname, search);

  const here = new URL(pathname + search, base.origin).toString();
  if (!signedIn) return loginRedirect(base, here);
  if (area === "admin" && !canAccessAdmin(role)) return redirectTo(PORTAL_URL, "/");

  // Rewrite against the ORIGINAL request URL. Auth.js swaps the request origin
  // for NEXTAUTH_URL; a rewrite to another origin makes Next.js proxy the
  // request out to that site instead of rendering /admin or /portal here.
  const target = new URL(original.href);
  target.pathname = `/${area}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(target);
}

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  const original = new URL(req.nextUrl.href);

  // One address for search engines: www.baciid.com -> baciid.com (permanent).
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").toLowerCase();
  if (host.startsWith("www.")) {
    return NextResponse.redirect(`https://${host.slice(4)}${original.pathname}${original.search}`, 308);
  }
  // skipTrailingSlashRedirect (needed by the PostHog proxy) turns off Next's own
  // "/about/" -> "/about" redirect; keep it for pages.
  if (original.pathname.length > 1 && original.pathname.endsWith("/")) {
    const proto = req.headers.get("x-forwarded-proto") ?? original.protocol.replace(":", "");
    const path = original.pathname.replace(/\/+$/, "");
    return NextResponse.redirect(`${proto}://${host}${path}${original.search}`, 308);
  }

  // The auth() wrapper is typed for route handlers too; at runtime it receives (request, event).
  const handler = auth((authReq) => route(authReq, original)) as unknown as (r: NextRequest, e: NextFetchEvent) => Promise<Response>;
  return handler(req, event);
}

export const config = {
  // Everything except Next internals, the PostHog proxy (/ingest, /ingest-eu) and
  // files with an extension (images, fonts, robots.txt…).
  matcher: ["/((?!_next/static|_next/image|ingest/|ingest-eu/|.*\\.[a-zA-Z0-9]+$).*)"],
};
