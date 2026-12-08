"use server";

import { and, eq, ne, or } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/db";
import { blogPost, media } from "@/db/schema";
import { BLOG_TAG } from "@/lib/blog";
import { MAX_UPLOAD_BYTES, processUpload, sniffImage } from "@/lib/image-processing";
import { docText, makeExcerpt, readingMinutes } from "@/lib/post-content";
import { postInputSchema } from "@/lib/post-input";
import { AuthError, requireStaff } from "@/lib/session";

type Result<T = undefined> = { ok: true; data?: T; message?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };

function fail(e: unknown, fallback: string): { ok: false; error: string } {
  if (e instanceof AuthError) return { ok: false, error: e.message };
  console.error(fallback, e);
  return { ok: false, error: fallback };
}

function refreshBlog(slugs: (string | null | undefined)[]) {
  updateTag(BLOG_TAG);
  revalidatePath("/");
  revalidatePath("/blog");
  for (const s of slugs) if (s) revalidatePath(`/blog/${s}`);
  revalidatePath("/admin");
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Create (no id) or update a post. Takes the editor's fields as a plain object. */
export async function savePostAction(id: string | null, raw: Record<string, string>): Promise<Result<{ id: string; slug: string }>> {
  try {
    const staff = await requireStaff();
    if (id && !UUID.test(id)) return { ok: false, error: "Post not found." };
    const parsed = postInputSchema.safeParse(raw);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
      return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
    }
    const d = parsed.data;
    const text = docText(d.content);
    if (d.status === "published" && text.length < 20) {
      return { ok: false, error: "Write a little more before publishing.", fieldErrors: { content: "The post body is empty." } };
    }

    // Slug must not clash with another post's slug or old WordPress slug.
    const clash = await db
      .select({ id: blogPost.id })
      .from(blogPost)
      .where(and(or(eq(blogPost.slug, d.slug), eq(blogPost.legacySlug, d.slug)), id ? ne(blogPost.id, id) : undefined))
      .limit(1);
    if (clash.length) return { ok: false, error: "That URL is already used by another post.", fieldErrors: { slug: "Already in use. Try another." } };

    const existing = id ? (await db.select().from(blogPost).where(eq(blogPost.id, id)).limit(1))[0] : undefined;
    if (id && !existing) return { ok: false, error: "Post not found." };

    let publishedAt: Date | null = existing?.publishedAt ?? null;
    if (d.publishedAt) {
      // The editor sends wall-clock Lagos time (WAT, UTC+1, no daylight saving).
      const when = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(d.publishedAt) ? new Date(`${d.publishedAt}:00+01:00`) : new Date(NaN);
      if (Number.isNaN(when.getTime())) return { ok: false, error: "Invalid publish date.", fieldErrors: { publishedAt: "Invalid date." } };
      publishedAt = when;
    }
    if (d.status === "published" && !publishedAt) publishedAt = new Date();

    const values = {
      title: d.title,
      slug: d.slug,
      category: d.category,
      authorName: d.authorName,
      excerpt: d.excerpt || makeExcerpt(text),
      metaTitle: d.metaTitle || null,
      metaDescription: d.metaDescription || null,
      featuredImage: d.featuredImage || null,
      status: d.status,
      publishedAt,
      content: d.content,
      readingMinutes: readingMinutes(text),
      updatedAt: new Date(),
    };

    let saved: { id: string; slug: string };
    if (existing) {
      [saved] = await db.update(blogPost).set(values).where(eq(blogPost.id, existing.id)).returning({ id: blogPost.id, slug: blogPost.slug });
    } else {
      [saved] = await db
        .insert(blogPost)
        .values({ ...values, authorId: staff.id })
        .returning({ id: blogPost.id, slug: blogPost.slug });
    }
    refreshBlog([existing?.slug, saved.slug]);
    return { ok: true, data: saved, message: d.status === "published" ? "Published." : "Draft saved." };
  } catch (e) {
    return fail(e, "Could not save the post.");
  }
}

