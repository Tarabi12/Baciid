import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { services } from "@/lib/content/services";
import { articles } from "@/lib/content/resources";
import { db } from "@/lib/db";

async function getPublishedPostRoutes(base: string) {
  try {
    const posts = await db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, publishedAt: true, updatedAt: true },
    });
    return posts.map((p) => ({
      url: `${base}/resources/${p.slug}`,
      lastModified: p.publishedAt ?? p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = [
    "",
    "/about",
    "/solutions",
    "/ict-solutions-somalia",
    "/services",
    "/timesheet-accountant",
    "/cloud",
    "/cloud/domains",
    "/cloud/domains/transfer",
    "/cloud/domains/whois",
    "/cloud/hosting",
    "/cloud/hosting/vps",
    "/cloud/hosting/wordpress",
    "/resources",
    "/faqs",
    "/contact",
    "/request-demo",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : path === "/ict-solutions-somalia" ? 0.9 : 0.7,
  }));

  const serviceRoutes = services.map((s) => ({
    url: `${base}/services/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const articleRoutes = articles.map((a) => ({
    url: `${base}/resources/${a.slug}`,
    lastModified: new Date(a.date),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  const dbPostRoutes = await getPublishedPostRoutes(base);
  // De-duplicate static article slugs that also exist in the database.
  const staticSlugs = new Set(articles.map((a) => `${base}/resources/${a.slug}`));
  const dbRoutes = dbPostRoutes.filter((r) => !staticSlugs.has(r.url));

  return [...staticRoutes, ...serviceRoutes, ...articleRoutes, ...dbRoutes];
}
