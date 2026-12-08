/**
 * One-off import of posts from the old WordPress site.
 *   bun run import:wordpress            (uses WP_URL or https://modedigitalcreations.ng)
 * Safe to re-run: posts whose old slug is already imported are skipped.
 */
import "dotenv/config";
import { pool } from "@/db";
import { importWordPressPosts } from "@/lib/wordpress-import";

importWordPressPosts()
  .then(() => pool.end())
  .catch(async (e) => {
    console.error(e);
    await pool.end();
    process.exit(1);
  });
