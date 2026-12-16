// The school and its sister sites (plan section 21). The school's own brand, Home and first breadcrumb always lead to
// the school. A separate "Back to Islam Museum" link, in the header's More panel and in the footer, leads to the
// museum in the menu language, and to /en/ when no script runs. These tests follow each link to its real
// destination and come back with the browser's Back button. The museum itself is never contacted: its address is
// answered here by a stand-in page.
import { test, expect } from "@playwright/test";
import { open, LESSON1, COURSE } from "./support.mjs";

const LOCALES = ["en", "ar", "ur", "fr", "es", "tr", "id"];
const MUSEUM = "https://islam.museum";

async function standInForMuseum(page) {
  const asked = [];
  await page.route(`${MUSEUM}/**`, (route) => {
    const r = route.request();
    asked.push({ url: r.url(), method: r.method(), referer: r.headers().referer ?? "", cookie: r.headers().cookie ?? "" });
    return route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: "<!doctype html><html lang=\"en\"><title>Museum stand-in</title><h1>Museum stand-in</h1></html>" });
  });
  return asked;
}
const offered = async (page) => page.locator("a[data-ui-choice]").evaluateAll((as) => as.map((a) => a.dataset.uiChoice));

test("the brand, Home and the first breadcrumb lead to the school's own home, never to the museum", async ({ page }) => {
  await open(page, LESSON1);
  const own = [page.locator("header.site-head a.brand"), page.locator("header.site-head nav.main-nav a").first(), page.locator("nav.crumbs a, .crumbs a").first()];
  for (const link of own) {
    const href = await link.evaluate((a) => a.href);
    expect(new URL(href).origin, href).toBe(new URL(page.url()).origin);
    expect(new URL(href).pathname, href).toBe("/en/");
  }
  await page.locator("header.site-head a.brand").click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("every kind of page has the museum link once in the header and once in the footer, as a plain same-tab link", async ({ page }) => {
  for (const path of ["/en/", COURSE, `${COURSE}unit-1/`, LESSON1, "/en/help/", "/en/privacy/"]) {
    await open(page, path);
    const links = page.locator("a[data-museum]");
    await expect(page.locator("header.site-head a[data-museum]"), path).toHaveCount(1);
    await expect(page.locator("footer a[data-museum]"), path).toHaveCount(1);
    // A lesson also has it in its own "Where am I?" navigation.
    await expect(page.locator("#main details.orient a[data-museum]"), path).toHaveCount(path === LESSON1 ? 1 : 0);
    await expect(links, path).toHaveCount(path === LESSON1 ? 3 : 2);
    for (const a of await links.all()) {
      expect(await a.getAttribute("href"), path).toBe(`${MUSEUM}/en/`);
      expect(await a.getAttribute("target"), path).toBeNull();
      expect((await a.textContent()).trim(), path).toBe("Back to Islam Museum");
    }
    // No other link in the page's chrome leaves for the museum, so the two are never doubled in one region.
    expect(await page.locator('[data-chrome] a[href^="https://islam.museum"]:not([data-museum])').count(), path).toBe(0);
  }
});

for (const loc of LOCALES) {
  test(`${loc} menus: the museum link goes to islam.museum/${loc}/ and Back returns to the lesson`, async ({ page }) => {
    const asked = await standInForMuseum(page);
    await open(page, `${LESSON1}?ui=${loc}`);
    test.skip(!(await offered(page)).includes(loc), `the ${loc} menu dictionary is not offered in this build`);
    expect(await page.evaluate(() => document.documentElement.dataset.ui)).toBe(loc);

    const inHeader = page.locator("header.site-head a[data-museum]");
    const inFooter = page.locator("footer a[data-museum]");
    await expect(inHeader).toHaveAttribute("href", `${MUSEUM}/${loc}/`);
    await expect(inFooter).toHaveAttribute("href", `${MUSEUM}/${loc}/`);
    // The link has words of its own in this language, and they are not the Home link's words.
    const label = (await inFooter.textContent()).trim();
    expect(label.length).toBeGreaterThan(3);
    expect(label).not.toBe((await page.locator("header.site-head nav.main-nav a").first().textContent()).trim());

    // Top utility area: open More and follow the link, as a learner would.
    await page.locator("header.site-head details.tool-more > summary").click();
    await expect(inHeader).toBeVisible();
    await inHeader.click();
    await expect(page).toHaveURL(`${MUSEUM}/${loc}/`);
    await expect(page.getByRole("heading", { name: "Museum stand-in" })).toBeVisible();
    // What the museum was sent: one plain request for that page, with no query, no referrer and no cookie.
    expect(asked.length).toBeGreaterThan(0);
    expect(asked[0]).toEqual({ url: `${MUSEUM}/${loc}/`, method: "GET", referer: "", cookie: "" });

    // Back: the same lesson, still in the same menu language.
    await page.goBack();
    await page.locator("html[data-ready]").waitFor({ state: "attached" });
    expect(new URL(page.url()).pathname).toBe(LESSON1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("The missing box");
    expect(await page.evaluate(() => document.documentElement.dataset.ui)).toBe(loc);

    // Footer: the same destination.
    await page.locator("footer a[data-museum]").click();
    await expect(page).toHaveURL(`${MUSEUM}/${loc}/`);

    // The lesson's own navigation ("Where am I?"): the same destination, and Back returns to the lesson.
    await page.goBack();
    await page.locator("html[data-ready]").waitFor({ state: "attached" });
    const inLesson = page.locator("#main details.orient a[data-museum]");
    await page.locator("#main details.orient > summary").click();
    await expect(inLesson).toBeVisible();
    await expect(inLesson).toHaveAttribute("href", `${MUSEUM}/${loc}/`);
    expect((await inLesson.textContent()).trim()).toBe(label);
    await inLesson.click();
    await expect(page).toHaveURL(`${MUSEUM}/${loc}/`);
    await page.goBack();
    expect(new URL(page.url()).pathname).toBe(LESSON1);
  });
}

test.describe("with scripts turned off", () => {
  test.use({ javaScriptEnabled: false });

  test("the museum link is still there and leads to the English museum", async ({ page }) => {
    const asked = await standInForMuseum(page);
    await page.goto(LESSON1);
    await expect(page.locator("footer a[data-museum]")).toHaveAttribute("href", `${MUSEUM}/en/`);
    await page.locator("header.site-head details.tool-more > summary").click();
    const inHeader = page.locator("header.site-head a[data-museum]");
    await expect(inHeader).toBeVisible();
    await expect(inHeader).toHaveAttribute("href", `${MUSEUM}/en/`);
    await inHeader.click();
    await expect(page).toHaveURL(`${MUSEUM}/en/`);
    expect(asked[0]).toMatchObject({ url: `${MUSEUM}/en/`, method: "GET", referer: "" });
    await page.goBack();
    expect(new URL(page.url()).pathname).toBe(LESSON1);
    // The school's own Home still leads to the school.
    expect(await page.locator("header.site-head a.brand").getAttribute("href")).toBe("/en/");
  });
});
