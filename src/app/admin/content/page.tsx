import type { Metadata } from "next";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { setBlogStatusAction, deleteBlogPostAction } from "@/lib/admin/blog";
import { saveCmsAction } from "@/lib/admin/cms";
import { CMS_FIELDS, getCmsValue, cmsDefault } from "@/lib/cms";
import { PageHeading } from "@/components/dashboard/page-heading";
import { NewBlogForm } from "@/components/admin/new-blog-form";

export const metadata: Metadata = { title: "Content" };

const statusStyles: Record<string, string> = {
  PUBLISHED: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  DRAFT: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  ARCHIVED: "bg-slate-500/12 text-muted-foreground",
};

async function getPosts() {
  try {
    return await db.blogPost.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, slug: true, title: true, category: true, status: true, createdAt: true },
    });
  } catch {
    return [];
  }
}

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export default async function AdminContentPage() {
  const posts = await getPosts();
  const contentFields = CMS_FIELDS.filter((f) => !f.group || f.group === "content");
  const cmsValues = await Promise.all(contentFields.map((f) => getCmsValue(f.key)));

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeading title="Content" description="Write and publish blog posts for the website." />

      <section className="mb-10">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Posts</h2>
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-8 text-center text-sm text-muted-foreground">
            No posts yet. Create one below.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-semibold">Post</th>
                  <th className="hidden px-5 py-3 font-semibold sm:table-cell">Created</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold sr-only">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {posts.map((p) => (
                  <tr key={p.id} className="align-middle transition-colors hover:bg-surface-muted/50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-foreground">{p.title}</p>
                      <p className="text-xs text-muted-foreground">{p.category || "Uncategorized"} · /{p.slug}</p>
                    </td>
                    <td className="hidden px-5 py-4 text-muted-foreground sm:table-cell">{formatDate(p.createdAt)}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[p.status] ?? ""}`}>
                        {p.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {p.status === "PUBLISHED" ? (
                          <form action={setBlogStatusAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="status" value="DRAFT" />
                            <button type="submit" className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground">Unpublish</button>
                          </form>
                        ) : (
                          <form action={setBlogStatusAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="status" value="PUBLISHED" />
                            <button type="submit" className="rounded-lg bg-plum-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-plum-700">Publish</button>
                          </form>
                        )}
                        {p.status === "PUBLISHED" && (
                          <Link href={`/resources/${p.slug}`} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground">View</Link>
                        )}
                        <form action={deleteBlogPostAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <button type="submit" aria-label="Delete post" className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-red-500/40 hover:text-red-600">
                            <Trash2 className="size-4" />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mb-10">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Site content</h2>
        <div className="space-y-4">
          {contentFields.map((f, i) => (
            <form key={f.key} action={saveCmsAction} className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
              <input type="hidden" name="key" value={f.key} />
              <label htmlFor={`cms-${f.key}`} className="mb-1.5 block text-sm font-semibold text-foreground">{f.label}</label>
              {f.multiline ? (
                <textarea
                  id={`cms-${f.key}`}
                  name="value"
                  rows={3}
                  defaultValue={cmsValues[i] ?? cmsDefault(f.key)}
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm outline-none transition-all focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12"
                />
              ) : (
                <input
                  id={`cms-${f.key}`}
                  name="value"
                  defaultValue={cmsValues[i] ?? cmsDefault(f.key)}
                  placeholder="Leave blank to hide"
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm outline-none transition-all focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12"
                />
              )}
              <div className="mt-3 flex items-center gap-3">
                <button type="submit" className="rounded-lg bg-plum-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-plum-700">Save</button>
                <span className="font-mono text-xs text-muted-foreground">{f.key}</span>
              </div>
            </form>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">New post</h2>
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <NewBlogForm />
        </div>
      </section>
    </div>
  );
}
