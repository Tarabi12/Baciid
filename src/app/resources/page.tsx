import type { Metadata } from "next";
import Link from "next/link";
import { Heart, MessageCircle, Search } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/section";
import { Icon } from "@/components/ui/icon";
import { CtaBand } from "@/components/sections/cta-band";
import { PostCover, PostThumb } from "@/components/resources/post-cover";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { FooterPattern } from "@/components/layout/footer-pattern";
import { categoryIcon } from "@/components/resources/article-cover";
import { formatPostDate, getPublishedPosts, topicsFrom, type PostSummary } from "@/lib/blog";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/resources" },
  title: "Blog: Business Technology & ICT Guides",
  description:
    "Practical guides from Baciid Enterprise on business technology, ICT in Somalia, ERP, accounting, domains and hosting.",
};

function Meta({ post, className }: { post: PostSummary; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground", className)}>
      <time dateTime={post.date}>{formatPostDate(post.date)}</time>
      <span aria-hidden>·</span>
      <span>{post.readingTime}</span>
      {post.likes > 0 && (
        <span className="inline-flex items-center gap-1" title="Likes">
          <Heart className="size-3.5" /> {post.likes}
        </span>
      )}
      {post.comments > 0 && (
        <span className="inline-flex items-center gap-1" title="Comments">
          <MessageCircle className="size-3.5" /> {post.comments}
        </span>
      )}
    </div>
  );
}

