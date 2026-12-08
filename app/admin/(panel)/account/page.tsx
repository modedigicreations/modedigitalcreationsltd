import { ChangePasswordForm } from "@/components/admin/StaffForms";
import { requireStaffPage } from "@/lib/session";

export default async function AccountPage() {
  const me = await requireStaffPage();
  return (
    <>
      <h1 className="text-2xl font-bold text-ink">My account</h1>
      <p className="mt-1 mb-6 text-muted">
        {me.name} · {me.email} · {me.role}
      </p>
      <ChangePasswordForm />
    </>
  );
}
