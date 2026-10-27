import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { SiteChrome } from "@/components/layout/site-chrome";
import { PageTracker } from "@/components/layout/page-tracker";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { getCmsRaw, getFooterSettings } from "@/lib/cms";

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
    default: `${site.name}, Business Technology & Professional Services`,
    template: `%s, ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Baciid Enterprise",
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
    url: site.url,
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
  alternates: {
    canonical: "/",
  },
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
  const [announcement, footerSettings] = await Promise.all([getCmsRaw("site.announcement"), getFooterSettings()]);
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    email: site.email,
    description: site.description,
    slogan: site.tagline,
    address: { "@type": "PostalAddress", addressCountry: "Somalia" },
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </body>
    </html>
  );
}
