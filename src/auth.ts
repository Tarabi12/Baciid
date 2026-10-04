import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";

/**
 * Full Auth.js (NextAuth v5) instance. Runs in the Node runtime because the
 * Credentials provider talks to Prisma and bcrypt. The middleware uses the
 * lighter edge-safe `authConfig` instead.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const email = String(credentials?.email ?? "").toLowerCase().trim();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        const user = await db.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;

        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) return null;

        // Record the sign-in for the account security page (best-effort).
        try {
          const headers = request?.headers;
          const ip =
            headers?.get("x-forwarded-for")?.split(",")[0]?.trim() || headers?.get("x-real-ip") || null;
          await db.loginEvent.create({
            data: { userId: user.id, ip, userAgent: headers?.get("user-agent")?.slice(0, 400) ?? null },
          });
        } catch {}

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          role: user.role,
        };
      },
    }),
  ],
});
