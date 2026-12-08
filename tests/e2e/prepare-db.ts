/** Fresh E2E database: wipe, migrate, seed one admin. Runs before the test server starts. */
import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import { Pool } from "pg";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url || !/_test\b/.test(url)) throw new Error("Refusing to wipe a database whose name doesn't end in _test.");
  // Blog data is cached on disk by the Next server; start from an empty cache like a fresh deploy.
  rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
  // Rebuild from scratch so seeded data (the launch team) comes back exactly as a fresh deploy has it.
  const pool = new Pool({ connectionString: url });
  await pool.query("DROP SCHEMA IF EXISTS public CASCADE; DROP SCHEMA IF EXISTS drizzle CASCADE; CREATE SCHEMA public;");
  await pool.end();
  execSync("bunx tsx scripts/migrate.ts", { stdio: "inherit" });
  execSync("bunx tsx scripts/seed-admin.ts", {
    env: { ...process.env, ADMIN_EMAIL: "e2e-admin@example.test", ADMIN_PASSWORD: "e2e-password-123", ADMIN_NAME: "E2E Admin" },
    stdio: "inherit",
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
