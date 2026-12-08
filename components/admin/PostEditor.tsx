"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import Placeholder from "@tiptap/extension-placeholder";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  FileUp,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deletePostAction, importDocxAction, savePostAction, uploadImageAction } from "@/actions/posts";
import { slugify } from "@/lib/slug";
import { tiptapExtensions } from "@/lib/tiptap-extensions";

export type EditablePost = {
  id: string | null;
  title: string;
  slug: string;
  category: string;
  authorName: string;
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
  featuredImage: string;
  status: "draft" | "published";
  publishedAt: string; // yyyy-MM-ddTHH:mm (local) or ""
  content: unknown;
};

const CATEGORIES = ["News", "Product updates", "Digital skills", "Web & hosting", "AI", "Business tips", "Events"];

export function PostEditor({ initial, categories, initialNotice }: { initial: EditablePost; categories: string[]; initialNotice?: string }) {
  const router = useRouter();
  const [post, setPost] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(initialNotice ? { ok: true, text: initialNotice } : null);
  const [busy, setBusy] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const imageInput = useRef<HTMLInputElement>(null);
  const featuredInput = useRef<HTMLInputElement>(null);
  const docxInput = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [...tiptapExtensions, Placeholder.configure({ placeholder: "Start writing your post…" })],
    content: (initial.content as object) ?? { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: { attributes: { class: "tiptap article", "aria-label": "Post body" } },
    onUpdate: () => setDirty(true),
  });

  const set = <K extends keyof EditablePost>(k: K, v: EditablePost[K]) => {
    setPost((p) => ({ ...p, [k]: v }));
    setDirty(true);
  };

  async function upload(file: File) {
    const fd = new FormData();
    fd.set("file", file);
    const res = await uploadImageAction(fd);
    if (!res.ok) throw new Error(res.error);
    return res.data!;
  }

  async function save(status: "draft" | "published") {
    if (!editor) return;
    setBusy(status);
    setNotice(null);
    setErrors({});
    const res = await savePostAction(post.id, {
      title: post.title,
      slug: post.slug,
      category: post.category,
      authorName: post.authorName,
      excerpt: post.excerpt,
      metaTitle: post.metaTitle,
      metaDescription: post.metaDescription,
      featuredImage: post.featuredImage,
      status,
      publishedAt: post.publishedAt,
      content: JSON.stringify(editor.getJSON()),
    });
    setBusy(null);
    if (!res.ok) {
      setErrors(res.fieldErrors ?? {});
      setNotice({ ok: false, text: res.error });
      return;
    }
    setPost((p) => ({ ...p, status, id: res.data!.id, slug: res.data!.slug }));
    setDirty(false);
    setNotice({ ok: true, text: res.message ?? "Saved." });
    if (!post.id) router.replace(`/admin/posts/${res.data!.id}?saved=${status}`);
    else router.refresh();
  }

  const fieldErr = (k: string) => errors[k] && <p className="mt-1 text-sm text-crown-600">{errors[k]}</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-4">
        {notice && (
          <p role={notice.ok ? "status" : "alert"} className={`rounded-xl px-4 py-3 text-sm ${notice.ok ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-red-50 text-red-800 ring-1 ring-red-200"}`}>
            {notice.text}
          </p>
        )}
        <div>
          <label htmlFor="title" className="sr-only">
            Title
          </label>
          <input
            id="title"
            value={post.title}
            maxLength={200}
            placeholder="Post title"
            onChange={(e) => {
              set("title", e.target.value);
              if (!slugTouched) setPost((p) => ({ ...p, title: e.target.value, slug: slugify(e.target.value) }));
            }}
            className="w-full rounded-xl border border-line bg-white px-4 py-3 font-display text-2xl font-bold focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 focus:outline-none"
          />
          {fieldErr("title")}
        </div>
        <div className="card overflow-hidden">
          {editor && <Toolbar editor={editor} onImage={() => imageInput.current?.click()} onDocx={() => docxInput.current?.click()} busy={busy} />}
          <EditorContent editor={editor} className="max-h-[70vh] overflow-y-auto" />
        </div>
        {fieldErr("content")}
        <input
          ref={imageInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f || !editor) return;
            setBusy("image");
            try {
              const img = await upload(f);
              const alt = window.prompt("Describe this image for people who can't see it (alt text):", "") ?? "";
              editor.chain().focus().setImage({ src: img.url, alt }).run();
            } catch (err) {
              setNotice({ ok: false, text: err instanceof Error ? err.message : "Upload failed." });
            }
            setBusy(null);
          }}
        />
        <input
          ref={docxInput}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f || !editor) return;
            if (!editor.isEmpty && !window.confirm("Replace the current post body with this Word document?")) return;
            setBusy("docx");
            const fd = new FormData();
            fd.set("file", f);
            const res = await importDocxAction(fd);
            setBusy(null);
            if (!res.ok) return setNotice({ ok: false, text: res.error });
            editor.commands.setContent(res.data!.doc as object);
            if (res.data!.title && !post.title) {
              setPost((p) => ({ ...p, title: res.data!.title!, slug: slugTouched ? p.slug : slugify(res.data!.title!) }));
            }
            setDirty(true);
            setNotice({ ok: true, text: "Word document imported. Add any images with the image button, then review before publishing." });
          }}
        />
      </div>

      <aside className="space-y-4">
        <div className="card space-y-3 p-4">
          <p className="text-sm">
            Status:{" "}
            <span className={`font-semibold ${post.status === "published" ? "text-emerald-700" : "text-muted"}`}>{post.status === "published" ? "Published" : "Draft"}</span>
            {dirty && <span className="text-amber-700"> · unsaved changes</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary flex-1" disabled={!!busy} onClick={() => save("published")}>
              {busy === "published" ? "Publishing…" : post.status === "published" ? "Update" : "Publish"}
            </button>
            <button type="button" className="btn-outline flex-1" disabled={!!busy} onClick={() => save("draft")}>
              {busy === "draft" ? "Saving…" : post.status === "published" ? "Unpublish" : "Save draft"}
            </button>
          </div>
          {post.id && (
            <Link href={`/admin/posts/${post.id}/preview`} target="_blank" className="block text-center text-sm text-brand-700 hover:underline">
              Preview saved version ↗
            </Link>
          )}
        </div>

        <div className="card space-y-4 p-4">
          <div>
            <label htmlFor="slug" className="field-label">
              URL
            </label>
            <div className="flex items-center rounded-xl border border-line bg-white focus-within:border-brand-500">
              <span className="pl-3 text-sm text-muted">/blog/</span>
              <input
                id="slug"
                value={post.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                }}
                className="w-full rounded-r-xl px-1 py-2.5 text-sm focus:outline-none"
              />
            </div>
            {fieldErr("slug")}
          </div>
          <div>
            <label htmlFor="category" className="field-label">
              Category
            </label>
            <input id="category" list="categories" value={post.category} maxLength={40} onChange={(e) => set("category", e.target.value)} className="field py-2.5 text-sm" />
            <datalist id="categories">
              {[...new Set([...CATEGORIES, ...categories])].map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            {fieldErr("category")}
          </div>
          <div>
            <label htmlFor="author" className="field-label">
              Author name
            </label>
            <input id="author" value={post.authorName} maxLength={80} onChange={(e) => set("authorName", e.target.value)} className="field py-2.5 text-sm" />
            {fieldErr("authorName")}
          </div>
          <div>
            <label htmlFor="publishedAt" className="field-label">
              Publish date (Lagos time)
            </label>
            <input id="publishedAt" type="datetime-local" value={post.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} className="field py-2.5 text-sm" />
            <p className="mt-1 text-xs text-muted">Leave empty to publish now. A future date schedules the post.</p>
            {fieldErr("publishedAt")}
          </div>
        </div>

        <div className="card space-y-3 p-4">
          <p className="field-label">Featured image</p>
          {post.featuredImage ? (
            <div className="relative aspect-[16/9] overflow-hidden rounded-lg">
              <Image src={post.featuredImage} alt="" fill sizes="320px" className="object-cover" />
            </div>
          ) : (
            <p className="text-sm text-muted">Shown on the blog list, at the top of the post and when shared on social media.</p>
          )}
          <div className="flex gap-2">
            <button type="button" className="btn-outline min-h-9 flex-1 px-3 py-1.5 text-xs" disabled={!!busy} onClick={() => featuredInput.current?.click()}>
              {busy === "featured" ? "Uploading…" : post.featuredImage ? "Replace" : "Upload image"}
            </button>
            {post.featuredImage && (
              <button type="button" className="min-h-9 rounded-full px-3 text-xs text-crown-600 hover:underline" onClick={() => set("featuredImage", "")}>
                Remove
              </button>
            )}
          </div>
          {fieldErr("featuredImage")}
          <input
            ref={featuredInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              setBusy("featured");
              try {
                set("featuredImage", (await upload(f)).url);
              } catch (err) {
                setNotice({ ok: false, text: err instanceof Error ? err.message : "Upload failed." });
              }
              setBusy(null);
            }}
          />
        </div>

        <details className="card p-4">
          <summary className="cursor-pointer text-sm font-semibold">Summary and SEO</summary>
          <div className="mt-4 space-y-4">
            <Counted id="excerpt" label="Summary" hint="Shown on blog cards. Left empty, we use the first sentences." max={300} value={post.excerpt} onChange={(v) => set("excerpt", v)} textarea />
            <Counted id="metaTitle" label="Search title" hint="Defaults to the post title." max={70} value={post.metaTitle} onChange={(v) => set("metaTitle", v)} />
            <Counted id="metaDescription" label="Search description" hint="About 150 characters." max={170} value={post.metaDescription} onChange={(v) => set("metaDescription", v)} textarea />
          </div>
        </details>

        {post.id && (
          <button
            type="button"
            className="w-full rounded-full px-3 py-2 text-sm text-crown-600 hover:bg-red-50"
            disabled={!!busy}
            onClick={async () => {
              if (!window.confirm("Delete this post permanently?")) return;
              setBusy("delete");
              const res = await deletePostAction(post.id!);
              setBusy(null);
              if (!res.ok) return setNotice({ ok: false, text: res.error });
              router.replace("/admin");
              router.refresh();
            }}
          >
            Delete post
          </button>
        )}
      </aside>
    </div>
  );
}

