"use client";

import { useActionState, useEffect, useState } from "react";
import { Check, Heart, Link2, Loader2, Share2 } from "lucide-react";
import { BrandIcon } from "@/components/ui/brand-icons";
import { submitCommentAction, type CommentState } from "@/lib/blog-actions";
import type { Heading } from "@/lib/blog-text";
import { cn } from "@/lib/utils";

/* ------------------------------ Table of contents ------------------------------ */

/** "In this article": links to each heading, highlighting the one being read. */
export function ArticleToc({ headings, progress = false }: { headings: Heading[]; progress?: boolean }) {
  const [active, setActive] = useState(headings[0]?.id ?? "");
  const [read, setRead] = useState(0);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter((e): e is HTMLElement => Boolean(e));
    const body = document.getElementById("article-body");
    const onScroll = () => {
      if (els.length) {
        let current = els[0].id;
        for (const el of els) if (el.getBoundingClientRect().top - 140 <= 0) current = el.id;
        setActive(current);
      }
      if (body) {
        const r = body.getBoundingClientRect();
        const total = r.height - window.innerHeight * 0.6;
        setRead(Math.min(100, Math.max(0, Math.round((-r.top / Math.max(total, 1)) * 100))));
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [headings]);

  if (headings.length === 0) return null;
  const activeIndex = headings.findIndex((h) => h.id === active);

  return (
    <nav aria-label="In this article">
      {progress && (
        <div className="mb-4 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
            <div className="h-full rounded-full bg-gradient-to-r from-plum-600 to-plum-400 transition-[width] duration-300" style={{ width: `${read}%` }} />
          </div>
          <span className="w-9 text-right text-[12px] font-medium tabular-nums text-muted-foreground">{read}%</span>
        </div>
      )}
      <ol className="space-y-0.5">
        {headings.map((h, i) => {
          const isActive = active === h.id;
          const done = i < activeIndex;
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                className={cn(
                  "group flex items-start gap-3 rounded-lg px-2.5 py-2 text-[14px] leading-snug transition-colors",
                  isActive ? "bg-plum-50 text-foreground dark:bg-plum-600/15" : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "mt-px flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums transition-colors",
                    isActive
                      ? "bg-plum-600 text-white"
                      : done
                        ? "bg-plum-100 text-plum-700 dark:bg-plum-600/25 dark:text-plum-200"
                        : "bg-surface-muted text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  {i + 1}
                </span>
                <span className={cn(isActive && "font-medium")}>{h.text}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------------------------------- Sharing ---------------------------------- */

export function ShareButtons({
  url,
  title,
  compact = false,
  label = "Share",
  className,
}: {
  url: string;
  title: string;
  compact?: boolean;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== "undefined" && "share" in navigator), []);

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "WhatsApp", icon: "whatsapp" as const, href: `https://wa.me/?text=${t}%20${u}` },
    { name: "Facebook", icon: "facebook" as const, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "X", icon: "x" as const, href: `https://x.com/intent/post?text=${t}&url=${u}` },
    { name: "LinkedIn", icon: "linkedin" as const, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  ];
  const btn =
    "inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground transition-colors hover:border-plum-600 hover:text-plum-700 dark:hover:text-plum-300";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {!compact && <span className="mr-1 text-sm font-medium text-foreground">{label}</span>}
      {links.map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${l.name}`} title={`Share on ${l.name}`} className={btn}>
          <BrandIcon name={l.icon} className="size-4" />
        </a>
      ))}
      <button type="button" onClick={copy} aria-label="Copy link" title="Copy link" className={btn}>
        {copied ? <Check className="size-4 text-emerald-600" /> : <Link2 className="size-4" />}
      </button>
      {canShare && (
        <button
          type="button"
          onClick={() => navigator.share({ title, url }).catch(() => {})}
          aria-label="Share"
          title="Share"
          className={cn(btn, "sm:hidden")}
        >
          <Share2 className="size-4" />
        </button>
      )}
    </div>
  );
}

/* ----------------------------------- Likes ----------------------------------- */

function visitorId() {
  try {
    let id = localStorage.getItem("baciid_vid");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("baciid_vid", id);
    }
    return id;
  } catch {
    return null;
  }
}

export function LikeButton({ postId, initialCount }: { postId: string | null; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!postId) return;
    const v = visitorId();
    fetch(`/api/blog/likes?postId=${encodeURIComponent(postId)}${v ? `&visitor=${v}` : ""}`)
      .then((r) => r.json())
      .then((d: { count?: number; liked?: boolean }) => {
        if (typeof d.count === "number") setCount(d.count);
        setLiked(Boolean(d.liked));
      })
      .catch(() => {});
  }, [postId]);

  async function toggle() {
    const v = visitorId();
    if (!postId || !v || busy) return;
    setBusy(true);
    setLiked(!liked);
    setCount((c) => c + (liked ? -1 : 1));
    try {
      const r = await fetch("/api/blog/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, visitor: v }),
      });
      const d = (await r.json()) as { count?: number; liked?: boolean };
      if (typeof d.count === "number") {
        setCount(d.count);
        setLiked(Boolean(d.liked));
      }
    } catch {
      // keep the optimistic state
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!postId}
      aria-pressed={liked}
      className={cn(
        "group inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors disabled:opacity-60",
        liked
          ? "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400"
          : "border-border bg-surface text-foreground hover:border-rose-500/40 hover:text-rose-600",
      )}
    >
      <Heart className={cn("size-[18px] transition-transform group-active:scale-90", liked && "fill-current")} />
      {liked ? "Liked" : "Like"}
      <span className="tabular-nums text-muted-foreground">{count}</span>
    </button>
  );
}

/* --------------------------------- Comments --------------------------------- */

const field =
  "w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12";

export function CommentForm({ postId }: { postId: string | null }) {
  const [state, action, pending] = useActionState<CommentState, FormData>(submitCommentAction, undefined);

  if (!postId) return null;

  if (state?.ok) {
    return (
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-6">
        <p className="font-medium text-foreground">Thanks for your comment.</p>
        <p className="mt-1 text-sm text-muted-foreground">It will appear here once our team has reviewed it.</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <input type="hidden" name="postId" value={postId} />
      {/* Honeypot: hidden from people, filled by bots. */}
      <div className="hidden" aria-hidden>
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-foreground">
          Name
          <input name="name" required maxLength={80} autoComplete="name" className={cn(field, "mt-1.5")} />
        </label>
        <label className="block text-sm font-medium text-foreground">
          Email <span className="font-normal text-muted-foreground">(not published)</span>
          <input name="email" type="email" required maxLength={160} autoComplete="email" className={cn(field, "mt-1.5")} />
        </label>
      </div>
      <label className="block text-sm font-medium text-foreground">
        Comment
        <textarea name="body" required rows={4} maxLength={2000} placeholder="Share your thoughts or ask a question…" className={cn(field, "mt-1.5 resize-y")} />
      </label>
      {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Comments are reviewed before they appear.</p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-plum-600 px-5 text-sm font-bold text-white transition-colors hover:bg-foreground hover:text-background disabled:opacity-60"
        >
          {pending && <Loader2 className="size-4 animate-spin" />}
          {pending ? "Posting…" : "Post comment"}
        </button>
      </div>
    </form>
  );
}
