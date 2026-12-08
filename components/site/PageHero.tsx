import { NetworkCanvas } from "./NetworkCanvas";

/** Dark page header used on inner pages. */
export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div className="absolute inset-0 opacity-70">
        <NetworkCanvas />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950/40 via-navy-950/30 to-navy-950" aria-hidden />
      <div className="container-x relative py-16 sm:py-20 lg:py-24">
        <p className="eyebrow text-sky-brand">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl text-4xl font-extrabold sm:text-5xl lg:text-6xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
