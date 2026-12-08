import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PostCard } from "@/components/blog/PostCard";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { PageHero } from "@/components/site/PageHero";
import { getPublishedPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "Insights, tips and news from MODE Digital Creations on digital skills, web development, hosting, AI and running a business online.",
};

const PER_PAGE = 9;

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  await connection();
  const sp = await searchParams;
  const all = await getPublishedPosts();
  const categories = [...new Set(all.map((p) => p.category))].sort();
  const category = typeof sp.category === "string" && categories.includes(sp.category) ? sp.category : undefined;
  const filtered = category ? all.filter((p) => p.category === category) : all;
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const list = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (p: number, c = category) => {
    const q = new URLSearchParams();
    if (c) q.set("category", c);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return s ? `/blog?${s}` : "/blog";
  };

  return (
    <>
      <PageHero eyebrow="Blog" title={<>Insights, tips <span className="text-gradient">and news</span></>} intro="Practical guides on digital skills, web development, hosting, AI and growing a business online, plus news from our products." />
      <section className="container-x py-14 lg:py-16">
        {categories.length > 1 && (
          <nav aria-label="Blog categories" className="-mx-4 mb-10 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            <CatLink href={href(1, undefined)} active={!category}>
              All
            </CatLink>
            {categories.map((c) => (
              <CatLink key={c} href={href(1, c)} active={c === category}>
                {c}
              </CatLink>
            ))}
          </nav>
        )}
        {list.length === 0 ? (
          <div className="card p-10 text-center">
            <h2 className="text-xl font-bold text-ink">No posts yet</h2>
            <p className="mt-2 text-muted">Our first articles are on the way. Subscribe below to hear when they&apos;re published.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        )}
        {pages > 1 && (
          <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
            {page > 1 && (
              <Link href={href(page - 1)} className="btn-outline">
                ← Newer
              </Link>
            )}
            <span className="px-3 text-sm text-muted">
              Page {page} of {pages}
            </span>
            {page < pages && (
              <Link href={href(page + 1)} className="btn-outline">
                Older →
              </Link>
            )}
          </nav>
        )}
      </section>
      <section className="border-t border-line bg-paper py-14">
        <div className="container-x grid gap-6 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-2xl font-bold text-ink">Get new posts by email</h2>
            <p className="mt-2 text-muted">One email a month with our best articles and product news.</p>
          </div>
          <NewsletterForm source="blog" dark={false} />
        </div>
      </section>
    </>
  );
}

function CatLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold ${active ? "border-crown-600 bg-crown-600 text-white" : "border-line text-ink hover:border-brand-500"}`}
    >
      {children}
    </Link>
  );
}
