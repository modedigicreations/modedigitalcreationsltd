import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

/** A salted hash of the caller's IP: enough to rate-limit without storing the raw address. */
export async function callerIpHash() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
  const salt = process.env.BETTER_AUTH_SECRET || "mode";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
