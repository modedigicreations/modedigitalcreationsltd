import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getStaff } from "@/lib/session";

export default async function LoginPage() {
  if (await getStaff()) redirect("/admin");
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Image src="/images/logo.png" alt="MODE Digital Creations Limited" width={640} height={287} className="mx-auto h-14 w-auto" priority />
        <div className="card mt-8 p-6 sm:p-8">
          <h1 className="text-xl font-bold text-ink">Staff sign in</h1>
          <p className="mt-1 mb-6 text-sm text-muted">Manage blog posts, enquiries and subscribers.</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
