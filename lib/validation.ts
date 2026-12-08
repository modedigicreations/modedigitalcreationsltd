import { z } from "zod";

export const TOPICS = [
  "A product (demo, pricing or support)",
  "Web or app development",
  "Hosting and domains",
  "Training",
  "AI or digital marketing",
  "Partnership or media",
  "Something else",
] as const;

const trimmed = (max: number) => z.string().trim().max(max);

export const contactSchema = z.object({
  name: trimmed(120).min(2, "Please enter your name."),
  email: z.string().trim().toLowerCase().max(200).email("Please enter a valid email address."),
  phone: trimmed(40)
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => !v || /^[+()\d\s-]{7,40}$/.test(v), "Please enter a valid phone number."),
  company: trimmed(160).optional().transform((v) => (v ? v : undefined)),
  topic: z.enum(TOPICS, { message: "Please choose a topic." }),
  message: trimmed(5000).min(10, "Please tell us a little more (at least 10 characters)."),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().max(200).email("Please enter a valid email address."),
});

export type FormState = { ok: boolean; message?: string; errors?: Record<string, string> };

export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const k = String(issue.path[0] ?? "form");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}
