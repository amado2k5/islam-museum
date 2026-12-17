// What only a school with several courses has. Skipped while the catalogue holds one course; run it then
// with SCHOOL_E2E_ROOT=courses, which builds a temporary school of three.
import { test, expect } from "@playwright/test";
import { open, COURSE, LESSON1, intoCourse } from "./support.mjs";

test.beforeEach(async ({ request }) => {
  const res = await request.get(`${COURSE}practice/`);
  test.skip(res.status() === 404, "this school has one course");
});

test("the menu leads to the courses, and each card to its course", async ({ page, request }, info) => {
  // While every course is of one grade, "Courses" opens that grade's list; with a second grade it opens the list of every grade.
  const others = await Promise.all([1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].map(async (n) => (await request.get(`/en/grades/${n}/`)).ok()));
  const several = others.some(Boolean);
  await open(page, several ? "/en/help/" : "/en/");
  const nav = info.project.name === "phone" ? page.locator("nav.tabbar") : page.locator("header.site-head nav.main-nav");
  await nav.getByRole("link", { name: "Courses" }).click();
  await expect(page).toHaveURL(several ? /\/en\/courses\/$/ : /\/en\/grades\/6\/$/);
  // The menu marks where the reader is.
  await expect(nav.getByRole("link", { name: "Courses" })).toHaveAttribute("aria-current", "page");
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
  // Each course's own first lesson is searched by its title: courses need not share any word.
  await open(page, "/en/grades/6/");
  const courses = await page.locator(".course-list a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(courses.length).toBeGreaterThan(1);
  for (const course of courses) {
    await open(page, course);
    const title = await page.locator("[data-lesson-link]").first().getAttribute("href");
    await open(page, title);
    const words = (await page.locator("main h1").first().innerText()).trim();
    await open(page, "/en/explore/");
    await page.locator("[data-search] input").fill(words);
    await expect(page.locator(`[data-search-results] a[href^="${course}"]`).first()).toBeVisible();
  }
});

