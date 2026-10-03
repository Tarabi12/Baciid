"use client";

import { useActionState } from "react";
import { createBlogPostAction, type BlogFormState } from "@/lib/admin/blog";
import { Button } from "@/components/ui/button";

const field =
  "w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12";
const label = "mb-1.5 block text-sm font-semibold text-foreground";

const categories = [
  "Business Guides",
  "Technology Insights",
  "Accounting & Finance",
  "Cloud & Hosting Guides",
  "Company News",
  "Articles",
];

export function NewBlogForm() {
  const [state, action, pending] = useActionState<BlogFormState, FormData>(createBlogPostAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-[1fr_14rem]">
        <div>
          <label htmlFor="title" className={label}>Title</label>
          <input id="title" name="title" required placeholder="Post title" className={field} />
        </div>
        <div>
          <label htmlFor="category" className={label}>Category</label>
          <select id="category" name="category" defaultValue="Articles" className={field}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="excerpt" className={label}>Excerpt <span className="font-normal text-muted-foreground">(optional)</span></label>
        <input id="excerpt" name="excerpt" placeholder="Short summary shown in listings" className={field} />
      </div>
      <div>
        <label htmlFor="body" className={label}>Content</label>
        <textarea id="body" name="body" required rows={8} placeholder="Write the article…" className={field} />
      </div>
      <label className="flex items-center gap-2.5 text-sm text-foreground">
        <input type="checkbox" name="publish" className="size-4 rounded border-border accent-plum-600" />
        Publish immediately (otherwise saved as draft)
      </label>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Create post"}</Button>
    </form>
  );
}
