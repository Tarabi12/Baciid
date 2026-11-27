"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { canAccessAdmin } from "@/lib/auth/roles";
import { slugify } from "@/lib/blog-text";
import { isAllowedImageSrc } from "@/lib/media";

/** Admin → Blog: create, edit, publish and delete posts; moderate comments. */

export type BlogFormState = { error?: string; ok?: boolean } | undefined;

const POST_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
type PostStatus = (typeof POST_STATUSES)[number];
const COMMENT_STATUSES = ["PENDING", "APPROVED", "SPAM"] as const;

async function requireAdmin() {
  const session = await auth();
  return Boolean(session?.user && canAccessAdmin(session.user.role));
}

/** Refresh every public page that shows posts. */
function refreshBlog(...slugs: (string | null | undefined)[]) {
  revalidatePath("/resources");
  for (const s of slugs) if (s) revalidatePath(`/resources/${s}`);
  revalidatePath("/ict-solutions-somalia");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms-full.txt");
  revalidatePath("/admin/blog");
}

export async function savePostAction(_prev: BlogFormState, formData: FormData): Promise<BlogFormState> {
  if (!(await requireAdmin())) return { error: "Not allowed." };
  const get = (k: string) => String(formData.get(k) ?? "").trim();

  const id = get("id");
  const title = get("title");
  const excerpt = get("excerpt");
  const body = String(formData.get("body") ?? "").replace(/\r/g, "").trim();
  const category = get("category");
  const authorName = get("authorName");
  const coverImage = get("coverImage");
  const featured = formData.get("featured") === "on";
  const statusRaw = get("status");
  const status: PostStatus = (POST_STATUSES as readonly string[]).includes(statusRaw) ? (statusRaw as PostStatus) : "DRAFT";
  const tags = [...new Set(get("tags").split(",").map((t) => t.trim()).filter(Boolean))].slice(0, 10);
  const publishedInput = get("publishedAt");
  let slug = slugify(get("slug") || title);

  if (!title) return { error: "Add a title." };
  if (title.length > 160) return { error: "Keep the title under 160 characters." };
  if (!slug) return { error: "The title or slug must contain letters or numbers." };
  if (excerpt.length > 300) return { error: "Keep the summary under 300 characters." };
  if (status === "PUBLISHED" && body.length < 50) return { error: "Write the article before publishing it (at least a few sentences)." };
  if (coverImage && !isAllowedImageSrc(coverImage)) return { error: "Upload a cover image, or use a full https:// link to an image." };

  let publishedAt: Date | null = publishedInput ? new Date(publishedInput) : null;
  if (publishedAt && Number.isNaN(publishedAt.getTime())) return { error: "The publish date isn't valid." };

  let savedId = id;
  try {
    const clash = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (clash && clash.id !== id) return { error: `Another post already uses the address /resources/${slug}. Change the slug.` };

    const existing = id ? await db.blogPost.findUnique({ where: { id }, select: { slug: true, publishedAt: true } }) : null;
    if (id && !existing) return { error: "This post no longer exists." };
    if (status === "PUBLISHED" && !publishedAt) publishedAt = existing?.publishedAt ?? new Date();

    const data = {
      title,
      slug,
      excerpt: excerpt || null,
      body,
      category: category || "Articles",
      tags,
      coverImage: coverImage || null,
      authorName: authorName || null,
      featured,
      status,
      publishedAt,
    };

    const saved = id ? await db.blogPost.update({ where: { id }, data, select: { id: true } }) : await db.blogPost.create({ data, select: { id: true } });
    // Only one lead story at a time.
    if (featured) await db.blogPost.updateMany({ where: { featured: true, NOT: { id: saved.id } }, data: { featured: false } });

    refreshBlog(existing?.slug, slug);
    savedId = saved.id;
  } catch {
    return { error: "Couldn't save the post. Please try again." };
  }
  if (!id) redirect(`/admin/blog/${savedId}?created=1`);
  return { ok: true };
}

export async function setPostStatusAction(formData: FormData): Promise<void> {
  if (!(await requireAdmin())) return;
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !(POST_STATUSES as readonly string[]).includes(status)) return;

  const post = await db.blogPost.findUnique({ where: { id }, select: { slug: true, publishedAt: true, body: true } });
  if (!post) return;
  if (status === "PUBLISHED" && (post.body ?? "").trim().length < 50) return;
  await db.blogPost.update({
    where: { id },
    data: { status: status as PostStatus, publishedAt: status === "PUBLISHED" ? (post.publishedAt ?? new Date()) : post.publishedAt },
  });
  refreshBlog(post.slug);
}

export async function deletePostAction(formData: FormData): Promise<void> {
  if (!(await requireAdmin())) return;
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const post = await db.blogPost.findUnique({ where: { id }, select: { slug: true } });
  if (!post) return;
  await db.blogPost.delete({ where: { id } }); // comments and likes go with it
  refreshBlog(post.slug);
  if (formData.get("redirect") === "1") redirect("/admin/blog");
}

export async function setCommentStatusAction(formData: FormData): Promise<void> {
  if (!(await requireAdmin())) return;
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !(COMMENT_STATUSES as readonly string[]).includes(status)) return;
  const c = await db.blogComment.update({
    where: { id },
    data: { status: status as (typeof COMMENT_STATUSES)[number] },
    select: { post: { select: { slug: true } } },
  });
  refreshBlog(c.post.slug);
  revalidatePath("/admin/blog/comments");
}

export async function deleteCommentAction(formData: FormData): Promise<void> {
  if (!(await requireAdmin())) return;
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const c = await db.blogComment.delete({ where: { id }, select: { post: { select: { slug: true } } } });
  refreshBlog(c.post.slug);
  revalidatePath("/admin/blog/comments");
}

/** Approve every pending comment at once. */
export async function approveAllPendingAction(): Promise<void> {
  if (!(await requireAdmin())) return;
  const pending = await db.blogComment.findMany({ where: { status: "PENDING" }, select: { post: { select: { slug: true } } } });
  await db.blogComment.updateMany({ where: { status: "PENDING" }, data: { status: "APPROVED" } });
  refreshBlog(...new Set(pending.map((p) => p.post.slug)));
  revalidatePath("/admin/blog/comments");
}
