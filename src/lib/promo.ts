/**
 * The promotion popup shown on the public website, edited in Admin → Site
 * settings and stored as JSON in the "site.promo" CMS entry.
 */
export type Promo = {
  enabled: boolean;
  /** Corner ribbon, e.g. "51% OFF". Empty hides it. */
  ribbon: string;
  title: string;
  /** Left column checklist, one item per line in the admin form. */
  features: string[];
  /** Right column headline, e.g. "$29 / year". */
  headline: string;
  /** Small line under the headline. */
  subheadline: string;
  /** Fine print under that. */
  note: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  /** Seconds on the page before the popup opens. */
  delay: number;
};

export const PROMO_KEY = "site.promo";

export const DEFAULT_PROMO: Promo = {
  enabled: false,
  ribbon: "51% OFF",
  title: "Get your business online with Baciid Cloud",
  features: [
    "Host 2 websites on fast NVMe storage",
    "Professional business email included",
    "Free SSL certificate on every site",
    "Malware detection and removal",
    "Free managed migration from your old host",
    "Local support in Somali and English",
  ],
  headline: "$29 / year",
  subheadline: "Starter hosting, normally $59 a year.",
  note: "Renews at $59 a year. Pay with EVC Plus, ZAAD, eDahab or Premier Wallet.",
  primaryLabel: "Get started",
  primaryHref: "/cloud/hosting",
  secondaryLabel: "Talk to us",
  secondaryHref: "/contact",
  delay: 8,
};

const str = (v: unknown, max: number, fallback = "") => (typeof v === "string" ? v.trim().slice(0, max) : fallback);

/** Safe parse of the stored JSON; anything missing falls back to the defaults. */
export function parsePromo(raw: string | null | undefined): Promo {
  if (!raw) return DEFAULT_PROMO;
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    return {
      enabled: v.enabled === true,
      ribbon: str(v.ribbon, 24),
      title: str(v.title, 120, DEFAULT_PROMO.title),
      features: Array.isArray(v.features)
        ? v.features.filter((f): f is string => typeof f === "string" && f.trim() !== "").map((f) => f.trim().slice(0, 120)).slice(0, 10)
        : DEFAULT_PROMO.features,
      headline: str(v.headline, 60),
      subheadline: str(v.subheadline, 160),
      note: str(v.note, 240),
      primaryLabel: str(v.primaryLabel, 40),
      primaryHref: str(v.primaryHref, 300),
      secondaryLabel: str(v.secondaryLabel, 40),
      secondaryHref: str(v.secondaryHref, 300),
      delay: typeof v.delay === "number" && v.delay >= 0 && v.delay <= 120 ? Math.round(v.delay) : DEFAULT_PROMO.delay,
    };
  } catch {
    return DEFAULT_PROMO;
  }
}

/** Changes whenever the content changes, so an edited promo shows again to visitors who closed the old one. */
export function promoVersion(p: Promo): string {
  const s = JSON.stringify({ ...p, enabled: true, delay: 0 });
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
