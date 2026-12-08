import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { TeamForm } from "@/components/admin/TeamForm";
import { db } from "@/db";
import { teamMember } from "@/db/schema";
import { requireStaffPage } from "@/lib/session";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditTeamMemberPage({ params }: PageProps<"/admin/team/[id]">) {
  await requireStaffPage();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [m] = await db.select().from(teamMember).where(eq(teamMember.id, id)).limit(1);
  if (!m) notFound();
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold text-ink">Edit {m.name}</h1>
      <TeamForm key={m.id} initial={{ id: m.id, name: m.name, role: m.role, bio: m.bio, photo: m.photo ?? "", published: m.published }} />
    </>
  );
}
