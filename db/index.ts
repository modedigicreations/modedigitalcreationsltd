import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

function sslFor(url: string | undefined) {
  if (process.env.DB_SSL === "true") return { rejectUnauthorized: false };
  if (process.env.DB_SSL === "false") return false;
  // Railway's internal network (*.railway.internal) and localhost don't use TLS.
  if (!url || /localhost|127\.0\.0\.1|\.railway\.internal/.test(url)) return false;
  return process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false;
}

const globalForDb = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForDb.pgPool ??
  new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    statement_timeout: 20_000,
    ssl: sslFor(connectionString),
  });

if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;

pool.on("error", (err) => console.error("Postgres pool error", err));

export const db = drizzle({ client: pool, schema });
export { schema };
