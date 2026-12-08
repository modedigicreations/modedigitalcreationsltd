"use server";

import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { contactMessage, subscriber } from "@/db/schema";
import { CONTACT_INBOX, sendEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import { callerIpHash } from "@/lib/request-meta";
import { contactSchema, fieldErrors, newsletterSchema, type FormState } from "@/lib/validation";

export async function submitContactAction(_prev: FormState, formData: FormData): Promise<FormState> {
  // Honeypot: real people never see or fill this field.
  if (String(formData.get("website") ?? "").trim()) return { ok: true, message: "Thanks! We'll be in touch shortly." };

  const parsed = contactSchema.safeParse({
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    company: formData.get("company") ?? "",
    topic: formData.get("topic") ?? "",
    message: formData.get("message") ?? "",
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), message: "Please check the highlighted fields." };

  const ipHash = await callerIpHash();
  if (!rateLimit(`contact:${ipHash}`, 5, 60 * 60 * 1000)) {
    return { ok: false, message: "You've sent several messages already. Please try again later, or call us." };
  }

  try {
    // Second line of defence that survives restarts and multiple instances.
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(contactMessage)
      .where(and(eq(contactMessage.ipHash, ipHash), gte(contactMessage.createdAt, new Date(Date.now() - 60 * 60 * 1000))));
    if (n >= 10) return { ok: false, message: "You've sent several messages already. Please try again later, or call us." };

    const d = parsed.data;
    await db.insert(contactMessage).values({ ...d, ipHash });

    // Saved above either way, so a mail outage never loses an enquiry.
    await sendEmail({
      to: CONTACT_INBOX,
      replyTo: d.email,
      subject: `Website enquiry: ${d.topic}`,
      text: `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone ?? "-"}\nCompany: ${d.company ?? "-"}\nTopic: ${d.topic}\n\n${d.message}`,
    });
    return { ok: true, message: "Thanks! Your message has reached our team. We usually reply within one working day." };
  } catch (e) {
    console.error("contact submit failed", e);
    return { ok: false, message: "Something went wrong on our side. Please try again, or call us on +234 806 518 0018." };
  }
}

export async function subscribeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (String(formData.get("website") ?? "").trim()) return { ok: true, message: "You're subscribed." };
  const parsed = newsletterSchema.safeParse({ email: formData.get("email") ?? "" });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), message: parsed.error.issues[0]?.message };

  const ipHash = await callerIpHash();
  if (!rateLimit(`subscribe:${ipHash}`, 10, 60 * 60 * 1000)) return { ok: false, message: "Too many attempts. Please try again later." };

  try {
    const source = String(formData.get("source") ?? "footer").slice(0, 40);
    const inserted = await db.insert(subscriber).values({ email: parsed.data.email, source }).onConflictDoNothing().returning({ id: subscriber.id });
    if (!inserted.length) {
      await db.update(subscriber).set({ unsubscribed: false }).where(sql`lower(${subscriber.email}) = ${parsed.data.email}`);
    }
    // Same reply whether or not the address was already on the list.
    return { ok: true, message: "You're subscribed. Watch your inbox for our next update." };
  } catch (e) {
    console.error("subscribe failed", e);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
