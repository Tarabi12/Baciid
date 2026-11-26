import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { SiteChrome } from "@/components/layout/site-chrome";
import { PageTracker } from "@/components/layout/page-tracker";
import { PostHogAnalytics } from "@/components/layout/posthog-analytics";
import { CookieConsent } from "@/components/layout/cookie-consent";
import { PromoPopup } from "@/components/layout/promo-popup";
import { parsePromo, PROMO_KEY } from "@/lib/promo";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { getCmsRaw, getFooterSettings } from "@/lib/cms";
import { services } from "@/lib/content/services";

// Caviar Dreams, the brand typeface (the logo family). Used for titles/headings.
const caviar = localFont({
  src: [
    { path: "../fonts/CaviarDreams-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/CaviarDreams-Italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/CaviarDreams-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/CaviarDreams-BoldItalic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--font-caviar",
  display: "swap",
});

// Plus Jakarta Sans, body & UI text (clean, legible, modern).
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

// Runs before paint to apply the saved theme (dark/light) or fall back to the
// OS setting (system), prevents a flash of the wrong theme.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}else{document.documentElement.removeAttribute('data-theme');}}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Business Technology & Professional Services in Somalia`,
    template: `%s, ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Baciid",
    "Baciid Enterprise",
    "baciid.com",
    "Business Solutions Somalia",
    "ERP Solutions Somalia",
    "Website Development Somalia",
    "Cloud Hosting Somalia",
    "Domain Registration Somalia",
    "Accounting Services Somalia",
    "Branding Services Somalia",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    title: `${site.name}, Practical Solutions for Better Businesses`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name}, Practical Solutions for Better Businesses`,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
  },
  // Google Search Console ownership check (optional; set in the server's .env).
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#060d1c" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [announcement, footerSettings, posthogKey, posthogRegion] = await Promise.all([
    getCmsRaw("site.announcement"),
    getFooterSettings(),
    getCmsRaw("analytics.posthog.key"),
    getCmsRaw("analytics.posthog.region"),
  ]);
  const promo = parsePromo(await getCmsRaw(PROMO_KEY));
  // Structured data: tells Google (and AI assistants) who Baciid is, what the
  // site is called, how to reach us and which social profiles are ours.
  const orgId = `${site.url}/#organization`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: site.name,
        alternateName: ["Baciid", "baciid.com"],
        url: site.url,
        logo: { "@type": "ImageObject", url: `${site.url}/baciid-icon.png`, width: 512, height: 512 },
        image: `${site.url}/opengraph-image`,
        email: footerSettings.email,
        telephone: footerSettings.phone,
        description: site.description,
        disambiguatingDescription:
          "Baciid Enterprise (baciid.com) is a Somali business technology and professional services company. It is a separate organization from the Biciid Center (biciid.com), a cultural heritage organization.",
        slogan: site.tagline,
        address: { "@type": "PostalAddress", addressCountry: "SO" },
        areaServed: { "@type": "Country", name: "Somalia" },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: footerSettings.email,
          telephone: footerSettings.phone,
          areaServed: "SO",
          availableLanguage: ["Somali", "English"],
        },
        sameAs: footerSettings.social.map((s) => s.href),
        knowsAbout: ["ICT solutions", "Business technology", "ERP systems", "Accounting software", "Domain registration", "Web hosting", ...services.map((s) => s.name)],
        makesOffer: services.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.name, description: s.summary, url: `${site.url}/services/${s.slug}` },
        })),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        name: site.shortName,
        alternateName: [site.name, "baciid.com"],
        url: site.url,
        inLanguage: "en",
        publisher: { "@id": orgId },
      },
    ],
  };

  return (
    <html lang="en" className={`${caviar.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background antialiased" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to content
        </a>
        <AnnouncementBar message={announcement} />
        <SiteChrome footer={footerSettings}>{children}</SiteChrome>
        <PageTracker />
        <PostHogAnalytics projectKey={posthogKey.trim()} region={posthogRegion === "eu" ? "eu" : "us"} />
        <CookieConsent />
        <PromoPopup promo={promo} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
