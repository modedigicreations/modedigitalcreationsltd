"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { uploadImageAction } from "@/actions/posts";
import { saveTeamMemberAction } from "@/actions/team";

export type EditableMember = { id: string | null; name: string; role: string; bio: string; photo: string; published: boolean };

export function TeamForm({ initial }: { initial: EditableMember }) {
  const router = useRouter();
  const [m, setM] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<"" | "save" | "upload">("");
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof EditableMember>(k: K, v: EditableMember[K]) => setM((p) => ({ ...p, [k]: v }));
  const err = (k: string) =>
    errors[k] && (
      <p id={`${k}-error`} className="mt-1 text-sm text-crown-600">
        {errors[k]}
      </p>
    );

  async function upload(file: File) {
    setBusy("upload");
    setNotice(null);
    const fd = new FormData();
    fd.set("file", file);
    const r = await uploadImageAction(fd);
    setBusy("");
    if (!r.ok) setNotice({ ok: false, text: r.error });
    else set("photo", r.data!.url);
  }

  async function save() {
    setBusy("save");
    setNotice(null);
    setErrors({});
    const r = await saveTeamMemberAction(m.id, { name: m.name, role: m.role, bio: m.bio, photo: m.photo, published: m.published });
    setBusy("");
    if (!r.ok) {
      setErrors(r.fieldErrors ?? {});
      setNotice({ ok: false, text: r.error });
      return;
    }
    if (!m.id) {
      router.replace(`/admin/team?saved=1`);
      return;
    }
    setNotice({ ok: true, text: "Saved. The team page is updated." });
    router.refresh();
  }

  return (
    <form
      className="grid gap-6 lg:grid-cols-[1fr_280px]"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="card space-y-5 p-5 sm:p-6">
        {notice && (
          <p role={notice.ok ? "status" : "alert"} className={`rounded-xl px-4 py-3 text-sm ${notice.ok ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-red-50 text-red-800 ring-1 ring-red-200"}`}>
            {notice.text}
          </p>
        )}
        <div>
          <label htmlFor="name" className="field-label">
            Full name
          </label>
          <input id="name" className="field" value={m.name} maxLength={120} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
          {err("name")}
        </div>
        <div>
          <label htmlFor="role" className="field-label">
            Role or job title
          </label>
          <input id="role" className="field" value={m.role} maxLength={120} onChange={(e) => set("role", e.target.value)} aria-invalid={!!errors.role} aria-describedby={errors.role ? "role-error" : undefined} />
          {err("role")}
        </div>
        <div>
          <label htmlFor="bio" className="field-label">
            Short bio
          </label>
          <textarea id="bio" rows={6} className="field" value={m.bio} maxLength={1200} onChange={(e) => set("bio", e.target.value)} aria-invalid={!!errors.bio} aria-describedby="bio-hint" />
          <p id="bio-hint" className="mt-1 text-xs text-muted">
            {m.bio.length}/1200 characters. Two or three sentences work best.
          </p>
          {err("bio")}
        </div>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="size-5 accent-brand-600" checked={m.published} onChange={(e) => set("published", e.target.checked)} />
          Show on the public team page
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-primary" disabled={!!busy}>
            {busy === "save" ? "Saving…" : m.id ? "Save changes" : "Add to team"}
          </button>
          <button type="button" className="btn-outline" onClick={() => router.push("/admin/team")}>
            Back to team
          </button>
        </div>
      </div>

      <div className="card h-fit space-y-3 p-5">
        <p className="field-label">Photo</p>
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gradient-to-br from-navy-900 to-brand-700">
          {m.photo ? (
            <Image src={m.photo} alt={`Photo of ${m.name || "team member"}`} fill sizes="280px" className="object-cover object-top" />
          ) : (
            <p className="flex h-full items-center justify-center px-4 text-center text-sm text-white/70">No photo. Their initials are shown instead.</p>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Upload a photo"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = "";
          }}
        />
        <div className="flex gap-2">
          <button type="button" className="btn-outline min-h-9 flex-1 px-3 py-1.5 text-xs" disabled={!!busy} onClick={() => fileRef.current?.click()}>
            {busy === "upload" ? "Uploading…" : m.photo ? "Replace photo" : "Upload photo"}
          </button>
          {m.photo && (
            <button type="button" className="min-h-9 rounded-full px-3 text-xs text-crown-600 hover:underline" onClick={() => set("photo", "")}>
              Remove
            </button>
          )}
        </div>
        <p className="text-xs text-muted">A head-and-shoulders photo, at least 800 px wide, works best. JPEG, PNG or WebP up to 5 MB.</p>
        {err("photo")}
      </div>
    </form>
  );
}
