/**
 * Text helpers for blog posts, safe to use on the server and in the browser.
 * Bodies use a small Markdown subset: "## " and "### " headings, "- " and
 * "1. " lists, blank lines between paragraphs.
 */

/** "Why choose a .so domain?" -> "why-choose-a-so-domain" (anchor id for the table of contents). */
export function headingId(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "section"
  );
}

export type Heading = { id: string; text: string; level: 2 | 3 };

/** The "## " and "### " headings of a body, in order, with unique ids. */
export function extractHeadings(body: string): Heading[] {
  const seen = new Map<string, number>();
  const out: Heading[] = [];
  for (const block of body.replace(/\r/g, "").split(/\n{2,}/)) {
    const b = block.trim();
    const level = b.startsWith("## ") ? 2 : b.startsWith("### ") ? 3 : 0;
    if (!level) continue;
    const text = b.slice(level + 1).trim();
    const base = headingId(text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    out.push({ id: n ? `${base}-${n + 1}` : base, text, level });
  }
  return out;
}

const WPM = 220;

export function wordCount(text: string) {
  const t = text.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").trim();
  return t ? t.split(/\s+/).length : 0;
}

export function readingTime(text: string) {
  return `${Math.max(2, Math.round(wordCount(text) / WPM))} min read`;
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

/** Category name -> the value used in /resources?category=... */
export function topicSlug(name: string) {
  return name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
