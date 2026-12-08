import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { clientIpFrom } from "@/lib/client-ip";

/** A salted hash of the caller's IP: enough to rate-limit without storing the raw address. */
export async function callerIpHash() {
  const ip = clientIpFrom(await headers()) ?? "unknown";
  const salt = process.env.BETTER_AUTH_SECRET || "mode";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
