import { isIP } from "node:net";

type HeaderGetter = { get(name: string): string | null };

/**
 * The visitor's IP as seen by our hosting edge, or null if it can't be trusted.
 * Railway's edge sets X-Real-IP on every public request. As a fallback we take the
 * right-most X-Forwarded-For entry (added by the nearest proxy). The left-most entry is
 * whatever the browser sent, so it must never be used for rate limiting.
 */
export function clientIpFrom(h: HeaderGetter): string | null {
  const real = h.get("x-real-ip")?.trim();
  if (real && isIP(real)) return real;
  const hops = (h.get("x-forwarded-for") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const last = hops.at(-1);
  return last && isIP(last) ? last : null;
}
