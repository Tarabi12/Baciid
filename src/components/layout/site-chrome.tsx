"use client";

import { usePathname } from "next/navigation";
import { Header } from "./header";
import { Footer } from "./footer";

/**
 * Renders the marketing chrome (Header + Footer) for the public website, but
 * stays out of the way on the customer portal and admin back office, which
 * provide their own shells. On the portal/admin subdomains the browser path
 * has no /portal prefix, so the dashboard shell also hides anything marked
 * data-site-chrome with CSS.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const bare = pathname.startsWith("/portal") || pathname.startsWith("/admin");

  if (bare) {
    return <>{children}</>;
  }

  return (
    <>
      <div data-site-chrome>
        <Header />
      </div>
      <main id="main">{children}</main>
      <div data-site-chrome>
        <Footer />
      </div>
    </>
  );
}
