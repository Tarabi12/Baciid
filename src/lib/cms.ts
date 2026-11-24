import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";

/**
 * Lightweight CMS for editable marketing snippets, backed by CmsContent
 * (key/value). Public reads go through an in-memory/data cache so marketing
 * pages don't hit the database on every request; the cache is revalidated by
 * tag whenever an admin saves (see saveCmsAction). Admin editing reads directly
 * for accuracy.
 */
export type CmsGroup = "content" | "contact" | "social" | "analytics" | "promo";
export type CmsField = { key: string; label: string; default: string; multiline?: boolean; group?: CmsGroup; placeholder?: string };

export const CMS_TAG = "cms";

export const CMS_FIELDS: CmsField[] = [
  {
    key: "home.hero.subtitle",
    label: "Home hero subtitle",
    multiline: true,
    default:
      "Baciid brings technology, financial systems, branding, and cloud together, so you can get online, stay organized, and grow with confidence.",
  },
  {
    key: "site.announcement",
    label: "Announcement bar (blank hides it)",
    multiline: false,
    default: "",
  },

  // Contact details shown in the footer (Admin → Site settings).
  { key: "contact.email", group: "contact", label: "Email", default: "info@baciid.com" },
  { key: "contact.phone", group: "contact", label: "Phone (WhatsApp)", default: "+252617561444", placeholder: "+252617561444" },
  { key: "contact.location", group: "contact", label: "Location", default: "Somalia" },

  // Social profiles; an icon shows in the footer for each one that has a link.
  { key: "social.facebook", group: "social", label: "Facebook", default: "", placeholder: "https://facebook.com/…" },
  { key: "social.linkedin", group: "social", label: "LinkedIn", default: "", placeholder: "https://linkedin.com/company/…" },
  { key: "social.x", group: "social", label: "X (Twitter)", default: "", placeholder: "https://x.com/…" },
  { key: "social.instagram", group: "social", label: "Instagram", default: "", placeholder: "https://instagram.com/…" },
  { key: "social.youtube", group: "social", label: "YouTube", default: "", placeholder: "https://youtube.com/@…" },

  // PostHog product analytics (Admin → Integrations). The project key is public.
  { key: "analytics.posthog.key", group: "analytics", label: "PostHog project API key", default: "" },
  { key: "analytics.posthog.region", group: "analytics", label: "PostHog region", default: "us" },

  // Promotion popup (Admin → Site settings), stored as JSON: see src/lib/promo.ts.
  { key: "site.promo", group: "promo", label: "Promotion popup", default: "" },
];

export function cmsDefault(key: string): string {
  return CMS_FIELDS.find((f) => f.key === key)?.default ?? "";
}

function coerce(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "text" in (value as Record<string, unknown>)) {
    return String((value as Record<string, unknown>).text ?? "");
  }
  return "";
}

/** Cached load of all CMS fields in one query. Revalidated by the CMS_TAG. */
const loadCmsMap = unstable_cache(
  async (): Promise<Record<string, string>> => {
    try {
      const rows = await db.cmsContent.findMany({
        where: { key: { in: CMS_FIELDS.map((f) => f.key) } },
        select: { key: true, value: true },
      });
      const map: Record<string, string> = {};
      for (const r of rows) map[r.key] = coerce(r.value);
      return map;
    } catch {
      return {};
    }
  },
  ["cms-map"],
  { tags: [CMS_TAG], revalidate: 600 },
);

/** Public: cached value or built-in default. */
export async function getCms(key: string): Promise<string> {
  const map = await loadCmsMap();
  const v = map[key];
  return v && v.length ? v : cmsDefault(key);
}

/** Public: cached raw value (empty string if unset). */
export async function getCmsRaw(key: string): Promise<string> {
  const map = await loadCmsMap();
  return map[key] ?? "";
}

/** Admin editing: direct (uncached) read so the editor shows current values. */
export async function getCmsValue(key: string): Promise<string | null> {
  try {
    const row = await db.cmsContent.findUnique({ where: { key }, select: { value: true } });
    return row ? coerce(row.value) : null;
  } catch {
    return null;
  }
}

export type FooterSettings = {
  email: string;
  phone: string;
  location: string;
  social: { name: "facebook" | "linkedin" | "x" | "instagram" | "youtube"; label: string; href: string }[];
};

/** Public: contact + social settings for the footer (cached). */
export async function getFooterSettings(): Promise<FooterSettings> {
  const socials = ["facebook", "linkedin", "x", "instagram", "youtube"] as const;
  const [email, phone, location, ...links] = await Promise.all([
    getCms("contact.email"),
    getCms("contact.phone"),
    getCms("contact.location"),
    ...socials.map((n) => getCmsRaw(`social.${n}`)),
  ]);
  return {
    email,
    phone,
    location,
    social: socials
      .map((name, i) => ({ name, label: CMS_FIELDS.find((f) => f.key === `social.${name}`)?.label ?? name, href: links[i].trim() }))
      .filter((s) => s.href.startsWith("https://") || s.href.startsWith("http://")),
  };
}
