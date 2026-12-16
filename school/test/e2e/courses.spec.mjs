// What only a school with several courses has. Skipped while the catalogue holds one course; run it then
// with SCHOOL_E2E_ROOT=courses, which builds a temporary school of three.
import { test, expect } from "@playwright/test";
import { open, COURSE, LESSON1, intoCourse } from "./support.mjs";

test.beforeEach(async ({ request }) => {
  const res = await request.get(`${COURSE}practice/`);
  test.skip(res.status() === 404, "this school has one course");
});

test("the menu leads to the courses, and each card to its course", async ({ page }, info) => {
  await open(page, "/en/");
  const nav = info.project.name === "phone" ? page.locator("nav.tabbar") : page.locator("header.site-head nav.main-nav");
  await nav.getByRole("link", { name: "Courses" }).click();
  await expect(page).toHaveURL(/\/en\/grades\/6\/$/);
  await intoCourse(page);
  await expect(page).toHaveURL(new RegExp(`${COURSE}$`));
});

test("the continue button names the course, and quick review goes to that course's cards", async ({ page }) => {
  await open(page, `${LESSON1}#finish`);
  await page.locator("[data-memory-ask]").getByRole("button", { name: "Remember on this browser" }).click();
  // A review that is due: the record the lesson would have written a day ago.
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("school.v1"));
    s.due["is-g06.u1.l1.r1"] = [0, 0];
    localStorage.setItem("school.v1", JSON.stringify(s));
  });
  await open(page, "/en/practice/");
  const box = page.locator("[data-continue]");
  await expect(box).toContainText("Faith in everyday life");
  await box.getByRole("link", { name: "Quick review" }).click();
  await expect(page).toHaveURL(new RegExp(`${COURSE}practice/$`));
  await expect(page.locator("[data-quick-sub]")).toContainText("Due for review today: 1.");
  await expect(page.locator("[data-quick-list] .rc").first()).toHaveAttribute("data-recall", "is-g06.u1.l1.r1");
});

test("search on /en/explore/ finds lessons of every course", async ({ page }) => {
  await open(page, "/en/explore/");
  await page.locator("[data-search] input").fill("the missing box");
  const results = page.locator("[data-search-results] a");
  await expect(results.first()).toBeVisible();
  const courses = await results.evaluateAll((as) => new Set(as.map((a) => a.getAttribute("href").split("/")[4])).size);
  expect(courses).toBeGreaterThan(1);
});
