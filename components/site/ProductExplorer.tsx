"use client";

import { useState } from "react";
import { products, sectors, type Sector } from "@/lib/content";
import { ProductCard } from "./ProductCard";

export function ProductExplorer({ dark = false }: { dark?: boolean }) {
  const [sector, setSector] = useState<Sector | "All">("All");
  const list = sector === "All" ? products : products.filter((p) => p.sector === sector);
  const tabs: (Sector | "All")[] = ["All", ...sectors];
  return (
    <div>
      <div role="group" aria-label="Filter products by sector" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {tabs.map((t) => {
          const active = t === sector;
          const count = t === "All" ? products.length : products.filter((p) => p.sector === t).length;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              onClick={() => setSector(t)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors ${
                active
                  ? "border-crown-600 bg-crown-600 text-white"
                  : dark
                    ? "border-white/20 text-white/80 hover:border-white/60 hover:text-white"
                    : "border-line text-ink hover:border-brand-500"
              }`}
            >
              {t} <span className={active ? "text-white/80" : dark ? "text-white/50" : "text-muted"}>({count})</span>
            </button>
          );
        })}
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {list.map((p, i) => (
          <ProductCard key={p.slug} product={p} size={i === 0 && sector === "All" ? "lg" : "md"} />
        ))}
      </div>
    </div>
  );
}
