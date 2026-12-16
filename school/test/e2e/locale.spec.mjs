// Menu languages (plan section 20): one English page at one address; the menus follow an
// explicit choice, then a remembered choice, then the browser's first language, then English.
// Lessons stay in English, left to right, whatever the menus do.
import { test, expect } from "@playwright/test";
import { open, LESSON1, COURSE, intoCourse, storageOf, expectNoSidewaysScroll, choose } from "./support.mjs";
import AxeBuilder from "@axe-core/playwright";

const offered = async (page) => page.locator("a[data-ui-choice]").evaluateAll((as) => as.map((a) => a.dataset.uiChoice));
const ui = (page) => page.evaluate(() => ({ ui: document.documentElement.dataset.ui, dir: document.documentElement.dataset.uiDir, lang: document.documentElement.lang, docDir: document.documentElement.dir }));

test("the bare address opens the English school", async ({ page }) => {
  const res = await page.goto("/");
  expect(res.request().redirectedFrom()?.url() ?? "").toMatch(/\/$/);
  await expect(page).toHaveURL(/\/en\/$/);
});

test("an English browser gets English menus, and nothing is stored", async ({ page }) => {
  await open(page, "/en/");
  expect(await ui(page)).toEqual({ ui: "en", dir: "ltr", lang: "en", docDir: "ltr" });
  expect(await storageOf(page)).toEqual({ local: {}, session: {}, cookie: "" });
});

