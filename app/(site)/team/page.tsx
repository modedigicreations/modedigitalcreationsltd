import type { Metadata } from "next";
import Image from "next/image";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { connection } from "next/server";
import { getPublishedTeam } from "@/lib/team";

export const metadata: Metadata = {
  title: "Our team",
  description: "Meet the leadership, developers and designers at MODE Digital Creations Limited.",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

export default async function TeamPage() {
  await connection();
  const team = await getPublishedTeam();
  return (
    <>
      <PageHero
        eyebrow="Meet the team"
        title={<>People who turn <span className="text-gradient">ideas into reality</span></>}
        intro="Quality, skills and passion: a disciplined team of builders, trainers and problem-solvers."
      />
      <section className="container-x py-16 lg:py-20">
        {team.length === 0 && <p className="text-center text-muted">Team profiles are being updated. Please check back soon.</p>}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((m) => (
            <article key={m.id} className="card overflow-hidden">
              <div className="relative aspect-[4/3] bg-gradient-to-br from-navy-900 to-brand-700">
                {m.photo ? (
                  <Image src={m.photo} alt={`Portrait of ${m.name}`} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover object-top" />
                ) : (
                  <div className="grid-dots flex h-full items-center justify-center">
                    <span className="flex size-24 items-center justify-center rounded-full bg-white/10 font-display text-3xl font-bold text-white ring-2 ring-white/30" aria-hidden>
                      {initials(m.name)}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold tracking-wider text-crown-600 uppercase">{m.role}</p>
                <h2 className="mt-1 text-xl font-bold text-ink">{m.name}</h2>
                {m.bio && <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted">{m.bio}</p>}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="relative isolate overflow-hidden py-20">
        <Image src="/images/site/hands-team.webp" alt="" fill sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-navy-950/85" aria-hidden />
        <div className="container-x grid gap-6 md:grid-cols-3">
          {[
            ["Quality", "Meticulous attention to detail and a commitment to continuous improvement in everything we deliver."],
            ["Skills", "Technical expertise and creative problem-solving that let us tackle complex challenges."],
            ["Passion", "We are genuinely excited about the work we do and the impact we can make."],
          ].map(([t, b]) => (
            <div key={t} className="rounded-2xl border border-white/10 bg-white/5 p-6 text-white backdrop-blur">
              <h2 className="text-xl font-bold">{t}</h2>
              <p className="mt-2 text-white/75">{b}</p>
            </div>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
