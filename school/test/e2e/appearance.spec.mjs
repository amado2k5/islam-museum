// Appearance (System, Light, Dark, White): where it comes from on each kind of visit.
//
// A reader who opens the school on its own gets a saved choice, and otherwise the device's light or dark.
// A reader who follows the museum's link arrives with the museum's appearance in the fragment (`#theme=`);
// the school is another site and cannot read the museum's choice. It is taken only when the school would
// otherwise open in the opposite of it. With no memory chosen it then lasts for the visit: each school
// link that is followed hands it to the next page, and each page notes it on its own entry in the tab's
// history. Nothing is stored (decision D8), no address keeps it, and no other site can read it (D47).
import { test, expect } from "@playwright/test";
import { open, LESSON1, storageOf, watchNetwork, goStep } from "./support.mjs";

const EMPTY = { local: {}, session: {}, cookie: "" };
const look = (page) => page.evaluate(() => ({ choice: document.documentElement.dataset.themeChoice, theme: document.documentElement.dataset.theme }));
const address = (page) => { const u = new URL(page.url()); return u.pathname + u.search + u.hash; };
const record = async (page, area = "local") => { const raw = (await storageOf(page))[area]["school.v1"]; return raw ? JSON.parse(raw) : null; };
/** What the tab itself holds: its name, which the next site opened in it could read, and this page's history entry. */
const tab = (page) => page.evaluate(() => ({ name: window.name, entry: history.state }));
const ready = (page) => page.locator("html[data-ready]").waitFor({ state: "attached" });

