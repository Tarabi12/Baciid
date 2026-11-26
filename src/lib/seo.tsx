import { site } from "@/lib/site";

/**
 * Structured data helpers (schema.org JSON-LD). Search engines use them for
 * rich results, and answer engines / AI assistants use them to understand who
 * Baciid is and what each page answers.
 */

export const SITE = site.url.replace(/\/$/, "");
export const ORG_ID = `${SITE}/#organization`;

/** Renders one JSON-LD block; "<" is escaped so content can't close the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).split("<").join("\\u003c") }}
    />
  );
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export type Faq = { q: string; a: string };

export function faqPage(faqs: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
