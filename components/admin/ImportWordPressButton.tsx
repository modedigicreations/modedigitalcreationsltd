"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { importWordPressAction } from "@/actions/posts";

/** One-off: pulls the old WordPress posts into the blog. Safe to press again. */
export function ImportWordPressButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className="btn-outline"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setMsg(null);
            const r = await importWordPressAction();
            setMsg(r.ok ? { ok: true, text: r.message ?? "Done." } : { ok: false, text: r.error });
            if (r.ok) router.refresh();
          })
        }
      >
        {pending ? "Importing… this can take a minute" : "Import posts from the old website"}
      </button>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-emerald-700" : "text-crown-600"}`}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
