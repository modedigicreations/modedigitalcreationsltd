"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X, ArrowUpRight, LogIn } from "lucide-react";
import { products, sectors, services } from "@/lib/content";

type MenuKey = "products" | "services" | "company" | null;

export function Header() {
  const pathname = usePathname();
  // Menus remember the path they were opened on, so navigating closes them without an effect.
  const [openAt, setOpenAt] = useState<{ key: MenuKey; path: string }>({ key: null, path: "" });
  const [mobileAt, setMobileAt] = useState<string | null>(null);
  const open = openAt.path === pathname ? openAt.key : null;
  const mobile = mobileAt === pathname;
  const setOpen = (k: MenuKey | ((cur: MenuKey) => MenuKey)) =>
    setOpenAt((cur) => ({ key: typeof k === "function" ? k(cur.path === pathname ? cur.key : null) : k, path: pathname }));
  const setMobile = (v: boolean | ((cur: boolean) => boolean)) =>
    setMobileAt((cur) => ((typeof v === "function" ? v(cur === pathname) : v) ? pathname : null));
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenAt({ key: null, path: "" });
        setMobileAt(null);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenAt({ key: null, path: "" });
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  const toggle = (k: MenuKey) => setOpen((cur) => (cur === k ? null : k));
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur transition-shadow ${scrolled ? "border-line shadow-sm" : "border-transparent"}`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="container-x flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Link href="/" className="flex shrink-0 items-center" aria-label="MODE Digital Creations home">
          <Image src="/images/logo.png" alt="MODE Digital Creations Limited" width={640} height={287} priority className="h-10 w-auto lg:h-11" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <NavButton label="Products" active={isActive("/products")} expanded={open === "products"} onClick={() => toggle("products")} />
          <NavButton label="Services" active={isActive("/services")} expanded={open === "services"} onClick={() => toggle("services")} />
          <NavButton
            label="Company"
            active={isActive("/about") || isActive("/team")}
            expanded={open === "company"}
            onClick={() => toggle("company")}
          />
          <NavLink href="/blog" active={isActive("/blog")}>
            Blog
          </NavLink>
          <NavLink href="/contact" active={isActive("/contact")}>
            Contact
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/login"
            className="hidden min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted hover:bg-paper hover:text-navy-900 lg:inline-flex"
          >
            <LogIn className="size-4" aria-hidden /> Staff login
          </Link>
          <Link href="/contact" className="btn-primary hidden sm:inline-flex">
            Let&apos;s talk
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full text-navy-900 hover:bg-paper lg:hidden"
            aria-label={mobile ? "Close menu" : "Open menu"}
            aria-expanded={mobile}
            aria-controls="mobile-menu"
            onClick={() => setMobile((v) => !v)}
          >
            {mobile ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {/* Desktop mega menus */}
      {open === "products" && (
        <div className="absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-xl lg:block">
          <div className="container-x grid grid-cols-4 gap-8 py-8">
            {sectors.map((sector) => (
              <div key={sector}>
                <p className="eyebrow mb-3">{sector}</p>
                <ul className="space-y-1">
                  {products
                    .filter((p) => p.sector === sector)
                    .map((p) => (
                      <li key={p.slug}>
                        <Link href={`/products/${p.slug}`} className="block rounded-lg px-3 py-2 hover:bg-paper">
                          <span className="block text-sm font-semibold text-ink">{p.name}</span>
                          <span className="block text-xs text-muted">{p.domain}</span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-line bg-paper">
            <div className="container-x flex items-center justify-between py-3 text-sm">
              <span className="text-muted">{products.length} products, one team.</span>
              <Link href="/products" className="font-semibold text-brand-700 hover:underline">
                See all products →
              </Link>
            </div>
          </div>
        </div>
      )}
      {open === "services" && (
        <div className="absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-xl lg:block">
          <div className="container-x grid grid-cols-4 gap-4 py-8">
            {services.map((s) => (
              <Link key={s.slug} href={`/services#${s.slug}`} className="rounded-xl p-4 hover:bg-paper">
                <span className="block font-display font-semibold text-ink">{s.title}</span>
                <span className="mt-1 block text-sm text-muted">{s.short}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      {open === "company" && (
        <div className="absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-xl lg:block">
          <div className="container-x grid grid-cols-3 gap-4 py-8">
            {[
              { href: "/about", title: "Who we are", body: "Our story, vision, mission and values." },
              { href: "/team", title: "Our team", body: "The people building MODE's products." },
              { href: "/about#initiatives", title: "Initiatives", body: "BIAB, DADACC and Modedigischool." },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="rounded-xl p-4 hover:bg-paper">
                <span className="block font-display font-semibold text-ink">{l.title}</span>
                <span className="mt-1 block text-sm text-muted">{l.body}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {mobile && (
        <div id="mobile-menu" className="fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-line bg-white lg:hidden">
          <nav aria-label="Mobile" className="container-x space-y-6 py-6">
            <MobileGroup title="Products">
              {products.map((p) => (
                <Link key={p.slug} href={`/products/${p.slug}`} className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-paper">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-xs text-muted">{p.domain}</span>
                </Link>
              ))}
            </MobileGroup>
            <MobileGroup title="Services">
              {services.map((s) => (
                <Link key={s.slug} href={`/services#${s.slug}`} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-paper">
                  {s.title}
                </Link>
              ))}
            </MobileGroup>
            <MobileGroup title="Company">
              {[
                ["/about", "Who we are"],
                ["/team", "Our team"],
                ["/blog", "Blog"],
                ["/contact", "Contact"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-paper">
                  {label}
                </Link>
              ))}
            </MobileGroup>
            <Link href="/contact" className="btn-primary w-full">
              Let&apos;s talk <ArrowUpRight className="size-4" />
            </Link>
            <Link href="/admin/login" className="btn-outline w-full">
              <LogIn className="size-4" aria-hidden /> Staff login
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function NavButton({ label, active, expanded, onClick }: { label: string; active: boolean; expanded: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`inline-flex min-h-11 items-center gap-1 rounded-full px-4 text-sm font-medium transition-colors hover:bg-paper ${active || expanded ? "text-brand-700" : "text-ink"}`}
    >
      {label}
      <ChevronDown className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden />
    </button>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-colors hover:bg-paper ${active ? "text-brand-700" : "text-ink"}`}
    >
      {children}
    </Link>
  );
}

function MobileGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-2 px-3">{title}</p>
      <div className="grid gap-0.5">{children}</div>
    </div>
  );
}
