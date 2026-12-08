import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { ServiceIllustration } from "@/components/site/ServiceIllustration";
import { getProduct, services } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services",
  description: "Web and app development, hosting and domains, digital skills training, AI solutions and digital marketing from MODE Digital Creations in Port Harcourt.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title={<>Build it, host it, <span className="text-gradient">grow it</span>, learn it</>}
        intro="The same team that builds our products can build, host and market yours, and train your people to run it."
      >
        <nav aria-label="Services on this page" className="mt-8 flex flex-wrap gap-2">
          {services.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/85 hover:border-white hover:text-white">
              {s.title}
            </a>
          ))}
        </nav>
      </PageHero>

      {services.map((s, i) => (
        <section key={s.slug} id={s.slug} className={`scroll-mt-24 py-16 lg:py-20 ${i % 2 ? "bg-paper" : ""}`}>
          <div className={`container-x grid items-center gap-10 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <div className="card flex items-center justify-center bg-white p-6 sm:p-10">
              <ServiceIllustration kind={s.illustration} className="h-auto w-full max-w-md" />
            </div>
            <div>
              <p className="eyebrow">Service {String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-3 text-3xl font-bold text-ink">{s.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">{s.body}</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {s.points.map((pt) => (
                  <li key={pt} className="flex gap-2 text-ink">
                    <Check className="mt-0.5 size-5 shrink-0 text-crown-600" aria-hidden /> {pt}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href={`/contact?topic=${s.slug}`} className="btn-blue">
                  Discuss your project
                </Link>
                {s.relatedProducts.map((slug) => {
                  const p = getProduct(slug);
                  return p ? (
                    <Link key={slug} href={`/products/${slug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
                      <Image src={p.image} alt="" width={48} height={30} className="rounded border border-line object-cover object-top" /> See {p.name}
                    </Link>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        </section>
      ))}

      <section className="container-x py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="mx-auto w-full max-w-md overflow-hidden rounded-3xl shadow-lg ring-1 ring-line">
            <Image
              src="/images/promos/modeschools-digital-ecosystem.webp"
              alt="Modeschools, one of the platforms we built: the modern school is a digital ecosystem, with student, fees, exams and lesson management."
              width={750}
              height={900}
              sizes="(min-width: 1024px) 28rem, 100vw"
              className="block h-auto w-full"
            />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-ink">How we work</h2>
            <ol className="mt-6 space-y-5">
              {[
                ["Listen", "A free call or visit to understand your goals, users and budget."],
                ["Plan", "A clear proposal with scope, timeline and fixed milestones."],
                ["Build", "Weekly demos so you see progress and can change direction early."],
                ["Launch and support", "We deploy, train your team and stay on hand afterwards."],
              ].map(([t, b], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-crown-600 font-bold text-white">{i + 1}</span>
                  <div>
                    <h3 className="font-semibold text-ink">{t}</h3>
                    <p className="text-muted">{b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
