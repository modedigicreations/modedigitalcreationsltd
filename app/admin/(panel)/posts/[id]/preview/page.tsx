import { eq } from "drizzle-orm";
import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { blogPost } from "@/db/schema";
import { formatPostDate } from "@/lib/blog";
import { renderPostHtml } from "@/lib/render-post";
import { requireStaffPage } from "@/lib/session";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function PreviewPage({ params }: PageProps<"/admin/posts/[id]/preview">) {
  await requireStaffPage();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [post] = await db.select().from(blogPost).where(eq(blogPost.id, id)).limit(1);
  if (!post) notFound();
  return (
    <article className="card overflow-hidden">
      <p className="bg-amber-100 px-4 py-2 text-sm text-amber-900">Preview of the saved version{post.status === "draft" ? " (draft, not public)" : ""}.</p>
      <header className="bg-navy-950 px-6 py-10 text-white">
        <p className="text-sm text-sky-brand">{post.category}</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{post.title}</h1>
        <p className="mt-3 text-sm text-white/70">
          By {post.authorName} · {formatPostDate(post.publishedAt ?? post.updatedAt)} · {post.readingMinutes} min read
        </p>
      </header>
      {post.featuredImage && (
        <div className="relative aspect-[16/9]">
          <Image src={post.featuredImage} alt="" fill sizes="1024px" className="object-cover" />
        </div>
      )}
      <div className="article mx-auto max-w-3xl px-6 py-10" dangerouslySetInnerHTML={{ __html: renderPostHtml(post.content) }} />
    </article>
  );
}
