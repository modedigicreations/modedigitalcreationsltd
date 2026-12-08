import type { Metadata } from "next";
import Image from "next/image";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/site/ContactForm";
import { PageHero } from "@/components/site/PageHero";
import { company, getProduct, services } from "@/lib/content";
import { TOPICS } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Contact us",
  description: `Talk to MODE Digital Creations about our products, a project, hosting, training or AI. Call ${company.phone} or send a message.`,
};

const serviceTopic: Record<string, (typeof TOPICS)[number]> = {
  "web-and-app-development": TOPICS[1],
  "hosting-and-domains": TOPICS[2],
  "digital-skills-training": TOPICS[3],
  "ai-and-digital-marketing": TOPICS[4],
  product: TOPICS[0],
};

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const sp = await searchParams;
  const topicKey = typeof sp.topic === "string" ? sp.topic : undefined;
  const product = typeof sp.product === "string" ? getProduct(sp.product) : undefined;
  const defaultTopic = topicKey && topicKey in serviceTopic ? serviceTopic[topicKey] : undefined;
  const defaultMessage = product ? `I'd like to know more about ${product.name}.` : undefined;

  return (
    <>
      <PageHero eyebrow="Contact" title={<>Let&apos;s build <span className="text-gradient">something great</span></>} intro="Questions about a product, a new project, hosting or training? Send us a message or reach us directly." />
      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1.2fr_1fr] lg:py-20">
        <div className="card p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-ink">Send us a message</h2>
          <p className="mt-1 mb-6 text-muted">We usually reply within one working day.</p>
          <ContactForm defaultTopic={defaultTopic} defaultMessage={defaultMessage} />
        </div>
        <div className="space-y-6">
          <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
            <Image src="/images/site/campaign-students.webp" alt="Two smiling secondary school students in uniform, from our Modeschools campaign" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          </div>
          <ul className="space-y-4">
            <Item icon={Phone} title="Call us">
              <a href={company.phoneHref} className="hover:underline">
                {company.phone}
              </a>
            </Item>
            <Item icon={MessageCircle} title="WhatsApp">
              <a href={company.whatsappHref} target="_blank" rel="noopener noreferrer" className="hover:underline">
                Chat with us on WhatsApp
              </a>
            </Item>
            <Item icon={Mail} title="Email">
              <a href={`mailto:${company.email}`} className="break-all hover:underline">
                {company.email}
              </a>
            </Item>
            <Item icon={MapPin} title="Visit">
              <a href={company.mapHref} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {company.address}
              </a>
            </Item>
            <Item icon={Clock} title="Hours">
              Monday to Friday, 8am to 5pm WAT. Product support is available 24/7.
            </Item>
          </ul>
          <div className="card bg-paper p-5">
            <p className="text-sm font-semibold text-ink">Looking for a service?</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {services.map((s) => (
                <li key={s.slug}>
                  <a href={`/services#${s.slug}`} className="inline-block rounded-full border border-line bg-white px-3 py-1.5 text-sm hover:border-brand-500">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

function Item({ icon: Icon, title, children }: { icon: React.ComponentType<{ className?: string }>; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
        <Icon className="size-5" aria-hidden />
      </span>
      <div>
        <p className="font-semibold text-ink">{title}</p>
        <div className="text-muted">{children}</div>
      </div>
    </li>
  );
}
