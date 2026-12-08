import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { siteUrl } from "@/lib/site-url";

function trustedOrigins() {
  const base = siteUrl();
  const out = new Set<string>([base]);
  try {
    const u = new URL(base);
    if (u.hostname !== "localhost" && !u.hostname.startsWith("127.")) {
      const alt = new URL(base);
      alt.hostname = u.hostname.startsWith("www.") ? u.hostname.slice(4) : `www.${u.hostname}`;
      out.add(alt.origin);
    }
  } catch {}
  if (process.env.NODE_ENV !== "production") out.add("http://localhost:3000").add("http://127.0.0.1:3000");
  return [...out];
}

export const auth = betterAuth({
  baseURL: siteUrl(),
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification },
  }),
  emailAndPassword: {
    enabled: true,
    // Staff accounts are created by an admin (or the seed script), never by the public.
    disableSignUp: true,
    minPasswordLength: 10,
  },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "editor", input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 60,
    customRules: { "/sign-in/email": { window: 60, max: 5 } },
  },
  trustedOrigins: trustedOrigins(),
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
    // Railway's edge sets X-Real-IP to the visitor's address; a browser can't forge it there.
    ipAddress: { ipAddressHeaders: ["x-real-ip", "x-forwarded-for"] },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
