"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { changePasswordAction, createStaffAction } from "@/actions/admin";

function Msg({ m }: { m: { ok: boolean; text: string } | null }) {
  if (!m) return null;
  return (
    <p role={m.ok ? "status" : "alert"} className={`rounded-lg px-3 py-2 text-sm ${m.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>
      {m.text}
    </p>
  );
}

export function NewStaffForm() {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="card h-fit space-y-4 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        setBusy(true);
        const r = await createStaffAction({ name: String(fd.get("name")), email: String(fd.get("email")), role: String(fd.get("role")), password: String(fd.get("password")) });
        setBusy(false);
        setMsg(r.ok ? { ok: true, text: r.message ?? "Created." } : { ok: false, text: r.error });
        if (r.ok) {
          form.reset();
          router.refresh();
        }
      }}
    >
      <h2 className="text-lg font-bold text-ink">Add a staff member</h2>
      <Msg m={msg} />
      <div>
        <label htmlFor="s-name" className="field-label">
          Name
        </label>
        <input id="s-name" name="name" required className="field py-2.5" />
      </div>
      <div>
        <label htmlFor="s-email" className="field-label">
          Email
        </label>
        <input id="s-email" name="email" type="email" required className="field py-2.5" />
      </div>
      <div>
        <label htmlFor="s-role" className="field-label">
          Role
        </label>
        <select id="s-role" name="role" className="field py-2.5" defaultValue="editor">
          <option value="editor">Editor</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div>
        <label htmlFor="s-pass" className="field-label">
          Temporary password
        </label>
        <input id="s-pass" name="password" type="text" minLength={10} required autoComplete="off" className="field py-2.5" />
        <p className="mt-1 text-xs text-muted">At least 10 characters. Share it privately; they can change it under My account.</p>
      </div>
      <button className="btn-blue w-full" disabled={busy}>
        {busy ? "Creating…" : "Create account"}
      </button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="card max-w-md space-y-4 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        if (fd.get("next") !== fd.get("confirm")) return setMsg({ ok: false, text: "The new passwords don't match." });
        setBusy(true);
        const r = await changePasswordAction({ currentPassword: String(fd.get("current")), newPassword: String(fd.get("next")) });
        setBusy(false);
        setMsg(r.ok ? { ok: true, text: r.message ?? "Changed." } : { ok: false, text: r.error });
        if (r.ok) form.reset();
      }}
    >
      <h2 className="text-lg font-bold text-ink">Change password</h2>
      <Msg m={msg} />
      {[
        ["current", "Current password", "current-password"],
        ["next", "New password (10+ characters)", "new-password"],
        ["confirm", "Confirm new password", "new-password"],
      ].map(([n, l, ac]) => (
        <div key={n}>
          <label htmlFor={`p-${n}`} className="field-label">
            {l}
          </label>
          <input id={`p-${n}`} name={n} type="password" required minLength={n === "current" ? 1 : 10} autoComplete={ac} className="field py-2.5" />
        </div>
      ))}
      <button className="btn-blue w-full" disabled={busy}>
        {busy ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
