import { db } from "@/lib/db";
import { articles as builtinArticles, resourceCategories } from "@/lib/content/resources";
import { readingTime, topicSlug } from "@/lib/blog-text";

/**
 * Blog data for the public site. Posts live in the database (managed in
 * Admin → Blog). If the database can't be reached, the built-in articles are
 * served instead so the blog never goes blank.
 */

export type PostSummary = {
  id: string | null;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  date: string; // ISO
  readingTime: string;
  featured: boolean;
  coverImage: string | null;
  author: string;
  likes: number;
  comments: number;
};

export type PostComment = { id: string; name: string; body: string; createdAt: string };

export type FullPost = PostSummary & { body: string; updatedAt: string; views: number; approvedComments: PostComment[] };

const AUTHOR = "Baciid Enterprise";

function fallbackSummaries(): PostSummary[] {
  return builtinArticles
    .filter((a) => a.body)
    .map((a) => ({
      id: null,
      slug: a.slug,
      title: a.title,
      excerpt: a.excerpt,
      category: a.category,
      tags: [],
      date: new Date(a.date).toISOString(),
      readingTime: a.readingTime,
      featured: Boolean(a.featured),
      coverImage: null,
      author: AUTHOR,
      likes: 0,
      comments: 0,
    }));
}

/** Published posts, newest first, with like and approved-comment counts. */
export async function getPublishedPosts(): Promise<PostSummary[]> {
  try {
    const rows = await db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        body: true,
        category: true,
        tags: true,
        featured: true,
        coverImage: true,
        authorName: true,
        publishedAt: true,
        createdAt: true,
        _count: { select: { likes: true, comments: { where: { status: "APPROVED" } } } },
      },
    });
    return rows.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt ?? "",
      category: p.category || "Articles",
      tags: p.tags ?? [],
      date: (p.publishedAt ?? p.createdAt).toISOString(),
      readingTime: readingTime(`${p.excerpt ?? ""} ${p.body ?? ""}`),
      featured: p.featured,
      coverImage: p.coverImage,
      author: p.authorName || AUTHOR,
      likes: p._count.likes,
      comments: p._count.comments,
    }));
  } catch {
    return fallbackSummaries();
  }
}

/** One published post with its approved comments, or null. */
export async function getPublishedPost(slug: string): Promise<FullPost | null> {
  try {
    const p = await db.blogPost.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: {
        comments: { where: { status: "APPROVED" }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, body: true, createdAt: true } },
        _count: { select: { likes: true } },
      },
    });
    if (!p) return null;
    const views = await db.pageView.count({ where: { path: `/resources/${p.slug}` } }).catch(() => 0);
    return {
      views,
      id: p.id,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt ?? "",
      category: p.category || "Articles",
      tags: p.tags ?? [],
      date: (p.publishedAt ?? p.createdAt).toISOString(),
      updatedAt: p.updatedAt.toISOString(),
      readingTime: readingTime(`${p.excerpt ?? ""} ${p.body ?? ""}`),
      featured: p.featured,
      coverImage: p.coverImage,
      author: p.authorName || AUTHOR,
      likes: p._count.likes,
      comments: p.comments.length,
      body: p.body ?? "",
      approvedComments: p.comments.map((c) => ({ id: c.id, name: c.name, body: c.body, createdAt: c.createdAt.toISOString() })),
    };
  } catch {
    const a = builtinArticles.find((x) => x.slug === slug && x.body);
    if (!a) return null;
    const s = fallbackSummaries().find((x) => x.slug === slug)!;
    return { ...s, body: a.body!, updatedAt: s.date, views: 0, approvedComments: [] };
  }
}

export type RecentComment = { id: string; name: string; body: string; createdAt: string; postSlug: string; postTitle: string };

/** Latest approved comments across the blog (sidebar). */
export async function getRecentComments(limit = 4): Promise<RecentComment[]> {
  try {
    const rows = await db.blogComment.findMany({
      where: { status: "APPROVED", post: { status: "PUBLISHED" } },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: { id: true, name: true, body: true, createdAt: true, post: { select: { slug: true, title: true } } },
    });
    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
      postSlug: c.post.slug,
      postTitle: c.post.title,
    }));
  } catch {
    return [];
  }
}

export type Topic = { name: string; slug: string; count: number };

/** Categories that have at least one published post, with counts (known categories first). */
export function topicsFrom(posts: PostSummary[]): Topic[] {
  const counts = new Map<string, number>();
  for (const p of posts) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const order = resourceCategories.map((c) => c.name);
  return [...counts.entries()]
    .sort((a, b) => {
      const ia = order.indexOf(a[0]);
      const ib = order.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || b[1] - a[1];
    })
    .map(([name, count]) => ({ name, count, slug: topicSlug(name) }));
}

export function formatPostDate(iso: string, style: "short" | "long" = "short") {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: style === "long" ? "long" : "short", day: "numeric" });
}
