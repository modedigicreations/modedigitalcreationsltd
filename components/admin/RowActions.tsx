"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Act = () => Promise<{ ok: boolean; error?: string; message?: string }>;

/** Small button that runs a server action, optionally confirming first, then refreshes. */
export function ActionButton({ action, label, confirm, danger }: { action: Act; label: string; confirm?: string; danger?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          start(async () => {
            const r = await action();
            if (!r.ok) setErr(r.error ?? "Failed.");
            else {
              setErr("");
              router.refresh();
            }
          });
        }}
        className={`rounded-full border px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${danger ? "border-red-200 text-crown-600 hover:bg-red-50" : "border-line hover:border-brand-500"}`}
      >
        {pending ? "…" : label}
      </button>
      {err && (
        <span role="alert" className="text-xs text-crown-600">
          {err}
        </span>
      )}
    </span>
  );
}
