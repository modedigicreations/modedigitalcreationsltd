import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { PostCard } from "@/components/blog/PostCard";
import { CtaBand } from "@/components/site/CtaBand";
import { formatPostDate, getPublishedPost, getPublishedPosts } from "@/lib/blog";
import { renderPostHtml } from "@/lib/render-post";
import { siteUrl } from "@/lib/site-url";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: "Post not found" };
  const description = post.metaDescription || post.excerpt || undefined;
  return {
    title: post.metaTitle || post.title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.metaTitle || post.title,
      description,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [post.authorName],
      images: post.featuredImage ? [{ url: post.featuredImage }] : [{ url: "/images/og.png", width: 1200, height: 630 }],
    },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  await connection();
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();
  if (post.slug !== slug) permanentRedirect(`/blog/${post.slug}`);

  const html = renderPostHtml(post.content);
  const more = (await getPublishedPosts()).filter((p) => p.id !== post.id).slice(0, 3);
  const url = `${siteUrl()}/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription || post.excerpt || undefined,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Person", name: post.authorName },
    publisher: { "@type": "Organization", name: "MODE Digital Creations Limited", logo: { "@type": "ImageObject", url: `${siteUrl()}/images/logo.png` } },
    image: post.featuredImage ? `${siteUrl()}${post.featuredImage}` : undefined,
    mainEntityOfPage: url,
  };
  const share = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { label: "X", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article>
        <header className="bg-navy-950 text-white">
          <div className="container-x max-w-4xl py-14 sm:py-16">
            <nav aria-label="Breadcrumb" className="text-sm text-white/60">
              <Link href="/blog" className="hover:text-white">
                Blog
              </Link>{" "}
              /{" "}
              <Link href={`/blog?category=${encodeURIComponent(post.category)}`} className="text-sky-brand hover:underline">
                {post.category}
              </Link>
            </nav>
            <h1 className="mt-4 text-3xl leading-tight font-extrabold sm:text-5xl">{post.title}</h1>
            <p className="mt-5 text-sm text-white/70">
              By {post.authorName} · <time dateTime={post.publishedAt?.toISOString()}>{formatPostDate(post.publishedAt)}</time> · {post.readingMinutes} min read
            </p>
          </div>
        </header>
        {post.featuredImage && (
          <div className="container-x -mb-4 max-w-5xl">
            <div className="relative -mt-2 aspect-[16/9] overflow-hidden rounded-2xl shadow-xl sm:-mt-0">
              <Image src={post.featuredImage} alt="" fill priority sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
            </div>
          </div>
        )}
        <div className="container-x max-w-3xl py-12">
          <div className="article" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-line pt-6">
            <span className="text-sm font-semibold text-ink">Share:</span>
            {share.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-brand-500">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </article>
      {more.length > 0 && (
        <section className="border-t border-line bg-paper py-14">
          <div className="container-x">
            <h2 className="text-2xl font-bold text-ink">Keep reading</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
