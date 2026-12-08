// Production migration runner (plain Node, no TypeScript tooling needed in the image).
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const local = /localhost|127\.0\.0\.1|\.railway\.internal/.test(url);
const pool = new pg.Pool({ connectionString: url, ssl: local || process.env.DB_SSL === "false" ? false : { rejectUnauthorized: false } });
try {
  await migrate(drizzle({ client: pool }), { migrationsFolder: "./drizzle" });
  console.log("Migrations applied.");
} finally {
  await pool.end();
}
