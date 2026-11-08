import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/section";
import { Icon } from "@/components/ui/icon";
import { CtaBand } from "@/components/sections/cta-band";
import { ArticleCover } from "@/components/resources/article-cover";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { FooterPattern } from "@/components/layout/footer-pattern";
import { resourceCategories } from "@/lib/content/resources";
import { formatArticleDate, getAllArticles } from "@/lib/content/articles-source";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/resources" },
  title: "Resources",
  description: "Articles, business guides, technology insights, and accounting & finance perspectives from Baciid Enterprise.",
};

const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const all = await getAllArticles();
  const active = resourceCategories.find((c) => slugify(c.name) === category) ?? null;
  const list = active ? all.filter((a) => a.category === active.name) : all;

  const featured = active ? null : (all.find((a) => a.featured) ?? all[0] ?? null);
  const rest = featured ? list.filter((a) => a.slug !== featured.slug) : list;
  const counts = new Map<string, number>();
  for (const a of all) counts.set(a.category, (counts.get(a.category) ?? 0) + 1);

  return (
    <>
      {/* Header */}
      <section className="border-b border-border">
        <Container className="pb-10 pt-16 sm:pt-20">
          <span className="kicker text-plum-700">Resources</span>
          <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end">
            <h1 className="text-balance text-4xl leading-[1.04] sm:text-5xl lg:col-span-8 lg:text-[3.4rem]">
              Insights for organized, <span className="accent-italic">growing businesses.</span>
            </h1>
            <p className="max-w-md text-pretty leading-relaxed text-muted-foreground lg:col-span-4">
              Practical guides on business technology, finance and building a strong digital presence.
            </p>
          </div>

          {/* Category filter */}
          <nav aria-label="Categories" className="mt-10">
            <ul className="flex flex-wrap gap-2">
              <li>
                <Link
                  href="/resources"
                  className={cn(
                    "inline-flex h-9 items-center rounded-full border px-4 text-sm transition-colors",
                    !active ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                  )}
                >
                  All
                  <span className="ml-2 text-xs opacity-60">{all.length}</span>
                </Link>
              </li>
              {resourceCategories.map((c) => {
                const n = counts.get(c.name) ?? 0;
                const on = active?.name === c.name;
                return (
                  <li key={c.name}>
                    <Link
                      href={`/resources?category=${slugify(c.name)}`}
                      className={cn(
                        "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm transition-colors",
                        on ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                      )}
                    >
                      <Icon name={c.icon} className="size-4" />
                      {c.name}
                      <span className="text-xs opacity-60">{n}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </Container>
      </section>

      <Container className="py-14 sm:py-16">
        {/* Featured */}
        {featured && (
          <Reveal>
            <Link
              href={`/resources/${featured.slug}`}
              className="group grid overflow-hidden rounded-2xl border border-border bg-surface transition-shadow hover:shadow-[var(--shadow-card)] lg:grid-cols-2"
            >
              <ArticleCover category={featured.category} large className="min-h-[240px] lg:min-h-[340px]" />
              <div className="flex flex-col justify-center p-8 sm:p-10">
                <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-plum-700">Featured</span>
                <h2 className="mt-4 text-balance font-display text-[1.9rem] leading-tight text-foreground transition-colors group-hover:text-plum-700">
                  {featured.title}
                </h2>
                <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">{featured.excerpt}</p>
                <div className="mt-8 flex items-center justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">
                    {formatArticleDate(featured.date)} · {featured.readingTime}
                  </span>
                  <span className="inline-flex items-center gap-2 font-medium text-plum-700">
                    Read article
                    <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        )}

        {/* Grid */}
        {rest.length > 0 ? (
          <div className={cn("grid gap-6 md:grid-cols-2 lg:grid-cols-3", featured && "mt-12")}>
            {rest.map((article, i) => (
              <Reveal key={article.slug} delay={i * 60} className="h-full">
                <Link
                  href={`/resources/${article.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]"
                >
                  <ArticleCover category={article.category} className="h-36" />
                  <div className="flex flex-1 flex-col p-6">
                    <span className="text-xs text-muted-foreground">
                      {formatArticleDate(article.date)} · {article.readingTime}
                    </span>
                    <h3 className="mt-3 text-balance font-display text-lg leading-snug text-foreground transition-colors group-hover:text-plum-700">
                      {article.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-plum-700">
                      Read
                      <Icon name="arrow" className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          !featured && (
            <div className="rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
              <p className="font-display text-xl text-foreground">No articles in {active?.name} yet</p>
              <p className="mt-2 text-sm text-muted-foreground">New writing is on the way. Subscribe below to hear when it&apos;s published.</p>
              <Link href="/resources" className="mt-5 inline-block text-sm font-medium text-plum-700 hover:underline">
                See all articles
              </Link>
            </div>
          )
        )}

        {/* Newsletter */}
        <Reveal>
          <div className="relative isolate mt-16 grid gap-8 overflow-hidden rounded-2xl bg-[#140a22] p-8 text-white sm:p-10 lg:grid-cols-2 lg:items-center">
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
