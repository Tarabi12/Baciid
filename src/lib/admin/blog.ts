"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { canAccessAdmin } from "@/lib/auth/roles";

export type BlogFormState = { error?: string } | undefined;

const POST_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export async function createBlogPostAction(_prev: BlogFormState, formData: FormData): Promise<BlogFormState> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return { error: "Not allowed." };

  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const publish = formData.get("publish") === "on";

  if (!title) return { error: "Title is required." };
  if (body.length < 10) return { error: "Please write some content." };

  let slug = slugify(title);
  if (!slug) return { error: "Title must contain letters or numbers." };

  // Ensure slug is unique.
  const existing = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
  if (existing) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

  await db.blogPost.create({
    data: {
      slug,
      title,
      category: category || null,
      excerpt: excerpt || null,
      body,
      status: publish ? "PUBLISHED" : "DRAFT",
      publishedAt: publish ? new Date() : null,
    },
  });

  revalidatePath("/admin/content");
  revalidatePath("/resources");
  redirect("/admin/content");
}

export async function setBlogStatusAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return;

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !(POST_STATUSES as readonly string[]).includes(status)) return;

  await db.blogPost.update({
    where: { id },
    data: {
      status: status as (typeof POST_STATUSES)[number],
      publishedAt: status === "PUBLISHED" ? new Date() : null,
    },
  });
  revalidatePath("/admin/content");
  revalidatePath("/resources");
}

export async function deleteBlogPostAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return;

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await db.blogPost.delete({ where: { id } });
  revalidatePath("/admin/content");
  revalidatePath("/resources");
}
