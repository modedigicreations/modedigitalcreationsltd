import { eq, sql } from "drizzle-orm";
import { AdminNav } from "@/components/admin/AdminNav";
import { db } from "@/db";
import { contactMessage } from "@/db/schema";
import { requireStaffPage } from "@/lib/session";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaffPage();
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(contactMessage).where(eq(contactMessage.status, "new"));
  return (
    <>
      <AdminNav name={staff.name} role={staff.role} newMessages={n} />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </>
  );
}
