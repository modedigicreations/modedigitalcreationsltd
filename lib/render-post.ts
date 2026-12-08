import "server-only";
import { generateHTML } from "@tiptap/html/server";
import { tiptapExtensions } from "@/lib/tiptap-extensions";
import { isTiptapDoc, sanitizeArticleHtml } from "@/lib/post-content";

export function renderPostHtml(doc: unknown): string {
  if (!isTiptapDoc(doc)) return "";
  try {
    return sanitizeArticleHtml(generateHTML(doc as Parameters<typeof generateHTML>[0], tiptapExtensions));
  } catch (e) {
    console.error("Failed to render post", e);
    return "";
  }
}