function CategoryTag({ name }: { name: string }) {
  return <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-plum-700 dark:text-plum-300">{name}</span>;
}

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const { category, q } = await searchParams;
  const all = await getPublishedPosts();
  const topics = topicsFrom(all);
  const active = topics.find((t) => t.slug === category) ?? null;
  const query = (q ?? "").trim().slice(0, 80);
  const needle = query.toLowerCase();

  const filtered = all.filter(
    (p) =>
      (!active || p.category === active.name) &&
      (!needle || `${p.title} ${p.excerpt} ${p.category} ${p.tags.join(" ")}`.toLowerCase().includes(needle)),
  );

  const browsing = !active && !needle;
  const featured = browsing ? (all.find((p) => p.featured) ?? all[0] ?? null) : null;
  const latest = browsing ? all.filter((p) => p.slug !== featured?.slug).slice(0, 4) : [];
  const grid = browsing ? all.filter((p) => p.slug !== featured?.slug) : filtered;

  return (
    <>
      {/* Header */}
      <section className="border-b border-border">
        <Container className="pb-10 pt-14 sm:pt-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <span className="kicker text-plum-700">Blog</span>
              <h1 className="mt-5 text-balance text-4xl leading-[1.04] sm:text-5xl lg:text-[3.4rem]">
                Insights for organized, <span className="accent-italic">growing businesses.</span>
              </h1>
              <p className="mt-5 max-w-xl text-pretty leading-relaxed text-muted-foreground">
                Practical guides on business technology, ICT in Somalia, finance and building a strong digital presence.
              </p>
            </div>
            <form action="/resources" className="lg:col-span-5" role="search">
              {active && <input type="hidden" name="category" value={active.slug} />}
              <label htmlFor="blog-search" className="sr-only">
                Search articles
              </label>
              <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface p-1.5 pl-4 shadow-[var(--shadow-soft)] focus-within:border-plum-600 focus-within:ring-4 focus-within:ring-plum-600/12">
                <Search className="size-5 shrink-0 text-muted-foreground" />
                <input
                  id="blog-search"
                  name="q"
                  defaultValue={query}
                  placeholder="Search articles…"
                  className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground/70"
                />
                <button type="submit" className="h-10 rounded-xl bg-plum-600 px-4 text-sm font-bold text-white transition-colors hover:bg-foreground hover:text-background">
                  Search
                </button>
              </div>
            </form>
          </div>

          {/* Topics */}
          <nav aria-label="Topics" className="mt-10 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <ul className="flex min-w-max flex-wrap gap-2 sm:min-w-0">
              <li>
                <Link
                  href="/resources"
                  className={cn(
                    "inline-flex h-9 items-center rounded-full border px-4 text-sm transition-colors",
                    !active ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                  )}
                >
                  All topics
                  <span className="ml-2 text-xs opacity-60">{all.length}</span>
                </Link>
              </li>
              {topics.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/resources?category=${t.slug}`}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm transition-colors",
                      active?.slug === t.slug
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                    )}
                  >
                    <Icon name={categoryIcon(t.name)} className="size-4" />
                    {t.name}
                    <span className="text-xs opacity-60">{t.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </section>

      <Container className="py-14 sm:py-16">
        {/* Featured + latest */}
        {featured && (
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <Link href={`/resources/${featured.slug}`} className="group block">
                <div className="overflow-hidden rounded-2xl">
                  <PostCover
                    image={featured.coverImage}
                    category={featured.category}
                    large
                    alt={featured.title}
                    className="h-60 transition-transform duration-500 group-hover:scale-[1.02] sm:h-80"
                  />
                </div>
                <div className="mt-6 flex items-center gap-3">
                  <span className="rounded-full bg-plum-600 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white">Featured</span>
                  <CategoryTag name={featured.category} />
                </div>
                <h2 className="mt-3 text-balance font-display text-[1.9rem] leading-tight text-foreground transition-colors group-hover:text-plum-700 dark:group-hover:text-plum-300 sm:text-[2.3rem]">
                  {featured.title}
                </h2>
                <p className="mt-3 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">{featured.excerpt}</p>
                <Meta post={featured} className="mt-5" />
              </Link>
            </Reveal>

            {latest.length > 0 && (
              <Reveal className="lg:col-span-4" delay={80}>
                <h2 className="border-t-2 border-foreground pt-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Latest
                </h2>
                <ul className="mt-2 divide-y divide-border">
                  {latest.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/resources/${p.slug}`} className="group flex gap-4 py-4">
                        <PostThumb image={p.coverImage} category={p.category} />
                        <div className="min-w-0">
                          <CategoryTag name={p.category} />
                          <p className="mt-1 line-clamp-2 font-medium leading-snug text-foreground transition-colors group-hover:text-plum-700 dark:group-hover:text-plum-300">
                            {p.title}
                          </p>
                          <p className="mt-1 text-[13px] text-muted-foreground">{formatPostDate(p.date)}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        )}

        {/* All articles */}
        <div className={cn(featured && "mt-16 border-t border-border pt-12")}>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-2xl text-foreground sm:text-[1.7rem]">
              {needle ? (
                <>
                  Results for &ldquo;{query}&rdquo;{active ? ` in ${active.name}` : ""}
                </>
              ) : active ? (
                active.name
              ) : (
                "All articles"
              )}
            </h2>
            <p className="text-sm text-muted-foreground">
              {(browsing ? all.length : grid.length).toString()} {(browsing ? all.length : grid.length) === 1 ? "article" : "articles"}
            </p>
          </div>

          {grid.length > 0 ? (
            <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {grid.map((post, i) => (
                <Reveal key={post.slug} delay={(i % 3) * 60} className="h-full">
                  <Link href={`/resources/${post.slug}`} className="group flex h-full flex-col">
                    <div className="overflow-hidden rounded-2xl">
                      <PostCover
                        image={post.coverImage}
                        category={post.category}
                        alt={post.title}
                        className="h-48 transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-5 flex flex-1 flex-col">
                      <CategoryTag name={post.category} />
                      <h3 className="mt-2 text-balance font-display text-[1.25rem] leading-snug text-foreground transition-colors group-hover:text-plum-700 dark:group-hover:text-plum-300">
                        {post.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 flex-1 text-[15px] leading-relaxed text-muted-foreground">{post.excerpt}</p>
                      <Meta post={post} className="mt-4" />
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
              <p className="font-display text-xl text-foreground">No articles found</p>
              <p className="mt-2 text-sm text-muted-foreground">Try another search or topic.</p>
              <Link href="/resources" className="mt-5 inline-block text-sm font-medium text-plum-700 hover:underline">
                See all articles
              </Link>
            </div>
          )}
        </div>

        {/* Newsletter */}
        <Reveal>
          <div className="relative isolate mt-20 grid gap-8 overflow-hidden rounded-2xl bg-[#140a22] p-8 text-white sm:p-10 lg:grid-cols-2 lg:items-center">
            <FooterPattern />
            <div className="relative">
              <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-plum-300">Newsletter</p>
              <h2 className="mt-3 font-display text-[1.7rem] leading-tight">Get new articles in your inbox.</h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/60">
                Short, practical notes for growing businesses. A couple of emails a month at most.
              </p>
            </div>
            <div className="relative">
              <NewsletterForm />
            </div>
          </div>
        </Reveal>
      </Container>

      <CtaBand />
    </>
  );
}
