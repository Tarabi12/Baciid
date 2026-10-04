import type { NextAuthConfig } from "next-auth";
import { canAccessAdmin } from "@/lib/auth/roles";

/**
 * Edge-safe auth configuration shared by the middleware and the full auth
 * instance. It must NOT import Prisma, bcrypt, or any Node-only module so it
 * can run in the middleware (edge) runtime. The Credentials provider (which
 * needs the database) is added in src/auth.ts instead.
 */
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
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const role = auth?.user?.role;
      const path = nextUrl.pathname;

      if (path.startsWith("/admin")) {
        return isLoggedIn && canAccessAdmin(role);
      }
      if (path.startsWith("/portal")) {
        return isLoggedIn;
      }
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
