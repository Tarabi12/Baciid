import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { articles } from "@/lib/content/resources";
import { db } from "@/lib/db";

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
  if (post) return { title: post.title, description: post.excerpt ?? undefined };
  const article = articles.find((a) => a.slug === slug);
  if (!article) return { title: "Article not found" };
  return { title: article.title, description: article.excerpt };
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getDbPost(slug);

  if (post) {
    const paragraphs = post.body?.split(/\n{2,}/).filter(Boolean) ?? [];
    return (
      <article className="py-16 sm:py-20">
        <Container className="max-w-3xl">
          <Link href="/resources" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
            <Icon name="arrow" className="size-4 rotate-180" /> Back to Resources
          </Link>
          {post.category && (
            <span className="mt-8 inline-flex rounded-full bg-plum-600/10 px-3 py-1 text-xs font-medium text-plum-700">
              {post.category}
            </span>
          )}
          <h1 className="mt-4 text-balance text-3xl font-semibold leading-tight sm:text-4xl">{post.title}</h1>
          <div className="mt-4 text-sm text-muted-foreground">{formatDate(post.publishedAt ?? post.createdAt)}</div>
          <div className="mt-10 space-y-5 text-lg leading-relaxed text-muted-foreground">
            {post.excerpt && <p className="text-pretty font-medium text-foreground">{post.excerpt}</p>}
            {paragraphs.map((p, i) => (
              <p key={i} className="whitespace-pre-wrap">{p}</p>
            ))}
          </div>
          <div className="mt-12 border-t border-border pt-8">
            <Button href="/contact" withArrow>Talk to Us about your project</Button>
          </div>
        </Container>
      </article>
    );
  }

  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();

  const date = new Date(article.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  return (
    <article className="py-16 sm:py-20">
      <Container className="max-w-3xl">
        <Link href="/resources" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <Icon name="arrow" className="size-4 rotate-180" /> Back to Resources
        </Link>

        <span className="mt-8 inline-flex rounded-full bg-plum-600/10 px-3 py-1 text-xs font-medium text-plum-700">
          {article.category}
        </span>
        <h1 className="mt-4 text-balance text-3xl font-semibold leading-tight sm:text-4xl">{article.title}</h1>
        <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
          <span>{date}</span>
          <span>·</span>
          <span>{article.readingTime}</span>
        </div>

        <div className="mt-10 space-y-5 text-lg leading-relaxed text-muted-foreground">
          <p className="text-pretty">{article.excerpt}</p>
          <div className="rounded-2xl border border-dashed border-border-strong bg-surface-muted p-6 text-base">
            <p className="font-medium text-foreground">This article is coming soon.</p>
            <p className="mt-2">
              The Resources section is ready to be connected to a CMS or the database-backed blog.
              Full article content will appear here once published.
            </p>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <Button href="/contact" withArrow>Talk to Us about your project</Button>
        </div>
      </Container>
    </article>
  );
}
