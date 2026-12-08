import { desc, eq, ne } from "drizzle-orm";
import Link from "next/link";
import { deleteMessageAction, setMessageStatusAction } from "@/actions/admin";
import { ActionButton } from "@/components/admin/RowActions";
import { db } from "@/db";
import { contactMessage } from "@/db/schema";
import { requireStaffPage } from "@/lib/session";

const fmt = (d: Date) => new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(d);

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  const staff = await requireStaffPage();
  const sp = await searchParams;
  const archived = sp.view === "archived";
  const rows = await db
    .select()
    .from(contactMessage)
    .where(archived ? eq(contactMessage.status, "archived") : ne(contactMessage.status, "archived"))
    .orderBy(desc(contactMessage.createdAt))
    .limit(200);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">Messages</h1>
        <div className="flex gap-2 text-sm">
          <Link href="/admin/messages" className={`rounded-full px-3 py-1.5 ${!archived ? "bg-navy-900 text-white" : "border border-line"}`}>
            Inbox
          </Link>
          <Link href="/admin/messages?view=archived" className={`rounded-full px-3 py-1.5 ${archived ? "bg-navy-900 text-white" : "border border-line"}`}>
            Archived
          </Link>
        </div>
      </div>
      {rows.length === 0 ? (
        <div className="card mt-6 p-10 text-center text-muted">No messages here.</div>
      ) : (
        <ul className="mt-6 space-y-4">
          {rows.map((m) => (
            <li key={m.id} className={`card p-5 ${m.status === "new" ? "border-l-4 border-l-crown-600" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">
                    {m.name}
                    {m.company ? <span className="font-normal text-muted"> · {m.company}</span> : null}
                  </p>
                  <p className="text-sm">
                    <a href={`mailto:${m.email}`} className="text-brand-700 hover:underline">
                      {m.email}
                    </a>
                    {m.phone && (
                      <>
                        {" · "}
                        <a href={`tel:${m.phone.replace(/[^+\d]/g, "")}`} className="text-brand-700 hover:underline">
                          {m.phone}
                        </a>
                      </>
                    )}
                  </p>
                </div>
                <p className="text-xs text-muted">{fmt(m.createdAt)}</p>
              </div>
              <p className="mt-3 inline-block rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-ink">{m.topic}</p>
              <p className="mt-3 whitespace-pre-wrap text-ink">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {m.status === "new" && <ActionButton label="Mark as read" action={setMessageStatusAction.bind(null, m.id, "read")} />}
                {m.status !== "archived" ? (
                  <ActionButton label="Archive" action={setMessageStatusAction.bind(null, m.id, "archived")} />
                ) : (
                  <ActionButton label="Move to inbox" action={setMessageStatusAction.bind(null, m.id, "read")} />
                )}
                {staff.role === "admin" && <ActionButton label="Delete" danger confirm="Delete this message permanently?" action={deleteMessageAction.bind(null, m.id)} />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
