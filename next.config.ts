import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Inline scripts/styles are needed by Next's runtime; everything else is same-origin.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
  serverExternalPackages: ["sharp", "happy-dom"],
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [{ pathname: "/images/**" }, { pathname: "/media/**" }],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
  async redirects() {
    // Keep old WordPress URLs working.
    return [
      { source: "/team/", destination: "/team", permanent: true },
      { source: "/about/", destination: "/about", permanent: true },
      { source: "/services/", destination: "/services", permanent: true },
      { source: "/contact/", destination: "/contact", permanent: true },
      { source: "/blog/", destination: "/blog", permanent: true },
      { source: "/faqs/", destination: "/about#faqs", permanent: true },
      { source: "/faqs", destination: "/about#faqs", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/privacy-policy/", destination: "/privacy", permanent: true },
      { source: "/category/:cat*", destination: "/blog", permanent: true },
      { source: "/:y(\\d{4})/:m(\\d{2})/:d(\\d{2})/:slug/", destination: "/blog/:slug", permanent: true },
      { source: "/:y(\\d{4})/:m(\\d{2})/:d(\\d{2})/:slug", destination: "/blog/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
