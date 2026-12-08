import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, ArrowUpRight, CheckCircle2, Headphones, Lightbulb, ShieldCheck, Users } from "lucide-react";
import { PostCard } from "@/components/blog/PostCard";
import { CtaBand } from "@/components/site/CtaBand";
import { NetworkCanvas } from "@/components/site/NetworkCanvas";
import { ProductExplorer } from "@/components/site/ProductExplorer";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ServiceIllustration } from "@/components/site/ServiceIllustration";
import { getPublishedPosts } from "@/lib/blog";
import { company, initiatives, products, services, stats, testimonials } from "@/lib/content";

export default async function HomePage() {
  await connection();
  const posts = (await getPublishedPosts()).slice(0, 3);
  const heroShots = products.filter((p) => ["modeschools", "medvitals", "mode-money"].includes(p.slug));

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 -z-10">
          <NetworkCanvas />
        </div>
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(11,92,194,0.45),transparent_60%)]" aria-hidden />
        <div className="container-x grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-28">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80">
              <span className="size-2 rounded-full bg-crown-500" aria-hidden /> Built in Port Harcourt for Nigeria and beyond
            </p>
            <h1 className="mt-6 text-4xl leading-[1.08] font-extrabold sm:text-5xl lg:text-6xl">
              The tech behind <span className="text-gradient">schools, hospitals, law firms</span> and growing businesses.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
              MODE Digital Creations builds {products.length} live digital products, delivers web, hosting and AI projects, and trains the
              next generation of Nigerian tech talent.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary">
                Explore our products <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/contact" className="btn-ghost-dark">
                Start a project
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-6 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="text-xs text-white/60">{s.label}</dt>
                  <dd className="font-display text-2xl font-bold text-white">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:mx-0" aria-hidden>
            <div className="relative aspect-[4/3]">
              {heroShots.map((p, i) => (
                <div
                  key={p.slug}
                  className={`absolute overflow-hidden rounded-xl border border-white/10 shadow-2xl shadow-black/50 ${
                    i === 0 ? "top-0 left-0 w-[78%]" : i === 1 ? "top-[22%] right-0 w-[62%]" : "bottom-0 left-[10%] w-[58%]"
                  }`}
                >
                  <div className="flex items-center gap-1 bg-navy-800 px-2 py-1.5">
                    <span className="size-1.5 rounded-full bg-crown-500" />
                    <span className="size-1.5 rounded-full bg-amber-400" />
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 truncate text-[10px] text-white/60">{p.domain}</span>
                  </div>
                  <Image src={p.image} alt="" width={1200} height={750} priority={i === 0} sizes="(min-width: 1024px) 30vw, 70vw" className="block h-auto w-full" />
                </div>
              ))}
            </div>
            <div className="animate-float absolute -bottom-6 -left-2 hidden w-56 rounded-2xl border border-white/10 bg-navy-900/85 p-4 backdrop-blur sm:block">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Lightbulb className="size-4 text-sky-brand" /> Innovation
              </div>
              <p className="mt-1 text-xs text-white/70">Practical products that solve everyday Nigerian problems.</p>
            </div>
            <div className="animate-float absolute -top-6 right-0 hidden w-52 rounded-2xl border border-white/10 bg-navy-900/85 p-4 backdrop-blur [animation-delay:1.5s] sm:block">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="size-4 text-crown-500" /> Secure by design
              </div>
              <p className="mt-1 text-xs text-white/70">Encryption, audit trails and isolated data in every product.</p>
            </div>
          </div>
        </div>
      </section>

      {/* WHO WE ARE */}
      <section className="container-x grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <div className="relative">
          <div className="relative aspect-square overflow-hidden rounded-3xl">
            <Image
              src="/images/site/campaign-student.webp"
              alt="A smiling secondary school student from our Modeschools campaign"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover object-top"
            />
          </div>
          <div className="absolute -right-3 -bottom-6 max-w-64 rounded-2xl bg-white p-5 shadow-xl ring-1 ring-line sm:-right-6">
            <p className="font-display text-3xl font-extrabold text-crown-600">{products.length}</p>
            <p className="text-sm text-muted">products used by students, schools, clinics, law firms and merchants</p>
          </div>
        </div>
        <div>
          <SectionHeading
            eyebrow="Who we are"
            title={<>An ICT company that builds, hosts and teaches</>}
            intro={company.description}
          />
          <ul className="mt-8 space-y-4">
            {[
              "We build and run our own products, so we know what it takes to keep software reliable.",
              "One team for design, development, hosting, AI and marketing.",
              "Training is part of our DNA: from coding clubs to staff workshops.",
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden />
                <span className="text-ink">{t}</span>
              </li>
            ))}
          </ul>
          <Link href="/about" className="btn-outline mt-8">
            Learn more about us
          </Link>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="relative bg-navy-950 py-20 lg:py-28" aria-labelledby="products-h">
        <div className="wave-top absolute inset-x-0 -top-px h-16 -translate-y-full bg-navy-950" aria-hidden />
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              id="products-h"
              dark
              eyebrow="Our products"
              title={<>One company, {products.length} products</>}
              intro="From the classroom to the clinic, the courtroom and the checkout counter: software we design, build and run ourselves."
            />
            <Link href="/products" className="btn-ghost-dark shrink-0 self-start lg:self-auto">
              View all products
            </Link>
          </div>
          <div className="mt-10">
            <ProductExplorer dark />
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="container-x py-20 lg:py-28" aria-labelledby="services-h">
        <SectionHeading
          id="services-h"
          align="center"
          eyebrow="What we do for you"
          title="Services for businesses, schools and organisations"
          intro="The skills behind our products, available for your project."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {services.map((s) => (
            <Link key={s.slug} href={`/services#${s.slug}`} className="group card flex flex-col overflow-hidden transition-shadow hover:shadow-xl hover:shadow-navy-950/5">
              <div className="bg-paper px-6 pt-6">
                <ServiceIllustration kind={s.illustration} className="mx-auto h-44 w-full max-w-sm" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-muted">{s.short}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 group-hover:gap-2">
                  Learn more <ArrowRight className="size-4 transition-all" aria-hidden />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* STATS BAND */}
      <section className="relative isolate overflow-hidden py-20">
        <Image src="/images/site/hands-team.webp" alt="" fill sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-navy-950/85" aria-hidden />
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:items-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Set the pace with a team that builds for Nigeria every day.
          </h2>
          <dl className="grid grid-cols-2 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="border-l-2 border-crown-500 pl-4">
                <dd className="font-display text-4xl font-extrabold text-white">{s.value}</dd>
                <dt className="mt-1 text-sm text-white/70">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* WHY MODE */}
      <section className="container-x grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <SectionHeading eyebrow="Why MODE" title="A partner that stays after launch day" />
          <div className="mt-8 space-y-6">
            {[
              { icon: Users, title: "Professional, disciplined team", body: "Experienced developers, designers and trainers with a quick response culture." },
              { icon: ShieldCheck, title: "Security and reliability first", body: "Our own products handle school fees, patient records and client money. We build yours the same way." },
              { icon: Headphones, title: "24/7 support", body: "Call, WhatsApp or email and a real person on our team will help." },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-muted">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Image src="/images/site/campaign-teacher.webp" alt="A smiling teacher giving an OK sign, from our Modeschools campaign" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-6 left-4 rounded-2xl bg-white p-4 shadow-xl ring-1 ring-line sm:left-8">
            <p className="text-sm font-semibold text-ink">Talk to us</p>
            <a href={company.phoneHref} className="text-lg font-bold text-brand-700 hover:underline">
              {company.phone}
            </a>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-paper py-20 lg:py-24" aria-labelledby="t-h">
        <div className="container-x">
          <SectionHeading id="t-h" eyebrow="Testimonials" title={<>What our clients say</>} />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="card flex flex-col p-6">
                <blockquote className="flex-1 text-ink">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white" aria-hidden>
                    {t.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{t.name}</span>
                    <span className="block text-xs text-muted">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* INITIATIVES */}
      <section className="container-x py-20" aria-labelledby="i-h">
        <SectionHeading id="i-h" eyebrow="More from MODE" title="Initiatives" intro="Programmes and brands that extend our work into business support, youth advocacy and skills." />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {initiatives.map((i) => (
            <a key={i.name} href={i.href} target="_blank" rel="noopener noreferrer" className="group card flex items-start gap-4 p-5 hover:border-brand-500">
              <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-paper">
                {i.logo ? (
                  <Image src={i.logo} alt={`${i.name} logo`} width={56} height={56} className="object-contain" />
                ) : (
                  <span className="font-display text-lg font-extrabold text-brand-700">{i.name.slice(0, 2)}</span>
                )}
              </span>
              <span>
                <span className="flex items-center gap-1 font-semibold text-ink">
                  {i.name} <ArrowUpRight className="size-4 text-muted group-hover:text-brand-600" aria-hidden />
                </span>
                <span className="mt-1 block text-sm text-muted">{i.description}</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* BLOG */}
      {posts.length > 0 && (
        <section className="border-t border-line py-20" aria-labelledby="b-h">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeading id="b-h" eyebrow="Latest from the blog" title="Insights, tips and news" />
              <Link href="/blog" className="btn-outline shrink-0 self-start sm:self-auto">
                Read the blog
              </Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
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
