import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { company } from "@/lib/content";

export const metadata: Metadata = { title: "Privacy policy", description: "How MODE Digital Creations Limited handles personal data on this website." };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy policy" intro="How we handle the information you share with us on this website." />
      <section className="container-x py-16">
        <div className="article max-w-3xl">
          <p>
            This policy covers modedigitalcreations.ng, operated by {company.name} ({company.rc}), {company.address} Each of our products has
            its own privacy policy on its own website.
          </p>
          <h2>What we collect</h2>
          <ul>
            <li>
              <strong>Contact form:</strong> your name, email, phone number (optional), organisation (optional), topic and message.
            </li>
            <li>
              <strong>Newsletter:</strong> your email address.
            </li>
            <li>
              <strong>Security data:</strong> a one-way hash of your IP address, used only to stop spam and abuse of our forms.
            </li>
          </ul>
          <p>We don&apos;t use advertising trackers on this website, and we don&apos;t sell personal data.</p>
          <h2>Why we use it</h2>
          <p>
            To reply to your enquiry, send the newsletter you asked for, and keep the website secure. Our lawful bases under the Nigeria Data
            Protection Act 2023 are your consent (newsletter) and our legitimate interest in responding to enquiries and preventing abuse.
          </p>
          <h2>How long we keep it</h2>
          <p>
            Enquiries are kept for up to two years and then deleted. Newsletter addresses are kept until you unsubscribe.
          </p>
          <h2>Who we share it with</h2>
          <p>
            Our hosting and email providers process data on our behalf under contract. We share data with authorities only where the law requires it.
          </p>
          <h2>Your rights</h2>
          <p>
            You can ask to see, correct or delete your data, withdraw consent, or object to processing. Email{" "}
            <a href={`mailto:${company.email}`}>{company.email}</a>. You can also complain to the Nigeria Data Protection Commission.
          </p>
          <h2>Cookies</h2>
          <p>
            Visitors get no tracking cookies. Our staff sign-in uses a strictly necessary session cookie.
          </p>
          <p>
            <em>Last updated: December 2026.</em>
          </p>
        </div>
      </section>
    </>
  );
}
