import Image from "next/image";
import Link from "next/link";
import { company } from "@/lib/content";

export function CtaBand() {
  return (
    <section className="container-x py-16 sm:py-20">
      <div className="relative isolate overflow-hidden rounded-3xl bg-navy-900 px-6 py-12 sm:px-12 sm:py-16">
        <Image src="/images/site/handshake.webp" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-900/90 to-brand-700/60" aria-hidden />
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Have a project in mind?</h2>
          <p className="mt-4 text-lg text-white/75">
            Tell us what you want to build, host, automate or learn. We&apos;ll reply within one working day with next steps.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-primary">
              Start a conversation
            </Link>
            <a href={company.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark">
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
