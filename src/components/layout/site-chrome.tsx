"use client";

import { usePathname } from "next/navigation";
import { Header } from "./header";
import { Footer } from "./footer";
import type { FooterSettings } from "@/lib/cms";

/**
 * Renders the marketing chrome (Header + Footer) for the public website, but
 * stays out of the way on the customer portal and admin back office, which
 * provide their own shells. On the portal/admin subdomains the browser path
 * has no /portal prefix, so the dashboard shell also hides anything marked
 * data-site-chrome with CSS.
 */
export function SiteChrome({ children, footer }: { children: React.ReactNode; footer?: FooterSettings }) {
  const pathname = usePathname();
  const bare = pathname.startsWith("/portal") || pathname.startsWith("/admin");

  if (bare) {
    return <>{children}</>;
  }

  return (
    <>
      <div data-site-chrome className="contents">
        <Header />
      </div>
      <main id="main">{children}</main>
      <div data-site-chrome className="contents">
        <Footer settings={footer} />
      </div>
    </>
  );
}
