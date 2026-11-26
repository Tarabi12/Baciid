import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { ArticleBody } from "@/components/resources/article-body";
import { PostCover, PostThumb } from "@/components/resources/post-cover";
import { ArticleToc, CommentForm, LikeButton, ShareButtons } from "@/components/resources/article-interactions";
import { formatPostDate, getPublishedPost, getPublishedPosts, getRecentComments, topicsFrom } from "@/lib/blog";
import { extractHeadings, wordCount } from "@/lib/blog-text";
import { breadcrumbs, JsonLd, ORG_ID, SITE } from "@/lib/seo";

// Pages are cached and refreshed when a post or comment changes (revalidatePath in the admin actions).
export const revalidate = 600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt || undefined,
    alternates: { canonical: `/resources/${slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt || undefined,
      url: `${SITE}/resources/${slug}`,
      publishedTime: post.date,
      modifiedTime: post.updatedAt,
      section: post.category,
      tags: post.tags,
      ...(post.coverImage ? { images: [{ url: post.coverImage }] } : {}),
    },
  };
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function SidebarBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t-2 border-foreground pt-4">
      <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, all, recentComments] = await Promise.all([getPublishedPost(slug), getPublishedPosts(), getRecentComments(4)]);
  if (!post) notFound();

  const url = `${SITE}/resources/${post.slug}`;
  const headings = extractHeadings(post.body).filter((h) => h.level === 2);
  const latest = all.filter((a) => a.slug !== post.slug).slice(0, 4);
  const topics = topicsFrom(all);
  const related = all
    .filter((a) => a.slug !== post.slug)
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, 3);

  return (
    <article>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: post.title,
              description: post.excerpt || undefined,
              datePublished: post.date,
              dateModified: post.updatedAt,
              articleSection: post.category,
              keywords: post.tags.length ? post.tags.join(", ") : undefined,
              wordCount: wordCount(post.body),
              url,
              mainEntityOfPage: url,
              author: { "@id": ORG_ID },
              publisher: { "@id": ORG_ID },
              image: post.coverImage || `${SITE}/opengraph-image`,
              inLanguage: "en",
              interactionStatistic: [
                { "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: post.likes },
                { "@type": "InteractionCounter", interactionType: "https://schema.org/CommentAction", userInteractionCount: post.comments },
              ],
              comment: post.approvedComments.map((c) => ({
                "@type": "Comment",
                text: c.body,
                dateCreated: c.createdAt,
                author: { "@type": "Person", name: c.name },
              })),
            },
            breadcrumbs([
              { name: "Resources", path: "/resources" },
              { name: post.title, path: `/resources/${post.slug}` },
            ]),
          ],
        }}
      />

      {/* Header */}
      <header className="border-b border-border">
        <Container className="pb-10 pt-10 sm:pt-14">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <Link href="/resources" className="hover:text-foreground">
              Resources
            </Link>
            <Icon name="arrow" className="size-3.5 opacity-50" />
            <Link href={`/resources?category=${topicsFrom([post]).at(0)?.slug ?? ""}`} className="hover:text-foreground">
              {post.category}
            </Link>
          </nav>
          <div className="mt-8 max-w-4xl">
            <h1 className="text-balance text-4xl leading-[1.08] sm:text-5xl lg:text-[3.3rem]">{post.title}</h1>
            {post.excerpt && <p className="mt-6 max-w-3xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">{post.excerpt}</p>}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <div className="flex items-center gap-3 text-sm">
              <span className="flex size-10 items-center justify-center rounded-full bg-plum-600 text-[13px] font-semibold text-white">
                {initials(post.author)}
              </span>
              <div>
                <p className="font-medium text-foreground">{post.author}</p>
                <p className="text-muted-foreground">
                  <time dateTime={post.date}>{formatPostDate(post.date, "long")}</time> · {post.readingTime}
                </p>
              </div>
            </div>
            <ShareButtons url={url} title={post.title} />
          </div>
        </Container>
      </header>

      <Container className="pt-10">
        <PostCover image={post.coverImage} category={post.category} large alt={post.title} className="h-56 rounded-2xl sm:h-80" />
      </Container>

      {/* Body + sidebar */}
      <Container className="grid gap-12 py-12 sm:py-14 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:col-span-8">
          {/* Contents, on small screens */}
          {headings.length > 2 && (
            <details className="mb-10 rounded-2xl border border-border bg-surface-muted/60 p-5 lg:hidden">
              <summary className="cursor-pointer text-sm font-semibold text-foreground">In this article</summary>
              <div className="mt-4">
                <ArticleToc headings={headings} />
              </div>
            </details>
          )}

          {post.body ? (
            <ArticleBody text={post.body} />
          ) : (
            <p className="text-muted-foreground">This article is being written. Check back soon.</p>
          )}

          {post.tags.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <li key={t} className="rounded-full border border-border px-3 py-1 text-[13px] text-muted-foreground">
                  #{t}
                </li>
              ))}
            </ul>
          )}

          {/* Like + share */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-border py-5">
            <div className="flex items-center gap-3">
              <LikeButton postId={post.id} initialCount={post.likes} />
              <a
                href="#comments"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:border-plum-600"
              >
                <MessageCircle className="size-[18px]" />
                Comment
                <span className="tabular-nums text-muted-foreground">{post.comments}</span>
              </a>
            </div>
            <ShareButtons url={url} title={post.title} compact />
          </div>

          {/* Author / CTA */}
          <div className="mt-10 flex flex-col gap-5 rounded-2xl border border-border bg-surface-muted/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-plum-600 font-semibold text-white">B</span>
              <div>
                <p className="font-display text-lg text-foreground">Written by {post.author}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  A Somali ICT and business technology company: business systems, accounting, web, domains and hosting.
                </p>
              </div>
            </div>
            <Button href="/contact" withArrow className="shrink-0">
              Talk to us
            </Button>
          </div>

          {/* Comments */}
          <section id="comments" className="mt-14 scroll-mt-28">
            <h2 className="font-display text-2xl text-foreground">
              Comments <span className="text-muted-foreground">({post.approvedComments.length})</span>
            </h2>
            {post.approvedComments.length > 0 ? (
              <ul className="mt-6 space-y-5">
                {post.approvedComments.map((c) => (
                  <li key={c.id} className="flex gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-muted text-[13px] font-semibold text-foreground">
                      {initials(c.name)}
                    </span>
                    <div className="min-w-0 flex-1 rounded-2xl border border-border bg-surface p-4 sm:p-5">
                      <p className="text-sm">
                        <span className="font-semibold text-foreground">{c.name}</span>
                        <span className="text-muted-foreground"> · {formatPostDate(c.createdAt)}</span>
                      </p>
                      <p className="mt-2 whitespace-pre-wrap break-words leading-relaxed text-foreground/85">{c.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-muted-foreground">No comments yet. Start the conversation.</p>
            )}
            {post.id && (
              <div className="mt-8">
                <h3 className="mb-4 font-display text-lg text-foreground">Leave a comment</h3>
                <CommentForm postId={post.id} />
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4">
          <div className="space-y-10 lg:sticky lg:top-24">
            {headings.length > 0 && (
              <div className="hidden lg:block">
                <SidebarBlock title="In this article">
                  <ArticleToc headings={headings} />
                </SidebarBlock>
              </div>
            )}

            {latest.length > 0 && (
              <SidebarBlock title="Latest news">
                <ul className="space-y-4">
                  {latest.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/resources/${a.slug}`} className="group flex gap-3.5">
                        <PostThumb image={a.coverImage} category={a.category} />
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-[15px] font-medium leading-snug text-foreground transition-colors group-hover:text-plum-700 dark:group-hover:text-plum-300">
                            {a.title}
                          </p>
                          <p className="mt-1 text-[13px] text-muted-foreground">{formatPostDate(a.date)}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </SidebarBlock>
            )}

            {recentComments.length > 0 && (
              <SidebarBlock title="Recent comments">
                <ul className="space-y-4">
                  {recentComments.map((c) => (
                    <li key={c.id} className="text-[14px] leading-snug">
                      <p className="line-clamp-2 text-muted-foreground">&ldquo;{c.body}&rdquo;</p>
                      <p className="mt-1.5">
                        <span className="font-medium text-foreground">{c.name}</span>
                        <span className="text-muted-foreground"> on </span>
                        <Link href={`/resources/${c.postSlug}#comments`} className="text-plum-700 hover:underline dark:text-plum-300">
                          {c.postTitle}
                        </Link>
                      </p>
                    </li>
                  ))}
                </ul>
              </SidebarBlock>
            )}

            {topics.length > 0 && (
              <SidebarBlock title="Topics">
                <ul className="flex flex-wrap gap-2">
                  {topics.map((t) => (
                    <li key={t.slug}>
                      <Link
                        href={`/resources?category=${t.slug}`}
                        className={
                          t.name === post.category
                            ? "inline-flex items-center gap-1.5 rounded-full border border-foreground bg-foreground px-3 py-1.5 text-[13px] text-background"
                            : "inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[13px] text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
                        }
                      >
                        {t.name}
                        <span className="opacity-60">{t.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </SidebarBlock>
            )}

            <div className="rounded-2xl bg-[#140a22] p-6 text-white">
              <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-plum-300">Newsletter</p>
              <p className="mt-2 font-display text-lg leading-snug">Get new guides by email.</p>
              <div className="mt-4">
                <NewsletterForm />
              </div>
            </div>
          </div>
        </aside>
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
                  <PostCover image={a.coverImage} category={a.category} className="h-32" />
                  <div className="p-5">
                    <span className="text-xs text-muted-foreground">
                      {a.category} · {a.readingTime}
                    </span>
                    <h3 className="mt-2 text-balance font-display text-[1.05rem] leading-snug text-foreground transition-colors group-hover:text-plum-700 dark:group-hover:text-plum-300">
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
