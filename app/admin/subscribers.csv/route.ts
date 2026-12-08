import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { subscriber } from "@/db/schema";
import { getStaff } from "@/lib/session";

// Neutralise spreadsheet formula injection (cells starting with = + - @).
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

export async function GET() {
  const staff = await getStaff();
  if (!staff) return new Response("Unauthorised", { status: 401 });
  if (staff.role !== "admin") return new Response("Only an admin can export subscribers.", { status: 403 });
  const rows = await db.select().from(subscriber).where(eq(subscriber.unsubscribed, false)).orderBy(asc(subscriber.createdAt));
  const csv = ["email,source,subscribed_at", ...rows.map((r) => [cell(r.email), cell(r.source), cell(r.createdAt.toISOString())].join(","))].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mode-subscribers.csv"',
      "Cache-Control": "no-store",
    },
  });
}
