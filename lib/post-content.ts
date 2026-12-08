import DOMPurify from "isomorphic-dompurify";

export type TiptapDoc = { type: "doc"; content?: TiptapNode[] };
export type TiptapNode = { type: string; text?: string; content?: TiptapNode[]; attrs?: Record<string, unknown>; marks?: unknown[] };

export function isTiptapDoc(v: unknown): v is TiptapDoc {
  return !!v && typeof v === "object" && (v as { type?: unknown }).type === "doc";
}

/** Plain text of a TipTap document (for excerpts, reading time and search). */
export function docText(doc: unknown): string {
  const out: string[] = [];
  const walk = (n: TiptapNode) => {
    if (n.text) out.push(n.text);
    n.content?.forEach(walk);
    if (["paragraph", "heading", "listItem", "blockquote"].includes(n.type)) out.push(" ");
  };
  if (isTiptapDoc(doc)) doc.content?.forEach(walk);
  return out.join("").replace(/\s+/g, " ").trim();
}

export function readingMinutes(text: string) {
  const words = text ? text.split(/\s+/).length : 0;
  return Math.max(1, Math.round(words / 220));
}

export function makeExcerpt(text: string, max = 180) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), 80))}…`;
}

export { slugify } from "@/lib/slug";

/** Strict allow-list for article HTML. Images may only come from our own /media route or /images. */
export function sanitizeArticleHtml(html: string) {
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "br", "strong", "em", "u", "s", "code", "pre", "blockquote", "ul", "ol", "li", "h2", "h3", "h4", "a", "img", "hr"],
    ALLOWED_ATTR: ["href", "src", "alt", "title", "rel", "target", "style"],
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|\/(?![\/\\])|#)/i,
  });
  // Only keep text-align styles; drop every other inline style.
  return clean
    .replace(/ style="([^"]*)"/g, (_m, css: string) => {
      const m = /text-align:\s*(left|right|center|justify)/i.exec(css);
      return m ? ` style="text-align: ${m[1].toLowerCase()}"` : "";
    })
    .replace(/<img ([^>]*?)src="(?!\/(media|images)\/)[^"]*"([^>]*)>/g, "")
    .replace(/<a /g, '<a rel="noopener noreferrer nofollow" ');
}
