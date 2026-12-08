import { desc } from "drizzle-orm";
import { removeSubscriberAction } from "@/actions/admin";
import { ActionButton } from "@/components/admin/RowActions";
import { db } from "@/db";
import { subscriber } from "@/db/schema";
import { requireStaffPage } from "@/lib/session";

export default async function SubscribersPage() {
  const staff = await requireStaffPage();
  const rows = await db.select().from(subscriber).orderBy(desc(subscriber.createdAt)).limit(1000);
  const fmt = new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">Newsletter subscribers ({rows.length})</h1>
        {rows.length > 0 && staff.role === "admin" && (
          <a href="/admin/subscribers.csv" className="btn-outline">
            Download CSV
          </a>
        )}
      </div>
      {rows.length === 0 ? (
        <div className="card mt-6 p-10 text-center text-muted">No subscribers yet.</div>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-paper text-xs text-muted uppercase">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Signed up from</th>
                <th className="px-4 py-3">Date</th>
                {staff.role === "admin" && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">{s.email}</td>
                  <td className="px-4 py-3 text-muted">{s.source}</td>
                  <td className="px-4 py-3 text-muted">{fmt.format(s.createdAt)}</td>
                  {staff.role === "admin" && (
                    <td className="px-4 py-3">
                      <ActionButton label="Remove" danger confirm={`Remove ${s.email}?`} action={removeSubscriberAction.bind(null, s.id)} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
