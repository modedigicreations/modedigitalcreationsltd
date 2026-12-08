import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Eye, HeartHandshake, Target } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { company, faqs, initiatives, products } from "@/lib/content";

export const metadata: Metadata = {
  title: "About us",
  description: "MODE Digital Creations Limited is a Port Harcourt ICT company building digital products, delivering web, hosting and AI services, and training tech talent.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Who we are"
        title={<>The only digital company <span className="text-gradient">you will ever need</span></>}
        intro={company.description}
      />

      <section className="container-x grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <SectionHeading eyebrow="How we work for you" title="Customer-centred from first call to long after launch" />
          <p className="mt-5 text-lg leading-relaxed text-muted">
            We put your needs first. Our team works to understand your requirements, offers tailored solutions and proactive support, and keeps
            communication clear from first consultation to project completion. Our goal is long-lasting relationships built on trust.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Today that same approach powers {products.length} of our own products, used by students, schools, hospitals, law firms, merchants and
            readers across Nigeria.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="relative col-span-2 overflow-hidden rounded-3xl shadow-lg ring-1 ring-line">
            <Image
              src="/images/promos/modeschools-modern-school.webp"
              alt="Modeschools campaign flyer: Built for the modern school, with fees, exams, parent communication, admissions, AI lesson planning and transport in one platform."
              width={1400}
              height={1074}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="block h-auto w-full"
            />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-2xl">
            <Image src="/images/site/campaign-students-square.webp" alt="Two smiling secondary school students in uniform, from our Modeschools campaign" fill sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-2xl">
            <Image src="/images/site/campaign-student.webp" alt="A smiling secondary school student from our Modeschools campaign" fill sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className="bg-navy-950 py-16 text-white lg:py-24">
        <div className="container-x grid gap-6 md:grid-cols-3">
          {[
            { icon: Eye, title: "Our vision", body: company.vision },
            { icon: Target, title: "Our mission", body: company.mission },
            { icon: HeartHandshake, title: "Our values", body: "Integrity, vigilance and helpfulness: simple, unchanging and essential to how we do business." },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-crown-600">
                <Icon className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-xl font-bold">{title}</h2>
              <p className="mt-2 leading-relaxed text-white/75">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-16 lg:py-24">
        <SectionHeading
          eyebrow="Corporate values"
          title="Ethics in everything we do"
          intro="Every action taken by MODE and its people must meet the highest ethical, moral and legal standards, so that customers, employees, shareholders and other stakeholders can be confident in us."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {company.values.map((v) => (
            <div key={v.title} className="card p-6">
              <h3 className="text-lg font-bold text-ink">{v.title}</h3>
              <p className="mt-2 text-muted">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="initiatives" className="scroll-mt-24 bg-paper py-16 lg:py-20">
        <div className="container-x">
          <SectionHeading eyebrow="More from MODE" title="Initiatives" />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {initiatives.map((i) => (
              <a key={i.name} href={i.href} target="_blank" rel="noopener noreferrer" className="group card p-6 hover:border-brand-500">
                {i.logo && <Image src={i.logo} alt={`${i.name} logo`} width={64} height={64} className="mb-4 size-16 object-contain" />}
                <span className="flex items-center gap-1 text-lg font-bold text-ink">
                  {i.name} <ArrowUpRight className="size-4 text-muted group-hover:text-brand-600" aria-hidden />
                </span>
                <span className="mt-2 block text-muted">{i.description}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="faqs" className="container-x scroll-mt-24 py-16 lg:py-20">
        <SectionHeading eyebrow="FAQs" title="Frequently asked questions" />
        <div className="mt-8 max-w-3xl divide-y divide-line rounded-2xl border border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                {f.q}
                <span className="text-xl text-brand-600 transition-transform group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="mt-3 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-muted">
          Still have a question?{" "}
          <Link href="/contact" className="font-semibold text-brand-700 hover:underline">
            Contact us
          </Link>
          .
        </p>
      </section>
      <CtaBand />
    </>
  );
}
