import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Edge middleware guards the portal and admin areas. The `authorized` callback
// in authConfig decides access; unauthenticated users are redirected to /login.
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  matcher: ["/portal/:path*", "/admin/:path*"],
};
