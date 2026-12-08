import Image from "next/image";
import Link from "next/link";
import { formatPostDate, type PostSummary } from "@/lib/blog";

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="group card flex flex-col overflow-hidden transition-shadow hover:shadow-xl hover:shadow-navy-950/5">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-paper" tabIndex={-1} aria-hidden>
        {post.featuredImage ? (
          <Image
            src={post.featuredImage}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid-dots flex h-full items-center justify-center bg-navy-900">
            <Image src="/images/icon.png" alt="" width={72} height={72} />
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold tracking-wider text-crown-600 uppercase">{post.category}</p>
        <h3 className="mt-2 text-lg leading-snug font-bold text-ink">
          <Link href={`/blog/${post.slug}`} className="hover:text-brand-700">
            {post.title}
          </Link>
        </h3>
        {post.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted">{post.excerpt}</p>}
        <p className="mt-auto pt-4 text-xs text-muted">
          {formatPostDate(post.publishedAt)} · {post.readingMinutes} min read
        </p>
      </div>
    </article>
  );
}
