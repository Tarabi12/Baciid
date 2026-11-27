"use client";

import { useActionState, useRef, useState } from "react";
import { Heading2, Heading3, List, ListOrdered, Eye, PenLine, ImagePlus, Loader2 } from "lucide-react";
import { uploadImageAction } from "@/lib/admin/media";
import { prepareImage } from "@/lib/prepare-image";
import { CoverUpload } from "@/components/admin/cover-upload";
import { savePostAction, type BlogFormState } from "@/lib/admin/blog";
import { ArticleBody } from "@/components/resources/article-body";
import { btn } from "@/components/dashboard/kit";
import { readingTime, slugify, wordCount } from "@/lib/blog-text";
import { cn } from "@/lib/utils";

export type EditablePost = {
  id: string | null;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string;
  tags: string[];
  coverImage: string;
  authorName: string;
  featured: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt: string; // yyyy-MM-ddTHH:mm or ""
};

const input =
  "w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15";
const labelCls = "block text-[13px] font-medium text-foreground";

function SidePanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-surface">
      <h3 className="border-b border-border px-4 py-3 text-[13px] font-semibold text-foreground">{title}</h3>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  );
}

export function PostEditor({ post, categories, siteUrl }: { post: EditablePost; categories: string[]; siteUrl: string }) {
  const [state, action, pending] = useActionState<BlogFormState, FormData>(savePostAction, undefined);
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(post.id));
  const [excerpt, setExcerpt] = useState(post.excerpt);
  const [body, setBody] = useState(post.body);
  const [cover, setCover] = useState(post.coverImage);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const area = useRef<HTMLTextAreaElement>(null);
  const imgInput = useRef<HTMLInputElement>(null);
  const [imgBusy, setImgBusy] = useState(false);
  const [imgError, setImgError] = useState("");

  /** Upload an image and put "![caption](url)" on its own line at the cursor, with the caption selected. */
  async function insertImage(file: File) {
    const el = area.current;
    setImgError("");
    setImgBusy(true);
    const fd = new FormData();
    fd.append("file", await prepareImage(file));
    const res = await uploadImageAction(fd).catch(() => ({ error: "Upload failed. Check your connection and try again.", url: undefined }));
    setImgBusy(false);
    if (!res.url) {
      setImgError(res.error ?? "Upload failed.");
      return;
    }
    const pos = el ? el.selectionEnd : body.length;
    const before = body.slice(0, pos).replace(/\s+$/, "");
    const after = body.slice(pos).replace(/^\s+/, "");
    const caption = "Describe the image";
    const block = `![${caption}](${res.url})`;
    const head = before ? before + "\n\n" : "";
    setBody(head + block + (after ? "\n\n" + after : "\n"));
    setTab("write");
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const start = head.length + 2;
      el.setSelectionRange(start, start + caption.length);
    });
  }

  /** Put a Markdown prefix at the start of the current line(s). */
  function prefix(mark: string) {
    const el = area.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const lineStart = body.lastIndexOf("\n", start - 1) + 1;
    const selected = body.slice(lineStart, end) || "";
    const lines = (selected || "Text").split("\n").map((l, i) => (mark === "1. " ? `${i + 1}. ` : mark) + l.replace(/^(#{2,3} |- |\d+\. )/, ""));
    const before = body.slice(0, lineStart);
    const needsGap = before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "";
    const next = before + needsGap + lines.join("\n") + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = (before + needsGap + lines.join("\n")).length;
      el.setSelectionRange(pos, pos);
    });
  }

  const words = wordCount(body);
  const url = `${siteUrl}/resources/${slug || "…"}`;

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {post.id && <input type="hidden" name="id" value={post.id} />}

      {/* Main column */}
      <div className="min-w-0 space-y-5">
        <div className="rounded-lg border border-border bg-surface p-5">
          <label className="sr-only" htmlFor="post-title">
            Title
          </label>
          <input
            id="post-title"
            name="title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
            required
            maxLength={160}
            placeholder="Article title"
            className="w-full bg-transparent font-display text-2xl text-foreground outline-none placeholder:text-muted-foreground/50 sm:text-[1.75rem]"
          />
          <div className="mt-3 flex items-center gap-1 text-[13px] text-muted-foreground">
            <span className="shrink-0">{siteUrl.replace(/^https?:\/\//, "")}/resources/</span>
            <input
              name="slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              aria-label="Slug"
              className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 font-mono text-[13px] text-foreground outline-none hover:border-border focus:border-plum-600"
            />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-5">
          <div className="flex items-baseline justify-between">
            <label htmlFor="post-excerpt" className={labelCls}>
              Summary
            </label>
            <span className={cn("text-[12px] tabular-nums", excerpt.length > 300 ? "text-red-600" : "text-muted-foreground")}>{excerpt.length}/300</span>
          </div>
          <textarea
            id="post-excerpt"
            name="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
            placeholder="One or two sentences. Shown in article lists, on Google and when the link is shared."
            className={cn(input, "mt-1.5 resize-y py-2 leading-relaxed")}
          />
        </div>

        {/* Body editor */}
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
            <div className="flex items-center gap-1">
              {(
                [
                  ["write", "Write", PenLine],
                  ["preview", "Preview", Eye],
                ] as const
              ).map(([key, label, Ico]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium",
                    tab === key ? "bg-surface-muted text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Ico className="size-4" />
                  {label}
                </button>
              ))}
            </div>
            {tab === "write" && (
              <div className="flex items-center gap-0.5">
                {(
                  [
                    ["## ", "Heading", Heading2],
                    ["### ", "Subheading", Heading3],
                    ["- ", "Bulleted list", List],
                    ["1. ", "Numbered list", ListOrdered],
                  ] as const
                ).map(([mark, label, Ico]) => (
                  <button
                    key={mark}
                    type="button"
                    title={label}
                    aria-label={label}
                    onClick={() => prefix(mark)}
                    className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                  >
                    <Ico className="size-4" />
                  </button>
                ))}
                <span className="mx-1 h-5 w-px bg-border" aria-hidden />
                <button
                  type="button"
                  title="Insert image"
                  aria-label="Insert image"
                  disabled={imgBusy}
                  onClick={() => imgInput.current?.click()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground disabled:opacity-60"
                >
                  {imgBusy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                  <span className="hidden sm:inline">{imgBusy ? "Uploading…" : "Image"}</span>
                </button>
                <input
                  ref={imgInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) insertImage(f);
                  }}
                />
              </div>
            )}
          </div>
          {imgError && <p className="border-b border-border bg-red-500/[0.06] px-4 py-2 text-[13px] text-red-600 dark:text-red-400">{imgError}</p>}

          <textarea
            ref={area}
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onPaste={(e) => {
              const f = [...e.clipboardData.files].find((x) => x.type.startsWith("image/"));
              if (f) {
                e.preventDefault();
                insertImage(f);
              }
            }}
            onDrop={(e) => {
              const f = [...e.dataTransfer.files].find((x) => x.type.startsWith("image/"));
              if (f) {
                e.preventDefault();
                insertImage(f);
              }
            }}
            rows={24}
            placeholder={"Start with a short paragraph that answers the question directly.\n\n## A heading\n\nA paragraph. Leave a blank line between paragraphs.\n\n- A bulleted item\n- Another item"}
            className={cn("block w-full resize-y bg-surface px-5 py-4 font-mono text-[13.5px] leading-relaxed text-foreground outline-none", tab !== "write" && "hidden")}
          />
          {tab === "preview" && (
            <div className="min-h-[24rem] px-6 py-6">
              {body.trim() ? <ArticleBody text={body} /> : <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2 text-[12px] text-muted-foreground">
            <span>
              <code className="font-mono">## Heading</code> · <code className="font-mono">- list</code> · <code className="font-mono">1. steps</code> · blank line = new paragraph · paste or drop images
            </span>
            <span className="tabular-nums">
              {words} words · {readingTime(body)}
            </span>
          </div>
        </div>
      </div>

      {/* Side column */}
      <div className="space-y-5 lg:sticky lg:top-20 lg:self-start">
        <SidePanel title="Publish">
          <label className={labelCls}>
            Status
            <select name="status" defaultValue={post.status} className={cn(input, "mt-1.5 h-9")}>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived (hidden)</option>
            </select>
          </label>
          <label className={labelCls}>
            Publish date
            <input name="publishedAt" type="datetime-local" defaultValue={post.publishedAt} className={cn(input, "mt-1.5 h-9")} />
            <span className="mt-1 block text-[12px] font-normal text-muted-foreground">Empty = now, when published.</span>
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 text-[13px] font-medium text-foreground">
            Featured on the blog
            <span className="relative inline-flex">
              <input type="checkbox" name="featured" defaultChecked={post.featured} className="peer sr-only" />
              <span className="h-5 w-9 rounded-full bg-border-strong transition-colors peer-checked:bg-plum-600" />
              <span className="absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
            </span>
          </label>

          {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
          {state?.ok && <p className="text-sm text-emerald-700 dark:text-emerald-400">Saved. The website updates in a few seconds.</p>}

          <div className="flex gap-2">
            <button type="submit" disabled={pending} className={btn("primary", "md", "flex-1")}>
              {pending ? "Saving…" : post.id ? "Save changes" : "Create post"}
            </button>
            {post.id && post.status === "PUBLISHED" && (
              <a href={url} target="_blank" rel="noreferrer" className={btn("secondary")}>
                View
              </a>
            )}
          </div>
        </SidePanel>

        <SidePanel title="Organize">
          <label className={labelCls}>
            Topic
            <select name="category" defaultValue={post.category || categories[0]} className={cn(input, "mt-1.5 h-9")}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className={labelCls}>
            Tags
            <input name="tags" defaultValue={post.tags.join(", ")} placeholder="ERP, Somalia, Accounting" className={cn(input, "mt-1.5 h-9")} />
            <span className="mt-1 block text-[12px] font-normal text-muted-foreground">Comma separated, up to 10.</span>
          </label>
          <label className={labelCls}>
            Author
            <input name="authorName" defaultValue={post.authorName} placeholder="Baciid Enterprise" className={cn(input, "mt-1.5 h-9")} />
          </label>
        </SidePanel>

        <SidePanel title="Cover image">
          <CoverUpload value={cover} onChange={setCover} />
        </SidePanel>
      </div>
    </form>
  );
}
