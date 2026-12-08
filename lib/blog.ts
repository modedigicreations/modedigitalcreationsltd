import "server-only";
import { and, desc, eq, lte, or } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { db } from "@/db";
import { blogPost } from "@/db/schema";

export const BLOG_TAG = "blog-posts";

export type PostSummary = {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
  featuredImage: string | null;
  authorName: string;
  publishedAt: Date | null;
  readingMinutes: number;
};

const summaryCols = {
  id: blogPost.id,
  title: blogPost.title,
  slug: blogPost.slug,
  category: blogPost.category,
  excerpt: blogPost.excerpt,
  featuredImage: blogPost.featuredImage,
  authorName: blogPost.authorName,
  publishedAt: blogPost.publishedAt,
  readingMinutes: blogPost.readingMinutes,
};

const isLive = () => and(eq(blogPost.status, "published"), lte(blogPost.publishedAt, new Date()));

// unstable_cache serialises results as JSON, so dates come back as strings.
function reviveDates<T extends { publishedAt: Date | string | null }>(p: T): T {
  return { ...p, publishedAt: p.publishedAt ? new Date(p.publishedAt) : null };
}

const cachedPublished = unstable_cache(
  async () => db.select(summaryCols).from(blogPost).where(isLive()).orderBy(desc(blogPost.publishedAt)).limit(500),
  ["published-posts-v1"],
  { tags: [BLOG_TAG], revalidate: 600 },
);

/** Published posts, newest first. Returns [] if the database is unreachable so pages still render. */
export async function getPublishedPosts(): Promise<PostSummary[]> {
  try {
    return (await cachedPublished()).map(reviveDates);
  } catch (e) {
    console.error("getPublishedPosts failed", e instanceof Error ? e.message : e);
    return [];
  }
}

const cachedBySlug = unstable_cache(
  async (slug: string) => {
    const rows = await db
      .select()
      .from(blogPost)
      .where(and(isLive(), or(eq(blogPost.slug, slug), eq(blogPost.legacySlug, slug))))
      .limit(1);
    return rows[0] ?? null;
  },
  ["post-by-slug-v1"],
  { tags: [BLOG_TAG], revalidate: 600 },
);

export async function getPublishedPost(slug: string) {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const row = await cachedBySlug(slug);
  if (!row) return null;
  return {
    ...row,
    publishedAt: row.publishedAt ? new Date(row.publishedAt) : null,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  };
}

export function formatPostDate(d: Date | null) {
  if (!d) return "";
  return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).format(d);
}
