import { db } from "@/lib/db";
import { articles, type Article } from "@/lib/content/resources";

/** Words per minute used to estimate reading time for database posts. */
const WPM = 220;

function readingTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(2, Math.round(words / WPM))} min read`;
}

/** Published database posts first (newest first), then the built-in articles. */
export async function getAllArticles(): Promise<Article[]> {
  let fromDb: Article[] = [];
  try {
    const posts = await db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      select: { slug: true, title: true, excerpt: true, body: true, category: true, publishedAt: true, createdAt: true },
    });
    fromDb = posts.map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category || "Articles",
      excerpt: p.excerpt || "",
      readingTime: readingTime(`${p.excerpt ?? ""} ${p.body ?? ""}`),
      date: (p.publishedAt ?? p.createdAt).toISOString(),
    }));
  } catch {
    fromDb = [];
  }
  const seen = new Set(fromDb.map((a) => a.slug));
  return [...fromDb, ...articles.filter((a) => !seen.has(a.slug))];
}

export function formatArticleDate(iso: string, style: "short" | "long" = "short") {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: style === "long" ? "long" : "short", day: "numeric" });
}
