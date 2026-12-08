import { connection } from "next/server";
import { getPublishedPosts } from "@/lib/blog";
import { siteUrl } from "@/lib/site-url";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  await connection();
  const base = siteUrl();
  const posts = (await getPublishedPosts()).slice(0, 30);
  const items = posts
    .map(
      (p) => `<item><title>${esc(p.title)}</title><link>${base}/blog/${p.slug}</link><guid>${base}/blog/${p.slug}</guid>${
        p.publishedAt ? `<pubDate>${p.publishedAt.toUTCString()}</pubDate>` : ""
      }<category>${esc(p.category)}</category>${p.excerpt ? `<description>${esc(p.excerpt)}</description>` : ""}</item>`,
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>MODE Digital Creations blog</title><link>${base}/blog</link><description>Insights, tips and news from MODE Digital Creations.</description><language>en-ng</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=600" } });
}
