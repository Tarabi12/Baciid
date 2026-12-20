import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, Eye, MessageCircle } from "lucide-react";
import { absoluteImage } from "@/lib/media";
import { StickySidebar } from "@/components/resources/sticky-sidebar";
import { Container } from "@/components/ui/container";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { ArticleBody } from "@/components/resources/article-body";
import { ArticleToc, CommentForm, LikeButton, ShareButtons } from "@/components/resources/article-interactions";
import { formatPostDate, getPublishedPost, getPublishedPosts, getRecentComments, topicsFrom } from "@/lib/blog";
import { extractHeadings, topicSlug, wordCount } from "@/lib/blog-text";
import { breadcrumbs, JsonLd, ORG_ID, SITE } from "@/lib/seo";

// Pages are cached and refreshed when a post or comment changes (revalidatePath in the admin actions).
export const revalidate = 600;

/**
 * Guides that explain a topic we also sell as a service point readers (and
 * search engines) to that service page, so the guide supports the page instead
 * of competing with it for the same search.
 */
const SERVICE_LINKS: Record<string, { text: string; label: string; href: string }> = {
  "ict-solutions-in-somalia-guide": {
    text: "Looking for an ICT partner in Somalia? See everything Baciid Enterprise offers, from ERP to websites and hosting.",
    label: "ICT solutions in Somalia",
    href: "/ict-solutions-somalia",
  },
  "what-is-erp": {
    text: "Ready to put an ERP system to work in your business?",
    label: "ERP solutions",
    href: "/services/erp-solutions",
  },
};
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
      ...(post.coverImage ? { images: [{ url: absoluteImage(post.coverImage, SITE) }] } : {}),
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

