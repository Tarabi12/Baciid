"use client";

import { usePathname } from "next/navigation";
import { Header } from "./header";
import { Footer } from "./footer";

/**
 * Renders the marketing chrome (Header + Footer) for the public website, but
 * stays out of the way on the customer portal and admin back office, which
 * provide their own shells. This lets those areas live under the same root
 * layout without inheriting the corporate navigation.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const bare = pathname.startsWith("/portal") || pathname.startsWith("/admin");

  if (bare) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
