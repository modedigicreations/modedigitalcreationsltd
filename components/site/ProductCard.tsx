import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/content";

/** Photo tile with the product name over a gradient, in the style of a showcase grid. */
export function ProductCard({ product, size = "md", priority = false }: { product: Product; size?: "md" | "lg"; priority?: boolean }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className={`group relative isolate flex overflow-hidden rounded-2xl bg-navy-900 shadow-lg shadow-navy-950/10 ring-1 ring-navy-950/5 ${size === "lg" ? "min-h-80" : "min-h-64"}`}
    >
      <Image
        src={product.image}
        alt={product.imageAlt ?? `${product.name} ${product.screenshot ? "website" : "logo"}`}
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        priority={priority}
        className={`-z-10 object-cover transition-transform duration-500 group-hover:scale-[1.04] ${product.screenshot ? "object-top" : ""}`}
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-navy-950 from-30% via-navy-950/90 via-55% to-navy-950/5" aria-hidden />
      <div className="mt-auto w-full p-5 sm:p-6">
        <p className="text-xs font-semibold tracking-wider text-sky-brand uppercase">{product.sector}</p>
        <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-white/80">{product.tagline}</p>
        <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy-900 transition-colors group-hover:bg-crown-600 group-hover:text-white">
          Learn more <ArrowRight className="size-4" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
