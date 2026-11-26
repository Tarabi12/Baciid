import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { db } from "@/lib/db";
import { approveAllPendingAction, deleteCommentAction, setCommentStatusAction } from "@/lib/admin/blog";
import { PageHeader, TabNav, btn } from "@/components/dashboard/kit";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata: Metadata = { title: "Blog comments" };
export const dynamic = "force-dynamic";

const TABS = { pending: "PENDING", approved: "APPROVED", spam: "SPAM" } as const;

function fmt(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d);
}

export default async function BlogCommentsPage({ searchParams }: { searchParams: Promise<{ status?: string; post?: string }> }) {
  const { status, post } = await searchParams;
  const tab = status && status in TABS ? (status as keyof typeof TABS) : "pending";
  const postFilter = post && /^[A-Za-z0-9_-]{6,80}$/.test(post) ? post : null;

  const [comments, counts, filterPost] = await Promise.all([
    db.blogComment.findMany({
      where: { status: TABS[tab], ...(postFilter ? { postId: postFilter } : {}) },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { post: { select: { id: true, title: true, slug: true } } },
    }),
    db.blogComment.groupBy({ by: ["status"], where: postFilter ? { postId: postFilter } : {}, _count: { _all: true } }),
    postFilter ? db.blogPost.findUnique({ where: { id: postFilter }, select: { title: true } }) : null,
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const href = (t: string) => `/admin/blog/comments?status=${t}${postFilter ? `&post=${postFilter}` : ""}`;

  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title="Comments"
        description={
          filterPost ? (
            <>
              Comments on <strong className="text-foreground">{filterPost.title}</strong> ·{" "}
              <Link href={`/admin/blog/comments?status=${tab}`} className="underline underline-offset-2">
                show all posts
              </Link>
            </>
          ) : (
            "Reader comments appear on the website only after you approve them."
          )
        }
        actions={
          <>
            <Link href="/admin/blog" className={btn("ghost")}>
              Back to posts
            </Link>
            {tab === "pending" && count("PENDING") > 0 && !postFilter && (
              <form action={approveAllPendingAction}>
                <ConfirmButton message={`Approve all ${count("PENDING")} pending comments?`} className={btn("primary")}>
                  Approve all
                </ConfirmButton>
              </form>
            )}
          </>
        }
      />

      <TabNav
        tabs={[
          { label: "To review", href: href("pending"), active: tab === "pending", count: count("PENDING") },
          { label: "Approved", href: href("approved"), active: tab === "approved", count: count("APPROVED") },
          { label: "Spam", href: href("spam"), active: tab === "spam", count: count("SPAM") },
        ]}
      />

      {comments.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface">
          <EmptyState
            bare
            icon={MessageCircle}
            title={tab === "pending" ? "Nothing to review" : tab === "approved" ? "No approved comments yet" : "No spam"}
            description={tab === "pending" ? "New comments from readers will show up here." : undefined}
          />
        </div>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="rounded-lg border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm">
                    <span className="font-semibold text-foreground">{c.name}</span>{" "}
                    <a href={`mailto:${c.email}`} className="text-muted-foreground hover:text-foreground">
                      &lt;{c.email}&gt;
                    </a>
                  </p>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    {fmt(c.createdAt)} · on{" "}
                    <Link href={`/admin/blog/${c.post.id}`} className="text-foreground underline-offset-2 hover:underline">
                      {c.post.title}
                    </Link>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {c.status !== "APPROVED" && (
                    <form action={setCommentStatusAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="status" value="APPROVED" />
                      <button type="submit" className={btn("primary", "sm")}>
                        Approve
                      </button>
                    </form>
                  )}
                  {c.status === "APPROVED" && (
                    <form action={setCommentStatusAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="status" value="PENDING" />
                      <button type="submit" className={btn("secondary", "sm")}>
                        Unapprove
                      </button>
                    </form>
                  )}
                  {c.status !== "SPAM" && (
                    <form action={setCommentStatusAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="status" value="SPAM" />
                      <button type="submit" className={btn("ghost", "sm")}>
                        Spam
                      </button>
                    </form>
                  )}
                  {c.status === "APPROVED" && (
                    <a href={`/resources/${c.post.slug}#comments`} target="_blank" rel="noreferrer" className={btn("ghost", "sm")}>
                      View
                    </a>
                  )}
                  <form action={deleteCommentAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message="Delete this comment permanently?" className={btn("danger", "sm")}>
                      Delete
                    </ConfirmButton>
                  </form>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-foreground/90">{c.body}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
