import type { Metadata } from "next";
import Link from "next/link";
import { FileEdit, Heart, MessageCircle, Plus, Search, Star, Eye } from "lucide-react";
import { db } from "@/lib/db";
import { deletePostAction, setPostStatusAction } from "@/lib/admin/blog";
import { PageHeader, SummaryStrip, TabNav, Table, TBody, Td, Th, THead, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata: Metadata = { title: "Blog" };
export const dynamic = "force-dynamic";

const nf = new Intl.NumberFormat("en-US");
const STATUS = { published: "PUBLISHED", drafts: "DRAFT", archived: "ARCHIVED" } as const;

function fmt(d: Date | null) {
  return d ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d) : "—";
}

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const tab = status && status in STATUS ? (status as keyof typeof STATUS) : "all";
  const query = (q ?? "").trim().slice(0, 80);

  const where = {
    ...(tab !== "all" ? { status: STATUS[tab] } : {}),
    ...(query
      ? { OR: [{ title: { contains: query, mode: "insensitive" as const } }, { slug: { contains: query, mode: "insensitive" as const } }, { category: { contains: query, mode: "insensitive" as const } }] }
      : {}),
  };

  const [posts, counts, pendingComments, totalLikes] = await Promise.all([
    db.blogPost.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        status: true,
        featured: true,
        publishedAt: true,
        updatedAt: true,
        _count: { select: { likes: true, comments: true } },
      },
    }),
    db.blogPost.groupBy({ by: ["status"], _count: { _all: true } }),
    db.blogComment.count({ where: { status: "PENDING" } }),
    db.blogLike.count(),
  ]);

  // All-time views of each article, from the website traffic log.
  const views = posts.length
    ? await db.pageView.groupBy({
        by: ["path"],
        where: { path: { in: posts.map((p) => `/resources/${p.slug}`) } },
        _count: { _all: true },
      })
    : [];
  const viewsBy = new Map(views.map((v) => [v.path, v._count._all]));

  const count = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const total = counts.reduce((n, c) => n + c._count._all, 0);
  const href = (t: string) => `/admin/blog${t === "all" ? "" : `?status=${t}`}${query ? `${t === "all" ? "?" : "&"}q=${encodeURIComponent(query)}` : ""}`;

  return (
    <>
      <PageHeader
        title="Blog"
        description="Write, publish and manage every article on baciid.com/resources."
        actions={
          <>
            <Link href="/admin/blog/comments" className={btn("secondary")}>
              <MessageCircle className="size-4" />
              Comments
              {pendingComments > 0 && <span className="rounded bg-amber-500/15 px-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">{pendingComments}</span>}
            </Link>
            <Link href="/admin/blog/new" className={btn("primary")}>
              <Plus className="size-4" />
              New post
            </Link>
          </>
        }
      />

      <div className="mb-6">
        <SummaryStrip
          items={[
            { label: "Published", value: nf.format(count("PUBLISHED")), href: "/admin/blog?status=published" },
            { label: "Drafts", value: nf.format(count("DRAFT")), href: "/admin/blog?status=drafts" },
            {
              label: "Comments to review",
              value: nf.format(pendingComments),
              href: "/admin/blog/comments",
              tone: pendingComments > 0 ? "warning" : "default",
            },
            { label: "Likes", value: nf.format(totalLikes), sub: "Across all posts" },
          ]}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <TabNav
          className="!mb-0 flex-1"
          tabs={[
            { label: "All", href: href("all"), active: tab === "all", count: total },
            { label: "Published", href: href("published"), active: tab === "published", count: count("PUBLISHED") },
            { label: "Drafts", href: href("drafts"), active: tab === "drafts", count: count("DRAFT") },
            { label: "Archived", href: href("archived"), active: tab === "archived", count: count("ARCHIVED") },
          ]}
        />
        <form action="/admin/blog" className="flex items-center gap-2 pb-2 sm:w-72" role="search">
          {tab !== "all" && <input type="hidden" name="status" value={tab} />}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              defaultValue={query}
              placeholder="Search posts"
              className="h-9 w-full rounded-md border border-border bg-surface pl-8 pr-3 text-sm text-foreground outline-none focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
            />
          </div>
        </form>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-border bg-surface">
        {posts.length === 0 ? (
          <EmptyState
            bare
            icon={FileEdit}
            title={query ? "No posts match your search" : "No posts here yet"}
            description="Write your first article and publish it when it's ready."
            action={{ label: "New post", href: "/admin/blog/new" }}
          />
        ) : (
          <Table>
            <THead>
              <tr>
                <Th>Post</Th>
                <Th>Status</Th>
                <Th className="text-right">Views</Th>
                <Th className="text-right">Likes</Th>
                <Th className="text-right">Comments</Th>
                <Th>Published</Th>
                <Th className="sr-only">Actions</Th>
              </tr>
            </THead>
            <TBody>
              {posts.map((p) => (
                <tr key={p.id}>
                  <Td className="max-w-[26rem]">
                    <Link href={`/admin/blog/${p.id}`} className="group block">
                      <span className="flex items-center gap-1.5 font-medium text-foreground group-hover:text-plum-700">
                        {p.featured && <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" aria-label="Featured" />}
                        <span className="truncate">{p.title}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">
                        {p.category || "Articles"} · /resources/{p.slug}
                      </span>
                    </Link>
                  </Td>
                  <Td>
                    <StatusBadge
                      status={p.status === "PUBLISHED" ? "active" : p.status === "DRAFT" ? "draft" : "closed"}
                      label={p.status === "PUBLISHED" ? "Published" : p.status === "DRAFT" ? "Draft" : "Archived"}
                    />
                  </Td>
                  <Td className="text-right tabular-nums">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Eye className="size-3.5" />
                      {nf.format(viewsBy.get(`/resources/${p.slug}`) ?? 0)}
                    </span>
                  </Td>
                  <Td className="text-right tabular-nums">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Heart className="size-3.5" />
                      {nf.format(p._count.likes)}
                    </span>
                  </Td>
                  <Td className="text-right tabular-nums">
                    <Link href={`/admin/blog/comments?post=${p.id}`} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
                      <MessageCircle className="size-3.5" />
                      {nf.format(p._count.comments)}
                    </Link>
                  </Td>
                  <Td className="whitespace-nowrap text-muted-foreground">{fmt(p.publishedAt)}</Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/admin/blog/${p.id}`} className={btn("secondary", "sm")}>
                        Edit
                      </Link>
                      <form action={setPostStatusAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="status" value={p.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
                        <button type="submit" className={btn(p.status === "PUBLISHED" ? "ghost" : "primary", "sm")}>
                          {p.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                        </button>
                      </form>
                      <form action={deletePostAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmButton message={`Delete "${p.title}"? Its comments and likes are deleted too. This can't be undone.`} className={btn("danger", "sm")}>
                          Delete
                        </ConfirmButton>
                      </form>
                    </div>
                  </Td>
                </tr>
              ))}
            </TBody>
          </Table>
        )}
      </div>
    </>
  );
}
