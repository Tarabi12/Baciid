import NextAuth from "next-auth";
import { NextResponse } from "next/server";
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
export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const signedIn = Boolean(req.auth?.user);
  const role = req.auth?.user?.role;

  // ---- Path-based mode (localhost, or subdomains not configured) ----
  if (!SUBDOMAINS_ENABLED || !PORTAL_URL || !ADMIN_URL) {
    const inAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
    const inPortal = pathname === "/portal" || pathname.startsWith("/portal/");
    if ((inAdmin && !(signedIn && canAccessAdmin(role))) || (inPortal && !signedIn)) {
      const login = new URL("/login", req.nextUrl.origin);
      login.searchParams.set("callbackUrl", req.nextUrl.href);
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

  const target = req.nextUrl.clone();
  target.pathname = `/${area}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(target);
});

export const config = {
  // Everything except Next internals and files with an extension (images, fonts, robots.txt…).
  matcher: ["/((?!_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)"],
};
