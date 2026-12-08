import "server-only";

/** Sends through Resend when RESEND_API_KEY is set; otherwise does nothing. Never throws. */
export async function sendEmail(opts: { to: string; subject: string; text: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "MODE Digital Creations <no-reply@modedigitalcreations.ng>",
        to: [opts.to],
        subject: opts.subject,
        text: opts.text,
        reply_to: opts.replyTo,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("Resend error", res.status);
    return res.ok;
  } catch (e) {
    console.error("Email send failed", e instanceof Error ? e.message : e);
    return false;
  }
}
