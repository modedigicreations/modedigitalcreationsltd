import "server-only";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { blogPost, type BlogPost } from "@/db/schema";
import type { EditablePost } from "@/components/admin/PostEditor";

/** Format a Date as the value of a <input type="datetime-local"> in Lagos time. */
export function toLocalInput(d: Date | null) {
  if (!d) return "";
  const lagos = new Date(d.getTime() + 60 * 60 * 1000); // WAT is UTC+1 all year
  return lagos.toISOString().slice(0, 16);
}

export function toEditable(p: BlogPost): EditablePost {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    category: p.category,
    authorName: p.authorName,
    excerpt: p.excerpt ?? "",
    metaTitle: p.metaTitle ?? "",
    metaDescription: p.metaDescription ?? "",
    featuredImage: p.featuredImage ?? "",
    status: p.status === "published" ? "published" : "draft",
    publishedAt: toLocalInput(p.publishedAt),
    content: p.content,
  };
}

export async function existingCategories() {
  const rows = await db.selectDistinct({ c: blogPost.category }).from(blogPost).orderBy(asc(blogPost.category));
  return rows.map((r) => r.c);
}

