import { asc } from "drizzle-orm";
import Image from "next/image";
import Link from "next/link";
import { deleteTeamMemberAction, moveTeamMemberAction } from "@/actions/team";
import { ActionButton } from "@/components/admin/RowActions";
import { db } from "@/db";
import { teamMember } from "@/db/schema";
import { requireStaffPage } from "@/lib/session";

export default async function AdminTeamPage({ searchParams }: PageProps<"/admin/team">) {
  const me = await requireStaffPage();
  const saved = (await searchParams).saved;
  const rows = await db.select().from(teamMember).orderBy(asc(teamMember.sortOrder), asc(teamMember.createdAt));
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Team</h1>
          <p className="mt-1 text-sm text-muted">These people appear on the public team page, in this order. Changes show on the site straight away.</p>
        </div>
        <Link href="/admin/team/new" className="btn-primary">
          Add team member
        </Link>
      </div>
      {saved && (
        <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          Team member added.
        </p>
      )}
      {rows.length === 0 ? (
        <p className="card mt-6 p-6 text-muted">No team members yet.</p>
      ) : (
        <ul className="card mt-6 divide-y divide-line">
          {rows.map((m, i) => (
            <li key={m.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-navy-900">
                {m.photo && <Image src={m.photo} alt="" fill sizes="56px" className="object-cover object-top" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">
                  <Link href={`/admin/team/${m.id}`} className="hover:underline">
                    {m.name}
                  </Link>
                  {!m.published && <span className="ml-2 rounded-full bg-paper px-2 py-0.5 text-xs font-normal text-muted ring-1 ring-line">Hidden</span>}
                </p>
                <p className="text-sm text-muted">{m.role}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {i > 0 && <ActionButton label="↑ Up" action={moveTeamMemberAction.bind(null, m.id, "up")} />}
                {i < rows.length - 1 && <ActionButton label="↓ Down" action={moveTeamMemberAction.bind(null, m.id, "down")} />}
                <Link href={`/admin/team/${m.id}`} className="rounded-full border border-line px-3 py-1.5 text-xs font-medium hover:border-brand-500">
                  Edit
                </Link>
                {me.role === "admin" && <ActionButton label="Remove" danger confirm={`Remove ${m.name} from the team page?`} action={deleteTeamMemberAction.bind(null, m.id)} />}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-muted">Tip: to keep someone&apos;s profile without showing it, edit them and untick “Show on the public team page”.</p>
    </div>
  );
}
