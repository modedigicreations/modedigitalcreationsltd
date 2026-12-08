"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitContactAction } from "@/actions/enquiries";
import { TOPICS, type FormState } from "@/lib/validation";

export function ContactForm({ defaultTopic, defaultMessage }: { defaultTopic?: string; defaultMessage?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitContactAction, { ok: false });
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
    if (state.message) statusRef.current?.focus();
  }, [state]);

  const err = (k: string) => state.errors?.[k];
  const describedBy = (k: string) => (err(k) ? `${k}-error` : undefined);

  return (
    <form ref={formRef} action={action} noValidate className="space-y-5">
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.message && (
        <div
          ref={statusRef}
          tabIndex={-1}
          role={state.ok ? "status" : "alert"}
          className={`rounded-xl px-4 py-3 text-sm font-medium focus:outline-none ${state.ok ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-red-50 text-red-800 ring-1 ring-red-200"}`}
        >
          {state.message}
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Your name" error={err("name")}>
          <input id="name" name="name" required autoComplete="name" maxLength={120} className="field" aria-invalid={!!err("name")} aria-describedby={describedBy("name")} />
        </Field>
        <Field id="email" label="Email" error={err("email")}>
          <input id="email" name="email" type="email" required autoComplete="email" maxLength={200} className="field" aria-invalid={!!err("email")} aria-describedby={describedBy("email")} />
        </Field>
        <Field id="phone" label="Phone (optional)" error={err("phone")}>
          <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={40} className="field" placeholder="+234…" aria-invalid={!!err("phone")} aria-describedby={describedBy("phone")} />
        </Field>
        <Field id="company" label="Organisation (optional)" error={err("company")}>
          <input id="company" name="company" autoComplete="organization" maxLength={160} className="field" />
        </Field>
      </div>
      <Field id="topic" label="What is it about?" error={err("topic")}>
        <select id="topic" name="topic" required defaultValue={defaultTopic ?? ""} className="field" aria-invalid={!!err("topic")} aria-describedby={describedBy("topic")}>
          <option value="" disabled>
            Choose a topic…
          </option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>
      <Field id="message" label="Message" error={err("message")}>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          maxLength={5000}
          defaultValue={defaultMessage}
          className="field resize-y"
          aria-invalid={!!err("message")}
          aria-describedby={describedBy("message")}
        />
      </Field>
      <p className="text-xs text-muted">
        We use your details only to reply to you. See our{" "}
        <a href="/privacy" className="underline">
          privacy policy
        </a>
        .
      </p>
      <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto">
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-crown-600">
          {error}
        </p>
      )}
    </div>
  );
}
