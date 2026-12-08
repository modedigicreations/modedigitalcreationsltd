"use client";

import { useActionState } from "react";
import { subscribeAction } from "@/actions/enquiries";
import type { FormState } from "@/lib/validation";

export function NewsletterForm({ source = "footer", dark = true }: { source?: string; dark?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribeAction, { ok: false });
  return (
    <form action={action} className="w-full" noValidate>
      <input type="hidden" name="source" value={source} />
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label htmlFor={`nl-${source}`} className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={`nl-${source}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          aria-invalid={!!state.errors?.email}
          aria-describedby={`nl-${source}-msg`}
          className={`min-h-12 w-full rounded-full border px-5 text-base focus:outline-none focus:ring-4 ${
            dark ? "border-white/20 bg-white text-ink focus:ring-sky-brand/30" : "border-line bg-white focus:border-brand-500 focus:ring-brand-500/15"
          }`}
        />
        <button type="submit" disabled={pending} className="btn-primary min-h-12 shrink-0">
          {pending ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      <p id={`nl-${source}-msg`} role="status" className={`mt-2 min-h-5 text-sm ${state.ok ? (dark ? "text-emerald-300" : "text-emerald-700") : dark ? "text-red-300" : "text-crown-600"}`}>
        {state.message}
      </p>
    </form>
  );
}
