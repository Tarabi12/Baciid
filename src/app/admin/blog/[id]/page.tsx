import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heart, MessageCircle, Eye } from "lucide-react";
import { db } from "@/lib/db";
import { deletePostAction } from "@/lib/admin/blog";
import { Notice, PageHeader, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { PostEditor } from "@/components/admin/post-editor";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { resourceCategories } from "@/lib/content/resources";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Edit post" };
export const dynamic = "force-dynamic";

/** Date -> value for <input type="datetime-local"> (UTC, minutes precision). */
function toLocalInput(d: Date | null) {
  return d ? d.toISOString().slice(0, 16) : "";
}

export default async function EditPostPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const post = await db.blogPost.findUnique({
    where: { id },
    include: { _count: { select: { likes: true, comments: true } } },
  });
  if (!post) notFound();

  const [views, pending] = await Promise.all([
    db.pageView.count({ where: { path: `/resources/${post.slug}` } }),
    db.blogComment.count({ where: { postId: post.id, status: "PENDING" } }),
  ]);
  const siteUrl = site.url.endsWith("/") ? site.url.slice(0, -1) : site.url;
  const categories = resourceCategories.map((c) => c.name);
  if (post.category && !categories.includes(post.category)) categories.push(post.category);

  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title={post.title}
        description={
          <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-1">
            <StatusBadge
              status={post.status === "PUBLISHED" ? "active" : post.status === "DRAFT" ? "draft" : "closed"}
              label={post.status === "PUBLISHED" ? "Published" : post.status === "DRAFT" ? "Draft" : "Archived"}
            />
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3.5" /> {views} views
            </span>
            <span className="inline-flex items-center gap-1">
              <Heart className="size-3.5" /> {post._count.likes} likes
            </span>
            <Link href={`/admin/blog/comments?post=${post.id}`} className="inline-flex items-center gap-1 hover:text-foreground">
              <MessageCircle className="size-3.5" /> {post._count.comments} comments{pending ? ` (${pending} to review)` : ""}
            </Link>
          </span>
        }
        actions={
          <>
            <Link href="/admin/blog" className={btn("ghost")}>
              Back to posts
            </Link>
            <form action={deletePostAction}>
              <input type="hidden" name="id" value={post.id} />
              <input type="hidden" name="redirect" value="1" />
              <ConfirmButton message={`Delete "${post.title}"? Its comments and likes are deleted too. This can't be undone.`} className={btn("danger")}>
                Delete
              </ConfirmButton>
            </form>
          </>
        }
      />

      {created && (
        <div className="mb-5">
          <Notice tone="success" title="Post created">
            Keep editing, then set the status to Published and save when it&apos;s ready.
          </Notice>
        </div>
      )}

      <PostEditor
        siteUrl={siteUrl}
        categories={categories}
        post={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt ?? "",
          body: post.body ?? "",
          category: post.category ?? "Articles",
          tags: post.tags ?? [],
          coverImage: post.coverImage ?? "",
          authorName: post.authorName ?? "",
          featured: post.featured,
          status: post.status,
          publishedAt: toLocalInput(post.publishedAt),
        }}
      />
    </>
  );
}
