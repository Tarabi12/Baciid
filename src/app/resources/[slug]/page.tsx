import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Clock, Eye, Hash, ListOrdered, Mail, MessageCircle, MessagesSquare, Newspaper } from "lucide-react";
import { categoryIcon } from "@/components/resources/article-cover";
import { absoluteImage } from "@/lib/media";
import { StickySidebar } from "@/components/resources/sticky-sidebar";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { ArticleBody } from "@/components/resources/article-body";
import { PostCover, PostThumb } from "@/components/resources/post-cover";
import { ArticleToc, CommentForm, LikeButton, ShareButtons } from "@/components/resources/article-interactions";
import { formatPostDate, getPublishedPost, getPublishedPosts, getRecentComments, topicsFrom } from "@/lib/blog";
import { extractHeadings, topicSlug, wordCount } from "@/lib/blog-text";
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

function SidebarCard({
  title,
  icon: IconCmp,
  action,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-3 border-b border-border pb-3.5">
        <h2 className="flex items-center gap-2.5 text-[15px] font-semibold text-foreground">
          <span className="flex size-7 items-center justify-center rounded-lg bg-plum-50 text-plum-700 dark:bg-plum-600/15 dark:text-plum-200">
            <IconCmp className="size-4" />
          </span>
          {title}
        </h2>
        {action}
      </div>
      <div className="pt-4">{children}</div>
    </section>
  );
}