test.describe("a browser whose first language is Arabic", () => {
  test.use({ locale: "ar-EG" });

  test("gets Arabic menus, right to left, around an English lesson", async ({ page }) => {
    await open(page, LESSON1);
    test.skip(!(await offered(page)).includes("ar"), "the Arabic menu dictionary is not offered in this build");
    expect(await ui(page)).toMatchObject({ ui: "ar", dir: "rtl", lang: "en", docDir: "ltr" });
    const head = page.locator("header.site-head");
    await expect(head).toHaveAttribute("dir", "rtl");
    await expect(head).toHaveAttribute("lang", "ar");
    expect(await head.locator('[data-i18n="nav.home"]').textContent()).toMatch(/[؀-ۿ]/);
    // The lesson itself has not moved or changed language.
    await expect(page.locator("#main")).toHaveAttribute("lang", "en");
    await expect(page.locator("#main")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("The missing box");
    expect(await page.locator("#step-open .story p").first().evaluate((el) => getComputedStyle(el).direction)).toBe("ltr");
    // Buttons inside the lesson are menu text: translated, and marked so a screen reader switches voice.
    const check = page.locator("#is-g06-u1-l1-predict button[type=submit] [data-i18n]");
    expect(await check.textContent()).toMatch(/[؀-ۿ]/);
    await expect(check).toHaveAttribute("lang", "ar");
    // The address and the canonical link are still the one English page.
    await expect(page).toHaveURL(new RegExp(`${LESSON1}$`));
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://school.islam.museum${LESSON1}`);
    // Choosing by browser language stores nothing.
    expect(await storageOf(page)).toEqual({ local: {}, session: {}, cookie: "" });
    await expectNoSidewaysScroll(page);
  });

  test("says before entry that the course is in English", async ({ page }) => {
    await open(page, "/en/");
    test.skip(!(await offered(page)).includes("ar"), "the Arabic menu dictionary is not offered in this build");
    const label = page.locator('main [data-i18n="course.english"]').first();
    await expect(label).toBeVisible();
    expect(await label.textContent()).toMatch(/[؀-ۿ]/);
  });

  test("is told plainly when the translation has not been reviewed", async ({ page }) => {
    await open(page, "/en/");
    test.skip(!(await offered(page)).includes("ar"), "the Arabic menu dictionary is not offered in this build");
    const reviewed = await page.evaluate(() => (window.__SCHOOL__ ?? {}).reviewed ?? null);
    const note = page.locator("[data-ui-unreviewed]");
    if (reviewed && reviewed.includes("ar")) await expect(note).toBeHidden();
    else await expect(note).not.toHaveAttribute("hidden", "");
  });

  test("passes the automated checks with right-to-left menus", async ({ page }) => {
    for (const path of ["/en/", LESSON1, "/en/my-work/", "/en/help/"]) {
      await open(page, path);
      test.skip(!(await offered(page)).includes("ar"), "the Arabic menu dictionary is not offered in this build");
      const res = await new AxeBuilder({ page }).options({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } }).analyze();
      expect(res.violations.map((v) => `${path}: ${v.id} ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`).join("\n")).toBe("");
      await expectNoSidewaysScroll(page);
    }
  });

  test("can switch to English in one step, without the page moving", async ({ page }) => {
    await open(page, `${LESSON1}#step-repair`);
    test.skip(!(await offered(page)).includes("ar"), "the Arabic menu dictionary is not offered in this build");
    await page.locator(".tool-more > summary").click();
    await page.locator('a[data-ui-choice="en"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-ui", "en");
    await expect(page.locator(".step.is-current")).toHaveAttribute("id", "step-repair");
    await expect(page.locator('header.site-head [data-i18n="nav.home"]')).toHaveText("Home");
  });
});

test.describe("a browser that lists German first and Arabic second", () => {
  test.use({ locale: "de-DE" });
  test("gets English: a second-choice language is not guessed at", async ({ page, context }) => {
    await context.addInitScript(() => Object.defineProperty(navigator, "languages", { get: () => ["de-DE", "ar", "ur"] }));
    await open(page, "/en/");
    expect((await ui(page)).ui).toBe("en");
  });
});

for (const [locale, want, script] of [["ur-PK", "ur", /[؀-ۿ]/], ["fr-CA", "fr", /[a-zà-ÿ]/i], ["es-419", "es", /[a-zñ]/i], ["tr-TR", "tr", /[a-zçğıöşü]/i], ["id-ID", "id", /[a-z]/i]]) {
  test.describe(`a browser set to ${locale}`, () => {
    test.use({ locale });
    test(`gets ${want} menus with its regional setting ignored`, async ({ page }) => {
      await open(page, COURSE);
      test.skip(!(await offered(page)).includes(want), `the ${want} menu dictionary is not offered in this build`);
      const state = await ui(page);
      expect(state.ui).toBe(want);
      expect(state.dir).toBe(want === "ur" ? "rtl" : "ltr");
      const home = page.locator('header.site-head [data-i18n="nav.home"]');
      expect(await home.textContent()).toMatch(script);
      if (want !== "id") expect(await home.textContent()).not.toBe("Home");
      await expect(page.locator("#main")).toHaveAttribute("lang", "en");
      await expectNoSidewaysScroll(page);
    });
  });
}

test("?ui= chooses the menus for this visit and beats the browser", async ({ page }) => {
  await open(page, "/en/?ui=fr");
  test.skip(!(await offered(page)).includes("fr"), "the French menu dictionary is not offered in this build");
  expect((await ui(page)).ui).toBe("fr");
  // The choice travels with the links instead of being stored.
  expect(await storageOf(page)).toEqual({ local: {}, session: {}, cookie: "" });
  await intoCourse(page);
  await page.locator(`main a[href*='${LESSON1}']`).first().click();
  await page.locator("html[data-ready]").waitFor({ state: "attached" });
  expect((await ui(page)).ui).toBe("fr");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://school.islam.museum${LESSON1}`);
});

test("a nonsense ?ui= value is ignored", async ({ page }) => {
  for (const bad of ["zz", "ar-EG", "%3Cscript%3E", "../ar", ""]) {
    await open(page, `/en/?ui=${bad}`);
    expect((await ui(page)).ui, `?ui=${bad}`).toBe("en");
  }
});

test("the menu language is remembered only when the reader ticks the box", async ({ page }) => {
  await open(page, "/en/");
  test.skip(!(await offered(page)).includes("fr"), "the French menu dictionary is not offered in this build");
  await page.locator(".tool-more > summary").click();
  await page.locator('a[data-ui-choice="fr"]').click();
  await expect(page.locator("html")).toHaveAttribute("data-ui", "fr");
  expect((await storageOf(page)).local).toEqual({});
  await page.locator("[data-ui-remember]").check();
  const kept = JSON.parse((await storageOf(page)).local["school.v1"]);
  expect(kept.ui).toBe("fr");
  // A new visit with no ?ui= now opens in French.
  await open(page, COURSE);
  expect((await ui(page)).ui).toBe("fr");
  // Unticking forgets it again.
  await page.locator(".tool-more > summary").click();
  await page.locator("[data-ui-remember]").uncheck();
  const after = (await storageOf(page)).local["school.v1"];
  expect(after ? JSON.parse(after).ui ?? "" : "").toBe("");
});

test("the language list names each language in its own words and marks the current one", async ({ page }) => {
  await open(page, "/en/");
  const names = await page.locator("a[data-ui-choice]").evaluateAll((as) => Object.fromEntries(as.map((a) => [a.dataset.uiChoice, { text: a.textContent.trim(), lang: a.lang, current: a.getAttribute("aria-current") }])));
  expect(names.en.text).toBe("English");
  expect(names.en.current).toBe("true");
  if (names.ar) { expect(names.ar.text).toMatch(/[؀-ۿ]/); expect(names.ar.lang).toBe("ar"); }
  if (names.fr) expect(names.fr.text).toBe("Français");
});

// The founder's brief names these browser settings. Each opens a lesson; the menus, their direction and the
// page's one address are checked as rendered. (ar-EG, ur-PK, fr-CA, tr-TR, id-ID and de-DE-then-ar are above.)
for (const [locale, want] of [["en-CA", "en"], ["es-MX", "es"], ["fa-IR", "en"]]) {
  test.describe(`a browser set to ${locale}`, () => {
    test.use({ locale });
    test(`gets ${want} menus on the one English lesson page`, async ({ page }) => {
      await open(page, LESSON1);
      test.skip(want !== "en" && !(await offered(page)).includes(want), `the ${want} menu dictionary is not offered in this build`);
      expect(await ui(page)).toEqual({ ui: want, dir: "ltr", lang: "en", docDir: "ltr" });
      const home = page.locator('header.site-head [data-i18n="nav.home"]');
      if (want === "en") await expect(home).toHaveText("Home"); else expect((await home.textContent()).trim()).not.toBe("Home");
      await expect(page.locator("#main")).toHaveAttribute("lang", "en");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("The missing box");
      await expect(page).toHaveURL(new RegExp(`${LESSON1}$`));
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://school.islam.museum${LESSON1}`);
      expect(await storageOf(page)).toEqual({ local: {}, session: {}, cookie: "" });
    });
  });
}

test.describe("a browser that gives no usable language", () => {
  // The context itself is Arabic, so English here proves the page read the (broken) list and did not guess.
  test.use({ locale: "ar-EG" });
  for (const kind of ["empty", "invalid", "missing"]) {
    test(`${kind} language data gives English menus`, async ({ page, context }) => {
      await context.addInitScript((k) => {
        const list = k === "empty" ? [] : k === "invalid" ? ["not a tag", "ar"] : undefined;
        const one = k === "empty" ? "" : k === "invalid" ? "not a tag" : undefined;
        Object.defineProperty(navigator, "languages", { get: () => list, configurable: true });
        Object.defineProperty(navigator, "language", { get: () => one, configurable: true });
      }, kind);
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await open(page, LESSON1);
      expect(await ui(page)).toEqual({ ui: "en", dir: "ltr", lang: "en", docDir: "ltr" });
      await expect(page.locator('header.site-head [data-i18n="nav.home"]')).toHaveText("Home");
      expect(errors).toEqual([]);
    });
  }
});

test.describe("a browser that refuses storage", () => {
  test.use({ locale: "fr-CA" });
  test("still gets its menus, a working lesson and a language switch, and says it cannot remember", async ({ page, context }) => {
    await context.addInitScript(() => {
      const refuse = { get() { throw new DOMException("The operation is insecure.", "SecurityError"); }, configurable: true };
      Object.defineProperty(window, "localStorage", refuse);
      Object.defineProperty(window, "sessionStorage", refuse);
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await open(page, `${LESSON1}?ui=en`);
    // The lesson still marks an answer.
    const out = await choose(page.locator("#step-open"), "stolen");
    await expect(out).toBeVisible();
    // The browser's language still chooses the menus, and an explicit change still works.
    await open(page, LESSON1);
    test.skip(!(await offered(page)).includes("fr"), "the French menu dictionary is not offered in this build");
    expect((await ui(page)).ui).toBe("fr");
    await page.locator(".tool-more > summary").click();
    await page.locator('a[data-ui-choice="tr"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-ui", "tr");
    // Asking it to remember does not break the page; the choice simply is not kept.
    await page.locator("[data-ui-remember]").check().catch(() => {});
    await open(page, LESSON1);
    expect((await ui(page)).ui).toBe("fr");
    expect(errors).toEqual([]);
  });
});
