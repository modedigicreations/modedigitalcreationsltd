// Runs at container start, after migrations. If ADMIN_EMAIL and ADMIN_PASSWORD are set and no account
// exists for that email, creates it as an admin. An existing account is only promoted to admin; its
// password is left alone unless ADMIN_RESET_PASSWORD=true. Plain Node + pg, so it works in the slim image.
import { randomBytes, scrypt } from "node:crypto";
import pg from "pg";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) process.exit(0);
if (password.length < 10) {
  console.error("bootstrap-admin: ADMIN_PASSWORD must be at least 10 characters; skipped.");
  process.exit(0);
}

// Same scheme as better-auth (@better-auth/utils/password, node build): scrypt N=16384 r=16 p=1, 64-byte key.
function hashPassword(pw) {
  const salt = randomBytes(16).toString("hex");
  return new Promise((resolve, reject) =>
    scrypt(pw.normalize("NFKC"), salt, 64, { N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2 }, (err, key) =>
      err ? reject(err) : resolve(`${salt}:${key.toString("hex")}`),
    ),
  );
}

const url = process.env.DATABASE_URL;
const local = /localhost|127\.0\.0\.1|\.railway\.internal/.test(url ?? "");
const pool = new pg.Pool({ connectionString: url, ssl: local || process.env.DB_SSL === "false" ? false : { rejectUnauthorized: false } });
try {
  const { rows } = await pool.query('select id from "user" where lower(email) = $1', [email]);
  const reset = process.env.ADMIN_RESET_PASSWORD === "true";
  if (rows.length === 0) {
    const id = randomBytes(16).toString("hex");
    const now = new Date();
    await pool.query("begin");
    await pool.query('insert into "user" (id, name, email, email_verified, role, created_at, updated_at) values ($1,$2,$3,true,$4,$5,$5)', [
      id,
      process.env.ADMIN_NAME?.trim() || "MODE Admin",
      email,
      "admin",
      now,
    ]);
    await pool.query("insert into account (id, account_id, provider_id, user_id, password, created_at, updated_at) values ($1,$2,'credential',$2,$3,$4,$4)", [
      randomBytes(16).toString("hex"),
      id,
      await hashPassword(password),
      now,
    ]);
    await pool.query("commit");
    console.log("bootstrap-admin: admin account created.");
  } else {
    await pool.query(`update "user" set role = 'admin', updated_at = now() where id = $1`, [rows[0].id]);
    if (reset) {
      await pool.query("update account set password = $1, updated_at = now() where user_id = $2 and provider_id = 'credential'", [
        await hashPassword(password),
        rows[0].id,
      ]);
      console.log("bootstrap-admin: admin password reset.");
    }
  }
} catch (e) {
  await pool.query("rollback").catch(() => {});
  console.error("bootstrap-admin failed:", e instanceof Error ? e.message : e);
} finally {
  await pool.end();
}
