import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { removeStaffAction } from "@/actions/admin";
import { NewStaffForm } from "@/components/admin/StaffForms";
import { ActionButton } from "@/components/admin/RowActions";
import { db } from "@/db";
import { user } from "@/db/schema";
import { requireStaffPage } from "@/lib/session";

export default async function StaffPage() {
  const me = await requireStaffPage();
  if (me.role !== "admin") redirect("/admin");
  const rows = await db.select({ id: user.id, name: user.name, email: user.email, role: user.role }).from(user).orderBy(asc(user.name));
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="text-2xl font-bold text-ink">Staff accounts</h1>
        <p className="mt-1 text-sm text-muted">Editors can write, publish and manage messages. Admins can also manage staff and delete data.</p>
        <ul className="card mt-6 divide-y divide-line">
          {rows.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold text-ink">
                  {u.name} {u.id === me.id && <span className="text-xs font-normal text-muted">(you)</span>}
                </p>
                <p className="text-sm text-muted">{u.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.role === "admin" ? "bg-navy-900 text-white" : "bg-paper text-ink"}`}>{u.role}</span>
                {u.id !== me.id && <ActionButton label="Remove" danger confirm={`Remove ${u.name}'s account?`} action={removeStaffAction.bind(null, u.id)} />}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <NewStaffForm />
    </div>
  );
}
