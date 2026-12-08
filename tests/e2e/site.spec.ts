import { expect, test, type Page } from "@playwright/test";
import { startSmtpSink } from "./smtp-sink";

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "page scrolls sideways").toBeLessThanOrEqual(1);
}

const pages = [
  ["/", /tech behind schools/i],
  ["/products", /software we build/i],
  ["/products/modecbt", /MODECBT/i],
  ["/products/legalos", /LegalOS/i],
  ["/services", /build it, host it/i],
  ["/about", /digital company/i],
  ["/team", /people who turn ideas/i],
  ["/contact", /build something great/i],
  ["/blog", /blog|insights/i],
  ["/privacy", /privacy/i],
] as const;

for (const [path, heading] of pages) {
  test(`${path} renders without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toContainText(heading);
    await noHorizontalScroll(page);
    // every image loads: scroll through the page so lazy images load too
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
    });
    await page.waitForLoadState("networkidle");
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src));
    expect(broken).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("unknown pages return 404", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
});

test("old WordPress URLs redirect", async ({ page }) => {
  await page.goto("/privacy-policy");
  await expect(page).toHaveURL(/\/privacy$/);
});

test("contact form validates then emails info@", async ({ page }) => {
  const sink = await startSmtpSink(2526);
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await page.getByLabel("Your name").fill("Ada Obi");
  await page.getByLabel("Email", { exact: true }).fill(`ada+${test.info().project.name}@example.com`);
  await page.getByLabel("What is it about?").selectOption({ index: 1 });
  await page.getByLabel("Message").fill("I would like a demo of MODECBT for our school.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/thank|received|get back/i)).toBeVisible();
  await expect.poll(() => sink.messages.length, { timeout: 15_000 }).toBe(1);
  const mail = sink.messages[0];
  expect(mail.to).toEqual(["info@modedigitalcreations.ng"]);
  expect(mail.data).toMatch(/^Subject: Website enquiry:/m);
  expect(mail.data).toMatch(/^Reply-To: ada\+/im);
  expect(mail.data).toContain("I would like a demo of MODECBT");
  await sink.close();
});

test("newsletter sign-up", async ({ page }) => {
  await page.goto("/blog");
  const form = page.locator("footer");
  await form.getByLabel("Email address").fill(`reader+${test.info().project.name}@example.com`);
  await form.getByRole("button", { name: "Subscribe" }).click();
  await expect(form.getByRole("status")).toContainText(/subscribed|thanks|welcome/i);
});

test("staff login is reachable from the site header", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("link", { name: "Staff login" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByRole("heading", { name: "Staff sign in" })).toBeVisible();
});

test("admin is gated", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("staff can publish a post and update the team page", async ({ page }) => {
  const title = `E2E post ${test.info().project.name} ${Date.now()}`;
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("e2e-admin@example.test");
  await page.getByLabel("Password").fill("wrong-password-1");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("Password").fill("e2e-password-123");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);

  await page.goto("/admin/posts/new");
  await page.getByPlaceholder("Post title").fill(title);
  const body = page.getByLabel("Post body");
  await body.click();
  await body.pressSequentially("This post was written by the end-to-end test to check publishing works.");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Published." })).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/posts\/[0-9a-f-]{36}\?saved=published$/);
  await page.getByRole("button", { name: "Update" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Published." })).toBeVisible();

  await page.goto("/blog");
  await page.getByRole("link", { name: title }).first().click();
  await expect(page.locator("h1")).toHaveText(title);
  await expect(page.getByText("written by the end-to-end test").first()).toBeVisible();
  await noHorizontalScroll(page);

  // The team page is edited from the admin area too, with no code change.
  const project = test.info().project.name;
  await page.goto("/admin");
  await page.getByRole("link", { name: "Team", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Team", exact: true })).toBeVisible();

  // edit an existing member
  await page.getByRole("link", { name: "Tari Meli" }).click();
  const role = `Head of Partnerships ${project}`;
  await page.getByLabel("Role or job title").fill(role);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");

  // add a new member, hidden at first
  const name = `Ada Test ${project}`;
  await page.goto("/admin/team/new");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Role or job title").fill("Product Designer");
  await page.getByLabel("Short bio").fill("Designs friendly product experiences.");
  await page.getByLabel("Show on the public team page").uncheck();
  await page.getByRole("button", { name: "Add to team" }).click();
  await expect(page.getByRole("status")).toContainText("Team member added");

  await page.goto("/team");
  await expect(page.getByText(role)).toBeVisible();
  await expect(page.getByText(name)).toHaveCount(0);
  await noHorizontalScroll(page);

  // publish them
  await page.goto("/admin/team");
  await page.getByRole("link", { name }).click();
  await page.getByLabel("Show on the public team page").check();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.goto("/team");
  await expect(page.getByRole("heading", { name })).toBeVisible();
});
