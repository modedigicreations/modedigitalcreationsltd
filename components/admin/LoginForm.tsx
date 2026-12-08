"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        const fd = new FormData(e.currentTarget);
        const { error } = await authClient.signIn.email({ email: String(fd.get("email")), password: String(fd.get("password")) });
        setBusy(false);
        if (error) {
          setError(error.status === 429 ? "Too many attempts. Wait a minute and try again." : "Email or password is incorrect.");
          return;
        }
        router.replace("/admin");
        router.refresh();
      }}
    >
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-red-200">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="email" className="field-label">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field" />
      </div>
      <div>
        <label htmlFor="password" className="field-label">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      <button type="submit" disabled={busy} className="btn-blue w-full">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
