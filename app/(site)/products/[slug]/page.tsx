import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { ProductCard } from "@/components/site/ProductCard";
import { getProduct, products } from "@/lib/content";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  return {
    title: `${p.name}: ${p.tagline}`,
    description: p.summary,
    openGraph: { images: [{ url: p.image, width: 1200, height: 750, alt: p.name }] },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const related = products.filter((o) => o.sector === p.sector && o.slug !== p.slug).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: p.name,
    url: p.url,
    description: p.summary,
    applicationCategory: p.sector,
    publisher: { "@type": "Organization", name: "MODE Digital Creations Limited" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="grid-dots absolute inset-0 opacity-30" aria-hidden />
        <div className="container-x relative grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <nav aria-label="Breadcrumb" className="text-sm text-white/60">
              <Link href="/products" className="hover:text-white">
                Products
              </Link>{" "}
              / <span className="text-white/80">{p.sector}</span>
            </nav>
            <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">{p.name}</h1>
            <p className="mt-3 text-xl font-medium text-sky-brand">{p.tagline}</p>
            <p className="mt-5 text-lg leading-relaxed text-white/75">{p.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Visit {p.domain} <ArrowUpRight className="size-4" aria-hidden />
              </a>
              <Link href={`/contact?topic=product&product=${p.slug}`} className="btn-ghost-dark">
                Ask about {p.name}
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/50">
            <div className="flex items-center gap-1.5 bg-navy-800 px-3 py-2">
              <span className="size-2 rounded-full bg-crown-500" />
              <span className="size-2 rounded-full bg-amber-400" />
              <span className="size-2 rounded-full bg-emerald-400" />
              <span className="ml-3 truncate rounded bg-navy-900 px-3 py-0.5 text-xs text-white/60">{p.domain}</span>
            </div>
            <Image
              src={p.image}
              alt={p.imageAlt ?? (p.screenshot ? `${p.name} home page` : `${p.name} logo`)}
              width={1200}
              height={750}
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="block h-auto w-full"
            />
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1.3fr_1fr] lg:py-20">
        <div>
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">What you get</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {p.features.map((f) => (
              <li key={f} className="card flex gap-3 p-4">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-white" style={{ background: p.accent }}>
                  <Check className="size-4" aria-hidden />
                </span>
                <span className="text-ink">{f}</span>
              </li>
            ))}
          </ul>
        </div>
        <aside className="card h-fit bg-paper p-6">
          <h2 className="text-lg font-bold text-ink">Who it&apos;s for</h2>
          <p className="mt-2 text-muted">{p.audience}</p>
          <h2 className="mt-6 text-lg font-bold text-ink">Website</h2>
          <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline">
            {p.domain} <ArrowUpRight className="size-4" aria-hidden />
          </a>
          <h2 className="mt-6 text-lg font-bold text-ink">Need a demo or custom version?</h2>
          <p className="mt-2 text-muted">Our team can walk you through {p.name} or adapt it for your organisation.</p>
          <Link href={`/contact?topic=product&product=${p.slug}`} className="btn-blue mt-4 w-full">
            Contact our team
          </Link>
        </aside>
      </section>

      {p.gallery && p.gallery.length > 0 && (
        <section className="border-t border-line py-16">
          <div className="container-x">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">From our campaigns</h2>
            <p className="mt-2 text-muted">See how we talk about {p.name} to the people it serves.</p>
            <div className={`mt-8 grid items-start gap-6 ${p.gallery.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : "max-w-md"}`}>
              {p.gallery.map((g) => (
                <a key={g.src} href={g.src} target="_blank" rel="noopener" className="block overflow-hidden rounded-2xl shadow-lg ring-1 ring-line transition-transform hover:-translate-y-1">
                  <Image src={g.src} alt={g.alt} width={g.width} height={g.height} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="block h-auto w-full" />
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="border-t border-line bg-paper py-16">
          <div className="container-x">
            <h2 className="text-2xl font-bold text-ink">More in {p.sector}</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <ProductCard key={r.slug} product={r} />
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
