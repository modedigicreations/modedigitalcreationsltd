import { PostEditor } from "@/components/admin/PostEditor";
import { existingCategories } from "@/lib/admin-posts";
import { requireStaffPage } from "@/lib/session";

export default async function NewPostPage() {
  const staff = await requireStaffPage();
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold text-ink">New post</h1>
      <PostEditor
        categories={await existingCategories()}
        initial={{
          id: null,
          title: "",
          slug: "",
          category: "News",
          authorName: staff.name,
          excerpt: "",
          metaTitle: "",
          metaDescription: "",
          featuredImage: "",
          status: "draft",
          publishedAt: "",
          content: { type: "doc", content: [{ type: "paragraph" }] },
        }}
      />
    </>
  );
}
