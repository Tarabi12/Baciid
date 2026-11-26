"use server";

import { createHash } from "crypto";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/email";
import { esc, p, renderEmail } from "@/lib/email/layout";
import { ADMIN_URL } from "@/lib/hosts";
import { site } from "@/lib/site";

/**
 * Public blog actions: leaving a comment. Comments are held for review
 * (Admin → Blog → Comments) and the team is emailed about each one.
 * Spam guards: a hidden honeypot field, a per-visitor rate limit, length and
 * link limits.
 */

export type CommentState = { ok?: boolean; error?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;
const recent = new Map<string, number[]>();

async function visitorHash() {
  const h = await headers();
  const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const day = new Date().toISOString().slice(0, 10);
  return createHash("sha256").update(`${ip}|${day}|${process.env.AUTH_SECRET ?? ""}`).digest("hex").slice(0, 32);
}

export async function submitCommentAction(_prev: CommentState, formData: FormData): Promise<CommentState> {
  const get = (k: string) => String(formData.get(k) ?? "").trim();

  // Bots fill every field; people never see this one.
  if (get("website")) return { ok: true };

  const postId = get("postId");
  const name = get("name").slice(0, 80);
  const email = get("email").toLowerCase().slice(0, 160);
  const body = get("body").replace(/\r/g, "");

  if (name.length < 2) return { error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { error: "Please enter a valid email address. It won't be published." };
  if (body.length < 3) return { error: "Please write a comment." };
  if (body.length > 2000) return { error: "Please keep comments under 2,000 characters." };
  if ((body.match(/https?:\/\//gi) ?? []).length > 2) return { error: "Please include no more than two links." };

  const who = await visitorHash();
  const now = Date.now();
  const mine = (recent.get(who) ?? []).filter((t) => now - t < WINDOW_MS);
  if (mine.length >= MAX_PER_WINDOW) return { error: "You've posted a few comments just now. Please try again in a few minutes." };

  let post: { id: string; title: string; slug: string } | null = null;
  try {
    post = await db.blogPost.findFirst({ where: { id: postId, status: "PUBLISHED" }, select: { id: true, title: true, slug: true } });
    if (!post) return { error: "This article is not accepting comments." };
    await db.blogComment.create({ data: { postId: post.id, name, email, body, ipHash: who } });
  } catch {
    return { error: "Something went wrong. Please try again shortly." };
  }

  mine.push(now);
  recent.set(who, mine);
  if (recent.size > 5_000) recent.clear();

  const reviewUrl = ADMIN_URL ? `${ADMIN_URL.origin}/blog/comments` : `${site.url.replace(/\/$/, "")}/admin/blog/comments`;
  await sendMail({
    to: process.env.CONTACT_NOTIFY_EMAIL || site.email,
    subject: `New comment on "${post.title}"`,
    html: renderEmail({
      preheader: `${name} commented on ${post.title}`,
      eyebrow: "Blog",
      title: "New comment waiting for review",
      body: p(`<strong>${esc(name)}</strong> (${esc(email)}) commented on <strong>${esc(post.title)}</strong>:`) + p(esc(body).replace(/\n/g, "<br>")),
      cta: { label: "Review comments", href: reviewUrl },
      footnote: "Comments appear on the website after you approve them.",
    }),
    text: `${name} (${email}) commented on "${post.title}":\n\n${body}\n\nReview: ${reviewUrl}`,
  });

  return { ok: true };
}
