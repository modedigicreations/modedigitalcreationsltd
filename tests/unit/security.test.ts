import { test } from "node:test";
import assert from "node:assert/strict";
import { clientIpFrom } from "@/lib/client-ip";
import { sanitizeArticleHtml } from "@/lib/post-content";

const h = (o: Record<string, string>) => new Headers(o);

test("clientIpFrom prefers the edge's X-Real-IP", () => {
  assert.equal(clientIpFrom(h({ "x-real-ip": "203.0.113.9", "x-forwarded-for": "1.1.1.1" })), "203.0.113.9");
});

test("clientIpFrom ignores a forged left-most X-Forwarded-For entry", () => {
  assert.equal(clientIpFrom(h({ "x-forwarded-for": "6.6.6.6, 203.0.113.9" })), "203.0.113.9");
});

test("clientIpFrom returns null for junk", () => {
  assert.equal(clientIpFrom(h({ "x-real-ip": "nope", "x-forwarded-for": "also-nope" })), null);
  assert.equal(clientIpFrom(h({})), null);
});

test("sanitizer drops script, event handlers and javascript: links", () => {
  const out = sanitizeArticleHtml('<p onclick="x()">hi<script>alert(1)</script><a href="javascript:alert(1)">l</a></p>');
  assert.doesNotMatch(out, /script|onclick|javascript/i);
});

test("sanitizer blocks protocol-relative links, including the backslash form", () => {
  assert.ok(!sanitizeArticleHtml('<a href="/\\evil.example">x</a>').includes("evil.example"));
  assert.ok(!sanitizeArticleHtml('<a href="//evil.example">x</a>').includes("evil.example"));
  assert.ok(sanitizeArticleHtml('<a href="/blog/ok">x</a>').includes('href="/blog/ok"'));
});

test("sanitizer keeps only our own images", () => {
  assert.equal(sanitizeArticleHtml('<img src="https://evil.example/x.png">'), "");
  assert.ok(sanitizeArticleHtml('<img src="/media/x.webp" alt="a">').includes("/media/x.webp"));
});
