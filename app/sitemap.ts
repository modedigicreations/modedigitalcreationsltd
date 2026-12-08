import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/blog";
import { products } from "@/lib/content";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const posts = await getPublishedPosts();
  const pages = ["", "/products", "/services", "/about", "/team", "/blog", "/contact", "/privacy"].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  return [
    ...pages,
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.publishedAt ?? undefined, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