/** Follow the first link on show that leads to another page of the school, the way a reader moves through it. */
async function follow(page) {
  const before = new URL(page.url()).pathname;
  const link = await page.evaluateHandle(() => [...document.querySelectorAll("a[href]")].find((a) => a.origin === location.origin && a.pathname.startsWith("/en/") && a.pathname !== location.pathname && !a.hash && !a.hasAttribute("download") && a.getClientRects().length));
  await link.asElement().click();
  await page.waitForURL((u) => u.pathname !== before);
  await ready(page);
}
/** A link the test puts at the top of the page, for a reader to follow to an address the page may not link to. */
async function linkTo(page, href) {
  await page.evaluate((to) => {
    document.querySelector("a[data-test-link]")?.remove();
    const a = Object.assign(document.createElement("a"), { href: to, textContent: "there" });
    a.dataset.testLink = ""; a.style.cssText = "position:fixed;inset:0 auto auto 0;z-index:2147483647;padding:12px;background:#fff;color:#000";
    document.body.append(a);
  }, href);
  return page.locator("a[data-test-link]");
}
/** Go on to another page of the school by a link, within the same visit. */
async function go(page, href) {
  const link = await linkTo(page, href);
  await Promise.all([page.waitForURL((u) => u.pathname === new URL(href, "http://x").pathname), link.click()]);
  await ready(page);
}
/** Arrive from elsewhere: a new document, as a link from another site always is (never a move within the page). */
async function arrive(page, path) {
  await page.goto("about:blank");
  return open(page, path);
}
/** Choose a memory on the My work page. */
async function remember(page, mode) {
  if (new URL(page.url()).pathname !== "/en/my-work/") await open(page, "/en/my-work/");
  await page.locator(`[data-memory-set="${mode}"]`).click();
  await expect(page.locator(`[data-memory-set="${mode}"]`)).toHaveAttribute("aria-pressed", "true");
}
/** Choose an appearance in Settings on the Help page. */
async function choose(page, value) {
  if (new URL(page.url()).pathname !== "/en/help/") await open(page, "/en/help/");
  await page.locator(`[data-settings-mount] input[type="radio"][value="${value}"]`).first().check();
  await expect.poll(async () => (await look(page)).choice).toBe(value);
}
const chosenInSettings = (page) => page.locator('[data-settings-mount] input[type="radio"][name^="set-theme-"]:checked').first().inputValue();
/** A site that is not the school, to see what the tab brings to it. */
const OUTSIDE = "http://outside.test/";
const outside = (page) => page.route(`${OUTSIDE}**`, (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Another site</title><p>Another site</p>" }));

test.describe("a reader who opens the school on its own", () => {
  test("gets the device's light, and nothing is stored", async ({ page }) => {
    await open(page, "/en/");
    expect(await look(page)).toEqual({ choice: "system", theme: "light" });
    expect(address(page)).toBe("/en/");
    expect(await storageOf(page)).toEqual(EMPTY);
    expect(await tab(page)).toEqual({ name: "", entry: null });
    await follow(page);
    expect(await look(page)).toEqual({ choice: "system", theme: "light" });
    expect(await tab(page)).toEqual({ name: "", entry: null });
  });

  test("leaves alone a name the tab already has, and an address that happens to say theme", async ({ page }) => {
    await open(page, "/en/?theme=dark");
    await page.evaluate(() => { window.name = "given-elsewhere"; });
    expect(await look(page)).toEqual({ choice: "system", theme: "light" });
    expect(address(page)).toBe("/en/?theme=dark");
    await follow(page);
    expect(await look(page)).toEqual({ choice: "system", theme: "light" });
    expect(await tab(page)).toEqual({ name: "given-elsewhere", entry: null });
    expect(await storageOf(page)).toEqual(EMPTY);
  });

  test("follows the device when it changes", async ({ page }) => {
    await open(page, "/en/");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(async () => (await look(page)).theme).toBe("dark");
    expect((await look(page)).choice).toBe("system");
  });

  test("with nothing remembered, a choice in Settings lasts for that page, as Settings says", async ({ page }) => {
    await choose(page, "dark");
    expect(await look(page)).toEqual({ choice: "dark", theme: "dark" });
    expect(address(page)).toBe("/en/help/");
    await follow(page);
    expect(await look(page)).toEqual({ choice: "system", theme: "light" });
    expect(new URL(page.url()).search).toBe("");
    expect(await storageOf(page)).toEqual(EMPTY);
    expect(await tab(page)).toEqual({ name: "", entry: null });
  });

  test("gets a remembered choice on every page and after a reload", async ({ page }) => {
    await remember(page, "local");
    await choose(page, "white");
    expect((await record(page)).set.theme).toBe("white");
    await page.reload();
    await ready(page);
    expect(await look(page)).toEqual({ choice: "white", theme: "white" });
    await open(page, LESSON1);
    expect(await look(page)).toEqual({ choice: "white", theme: "white" });
    expect(address(page)).toBe(LESSON1);
    expect(await tab(page)).toEqual({ name: "", entry: null });
  });

  test("keeps a step link and an ordinary fragment exactly as they are", async ({ page }) => {
    await open(page, `${LESSON1}#finish`);
    await expect(page.locator(".step.is-current")).toHaveAttribute("id", "finish");
    expect(address(page)).toBe(`${LESSON1}#finish`);
    for (const odd of ["#theme=sepia", "#theme=", "#themes=dark", "#theme=dark&x=1", "#Theme=dark"]) {
      await arrive(page, `/en/${odd}`);
      expect(await look(page), odd).toEqual({ choice: "system", theme: "light" });
      expect(address(page), odd).toBe(`/en/${odd}`);
    }
    expect(await storageOf(page)).toEqual(EMPTY);
  });

  test.describe("on a device set to dark", () => {
    test.use({ colorScheme: "dark" });

    test("gets the device's dark, and nothing is stored", async ({ page }) => {
      await open(page, "/en/");
      expect(await look(page)).toEqual({ choice: "system", theme: "dark" });
      expect(address(page)).toBe("/en/");
      expect(await storageOf(page)).toEqual(EMPTY);
    });

    test("gets a remembered Light, whatever the device says", async ({ page }) => {
      await remember(page, "local");
      await choose(page, "light");
      await open(page, "/en/");
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect(address(page)).toBe("/en/");
    });
  });
});

test.describe("a reader who follows the museum's link", () => {
  test.describe("on a device set to dark, from a museum set to Light", () => {
    test.use({ colorScheme: "dark" });

    test("the school opens in Light through the bare address, the address is tidied, and nothing is stored or sent elsewhere", async ({ page, baseURL }) => {
      const seen = watchNetwork(page);
      await page.goto("/#theme=light");
      await ready(page);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect(address(page)).toBe("/en/");
      expect(await storageOf(page)).toEqual(EMPTY);
      expect(await tab(page)).toEqual({ name: "", entry: { look: "light" } });
      expect(seen.filter((r) => !r.url.startsWith(baseURL)).map((r) => r.url)).toEqual([]);
      expect(seen.filter((r) => /theme|look/i.test(r.url + (r.body ?? ""))).map((r) => r.url), "no request says anything of the appearance").toEqual([]);
    });

    test("Light lasts from page to page, through a reload, Back and Forward, with plain addresses and nothing stored", async ({ page }) => {
      const seen = watchNetwork(page);
      await open(page, "/en/#theme=light");
      await follow(page);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect([new URL(page.url()).search, new URL(page.url()).hash]).toEqual(["", ""]);
      expect(await tab(page)).toEqual({ name: "", entry: { look: "light" } });
      const second = address(page);
      await follow(page);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      await page.reload();
      await ready(page);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      await page.goBack();
      await ready(page);
      expect(address(page)).toBe(second);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      await page.goForward();
      await ready(page);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      await go(page, "/en/help/");
      expect(await chosenInSettings(page)).toBe("light");
      expect(await storageOf(page)).toEqual(EMPTY);
      expect(await tab(page)).toEqual({ name: "", entry: { look: "light" } });
      expect(seen.filter((r) => /theme|look-5c/i.test(r.url + (r.body ?? ""))).map((r) => r.url), "no request says anything of the appearance").toEqual([]);
    });

    test("a link to a place on another page keeps its place, and a lesson's steps keep the appearance through a reload", async ({ page }) => {
      await open(page, "/en/#theme=light");
      await go(page, `${LESSON1}#finish`);
      await expect(page.locator(".step.is-current")).toHaveAttribute("id", "finish");
      expect(address(page)).toBe(`${LESSON1}#finish`);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      // A step within the lesson is a move on the same page: the tab is given no name for it.
      const first = await page.locator(".step").first().getAttribute("id");
      await goStep(page, first);
      const inPage = await linkTo(page, "#finish");
      await inPage.click();
      await expect(page.locator(".step.is-current")).toHaveAttribute("id", "finish");
      expect((await tab(page)).name).toBe("");
      await page.reload();
      await ready(page);
      await expect(page.locator(".step.is-current")).toHaveAttribute("id", "finish");
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      await page.goBack();
      await expect(page.locator(".step.is-current")).toHaveAttribute("id", first);
      await page.reload();
      await ready(page);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect(await storageOf(page)).toEqual(EMPTY);
    });

    test("a school link opened in a new tab opens in Light too, and the link is left as it was", async ({ page, context }) => {
      await open(page, "/en/#theme=light");
      const link = await linkTo(page, "/en/help/");
      const [opened] = await Promise.all([context.waitForEvent("page"), link.click({ modifiers: ["ControlOrMeta"] })]);
      await ready(opened);
      expect(await look(opened)).toEqual({ choice: "light", theme: "light" });
      expect(address(opened)).toBe("/en/help/");
      expect(await tab(opened)).toEqual({ name: "", entry: { look: "light" } });
      await expect(link).toHaveAttribute("href", "/en/help/");
      expect((await tab(page)).name).toBe("");
      expect(address(page)).toBe("/en/");
      await opened.close();
    });

    test("nothing of it is left on the tab for another site, by a link or by a typed address", async ({ page }) => {
      await outside(page);
      await open(page, "/en/#theme=light");
      expect((await tab(page)).name).toBe("");
      // A link out of the school.
      const out = await linkTo(page, OUTSIDE);
      await Promise.all([page.waitForURL(OUTSIDE), out.click()]);
      expect(await page.evaluate(() => [window.name, document.referrer])).toEqual(["", ""]);
      // Back in the school, on through one of its links, then an address typed into the same tab.
      await page.goBack();
      await ready(page);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      await follow(page);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      await page.goto(OUTSIDE);
      expect(await page.evaluate(() => [window.name, document.referrer])).toEqual(["", ""]);
    });

    test("a click the page answers itself leaves no name on the tab", async ({ page }) => {
      await open(page, "/en/#theme=light");
      // Held back by the page, as the menu-language links are: the reader goes nowhere.
      const held = await linkTo(page, "/en/help/");
      await held.evaluate((a) => a.addEventListener("click", (e) => e.preventDefault()));
      await held.click();
      expect(address(page)).toBe("/en/");
      expect((await tab(page)).name).toBe("");
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
    });

    test("goes on beside a menu language chosen for the visit, which alone travels in the address", async ({ page }) => {
      await open(page, "/en/?ui=en#theme=light");
      expect(address(page)).toBe("/en/?ui=en");
      await follow(page);
      expect([...new URL(page.url()).searchParams.keys()]).toEqual(["ui"]);
      expect(new URL(page.url()).hash).toBe("");
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect(await storageOf(page)).toEqual(EMPTY);
    });

    test("a memory chosen later keeps the visit's appearance", async ({ page }) => {
      await open(page, "/en/#theme=light");
      await go(page, "/en/my-work/");
      await remember(page, "local");
      expect((await record(page)).set.theme).toBe("light");
      await follow(page);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect(await tab(page)).toEqual({ name: "", entry: null });
      await arrive(page, "/en/");
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect(address(page)).toBe("/en/");
    });

    test("the learner's own choice in Settings ends it, and lasts for that page as Settings says", async ({ page }) => {
      await open(page, "/en/#theme=light");
      await go(page, "/en/help/");
      await choose(page, "white");
      expect(await look(page)).toEqual({ choice: "white", theme: "white" });
      expect(await tab(page)).toEqual({ name: "", entry: null });
      await follow(page);
      expect(await look(page)).toEqual({ choice: "system", theme: "dark" });
      await page.reload();
      await ready(page);
      expect(await look(page)).toEqual({ choice: "system", theme: "dark" });
      expect(await storageOf(page)).toEqual(EMPTY);
    });

    test("\"Clear this browser\" forgets the visit's appearance too", async ({ page }) => {
      await open(page, "/en/#theme=light");
      await go(page, "/en/my-work/");
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      await page.locator("[data-memory-clear]").click();
      await page.getByRole("button", { name: "Yes, clear everything" }).click();
      await expect.poll(async () => (await look(page)).theme).toBe("dark");
      expect(await look(page)).toEqual({ choice: "system", theme: "dark" });
      expect(await tab(page)).toEqual({ name: "", entry: null });
      await page.reload();
      await ready(page);
      expect(await look(page)).toEqual({ choice: "system", theme: "dark" });
      await follow(page);
      expect(new URL(page.url()).search).toBe("");
      expect(await look(page)).toEqual({ choice: "system", theme: "dark" });
      expect(await storageOf(page)).toEqual(EMPTY);
    });

    test("a remembered Dark becomes Light, saved as the school's own setting", async ({ page }) => {
      await remember(page, "local");
      await choose(page, "dark");
      await arrive(page, "/en/#theme=light");
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect(address(page)).toBe("/en/");
      expect((await record(page)).set.theme).toBe("light");
      expect(await tab(page)).toEqual({ name: "", entry: null });
      await follow(page);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect(await tab(page)).toEqual({ name: "", entry: null });
      await open(page, LESSON1);
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect(address(page)).toBe(LESSON1);
    });

    test("with \"Use without saving\", it is kept for the tab only", async ({ page }) => {
      await remember(page, "session");
      await arrive(page, "/en/#theme=light");
      expect(await look(page)).toEqual({ choice: "light", theme: "light" });
      expect(address(page)).toBe("/en/");
      expect((await record(page, "session")).set.theme).toBe("light");
      expect((await storageOf(page)).local).toEqual({});
      expect(await tab(page)).toEqual({ name: "", entry: null });
    });

    test("a museum that follows the device changes nothing", async ({ page }) => {
      await open(page, "/en/#theme=system");
      expect(await look(page)).toEqual({ choice: "system", theme: "dark" });
      expect(address(page)).toBe("/en/");
      expect(await storageOf(page)).toEqual(EMPTY);
      expect(await tab(page)).toEqual({ name: "", entry: null });
    });

    test("a museum set to Dark changes nothing", async ({ page }) => {
      await open(page, "/en/#theme=dark");
      expect(await look(page)).toEqual({ choice: "system", theme: "dark" });
      expect(address(page)).toBe("/en/");
      expect(await tab(page)).toEqual({ name: "", entry: null });
      await follow(page);
      expect(await look(page)).toEqual({ choice: "system", theme: "dark" });
      expect(await tab(page)).toEqual({ name: "", entry: null });
    });

    test("a remembered Light gives way to a museum that follows the dark device", async ({ page }) => {
      await remember(page, "local");
      await choose(page, "light");
      await arrive(page, "/en/#theme=system");
      expect(await look(page)).toEqual({ choice: "system", theme: "dark" });
      expect((await record(page)).set.theme).toBeUndefined();
    });
  });

  test.describe("on a device set to light", () => {
    test("a museum set to Dark opens the school in Dark for the visit", async ({ page }) => {
      await open(page, "/en/#theme=dark");
      expect(await look(page)).toEqual({ choice: "dark", theme: "dark" });
      expect(address(page)).toBe("/en/");
      await follow(page);
      expect(await look(page)).toEqual({ choice: "dark", theme: "dark" });
      expect(await tab(page)).toEqual({ name: "", entry: { look: "dark" } });
      expect(await storageOf(page)).toEqual(EMPTY);
    });

    test("a museum set to White opens the school in White for the visit", async ({ page }) => {
      await open(page, "/en/#theme=white");
      expect(await look(page)).toEqual({ choice: "white", theme: "white" });
      expect(address(page)).toBe("/en/");
      await follow(page);
      expect(await look(page)).toEqual({ choice: "white", theme: "white" });
      expect(await storageOf(page)).toEqual(EMPTY);
    });

    test("a museum set to Light, or following the device, changes nothing", async ({ page }) => {
      for (const sent of ["light", "system"]) {
        await arrive(page, `/en/#theme=${sent}`);
        expect(await look(page), sent).toEqual({ choice: "system", theme: "light" });
        expect(address(page), sent).toBe("/en/");
        expect(await tab(page), sent).toEqual({ name: "", entry: null });
      }
      expect(await storageOf(page)).toEqual(EMPTY);
    });

    test("a remembered White outlasts a visit from a light museum", async ({ page }) => {
      await remember(page, "local");
      await choose(page, "white");
      for (const sent of ["light", "system"]) {
        await arrive(page, `/en/#theme=${sent}`);
        expect(await look(page), sent).toEqual({ choice: "white", theme: "white" });
        expect(address(page), sent).toBe("/en/");
      }
      expect((await record(page)).set.theme).toBe("white");
    });

    test("a remembered Dark gives way to a museum that follows the light device", async ({ page }) => {
      await remember(page, "local");
      await choose(page, "dark");
      await arrive(page, "/en/#theme=system");
      expect(await look(page)).toEqual({ choice: "system", theme: "light" });
      expect((await record(page)).set.theme).toBeUndefined();
      await open(page, "/en/");
      expect(await look(page)).toEqual({ choice: "system", theme: "light" });
    });
  });
});
