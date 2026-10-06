import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe auth configuration shared by the middleware and the full auth
 * instance. It must NOT import Prisma, bcrypt, or any Node-only module so it
 * can run in the middleware (edge) runtime. The Credentials provider (which
 * needs the database) is added in src/auth.ts instead.
 *
 * Access rules (who may open /portal and /admin) live in src/middleware.ts.
 */

// Share the session across baciid.com, account.baciid.com and manage.baciid.com.
// Derived from NEXT_PUBLIC_PORTAL_URL (https://account.baciid.com -> ".baciid.com")
// because NEXT_PUBLIC_* values are baked in at build time for BOTH the server and
// the edge middleware. A runtime-only variable can be missing in the middleware
// sandbox; the two would then read different cookies and redirect forever.
// The custom cookie name also retires host-only cookies from before subdomains.
function sharedCookieDomain(): string | undefined {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_PORTAL_URL ?? "");
    const labels = url.hostname.split(".");
    if (url.protocol !== "https:" || labels.length < 3) return undefined;
    return "." + labels.slice(1).join(".");
  } catch {
    return undefined;
  }
}

const cookieDomain = sharedCookieDomain();

export const authConfig = {
  // Required when self-hosting behind a reverse proxy (Nginx): trust the
  // X-Forwarded-Host/Proto headers so Auth.js accepts the production domain.
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  ...(cookieDomain
    ? {
        cookies: {
          sessionToken: {
            name: "__Secure-baciid.session-token",
            options: { httpOnly: true, sameSite: "lax" as const, path: "/", secure: true, domain: cookieDomain },
          },
        },
      }
    : {}),
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as typeof session.user.role;
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
