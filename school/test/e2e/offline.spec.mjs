// Saving the course for use without a connection: asked for, verified, and still nothing about
// the reader is stored or sent.
import { test, expect } from "@playwright/test";
import { open, LESSON1, COURSE, storageOf } from "./support.mjs";

test("the course can be saved, then read with no connection", async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "service workers are exercised once, on the desktop project");
  test.setTimeout(90_000);
  await open(page, "/en/my-work/");
  const box = page.locator("[data-offline]").first();
  await expect(box).toBeVisible();
  // Nothing is downloaded until the reader asks.
  expect(await page.evaluate(async () => (await caches.keys()).length)).toBe(0);
  expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
  await box.getByRole("button", { name: "Save for offline use" }).click();
  await expect(box).toContainText("Saved on this device", { timeout: 60_000 });

  const saved = await page.evaluate(async () => { const keys = await caches.keys(); const c = await caches.open(keys[0]); return { keys, n: (await c.keys()).length }; });
  expect(saved.keys).toHaveLength(1);
  expect(saved.keys[0]).toMatch(/^school-pack-[0-9a-f]+$/);
  expect(saved.n).toBeGreaterThan(20);
  // Saving the course is not the same as remembering the reader.
  expect(await storageOf(page)).toEqual({ local: {}, session: {}, cookie: "" });

  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.goto(LESSON1);
  await page.locator("html[data-ready]").waitFor({ state: "attached" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The missing box");
  await expect(page.locator("#step-read .ar.quran").first()).toBeAttached();
  // Styles and fonts came from the saved copy too.
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".btn-main")).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
  await page.goto(COURSE);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // A page that is not in the pack gets the school's own "not found" page, not a browser error.
  const miss = await page.goto("/en/not-a-real-page/");
  expect(miss.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await context.setOffline(false);
});

test("the saved copy can be removed again", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "service workers are exercised once, on the desktop project");
  test.setTimeout(90_000);
  await open(page, "/en/my-work/");
  const box = page.locator("[data-offline]").first();
  await box.getByRole("button", { name: "Save for offline use" }).click();
  await expect(box).toContainText("Saved on this device", { timeout: 60_000 });
  await box.getByRole("button", { name: "Remove the saved copy" }).click();
  await expect(box).toContainText("The saved copy was removed");
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).length)).toBe(0);
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
});

test("the list of files to save is exact: every size and checksum matches", async ({ request }) => {
  const manifest = await (await request.get("/offline/manifest.json")).json();
  expect(manifest.format).toBe("im.school.offline/1");
  // The pack grows with every course, so the time allowed grows with it.
  test.setTimeout(Math.max(90_000, manifest.files.length * 200));
  const { createHash } = await import("node:crypto");
  for (const f of manifest.files) {
    const res = await request.get(f.path);
    expect(res.status(), f.path).toBe(200);
    const body = await res.body();
    expect(body.length, f.path).toBe(f.bytes);
    expect(createHash("sha256").update(body).digest("hex"), f.path).toBe(f.sha256);
  }
});
