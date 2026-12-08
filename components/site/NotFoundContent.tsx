import Link from "next/link";

export function NotFoundContent() {
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-4xl font-extrabold text-ink">We couldn&apos;t find that page</h1>
      <p className="mt-3 max-w-md text-muted">It may have moved when we redesigned the site. Try one of these instead.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          Home
        </Link>
        <Link href="/products" className="btn-outline">
          Products
        </Link>
        <Link href="/blog" className="btn-outline">
          Blog
        </Link>
      </div>
    </section>
  );
}
