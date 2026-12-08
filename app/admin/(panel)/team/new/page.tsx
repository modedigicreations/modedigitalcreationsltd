import { TeamForm } from "@/components/admin/TeamForm";
import { requireStaffPage } from "@/lib/session";

export default async function NewTeamMemberPage() {
  await requireStaffPage();
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold text-ink">Add team member</h1>
      <TeamForm initial={{ id: null, name: "", role: "", bio: "", photo: "", published: true }} />
    </>
  );
}
