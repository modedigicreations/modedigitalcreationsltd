/**
 * Canonical public URL of the site, without a trailing slash. Read at runtime on the server
 * (SITE_URL, else BETTER_AUTH_URL), so one build works on any domain.
 */
export function siteUrl() {
  const raw = process.env.SITE_URL || process.env.BETTER_AUTH_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}
