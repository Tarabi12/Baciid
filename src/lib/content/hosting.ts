/**
 * Hosting catalogue, EDITABLE PLACEHOLDERS.
 * Prices and specifications are illustrative and billed yearly. Replace with
 * real reseller packages before going live. In production this data is expected
 * to come from the database (prisma/schema.prisma to HostingPackage) and/or a
 * reseller catalogue.
 */

export type HostingPackage = {
  id: string;
  name: string;
  tagline: string;
  websites: number;
  /** Original yearly price (shown struck through) and the discounted price. */
  wasYearly: number;
  priceYearly: number;
  discount: number;
  highlighted?: boolean;
  ctaLabel: string;
  includesHeading: string;
  features: string[];
};

export const hostingPackages: HostingPackage[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Start with your first sites and the essentials to get going.",
    websites: 2,
    wasYearly: 59,
    priceYearly: 29,
    discount: 51,
    ctaLabel: "Choose Starter",
    includesHeading: "Includes",
    features: [
      "2 Websites",
      "15GB NVMe Disk Space",
      "Emails & Security Included",
      "Malware Detection & Removal",
      "Free Managed Migration",
      "Free SSL Certificate",
      "Daily Backups",
      "Professional Support",
    ],
  },
  {
    id: "business",
    name: "Business",
    tagline: "For a growing business. More room, more power, and room to scale safely.",
    websites: 5,
    wasYearly: 119,
    priceYearly: 59,
    discount: 50,
    highlighted: true,
    ctaLabel: "Choose Business",
    includesHeading: "Includes everything on Starter, plus",
    features: [
      "5 Websites",
      "50GB NVMe Disk Space",
      "More CPU & RAM",
      "Staging Sites",
      "Preview URLs",
      "Priority Email Support",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    tagline: "Our most powerful shared hosting, built for larger sites and teams.",
    websites: 10,
    wasYearly: 239,
    priceYearly: 119,
    discount: 50,
    ctaLabel: "Choose Professional",
    includesHeading: "Includes everything on Business, plus",
    features: [
      "10 Websites",
      "100GB NVMe Storage",
      "Highest CPU & RAM",
      "40 Mailboxes",
      "Service Level Agreement",
      "Premium SSL Certificate",
      "Priority Support",
    ],
  },
];

/** VPS hosting plans, EDITABLE PLACEHOLDERS (billed yearly). */
export const vpsPackages: HostingPackage[] = [
  {
    id: "vps-1",
    name: "VPS 1",
    tagline: "A dedicated server for a single growing project.",
    websites: 1,
    wasYearly: 119,
    priceYearly: 79,
    discount: 33,
    ctaLabel: "Choose VPS 1",
    includesHeading: "Includes",
    features: [
      "1 vCPU core",
      "2 GB RAM",
      "40 GB NVMe Storage",
      "1 TB Bandwidth",
      "Full root access",
      "Free SSL Certificate",
    ],
  },
  {
    id: "vps-2",
    name: "VPS 2",
    tagline: "More power and headroom for busier workloads.",
    websites: 1,
    wasYearly: 199,
    priceYearly: 129,
    discount: 35,
    highlighted: true,
    ctaLabel: "Choose VPS 2",
    includesHeading: "Includes everything on VPS 1, plus",
    features: [
      "2 vCPU cores",
      "4 GB RAM",
      "80 GB NVMe Storage",
      "2 TB Bandwidth",
      "Priority support",
      "Weekly backups",
    ],
  },
  {
    id: "vps-3",
    name: "VPS 3",
    tagline: "Serious resources for demanding applications.",
    websites: 1,
    wasYearly: 359,
    priceYearly: 239,
    discount: 33,
    ctaLabel: "Choose VPS 3",
    includesHeading: "Includes everything on VPS 2, plus",
    features: [
      "4 vCPU cores",
      "8 GB RAM",
      "160 GB NVMe Storage",
      "4 TB Bandwidth",
      "Priority support",
      "Daily backups",
    ],
  },
];