function SideSection({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="border-t border-border pt-6 first:border-t-0 first:pt-0">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-foreground">{title}</h2>
        {action}
      </div>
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
  // Show "Updated" only when the post was edited on a later day than it was published.
  const updated = post.updatedAt.slice(0, 10) > post.date.slice(0, 10);
  const minutes = Number(post.readingTime.replace(/\D+/g, "")) || 2;
  const stats = [
    { icon: Clock, value: minutes, label: "min read" },
    { icon: MessageCircle, value: post.comments, label: post.comments === 1 ? "comment" : "comments" },
    { icon: Eye, value: post.views, label: post.views === 1 ? "view" : "views" },
  ];
  const image = post.coverImage ? absoluteImage(post.coverImage, SITE) : `${SITE}/opengraph-image`;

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
              image,
              inLanguage: "en",
              interactionStatistic: [
                { "@type": "InteractionCounter", interactionType: "https://schema.org/ReadAction", userInteractionCount: post.views },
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

      <Container className="grid gap-x-16 pb-16 pt-10 sm:pt-14 lg:grid-cols-12">
        {/* Header */}
        <header className="lg:col-span-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <Link href="/resources" className="hover:text-foreground">
              Resources
            </Link>
            <span aria-hidden className="text-border-strong">/</span>
            <Link href={`/resources?category=${topicSlug(post.category)}`} className="hover:text-foreground">
              {post.category}
            </Link>
          </nav>

          <h1 className="mt-8 text-balance text-[2.25rem] leading-[1.12] tracking-[-0.01em] text-foreground sm:text-5xl lg:text-[3.1rem]">{post.title}</h1>
          {post.excerpt && <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-[1.2rem]">{post.excerpt}</p>}

          {/* Byline and stats */}
          <div className="mt-9 flex flex-col gap-4 border-y border-border py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground text-[12px] font-semibold text-background">
                {initials(post.author)}
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-foreground">{post.author}</p>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  <time dateTime={post.date}>{formatPostDate(post.date, "long")}</time>
                  {updated && (
                    <>
                      {" · Updated "}
                      <time dateTime={post.updatedAt}>{formatPostDate(post.updatedAt, "long")}</time>
                    </>
                  )}
                </p>
              </div>
            </div>
            <ul className="flex items-center text-[13px] text-muted-foreground">
              {stats.map((s) => (
                <li key={s.label} className="flex items-center gap-1.5 border-l border-border px-4 first:border-l-0 first:pl-0 sm:first:border-l sm:first:pl-4">
                  <s.icon className="size-[15px]" aria-hidden />
                  <span className="font-semibold tabular-nums text-foreground">{s.value.toLocaleString("en-US")}</span>
                  {s.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Share */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            <span className="text-[13px] text-muted-foreground">Share this article</span>
            <ShareButtons url={url} title={post.title} compact />
          </div>
        </header>

        {/* Main column */}
        <div className="min-w-0 pt-10 lg:col-span-8 lg:row-start-2">
          {post.coverImage && (
            <figure className="mb-10 overflow-hidden rounded-xl border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.coverImage} alt={post.title} className="aspect-[16/9] w-full object-cover" />
            </figure>
          )}

          {SERVICE_LINKS[post.slug] && (
            <aside className="mb-10 flex flex-col gap-3 rounded-xl border border-border bg-surface-muted p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[15px] leading-relaxed text-foreground">{SERVICE_LINKS[post.slug].text}</p>
              <Link
                href={SERVICE_LINKS[post.slug].href}
                className="shrink-0 text-[15px] font-semibold text-plum-700 underline-offset-4 hover:underline dark:text-plum-300"
              >
                {SERVICE_LINKS[post.slug].label} →
              </Link>
            </aside>
          )}

          {/* Contents, on small screens */}
          {headings.length > 2 && (
            <details className="mb-10 rounded-xl border border-border p-5 lg:hidden">
              <summary className="cursor-pointer text-sm font-semibold text-foreground">In this article</summary>
              <div className="mt-4">
                <ArticleToc headings={headings} />
              </div>
            </details>
          )}

          {post.body ? (
            <div id="article-body">
              <ArticleBody text={post.body} />
            </div>
          ) : (
            <p className="text-muted-foreground">This article is being written. Check back soon.</p>
          )}

          {post.tags.length > 0 && (
            <div className="mt-12 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[13px] text-muted-foreground">Tagged</span>
              {post.tags.map((t) => (
                <span key={t} className="rounded-md bg-surface-muted px-2.5 py-1 text-[13px] text-foreground/80">
                  {t}
                </span>
              ))}
            </div>
          )}

          {/* Like, comment, share */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
            <div className="flex items-center gap-2">
              <LikeButton postId={post.id} initialCount={post.likes} />
              <a
                href="#comments"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:border-foreground/30"
              >
                <MessageCircle className="size-[18px]" />
                Comment
                <span className="tabular-nums text-muted-foreground">{post.comments}</span>
              </a>
            </div>
            <ShareButtons url={url} title={post.title} compact />
          </div>

          {/* About the author */}
          <div className="mt-10 flex gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">
              {initials(post.author)}
            </span>
            <div>
              <p className="text-[13px] text-muted-foreground">Written by</p>
              <p className="font-semibold text-foreground">{post.author}</p>
              <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
                Baciid Enterprise is a Somali ICT and business technology company. We build business systems and accounting software, and look after
                websites, domains and hosting.
              </p>
              <Link href="/contact" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline dark:text-plum-300">
                Talk to our team <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          {/* Comments */}
          <section id="comments" className="mt-14 scroll-mt-28 border-t border-border pt-10">
            <h2 className="font-display text-2xl text-foreground">
              Comments <span className="text-muted-foreground">{post.approvedComments.length}</span>
            </h2>
            {post.approvedComments.length > 0 ? (
              <ul className="mt-6 divide-y divide-border">
                {post.approvedComments.map((c) => (
                  <li key={c.id} className="flex gap-4 py-6 first:pt-0">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-[12px] font-semibold text-foreground">
                      {initials(c.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">
                        <span className="font-semibold text-foreground">{c.name}</span>
                        <span className="text-muted-foreground"> · {formatPostDate(c.createdAt)}</span>
                      </p>
                      <p className="mt-1.5 whitespace-pre-wrap break-words leading-relaxed text-foreground/85">{c.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-muted-foreground">No comments yet. Be the first to share your thoughts.</p>
            )}
            {post.id && (
              <div className="mt-8">
                <h3 className="mb-4 text-base font-semibold text-foreground">Leave a comment</h3>
                <CommentForm postId={post.id} />
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="mt-16 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <StickySidebar className="space-y-8 lg:sticky">
            {headings.length > 0 && (
              <div className="hidden lg:block">
                <SideSection title="In this article">
                  <ArticleToc headings={headings} />
                </SideSection>
              </div>
            )}

            {latest.length > 0 && (
              <SideSection
                title="Latest news"
                action={
                  <Link href="/resources" className="text-[13px] text-muted-foreground hover:text-foreground">
                    View all
                  </Link>
                }
              >
                <ul className="space-y-5">
                  {latest.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/resources/${a.slug}`} className="group flex gap-3.5">
                        {a.coverImage && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={a.coverImage} alt="" loading="lazy" className="size-16 shrink-0 rounded-lg object-cover" />
                        )}
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-[15px] font-medium leading-snug text-foreground group-hover:underline group-hover:decoration-border-strong group-hover:underline-offset-4">
                            {a.title}
                          </p>
                          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
                            {formatPostDate(a.date)} · {a.readingTime}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </SideSection>
            )}

            <SideSection title="Recent comments">
              {recentComments.length > 0 ? (
                <ul className="space-y-5">
                  {recentComments.map((c) => (
                    <li key={c.id} className="text-[14px] leading-snug">
                      <p>
                        <span className="font-semibold text-foreground">{c.name}</span>
                        <span className="text-muted-foreground"> on </span>
                        <Link href={`/resources/${c.postSlug}#comments`} className="text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground">
                          {c.postTitle}
                        </Link>
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-[13.5px] text-muted-foreground">&ldquo;{c.body}&rdquo;</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[14px] text-muted-foreground">
                  No comments yet.{" "}
                  {post.id && (
                    <a href="#comments" className="text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground">
                      Start the conversation
                    </a>
                  )}
                </p>
              )}
            </SideSection>

            {topics.length > 0 && (
              <SideSection title="Topics">
                <ul className="-my-2 divide-y divide-border">
                  {topics.map((t) => {
                    const current = t.name === post.category;
                    return (
                      <li key={t.slug}>
                        <Link
                          href={`/resources?category=${t.slug}`}
                          aria-current={current ? "page" : undefined}
                          className={`flex items-center justify-between py-2.5 text-[14px] transition-colors ${
                            current ? "font-semibold text-plum-700 dark:text-plum-300" : "text-foreground/80 hover:text-foreground"
                          }`}
                        >
                          {t.name}
                          <span className="text-[13px] font-normal tabular-nums text-muted-foreground">{t.count}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </SideSection>
            )}

            {/* Newsletter */}
            <section className="rounded-xl bg-[#140a22] p-6 text-white">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-plum-300">Newsletter</p>
              <p className="mt-3 font-display text-xl leading-snug">Get new guides by email.</p>
              <p className="mt-2 text-[14px] leading-relaxed text-white/60">Practical guides on business systems, accounting, the web and ICT in Somalia.</p>
              <div className="mt-5">
                <NewsletterForm stacked />
              </div>
            </section>
          </StickySidebar>
        </aside>
      </Container>

      {/* Related */}
      {related.length > 0 && (
        <section className="border-t border-border">
          <Container className="py-14 sm:py-16">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl text-foreground">Keep reading</h2>
              <Link href="/resources" className="text-sm text-muted-foreground hover:text-foreground">
                All articles
              </Link>
            </div>
            <div className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-3">
              {related.map((a) => (
                <Link key={a.slug} href={`/resources/${a.slug}`} className="group block border-t border-foreground/80 pt-5">
                  {a.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.coverImage} alt="" loading="lazy" className="mb-5 aspect-[16/9] w-full rounded-lg object-cover" />
                  )}
                  <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-plum-700 dark:text-plum-300">{a.category}</p>
                  <h3 className="mt-2.5 text-balance font-display text-[1.2rem] leading-snug text-foreground group-hover:underline group-hover:decoration-border-strong group-hover:underline-offset-4">
                    {a.title}
                  </h3>
                  {a.excerpt && <p className="mt-2 line-clamp-2 text-[14.5px] leading-relaxed text-muted-foreground">{a.excerpt}</p>}
                  <p className="mt-3 text-[13px] text-muted-foreground">
                    {formatPostDate(a.date)} · {a.readingTime}
                  </p>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </article>
  );
}