function Counted({ id, label, hint, max, value, onChange, textarea }: { id: string; label: string; hint: string; max: number; value: string; onChange: (v: string) => void; textarea?: boolean }) {
  const Comp = textarea ? "textarea" : "input";
  return (
    <div>
      <label htmlFor={id} className="field-label flex justify-between">
        {label}
        <span className={`text-xs font-normal ${value.length > max ? "text-crown-600" : "text-muted"}`}>
          {value.length}/{max}
        </span>
      </label>
      <Comp id={id} value={value} maxLength={max} rows={3} onChange={(e) => onChange(e.target.value)} className="field py-2.5 text-sm" />
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}

function Toolbar({ editor, onImage, onDocx, busy }: { editor: Editor; onImage: () => void; onDocx: () => void; busy: string | null }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      code: e.isActive("codeBlock"),
      link: e.isActive("link"),
      left: e.isActive({ textAlign: "left" }),
      center: e.isActive({ textAlign: "center" }),
      right: e.isActive({ textAlign: "right" }),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();
  const btn = (label: string, Icon: React.ComponentType<{ className?: string }>, onClick: () => void, active = false, disabled = false) => (
    <button
      key={label}
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex size-9 items-center justify-center rounded-lg disabled:opacity-40 ${active ? "bg-brand-600 text-white" : "text-ink hover:bg-paper"}`}
    >
      <Icon className="size-4" />
    </button>
  );
  const sep = (k: string) => <span key={k} className="mx-1 h-6 w-px bg-line" aria-hidden />;
  return (
    <div role="toolbar" aria-label="Formatting" className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-line bg-white p-1.5">
      {btn("Heading", Heading2, () => c().toggleHeading({ level: 2 }).run(), s.h2)}
      {btn("Subheading", Heading3, () => c().toggleHeading({ level: 3 }).run(), s.h3)}
      {sep("a")}
      {btn("Bold", Bold, () => c().toggleBold().run(), s.bold)}
      {btn("Italic", Italic, () => c().toggleItalic().run(), s.italic)}
      {btn("Underline", UnderlineIcon, () => c().toggleUnderline().run(), s.underline)}
      {btn("Strikethrough", Strikethrough, () => c().toggleStrike().run(), s.strike)}
      {btn(
        "Link",
        Link2,
        () => {
          if (s.link) return c().unsetLink().run();
          const url = window.prompt("Link address (https://…)", "https://");
          if (!url) return;
          if (!/^(https?:\/\/|mailto:|tel:|\/)/i.test(url)) return window.alert("Links must start with https://, mailto:, tel: or /");
          c().extendMarkRange("link").setLink({ href: url }).run();
        },
        s.link,
      )}
      {sep("b")}
      {btn("Bulleted list", List, () => c().toggleBulletList().run(), s.bullet)}
      {btn("Numbered list", ListOrdered, () => c().toggleOrderedList().run(), s.ordered)}
      {btn("Quote", Quote, () => c().toggleBlockquote().run(), s.quote)}
      {btn("Code block", Code, () => c().toggleCodeBlock().run(), s.code)}
      {btn("Divider", Minus, () => c().setHorizontalRule().run())}
      {sep("c")}
      {btn("Align left", AlignLeft, () => c().setTextAlign("left").run(), s.left)}
      {btn("Align centre", AlignCenter, () => c().setTextAlign("center").run(), s.center)}
      {btn("Align right", AlignRight, () => c().setTextAlign("right").run(), s.right)}
      {sep("d")}
      {btn(busy === "image" ? "Uploading image…" : "Insert image", ImagePlus, onImage, false, !!busy)}
      {btn(busy === "docx" ? "Importing…" : "Import from Word (.docx)", FileUp, onDocx, false, !!busy)}
      {sep("e")}
      {btn("Undo", Undo2, () => c().undo().run(), false, !s.canUndo)}
      {btn("Redo", Redo2, () => c().redo().run(), false, !s.canRedo)}
    </div>
  );
}