/** Managed WordPress hosting plans, EDITABLE PLACEHOLDERS (billed yearly). */
export const wordpressPackages: HostingPackage[] = [
  {
    id: "wp-starter",
    name: "WP Starter",
    tagline: "Managed hosting for your first WordPress site.",
    websites: 1,
    wasYearly: 59,
    priceYearly: 29,
    discount: 51,
    ctaLabel: "Choose WP Starter",
    includesHeading: "Includes",
    features: [
      "1 WordPress site",
      "Managed updates",
      "15 GB NVMe Storage",
      "Free SSL Certificate",
      "Daily backups",
      "WordPress support",
    ],
  },
  {
    id: "wp-business",
    name: "WP Business",
    tagline: "For growing sites that need speed and staging.",
    websites: 3,
    wasYearly: 119,
    priceYearly: 59,
    discount: 50,
    highlighted: true,
    ctaLabel: "Choose WP Business",
    includesHeading: "Includes everything on WP Starter, plus",
    features: [
      "3 WordPress sites",
      "50 GB NVMe Storage",
      "Staging sites",
      "Object caching",
      "More CPU & RAM",
      "Priority support",
    ],
  },
  {
    id: "wp-pro",
    name: "WP Pro",
    tagline: "Managed WordPress for larger sites and teams.",
    websites: 10,
    wasYearly: 239,
    priceYearly: 119,
    discount: 50,
    ctaLabel: "Choose WP Pro",
    includesHeading: "Includes everything on WP Business, plus",
    features: [
      "10 WordPress sites",
      "100 GB NVMe Storage",
      "Priority support",
      "Service Level Agreement",
      "Premium SSL Certificate",
      "Advanced caching",
    ],
  },
];

/**
 * Top-level domain reference pricing, EDITABLE PLACEHOLDERS.
 * Live availability and pricing come from the reseller API (services/domains).
 */
export type TldRow = { tld: string; privacy: boolean; price: number; renewal: number };

export const genericTlds: TldRow[] = [
  { tld: ".com", privacy: true, price: 11.28, renewal: 18.48 },
  { tld: ".net", privacy: true, price: 12.48, renewal: 18.58 },
  { tld: ".org", privacy: true, price: 8.48, renewal: 18.98 },
  { tld: ".dev", privacy: true, price: 10.98, renewal: 20.98 },
  { tld: ".app", privacy: true, price: 10.98, renewal: 22.98 },
  { tld: ".inc", privacy: true, price: 498.0, renewal: 2798.0 },
];

export const countryTlds: TldRow[] = [
  { tld: ".io", privacy: true, price: 34.98, renewal: 75.98 },
  { tld: ".co", privacy: true, price: 19.98, renewal: 45.48 },
  { tld: ".ai", privacy: true, price: 89.98, renewal: 114.98 },
  { tld: ".co.uk", privacy: false, price: 6.98, renewal: 9.98 },
  { tld: ".ca", privacy: false, price: 11.98, renewal: 14.98 },
  { tld: ".me", privacy: true, price: 10.98, renewal: 23.98 },
];

/**
 * Domain TLD reference pricing, EDITABLE PLACEHOLDERS.
 * The actual availability, pricing and premium flags come from the reseller
 * API via the service layer (src/lib/services/domains.ts).
 */
export type TldPrice = { tld: string; price: number | null; note?: string };

export const tldPricing: TldPrice[] = [
  { tld: ".com", price: null },
  { tld: ".net", price: null },
  { tld: ".org", price: null },
  { tld: ".co", price: null },
  { tld: ".biz", price: null },
  { tld: ".so", price: null, note: "Somalia" },
];

/** Suggested alternate TLDs offered alongside a search. */
export const suggestedTlds = [".com", ".net", ".org", ".co", ".biz", ".so"];

/**
 * Yearly registration price for a TLD, used by the mock reseller provider and
 * the cart. Derived from the tables above, with fallbacks for TLDs that only
 * appear in the suggested list. Replace with real reseller pricing later.
 */
const DOMAIN_PRICE_FALLBACK: Record<string, number> = { ".biz": 14.98, ".so": 24.98 };

export function domainYearlyPrice(tld: string): number {
  const row = [...genericTlds, ...countryTlds].find((r) => r.tld === tld);
  if (row) return row.price;
  return DOMAIN_PRICE_FALLBACK[tld] ?? 14.98;
}

/** Yearly renewal price for a TLD (falls back to the registration price). */
export function domainRenewalPrice(tld: string): number {
  const row = [...genericTlds, ...countryTlds].find((r) => r.tld === tld);
  return row ? row.renewal : domainYearlyPrice(tld);
}
