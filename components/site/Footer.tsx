import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { company, products, services } from "@/lib/content";
import { NewsletterForm } from "./NewsletterForm";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-white/80">
      <div className="grid-dots pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="container-x relative">
        <div className="grid gap-10 border-b border-white/10 py-14 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Join the <span className="text-gradient">MODE</span> community
            </h2>
            <p className="mt-3 max-w-xl text-white/70">
              Product launches, tech tips and training dates from our team. One email a month, no spam.
            </p>
          </div>
          <NewsletterForm source="footer" />
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-block" aria-label="MODE Digital Creations home">
              <Image src="/images/logo-white.png" alt="MODE Digital Creations Limited" width={640} height={287} className="h-12 w-auto" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">{company.tagline}</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-sky-brand" aria-hidden />
                <a href={company.mapHref} className="hover:text-white" target="_blank" rel="noopener noreferrer">
                  {company.address}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-sky-brand" aria-hidden />
                <a href={company.phoneHref} className="hover:text-white">
                  {company.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-sky-brand" aria-hidden />
                <a href={`mailto:${company.email}`} className="break-all hover:text-white">
                  {company.email}
                </a>
              </li>
            </ul>
          </div>
          <FooterCol title="Products">
            {products.slice(0, 7).map((p) => (
              <FooterLink key={p.slug} href={`/products/${p.slug}`}>
                {p.name}
              </FooterLink>
            ))}
            <FooterLink href="/products">All products →</FooterLink>
          </FooterCol>
          <FooterCol title="More products">
            {products.slice(7).map((p) => (
              <FooterLink key={p.slug} href={`/products/${p.slug}`}>
                {p.name}
              </FooterLink>
            ))}
          </FooterCol>
          <FooterCol title="Company">
            <FooterLink href="/about">Who we are</FooterLink>
            <FooterLink href="/team">Our team</FooterLink>
            {services.map((s) => (
              <FooterLink key={s.slug} href={`/services#${s.slug}`}>
                {s.title}
              </FooterLink>
            ))}
            <FooterLink href="/blog">Blog</FooterLink>
            <FooterLink href="/contact">Contact</FooterLink>
          </FooterCol>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {company.name} · {company.rc}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {company.social.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {s.label}
              </a>
            ))}
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-4 text-sm font-semibold tracking-wide text-white uppercase">{title}</h3>
      <ul className="space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="hover:text-white">
        {children}
      </Link>
    </li>
  );
}
