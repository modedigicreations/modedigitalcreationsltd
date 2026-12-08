import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { PostEditor } from "@/components/admin/PostEditor";
import { db } from "@/db";
import { blogPost } from "@/db/schema";
import { existingCategories, toEditable } from "@/lib/admin-posts";
import { requireStaffPage } from "@/lib/session";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditPostPage({ params, searchParams }: PageProps<"/admin/posts/[id]">) {
  await requireStaffPage();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [post] = await db.select().from(blogPost).where(eq(blogPost.id, id)).limit(1);
  if (!post) notFound();
  const saved = (await searchParams).saved;
  const initialNotice = saved === "published" ? "Published." : saved === "draft" ? "Draft saved." : undefined;
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold text-ink">Edit post</h1>
      <PostEditor key={post.id} initial={toEditable(post)} initialNotice={initialNotice} categories={await existingCategories()} />
    </>
  );
}
