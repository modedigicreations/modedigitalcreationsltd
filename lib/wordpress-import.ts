import "server-only";
/**
 * Copies published posts (text and images) from the old WordPress site into the blog.
 * Used by `bun run import:wordpress` and by the admin "Import from the old website" button.
 * Safe to re-run: posts whose old slug is already imported are skipped.
 */
import { generateJSON } from "@tiptap/html/server";
import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { blogPost, media } from "@/db/schema";
import { processUpload, sniffImage } from "@/lib/image-processing";
import { docText, makeExcerpt, readingMinutes, sanitizeArticleHtml, slugify } from "@/lib/post-content";
import { tiptapExtensions } from "@/lib/tiptap-extensions";

export const DEFAULT_WP_URL = "https://modedigitalcreations.ng";
let WP = DEFAULT_WP_URL;
let WP_HOST = new URL(WP).hostname;

type WpPost = {
  id: number;
  date_gmt: string;
  slug: string;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
  featured_media: number;
};

const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&#8216;|&lsquo;/g, "‘")
    .replace(/&#8220;|&ldquo;/g, "“")
    .replace(/&#8221;|&rdquo;/g, "”")
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8212;|&mdash;/g, "—")
    .replace(/&#8230;|&hellip;/g, "…")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${WP}${path}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** Download an image from the old site and store it re-encoded; returns the new /media URL. */
async function importImage(url: string, name: string): Promise<string | null> {
  try {
    const u = new URL(url, WP);
    if (u.hostname !== WP_HOST && u.hostname !== `www.${WP_HOST}`) return null; // only the old site's own uploads
    const res = await fetch(u, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 15 * 1024 * 1024 || !sniffImage(buf)) return null;
    const p = await processUpload(buf);
    const [row] = await db
      .insert(media)
      .values({ fileName: name.slice(0, 200), mimeType: p.mimeType, width: p.width, height: p.height, bytes: p.data.length, data: p.data })
      .returning({ id: media.id });
    return `/media/${row.id}.webp`;
  } catch (e) {
    console.warn(`  image skipped (${url}):`, e instanceof Error ? e.message : e);
    return null;
  }
}

export async function importWordPressPosts(source = process.env.WP_URL || DEFAULT_WP_URL, log: (line: string) => void = console.log) {
  WP = source.replace(/\/+$/, "");
  WP_HOST = new URL(WP).hostname;
  const posts = await getJson<WpPost[]>("/wp-json/wp/v2/posts?per_page=100&status=publish");
  log(`Found ${posts.length} posts on ${WP}.`);
  let imported = 0;
  for (const wp of posts) {
    const title = decode(wp.title.rendered);
    const exists = await db
      .select({ id: blogPost.id })
      .from(blogPost)
      .where(or(eq(blogPost.legacySlug, wp.slug), eq(blogPost.slug, slugify(title))))
      .limit(1);
    if (exists.length) {
      log(`- skip (already imported): ${title}`);
      continue;
    }

    let featuredImage: string | null = null;
    let featuredSrc = "";
    if (wp.featured_media) {
      try {
        const m = await getJson<{ source_url: string }>(`/wp-json/wp/v2/media/${wp.featured_media}?_fields=source_url`);
        featuredSrc = m.source_url;
        featuredImage = await importImage(m.source_url, `${wp.slug}-featured`);
      } catch (e) {
        console.warn("  featured image skipped:", e instanceof Error ? e.message : e);
      }
    }

    // Page-builder (Elementor) wrappers carry no content; drop them so the clean-ups below see the real first element.
    let html = wp.content.rendered
      .replace(/&nbsp;|\u200b|\u200c|\u200d|\ufeff/g, (c) => (c === "&nbsp;" ? " " : ""))
      .replace(/<\/?(div|section|span)[^>]*>/gi, "");
    // Inline copies of the featured image (any size variant) would show the same picture twice.
    const base = featuredSrc.replace(/^.*\//, "").replace(/(-scaled|-\d+x\d+)*\.\w+$/, "");
    if (base) html = html.replace(new RegExp(`<img[^>]+${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^>]*>`, "gi"), "");
    html = html.replace(/<(strong|b|em)>\s*<\/\1>/gi, "").replace(/<p[^>]*>\s*<\/p>/gi, "").trim();
    // Paragraphs that are entirely bold were used as headings on the old site; make them real headings.
    html = html.replace(/<p[^>]*>\s*<(strong|b)>([^<]{3,120})<\/\1>\s*<\/p>/gi, "<h2>$2</h2>");
    // Drop a leading heading that just repeats the title (common in the old posts).
    const norm = (t: string) => decode(t).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    html = html.replace(/^\s*<h[1-3][^>]*>(.*?)<\/h[1-3]>/is, (m, inner) => (norm(inner) === norm(title) ? "" : m));
    html = html.replace(/<h1(\s|>)/gi, "<h2$1").replace(/<\/h1>/gi, "</h2>");
    html = html.replace(/<figure[^>]*>|<\/figure>|<figcaption[^>]*>.*?<\/figcaption>/gis, "");

    // Re-host inline images from the old site; others are dropped by the sanitiser.
    const srcs = [...html.matchAll(/<img[^>]+src="([^"]+)"/gi)].map((m) => m[1]);
    for (const src of new Set(srcs)) {
      const local = await importImage(src, `${wp.slug}-inline`);
      html = local ? html.split(src).join(local) : html.replace(new RegExp(`<img[^>]+src="${src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`, "g"), "");
    }
    html = html.replace(/\s(srcset|sizes|class|id|loading|decoding|width|height)="[^"]*"/gi, "");

    const clean = sanitizeArticleHtml(html);
    const doc = generateJSON(clean, tiptapExtensions);
    const text = docText(doc);

    const publishedAt = new Date(`${wp.date_gmt}Z`);
    await db.insert(blogPost).values({
      title,
      slug: slugify(title),
      legacySlug: wp.slug,
      category: "Business tips",
      authorName: "MODE Editorial",
      excerpt: makeExcerpt(text),
      content: doc,
      featuredImage,
      status: "published",
      publishedAt,
      readingMinutes: readingMinutes(text),
      createdAt: publishedAt,
      updatedAt: publishedAt,
    });
    imported++;
    log(`+ imported: ${title}`);
  }
  log(`Done. ${imported} new post(s).`);
  return { found: posts.length, imported };
}
