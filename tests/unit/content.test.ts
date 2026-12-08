import { test } from "node:test";
import assert from "node:assert/strict";
import { docText, makeExcerpt, readingMinutes, sanitizeArticleHtml, slugify } from "@/lib/post-content";

test("slugify makes clean URLs", () => {
  assert.equal(slugify("How to Write a Business Plan: A Step-by-Step Guide"), "how-to-write-a-business-plan-a-step-by-step-guide");
  assert.equal(slugify("  Café & Co!! "), "cafe-and-co");
  assert.equal(slugify("---"), "");
  assert.ok(slugify("a ".repeat(200)).length <= 90);
  assert.ok(!slugify("a ".repeat(200)).endsWith("-"));
});

test("sanitizeArticleHtml strips scripts, handlers and foreign images", () => {
  const out = sanitizeArticleHtml(
    `<p onclick="x()">Hi<script>alert(1)</script></p><img src="https://evil.test/a.png"><img src="/media/abc.webp" alt="ok"><a href="javascript:alert(1)">bad</a><a href="https://mode.ng">good</a><iframe src="x"></iframe>`,
  );
  assert.ok(!out.includes("script"));
  assert.ok(!out.includes("onclick"));
  assert.ok(!out.includes("evil.test"));
  assert.ok(out.includes('src="/media/abc.webp"'));
  assert.ok(!out.includes("javascript:"));
  assert.ok(out.includes('rel="noopener noreferrer nofollow"'));
  assert.ok(!out.includes("iframe"));
});

test("sanitizeArticleHtml keeps only text-align styles", () => {
  const out = sanitizeArticleHtml(`<p style="text-align: center; background:url(x)">a</p><p style="color:red">b</p>`);
  assert.ok(out.includes('<p style="text-align: center">a</p>'));
  assert.ok(out.includes("<p>b</p>"));
});

test("docText, readingMinutes and makeExcerpt", () => {
  const doc = { type: "doc", content: [{ type: "heading", content: [{ type: "text", text: "Title" }] }, { type: "paragraph", content: [{ type: "text", text: "Body text here." }] }] };
  assert.equal(docText(doc), "Title Body text here.");
  assert.equal(docText({ type: "nope" }), "");
  assert.equal(readingMinutes(""), 1);
  assert.equal(readingMinutes("word ".repeat(660).trim()), 3);
  const long = "lorem ipsum ".repeat(40);
  const ex = makeExcerpt(long);
  assert.ok(ex.endsWith("…") && ex.length <= 181);
  assert.equal(makeExcerpt("short"), "short");
});