export async function deletePostAction(id: string): Promise<Result> {
  try {
    await requireStaff();
    if (!UUID.test(id)) return { ok: false, error: "Post not found." };
    const [gone] = await db.delete(blogPost).where(eq(blogPost.id, id)).returning({ slug: blogPost.slug });
    if (!gone) return { ok: false, error: "Post not found." };
    refreshBlog([gone.slug]);
    return { ok: true, message: "Post deleted." };
  } catch (e) {
    return fail(e, "Could not delete the post.");
  }
}

export async function uploadImageAction(formData: FormData): Promise<Result<{ url: string; width: number; height: number }>> {
  try {
    const staff = await requireStaff();
    const file = formData.get("file");
    if (!(file instanceof File)) return { ok: false, error: "Choose an image to upload." };
    if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: "Images must be 5 MB or smaller." };
    const buf = Buffer.from(await file.arrayBuffer());
    if (!sniffImage(buf)) return { ok: false, error: "Upload a JPEG, PNG, WebP or GIF image." };
    let processed;
    try {
      processed = await processUpload(buf);
    } catch {
      return { ok: false, error: "That image could not be read. Try saving it again as JPEG or PNG." };
    }
    const [row] = await db
      .insert(media)
      .values({
        fileName: file.name.slice(0, 200) || "image",
        mimeType: processed.mimeType,
        width: processed.width,
        height: processed.height,
        bytes: processed.data.length,
        data: processed.data,
        uploadedBy: staff.id,
      })
      .returning({ id: media.id });
    return { ok: true, data: { url: `/media/${row.id}.webp`, width: processed.width, height: processed.height } };
  } catch (e) {
    return fail(e, "Upload failed.");
  }
}

/** Convert an uploaded .docx into TipTap JSON so editors can paste in work from Word. */
export async function importDocxAction(formData: FormData): Promise<Result<{ doc: unknown; title?: string }>> {
  try {
    await requireStaff();
    const file = formData.get("file");
    if (!(file instanceof File)) return { ok: false, error: "Choose a .docx file." };
    if (file.size > 10 * 1024 * 1024) return { ok: false, error: "Word files must be 10 MB or smaller." };
    const buf = Buffer.from(await file.arrayBuffer());
    if (!(buf[0] === 0x50 && buf[1] === 0x4b)) return { ok: false, error: "That isn't a .docx file." };
    const mammoth = (await import("mammoth")).default;
    // Images inside Word documents are dropped; upload them separately so they're re-encoded safely.
    const { value } = await mammoth.convertToHtml({ buffer: buf }, { convertImage: mammoth.images.imgElement(async () => ({ src: "" })) });
    const { generateJSON } = await import("@tiptap/html/server");
    const { tiptapExtensions } = await import("@/lib/tiptap-extensions");
    const { sanitizeArticleHtml } = await import("@/lib/post-content");
    let html = sanitizeArticleHtml(value).replace(/<h1>/g, "<h2>").replace(/<\/h1>/g, "</h2>");
    let title: string | undefined;
    const first = /^<h2>(.*?)<\/h2>/.exec(html);
    if (first) {
      title = first[1].replace(/<[^>]+>/g, "").trim() || undefined;
      html = html.slice(first[0].length);
    }
    return { ok: true, data: { doc: generateJSON(html, tiptapExtensions), title } };
  } catch (e) {
    return fail(e, "Could not read that Word file.");
  }
}

let importRunning = false;

/** Admin only: copy the posts from the old WordPress site. Skips posts already imported. */
export async function importWordPressAction(): Promise<Result<{ imported: number; found: number }>> {
  try {
    await requireStaff("admin");
    if (importRunning) return { ok: false, error: "An import is already running. Give it a minute." };
    importRunning = true;
    try {
      const { importWordPressPosts } = await import("@/lib/wordpress-import");
      const r = await importWordPressPosts(undefined, (line) => console.log(`[wp-import] ${line}`));
      refreshBlog([]);
      return {
        ok: true,
        data: r,
        message: r.imported ? `Imported ${r.imported} of ${r.found} posts from the old website.` : `Nothing new to import (${r.found} posts found, all already here).`,
      };
    } finally {
      importRunning = false;
    }
  } catch (e) {
    return fail(e, "Could not reach the old website. Check it is still online and try again.");
  }
}
