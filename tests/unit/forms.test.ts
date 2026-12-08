import { test } from "node:test";
import assert from "node:assert/strict";
import { contactSchema, fieldErrors, newsletterSchema, TOPICS } from "@/lib/validation";
import { postInputSchema } from "@/lib/post-input";
import { rateLimit, resetRateLimits } from "@/lib/rate-limit";

const good = { name: "Ada Obi", email: " ADA@Example.com ", phone: "+234 806 000 0000", company: "", topic: TOPICS[0], message: "I would like a demo please." };

test("contactSchema accepts valid input and normalises it", () => {
  const r = contactSchema.safeParse(good);
  assert.ok(r.success);
  assert.equal(r.data.email, "ada@example.com");
  assert.equal(r.data.company, undefined);
});

test("contactSchema reports field errors", () => {
  const r = contactSchema.safeParse({ ...good, email: "nope", phone: "abc", message: "hi", topic: "Other" });
  assert.ok(!r.success);
  const errs = fieldErrors(r.error);
  assert.deepEqual(Object.keys(errs).sort(), ["email", "message", "phone", "topic"]);
});

test("newsletterSchema", () => {
  assert.ok(newsletterSchema.safeParse({ email: "a@b.co" }).success);
  assert.ok(!newsletterSchema.safeParse({ email: "a@" }).success);
});

const post = {
  title: "Hello world",
  slug: "hello-world",
  category: "News",
  authorName: "MODE",
  status: "draft",
  content: JSON.stringify({ type: "doc", content: [] }),
  featuredImage: "",
};

test("postInputSchema validates slug, images and content", () => {
  assert.ok(postInputSchema.safeParse(post).success);
  assert.ok(!postInputSchema.safeParse({ ...post, slug: "Bad Slug" }).success);
  assert.ok(!postInputSchema.safeParse({ ...post, featuredImage: "https://evil.test/x.png" }).success);
  assert.ok(postInputSchema.safeParse({ ...post, featuredImage: "/media/0b5d6a8e-1c2d-4e5f-8a9b-0c1d2e3f4a5b.webp" }).success);
  assert.ok(postInputSchema.safeParse({ ...post, featuredImage: "/images/site/business.webp" }).success);
  assert.ok(!postInputSchema.safeParse({ ...post, content: "{not json" }).success);
  assert.ok(!postInputSchema.safeParse({ ...post, content: JSON.stringify({ type: "paragraph" }) }).success);
});

test("rateLimit allows up to the limit within a window", () => {
  resetRateLimits();
  const t = 1_000_000;
  for (let i = 0; i < 3; i++) assert.ok(rateLimit("k", 3, 1000, t + i));
  assert.equal(rateLimit("k", 3, 1000, t + 10), false);
  assert.ok(rateLimit("other", 3, 1000, t + 10));
  assert.ok(rateLimit("k", 3, 1000, t + 2000));
});
