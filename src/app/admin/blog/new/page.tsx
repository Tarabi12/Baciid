import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, btn } from "@/components/dashboard/kit";
import { PostEditor } from "@/components/admin/post-editor";
import { resourceCategories } from "@/lib/content/resources";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "New post" };

export default function NewPostPage() {
  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title="New post"
        actions={
          <Link href="/admin/blog" className={btn("ghost")}>
            Back to posts
          </Link>
        }
      />
      <PostEditor
        siteUrl={site.url.endsWith("/") ? site.url.slice(0, -1) : site.url}
        categories={resourceCategories.map((c) => c.name)}
        post={{
          id: null,
          title: "",
          slug: "",
          excerpt: "",
          body: "",
          category: "Business Guides",
          tags: [],
          coverImage: "",
          authorName: "",
          featured: false,
          status: "DRAFT",
          publishedAt: "",
        }}
      />
    </>
  );
}
