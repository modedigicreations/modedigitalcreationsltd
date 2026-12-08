/** Fresh E2E database: migrate, wipe, seed one admin. Runs before the test server starts. */
import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import { Pool } from "pg";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url || !/_test\b/.test(url)) throw new Error("Refusing to wipe a database whose name doesn't end in _test.");
  // Blog data is cached on disk by the Next server; start from an empty cache like a fresh deploy.
  rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
  execSync("bunx tsx scripts/migrate.ts", { stdio: "inherit" });
  const pool = new Pool({ connectionString: url });
  await pool.query('TRUNCATE blog_post, media, contact_message, subscriber, session, account, verification, "user" CASCADE');
  await pool.end();
  execSync("bunx tsx scripts/seed-admin.ts", {
    env: { ...process.env, ADMIN_EMAIL: "e2e-admin@example.test", ADMIN_PASSWORD: "e2e-password-123", ADMIN_NAME: "E2E Admin" },
    stdio: "inherit",
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
