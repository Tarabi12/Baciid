import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe auth configuration shared by the middleware and the full auth
 * instance. It must NOT import Prisma, bcrypt, or any Node-only module so it
 * can run in the middleware (edge) runtime. The Credentials provider (which
 * needs the database) is added in src/auth.ts instead.
 *
 * Access rules (who may open /portal and /admin) live in src/middleware.ts.
 */

// Share the session across baciid.com, account.baciid.com and manage.baciid.com
// when AUTH_COOKIE_DOMAIN is set (e.g. ".baciid.com"). The custom cookie name
// also retires host-only cookies issued before subdomains existed.
const cookieDomain = process.env.AUTH_COOKIE_DOMAIN?.trim();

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
