import "server-only";

/** Where contact-form messages go. Override with CONTACT_NOTIFY_TO. */
export const CONTACT_INBOX = process.env.CONTACT_NOTIFY_TO || "info@modedigitalcreations.ng";

type Mail = { to: string; subject: string; text: string; replyTo?: string };

const from = () => process.env.EMAIL_FROM || "MODE Digital Creations <no-reply@modedigitalcreations.ng>";

/**
 * Sends through SMTP (SMTP_HOST etc.) or Resend (RESEND_API_KEY), whichever is configured.
 * Returns false if neither is set or sending fails. Never throws.
 */
export async function sendEmail(opts: Mail): Promise<boolean> {
  try {
    if (process.env.SMTP_HOST) return await viaSmtp(opts);
    if (process.env.RESEND_API_KEY) return await viaResend(opts, process.env.RESEND_API_KEY);
    console.warn("Email not sent: set SMTP_HOST/SMTP_USER/SMTP_PASS or RESEND_API_KEY.");
    return false;
  } catch (e) {
    console.error("Email send failed", e instanceof Error ? e.message : e);
    return false;
  }
}

async function viaSmtp(opts: Mail) {
  const nodemailer = (await import("nodemailer")).default;
  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  await transport.sendMail({ from: from(), to: opts.to, subject: opts.subject, text: opts.text, replyTo: opts.replyTo });
  return true;
}

async function viaResend(opts: Mail, key: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: from(), to: [opts.to], subject: opts.subject, text: opts.text, reply_to: opts.replyTo }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) console.error("Resend error", res.status);
  return res.ok;
}
