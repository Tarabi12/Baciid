import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { Icon } from "@/components/ui/icon";
import { CtaBand } from "@/components/sections/cta-band";
import { articles, resourceCategories, type Article } from "@/lib/content/resources";
import { db } from "@/lib/db";

async function getPublishedPosts(): Promise<Article[]> {
  try {
    const posts = await db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      select: { slug: true, title: true, excerpt: true, category: true, publishedAt: true, createdAt: true },
    });
    return posts.map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category || "Articles",
      excerpt: p.excerpt || "",
      readingTime: "3 min read",
      date: (p.publishedAt ?? p.createdAt).toISOString(),
    }));
  } catch {
    return [];
  }
}

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Articles, business guides, technology insights, and accounting & finance perspectives from Baciid Enterprise.",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function ResourcesPage() {
  const dbPosts = await getPublishedPosts();
  const allArticles = [...dbPosts, ...articles];
  const featured = allArticles.find((a) => a.featured) ?? allArticles[0];
  const rest = allArticles.filter((a) => a.slug !== featured.slug);

  return (
    <>
      <PageHeader
        eyebrow="Resources"
        title="Insights for organized, growing businesses."
        description="Practical guides and perspectives on business technology, finance, and building a strong digital presence."
      />

      {/* Categories */}
      <Section className="pb-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resourceCategories.map((cat, i) => (
            <Reveal key={cat.name} delay={i * 50}>
              <div className="group flex h-full items-start gap-4 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                  <Icon name={cat.icon} className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-semibold">{cat.name}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {cat.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Featured */}
      <Section className="pt-4">
        <SectionHeading eyebrow="Latest" title="Featured reading" className="mb-10 max-w-2xl" />
        <Reveal>
          <Link
            href={`/resources/${featured.slug}`}
            className="group grid overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:bg-surface-muted lg:grid-cols-2"
          >
            <div className="flex flex-col justify-between gap-10 bg-ink-950 p-8 sm:p-10">
              <span className="kicker text-plum-300">{featured.category}</span>
              <p className="font-display text-2xl italic leading-snug text-white/90 sm:text-3xl">
                {featured.excerpt}
              </p>
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-10">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span>{formatDate(featured.date)}</span>
                <span>·</span>
                <span>{featured.readingTime}</span>
              </div>
              <h3 className="mt-4 text-balance font-display text-[1.7rem] leading-tight text-foreground">
                {featured.title}
              </h3>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-plum-700">
                Read article
                <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </Reveal>
      </Section>

      {/* Grid */}
      <Section muted>
        <SectionHeading eyebrow="Articles" title="More from Baciid" className="mb-10 max-w-2xl" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((article, i) => (
            <Reveal key={article.slug} delay={i * 60}>
              <Link
                href={`/resources/${article.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]"
              >
                <span className="inline-flex w-fit rounded-full bg-plum-600/10 px-3 py-1 text-xs font-medium text-plum-700">
                  {article.category}
                </span>
                <h3 className="mt-4 text-balance font-display text-lg font-semibold leading-snug">
                  {article.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {article.excerpt}
                </p>
                <div className="mt-5 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{formatDate(article.date)}</span>
                  <span>·</span>
                  <span>{article.readingTime}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-muted-foreground">
          More articles are on the way. This section is ready to connect to a CMS or the
          database-backed blog.
        </p>
      </Section>

      <CtaBand />
    </>
  );
}
