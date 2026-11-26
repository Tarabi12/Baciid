import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ArticleCover } from "@/components/resources/article-cover";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { articles } from "@/lib/content/resources";
import { formatArticleDate, getAllArticles } from "@/lib/content/articles-source";
import { db } from "@/lib/db";
import { site } from "@/lib/site";
import { breadcrumbs, JsonLd, ORG_ID, SITE } from "@/lib/seo";

// Static articles are prerendered; database-backed posts render on demand.
export const dynamicParams = true;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

async function getDbPost(slug: string) {
  try {
    return await db.blogPost.findFirst({
      where: { slug, status: "PUBLISHED" },
      select: { title: true, excerpt: true, body: true, category: true, publishedAt: true, createdAt: true },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getDbPost(slug);
  const alternates = { canonical: `/resources/${slug}` };
  if (post) return { title: post.title, description: post.excerpt ?? undefined, alternates };
  const article = articles.find((a) => a.slug === slug);
  if (!article) return { title: "Article not found" };
  return { title: article.title, description: article.excerpt, alternates };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, all] = await Promise.all([getDbPost(slug), getAllArticles()]);
  const meta = all.find((a) => a.slug === slug);
  if (!post && !meta) notFound();

  const title = post?.title ?? meta!.title;
  const category = post?.category || meta?.category || "Articles";
  const excerpt = post?.excerpt ?? meta?.excerpt ?? "";
  const date = (post?.publishedAt ?? post?.createdAt)?.toISOString() ?? meta!.date;
  const paragraphs = post?.body?.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) ?? [];
  const related = all.filter((a) => a.slug !== slug).sort((a, b) => Number(b.category === category) - Number(a.category === category)).slice(0, 3);

  return (
    <article>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Article",
              headline: title,
              description: excerpt || undefined,
              datePublished: date,
              articleSection: category,
              url: `${SITE}/resources/${slug}`,
              mainEntityOfPage: `${SITE}/resources/${slug}`,
              author: { "@id": ORG_ID },
              publisher: { "@id": ORG_ID },
              image: `${SITE}/opengraph-image`,
              inLanguage: "en",
            },
            breadcrumbs([
              { name: "Resources", path: "/resources" },
              { name: title, path: `/resources/${slug}` },
            ]),
          ],
        }}
      />
      {/* Header */}
      <header className="border-b border-border">
        <Container className="max-w-4xl pb-12 pt-12 sm:pt-16">
          <Link href="/resources" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
            <Icon name="arrow" className="size-4 rotate-180" /> All articles
          </Link>
          <p className="mt-10 text-[12px] font-medium uppercase tracking-[0.14em] text-plum-700">{category}</p>
          <h1 className="mt-4 text-balance text-4xl leading-[1.08] sm:text-5xl">{title}</h1>
          {excerpt && <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">{excerpt}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-full bg-plum-600 text-[12px] font-semibold text-white">B</span>
              <span className="text-foreground">{site.name}</span>
            </span>
            <span>{formatArticleDate(date, "long")}</span>
            {meta?.readingTime && <span>{meta.readingTime}</span>}
          </div>
        </Container>
      </header>

      <Container className="max-w-4xl">
        <ArticleCover category={category} large className="mt-10 h-56 rounded-2xl sm:h-72" />
      </Container>

      {/* Body */}
      <Container className="max-w-[44rem] py-12 sm:py-16">
        {paragraphs.length > 0 ? (
          <div className="space-y-6 text-[1.075rem] leading-[1.85] text-foreground/85">
            {paragraphs.map((p, i) => (
              <p key={i} className="whitespace-pre-wrap text-pretty">
                {p}
              </p>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-surface-muted p-8">
            <p className="font-display text-xl text-foreground">The full article is on its way</p>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              We&apos;re finishing this piece. Subscribe and we&apos;ll email you when it&apos;s published, or talk to our team now about
              your business.
            </p>
            <div className="mt-6">
              <Button href="/contact" withArrow>
                Talk to us
              </Button>
            </div>
          </div>
        )}

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">Need help putting this into practice?</p>
          <Button href="/contact" withArrow>
            Talk to us about your project
          </Button>
        </div>
      </Container>

      {/* Newsletter */}
      <Container className="max-w-4xl pb-6">
        <div className="grid gap-6 rounded-2xl bg-[#140a22] p-8 text-white sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-plum-300">Newsletter</p>
            <p className="mt-3 font-display text-2xl leading-snug">Enjoyed this? Get the next one by email.</p>
          </div>
          <NewsletterForm />
        </div>
      </Container>

      {/* Related */}
      {related.length > 0 && (
        <section className="border-t border-border bg-surface-muted/50">
          <Container className="py-14 sm:py-16">
            <h2 className="font-display text-2xl text-foreground">Keep reading</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {related.map((a) => (
                <Link
                  key={a.slug}
                  href={`/resources/${a.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]"
                >
                  <ArticleCover category={a.category} className="h-28" />
                  <div className="p-5">
                    <span className="text-xs text-muted-foreground">
                      {formatArticleDate(a.date)} · {a.readingTime}
                    </span>
                    <h3 className="mt-2 text-balance font-display text-[1.05rem] leading-snug text-foreground transition-colors group-hover:text-plum-700">
                      {a.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </article>
  );
}