const AVATAR_TONES = [
  "from-plum-500 to-plum-800",
  "from-sky-500 to-indigo-700",
  "from-emerald-500 to-teal-700",
  "from-amber-500 to-orange-700",
  "from-rose-500 to-pink-700",
];
function avatarTone(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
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
  const minutes = post.readingTime.replace(/\D+/g, "") || "2";
  const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
  const stats = [
    { icon: Clock, value: minutes, label: plural(Number(minutes), "minute read", "minutes read") },
    { icon: MessageCircle, value: post.comments.toLocaleString("en-US"), label: plural(post.comments, "comment", "comments") },
    { icon: Eye, value: post.views.toLocaleString("en-US"), label: plural(post.views, "view", "views") },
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

      {/* Header */}
      <header className="relative isolate overflow-hidden border-b border-border bg-surface-muted/50">
        {/* Soft brand light and a faint dot grid */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-40 left-1/2 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-plum-600/[0.09] blur-3xl dark:bg-plum-600/[0.16]" />
          <div
            className="absolute inset-0 text-foreground/[0.05] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
            style={{ backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1.3px)", backgroundSize: "22px 22px" }}
          />
        </div>

        <Container className="pb-32 pt-10 sm:pb-40 sm:pt-14">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-center gap-1.5 text-[13px] text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="size-3.5 opacity-50" />
            <Link href="/resources" className="hover:text-foreground">
              Resources
            </Link>
            <ChevronRight className="size-3.5 opacity-50" />
            <span className="max-w-[16rem] truncate text-foreground/80">{post.title}</span>
          </nav>

          <div className="mx-auto mt-8 max-w-4xl text-center">
            <Link
              href={`/resources?category=${topicSlug(post.category)}`}
              className="inline-flex items-center gap-2 rounded-full border border-plum-600/20 bg-plum-50 px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-plum-700 transition-colors hover:border-plum-600/40 dark:bg-plum-600/15 dark:text-plum-200"
            >
              <Icon name={categoryIcon(post.category)} className="size-3.5" />
              {post.category}
            </Link>
            <h1 className="mt-6 text-balance text-4xl leading-[1.08] text-foreground sm:text-5xl lg:text-[3.4rem]">{post.title}</h1>
            {post.excerpt && (
              <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-[1.2rem]">{post.excerpt}</p>
            )}

            {/* Author */}
            <div className="mt-8 flex items-center justify-center gap-3 text-left text-sm">
              <span className="flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-plum-500 to-plum-800 text-[13px] font-semibold text-white ring-4 ring-surface">
                {initials(post.author)}
              </span>
              <div>
                <p className="font-semibold text-foreground">{post.author}</p>
                <p className="text-muted-foreground">
                  Published <time dateTime={post.date}>{formatPostDate(post.date, "long")}</time>
                  {updated && (
                    <>
                      {" "}
                      · Updated <time dateTime={post.updatedAt}>{formatPostDate(post.updatedAt, "long")}</time>
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Stats */}
            <dl className="mx-auto mt-8 grid max-w-xl grid-cols-3 divide-x divide-border overflow-hidden rounded-2xl border border-border bg-surface/80 shadow-[var(--shadow-card)] backdrop-blur">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col items-center gap-1 px-3 py-4 sm:flex-row sm:justify-center sm:gap-3 sm:px-5">
                  <span className="flex size-9 items-center justify-center rounded-full bg-plum-50 text-plum-700 dark:bg-plum-600/15 dark:text-plum-200">
                    <s.icon className="size-[18px]" />
                  </span>
                  <div className="flex flex-col-reverse text-center sm:text-left">
                    <dt className="mt-1 text-[12px] text-muted-foreground">{s.label}</dt>
                    <dd className="text-xl font-semibold leading-none text-foreground tabular-nums">{s.value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            {/* Share */}
            <div className="mt-7 flex flex-col items-center gap-3">
              <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Share this article</span>
              <ShareButtons url={url} title={post.title} compact />
            </div>
          </div>
        </Container>
      </header>

      {/* Cover, overlapping the header */}
      <Container className="relative -mt-24 sm:-mt-32">
        <div className="overflow-hidden rounded-3xl border border-border/60 shadow-[0_30px_60px_-30px_rgba(20,10,34,0.45)]">
          <PostCover image={post.coverImage} category={post.category} large alt={post.title} className="h-56 sm:h-[22rem]" />
        </div>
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
            <div id="article-body">
              <ArticleBody text={post.body} />
            </div>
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
          <StickySidebar className="space-y-6 lg:sticky">
            {headings.length > 0 && (
              <div className="hidden lg:block">
                <SidebarCard title="In this article" icon={ListOrdered}>
                  <ArticleToc headings={headings} progress />
                </SidebarCard>
              </div>
            )}

            {latest.length > 0 && (
              <SidebarCard
                title="Latest news"
                icon={Newspaper}
                action={
                  <Link href="/resources" className="text-[13px] font-medium text-plum-700 hover:underline dark:text-plum-300">
                    View all
                  </Link>
                }
              >
                <ul className="-my-1 divide-y divide-border">
                  {latest.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/resources/${a.slug}`} className="group flex items-center gap-3.5 py-3">
                        <PostThumb image={a.coverImage} category={a.category} className="size-[60px] rounded-xl" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-plum-700 dark:text-plum-300">{a.category}</p>
                          <p className="mt-1 line-clamp-2 text-[14.5px] font-medium leading-snug text-foreground transition-colors group-hover:text-plum-700 dark:group-hover:text-plum-300">
                            {a.title}
                          </p>
                          <p className="mt-1 text-[12px] text-muted-foreground">
                            {formatPostDate(a.date)} · {a.readingTime}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </SidebarCard>
            )}

            <SidebarCard title="Recent comments" icon={MessagesSquare}>
              {recentComments.length > 0 ? (
                <ul className="space-y-4">
                  {recentComments.map((c) => (
                    <li key={c.id} className="flex gap-3">
                      <span
                        className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarTone(c.name)} text-[12px] font-semibold text-white`}
                      >
                        {initials(c.name)}
                      </span>
                      <div className="min-w-0 text-[13.5px] leading-snug">
                        <p>
                          <span className="font-semibold text-foreground">{c.name}</span>
                          <span className="text-muted-foreground"> on </span>
                          <Link href={`/resources/${c.postSlug}#comments`} className="font-medium text-plum-700 hover:underline dark:text-plum-300">
                            {c.postTitle}
                          </Link>
                        </p>
                        <p className="mt-1.5 line-clamp-2 rounded-lg rounded-tl-none bg-surface-muted px-3 py-2 text-muted-foreground">{c.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-xl border border-dashed border-border px-4 py-5 text-center">
                  <p className="text-sm text-muted-foreground">No comments yet.</p>
                  {post.id && (
                    <a href="#comments" className="mt-1 inline-block text-sm font-medium text-plum-700 hover:underline dark:text-plum-300">
                      Be the first to comment
                    </a>
                  )}
                </div>
              )}
            </SidebarCard>

            {topics.length > 0 && (
              <SidebarCard title="Topics" icon={Hash}>
                <ul className="flex flex-wrap gap-2">
                  {topics.map((t) => {
                    const current = t.name === post.category;
                    return (
                      <li key={t.slug}>
                        <Link
                          href={`/resources?category=${t.slug}`}
                          className={
                            current
                              ? "inline-flex items-center gap-2 rounded-full bg-plum-600 py-1.5 pl-3.5 pr-1.5 text-[13px] font-medium text-white"
                              : "inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1.5 pl-3.5 pr-1.5 text-[13px] text-foreground/80 transition-colors hover:border-plum-600/50 hover:text-plum-700 dark:hover:text-plum-300"
                          }
                        >
                          {t.name}
                          <span
                            className={
                              current
                                ? "rounded-full bg-white/20 px-1.5 text-[11px] font-semibold tabular-nums"
                                : "rounded-full bg-surface-muted px-1.5 text-[11px] font-semibold tabular-nums text-muted-foreground"
                            }
                          >
                            {t.count}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </SidebarCard>
            )}

            {/* Newsletter */}
            <section className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#1d0b36] via-[#140a22] to-[#0b0614] p-6 text-white shadow-[0_24px_48px_-28px_rgba(43,0,87,0.8)] ring-1 ring-white/10">
              <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute -right-16 -top-16 size-48 rounded-full bg-plum-600/40 blur-3xl" />
                <div className="absolute -bottom-20 -left-10 size-44 rounded-full bg-fuchsia-500/20 blur-3xl" />
                <div
                  className="absolute inset-0 text-white/[0.06] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
                  style={{ backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1.3px)", backgroundSize: "16px 16px" }}
                />
              </div>
              <span className="flex size-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.08] text-plum-200 backdrop-blur">
                <Mail className="size-5" />
              </span>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-plum-300">Newsletter</p>
              <p className="mt-1.5 font-display text-xl leading-snug">Get new guides by email.</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-white/60">Practical guides on business systems, accounting, web and ICT in Somalia.</p>
              <div className="mt-5">
                <NewsletterForm stacked />
              </div>
            </section>
          </StickySidebar>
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
