/**
 * Central site configuration for the Baciid Enterprise corporate website.
 * Editable content is kept here and in src/lib/content/* so copy can be
 * updated without touching component logic.
 */

export const site = {
  name: "Baciid Enterprise",
  shortName: "Baciid",
  domain: "baciid.com",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://baciid.com",
  email: "info@baciid.com",
  location: "Somalia",
  tagline: "One partner. Multiple business needs. Practical solutions.",
  description:
    "Baciid Enterprise is a Somali ICT and business technology company helping businesses become more organized, digital, financially informed, and operationally efficient.",
  positioning:
    "We help businesses work smarter, manage better, and build for growth.",
} as const;

export type NavChild = {
  label: string;
  href: string;
  description?: string;
};

export type NavColumn = {
  title: string;
  items: NavChild[];
};

export type NavItem = {
  label: string;
  href?: string;
  children?: NavChild[];
  /** Grouped columns render as a wide mega menu instead of a simple dropdown. */
  mega?: NavColumn[];
};

/** Primary header navigation. */
export const primaryNav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Hosting",
    children: [
      { label: "Shared Hosting", href: "/cloud/hosting", description: "Reliable hosting for your websites" },
      { label: "VPS Hosting", href: "/cloud/hosting/vps", description: "Dedicated resources and full control" },
      { label: "Hosting for WordPress", href: "/cloud/hosting/wordpress", description: "Managed and optimized for WordPress" },
    ],
  },
  {
    label: "Domains",
    children: [
      { label: "Buy Domain name", href: "/cloud/domains", description: "Search and register the right domain" },
      { label: "Transfer Domain", href: "/cloud/domains/transfer", description: "Move a domain to Baciid Cloud" },
      { label: "Whois Lookup", href: "/cloud/domains/whois", description: "Look up domain registration details" },
    ],
  },
  {
    label: "Services",
    mega: [
      {
        title: "Business Technology",
        items: [
          {
            label: "ICT solutions in Somalia",
            href: "/ict-solutions-somalia",
            description: "Every service we offer, in one place.",
          },
          {
            label: "ERP Solutions",
            href: "/services/erp-solutions",
            description: "Organize and manage your business operations.",
          },
          {
            label: "Custom Business Systems",
            href: "/timesheet-accountant",
            description: "Systems built around your unique workflows.",
          },
          {
            label: "Web Development",
            href: "/services/web-development",
            description: "Professional digital platforms for your business.",
          },
          {
            label: "Mobile App Development",
            href: "/services/web-development",
            description: "Mobile experiences built for your business.",
          },
        ],
      },
      {
        title: "Brand & Media",
        items: [
          {
            label: "Branding Services",
            href: "/services/branding",
            description: "Build a distinct and memorable brand identity.",
          },
          {
            label: "Digital Content",
            href: "/services/branding",
            description: "Create engaging content for your audience.",
          },
          {
            label: "Photography & Videography",
            href: "/services/branding",
            description: "Professional visuals that tell your business story.",
          },
          {
            label: "Marketing Materials",
            href: "/services/branding",
            description: "Creative materials that support your business.",
          },
        ],
      },
      {
        title: "Financial Services",
        items: [
          {
            label: "Audit & Accounting",
            href: "/services/audit-accounting",
            description: "Accurate financial records and reporting.",
          },
          {
            label: "Financial Review",
            href: "/services/audit-accounting",
            description: "Clear insights for better decisions.",
          },
          {
            label: "Account Closing",
            href: "/services/audit-accounting",
            description: "Reliable period-end financial closing.",
          },
        ],
      },
    ],
  },
  {
    label: "Products",
    children: [
      {
        label: "TimeSheet Accountant",
        href: "/timesheet-accountant",
        description: "Business and financial management",
      },
    ],
  },
  { label: "About", href: "/about" },
  {
    label: "Help",
    children: [
      { label: "FAQs", href: "/faqs", description: "Answers to common questions" },
      { label: "Blogs", href: "/resources", description: "Insights, guides, and updates" },
      { label: "Livechat", href: "/contact", description: "Chat with our team" },
      { label: "Talk to Us", href: "/contact", description: "Get in touch with us" },
    ],
  },
];

/** Footer link groups. */
export const footerNav = {
  Solutions: [
    { label: "ERP Solutions", href: "/services/erp-solutions" },
    { label: "Audit & Accounting", href: "/services/audit-accounting" },
    { label: "Branding Services", href: "/services/branding" },
    { label: "Web Development", href: "/services/web-development" },
    { label: "Cloud Services", href: "/services/cloud-services" },
    { label: "IT Consultant & Support", href: "/services/it-consulting-support" },
  ],
  Products: [
    { label: "TimeSheet Accountant", href: "/timesheet-accountant" },
  ],
  Cloud: [
    { label: "Web Hosting", href: "/cloud/hosting" },
    { label: "Domain Registration", href: "/cloud/domains" },
    { label: "Packages & Pricing", href: "/cloud#packages" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "ICT solutions in Somalia", href: "/ict-solutions-somalia" },
    { label: "Contact", href: "/contact" },
    { label: "Careers", href: "/contact#careers" },
    { label: "Resources", href: "/resources" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/legal/privacy" },
    { label: "Terms & Conditions", href: "/legal/terms" },
  ],
} satisfies Record<string, NavItem[]>;
