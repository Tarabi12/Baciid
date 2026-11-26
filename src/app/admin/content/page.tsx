import type { Metadata } from "next";
import Link from "next/link";
import { saveCmsAction } from "@/lib/admin/cms";
import { CMS_FIELDS, getCmsValue, cmsDefault } from "@/lib/cms";
import { PageHeading } from "@/components/dashboard/page-heading";

export const metadata: Metadata = { title: "Content" };

export default async function AdminContentPage() {
  const contentFields = CMS_FIELDS.filter((f) => !f.group || f.group === "content");
  const cmsValues = await Promise.all(contentFields.map((f) => getCmsValue(f.key)));

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeading title="Content" description="Edit text shown on the website." />

      <Link
        href="/admin/blog"
        className="mb-10 flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)] transition-colors hover:border-plum-600"
      >
        <div>
          <p className="font-semibold text-foreground">Blog posts have moved to Blog</p>
          <p className="mt-0.5 text-sm text-muted-foreground">Write, publish and moderate comments in Admin → Blog.</p>
        </div>
        <span className="text-sm font-medium text-plum-700">Open Blog →</span>
      </Link>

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
    </div>
  );
}
