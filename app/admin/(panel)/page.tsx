import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { blogPost } from "@/db/schema";
import { ImportWordPressButton } from "@/components/admin/ImportWordPressButton";
import { formatPostDate } from "@/lib/blog";
import { requireStaffPage } from "@/lib/session";

export default async function AdminPostsPage() {
  const me = await requireStaffPage();
  const posts = await db
    .select({ id: blogPost.id, title: blogPost.title, slug: blogPost.slug, status: blogPost.status, category: blogPost.category, publishedAt: blogPost.publishedAt, updatedAt: blogPost.updatedAt })
    .from(blogPost)
    .orderBy(desc(blogPost.updatedAt));
  const now = new Date();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-ink">Blog posts</h1>
        <div className="flex flex-wrap items-center gap-3">
          {me.role === "admin" && <ImportWordPressButton />}
          <Link href="/admin/posts/new" className="btn-primary">
            New post
          </Link>
        </div>
      </div>
      {posts.length === 0 ? (
        <div className="card mt-6 p-10 text-center text-muted">No posts yet. Write your first one.</div>
      ) : (
        <ul className="card mt-6 divide-y divide-line">
          {posts.map((p) => {
            const scheduled = p.status === "published" && p.publishedAt && p.publishedAt > now;
            return (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <Link href={`/admin/posts/${p.id}`} className="font-semibold text-ink hover:text-brand-700">
                    {p.title}
                  </Link>
                  <p className="text-xs text-muted">
                    {p.category} · {p.status === "published" ? (scheduled ? `Scheduled for ${formatPostDate(p.publishedAt)}` : `Published ${formatPostDate(p.publishedAt)}`) : `Draft, edited ${formatPostDate(p.updatedAt)}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.status === "published" ? (scheduled ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800") : "bg-slate-100 text-slate-700"}`}>
                    {p.status === "published" ? (scheduled ? "Scheduled" : "Published") : "Draft"}
                  </span>
                  {p.status === "published" && !scheduled && (
                    <Link href={`/blog/${p.slug}`} target="_blank" className="text-sm text-brand-700 hover:underline">
                      View ↗
                    </Link>
                  )}
                  <Link href={`/admin/posts/${p.id}`} className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-brand-500">
                    Edit
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
