import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { services } from "@/lib/content/services";
import { getPublishedPosts } from "@/lib/blog";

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

  // Blog posts (database, or the built-in articles if it is unreachable).
  const articleRoutes = (await getPublishedPosts()).map((p) => ({
    url: `${base}/resources/${p.slug}`,
    lastModified: new Date(p.date),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...serviceRoutes, ...articleRoutes];
}
