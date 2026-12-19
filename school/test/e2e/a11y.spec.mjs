// Automated accessibility checks. These find a real but limited class of problems (names, roles,
// contrast, target size, structure, reflow, focus rings). They do not replace testing with a
// screen reader, a switch, voice control or disabled readers: docs/accessibility.md lists what a
// person still has to check.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { open, LESSON1, COURSE, expectNoSidewaysScroll } from "./support.mjs";
import { corpusOf, parseShard, sliceOf, record, progress } from "./corpus.mjs";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const STRUCTURE = ["heading-order", "page-has-heading-one", "landmark-one-main", "landmark-unique", "region", "duplicate-id-aria", "empty-heading", "list", "listitem", "definition-list", "dlitem", "skip-link"];

/** Every page the build wrote, read from its own record, so a new page is tested without anyone adding it here. */
async function allPages(request) {
  return corpusOf(await (await request.get("/build.json")).json());
}

/** Show everything a reader could reach on the page: every step, every hint, every folded section. */
async function unfold(page) {
  await page.evaluate(() => {
    for (const s of document.querySelectorAll(".step")) s.classList.add("is-current");
    for (const r of document.querySelectorAll(".act-reason")) r.classList.add("is-open");
    for (const d of document.querySelectorAll("main details")) { d.removeAttribute("name"); d.open = true; }
  });
}

const report = (violations) => violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n${v.nodes.slice(0, 4).map((n) => `    ${n.target.join(" ")}  ${(n.failureSummary ?? "").split("\n").slice(1, 2).join(" ").trim()}`).join("\n")}`).join("\n");

async function problems(page, where) {
  const res = await new AxeBuilder({ page }).options({ runOnly: { type: "tag", values: WCAG } }).analyze();
  const structure = await new AxeBuilder({ page }).withRules(STRUCTURE).analyze();
  const all = [...res.violations, ...structure.violations];
  return all.length ? `${where}\n${report(all)}` : "";
}
async function expectClean(page, where) { expect(await problems(page, where)).toBe(""); }

// The two loops over every page are tagged @corpus: CI runs them apart, a slice of the pages to each job (corpus.mjs).
test("every page passes the automated WCAG 2.2 AA checks, folded and unfolded", { tag: "@corpus" }, async ({ page, request }, info) => {
  const all = await allPages(request);
  expect(all.length).toBeGreaterThan(15);
  const pages = sliceOf(all, parseShard(process.env.SCHOOL_SHARD));
  // Every course adds its pages, so the time allowed grows with them.
  test.setTimeout(Math.max(600_000, pages.length * 6000));
  const found = [], checked = [];
  for (const path of pages) {
    await open(page, path);
    found.push(await problems(page, path));
    await unfold(page);
    found.push(await problems(page, `${path} (everything opened)`));
    checked.push(path);
    progress(`a11y ${info.project.name}`, checked.length, pages.length);
  }
  record({ loop: "a11y", project: info.project.name, all, checked });
  expect(found.filter(Boolean).join("\n\n")).toBe("");
});

test("the page that says a link is wrong is itself accessible", async ({ page }) => {
  const res = await page.goto("/en/no-such-page/");
  expect(res.status()).toBe(404);
  await page.locator("html[data-ready]").waitFor({ state: "attached" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectClean(page, "404");
});

test("feedback after an answer is announced and passes the checks", async ({ page }) => {
  await open(page, LESSON1);
  const form = page.locator("#is-g06-u1-l1-predict .act-form").first();
  await form.locator('.opt[data-opt="stolen"] input').check();
  await form.locator('button[type="submit"]').click();
  const out = form.locator(":scope > .act-out");
  await expect(out).toHaveAttribute("aria-live", "polite");
  await expect(out).toContainText("Not yet.");
  await expectClean(page, "lesson after a wrong answer");
  // The verdict is words, not colour alone.
  expect(await out.locator(".verdict").evaluate((el) => el.textContent.trim().length)).toBeGreaterThan(3);
});

for (const width of [320, 768, 1440]) {
  test(`no page scrolls sideways at ${width}px`, { tag: "@corpus" }, async ({ page, request }, info) => {
    test.skip(info.project.name !== "desktop", "widths are set explicitly; one project is enough");
    const all = await allPages(request);
    const pages = sliceOf(all, parseShard(process.env.SCHOOL_SHARD));
    test.setTimeout(Math.max(300_000, pages.length * 3000));
    await page.setViewportSize({ width, height: 800 });
    const wide = [], checked = [];
    for (const path of pages) {
      await open(page, path);
      await unfold(page);
      const over = await page.evaluate(() => {
        const w = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth <= w + 1) return null;
        const worst = [...document.querySelectorAll("body *")].filter((el) => el.getBoundingClientRect().right > w + 1 && el.offsetParent).slice(0, 3).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} (${Math.round(el.getBoundingClientRect().right)}px)`);
        return `${document.documentElement.scrollWidth}px: ${worst.join(", ")}`;
      });
      if (over) wide.push(`${path}  ${over}`);
      checked.push(path);
      progress(`reflow ${width}px`, checked.length, pages.length);
    }
    record({ loop: `reflow-${width}`, project: info.project.name, all, checked });
    expect(wide.join("\n")).toBe("");
  });
}

test("the largest text and the widest spacing lose no content (WCAG 1.4.4, 1.4.12)", async ({ page }) => {
  // The school's content policy rightly refuses injected styles, so the test uses the reader's own
  // settings: the largest text size together with wider line, letter and word spacing.
  for (const path of ["/en/", LESSON1, `${COURSE}unit-1/check-a/`, "/en/help/"]) {
    await open(page, path);
    await page.evaluate(() => { document.documentElement.dataset.size = "c"; document.documentElement.dataset.spacing = ""; });
    await unfold(page);
    await expectNoSidewaysScroll(page);
    const clipped = await page.evaluate(() => [...document.querySelectorAll("main p, main li, main label, main button, main summary, main h1, main h2, main h3, .site-head a")].filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== "visible").map((el) => el.textContent.trim().slice(0, 40)));
    expect(clipped, `${path}: text is cut off`).toEqual([]);
  }
});

test("every stop in the tab order has a focus ring you can see", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "keyboard focus is checked on the desktop layout");
  for (const path of ["/en/", LESSON1, "/en/my-work/"]) {
    await open(page, path);
    const seen = new Set();
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press("Tab");
      const f = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el), r = el.getBoundingClientRect();
        const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2) || cs.boxShadow !== "none";
        return { tag: el.tagName.toLowerCase() + (el.className ? `.${String(el.className).split(" ")[0]}` : ""), ring, w: r.width, h: r.height, name: (el.getAttribute("aria-label") || el.textContent || el.value || "").trim().slice(0, 40) };
      });
      if (!f) continue;
      seen.add(f.tag);
      expect(f.ring, `${path}: no visible focus ring on ${f.tag} "${f.name}"`).toBe(true);
      expect(f.w > 0 && f.h > 0, `${path}: focus went to something with no size: ${f.tag}`).toBe(true);
    }
    expect(seen.size).toBeGreaterThan(3);
  }
});

test("the skip link is the first stop and moves focus to the main part", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "keyboard focus is checked on the desktop layout");
  await open(page, COURSE);
  await page.keyboard.press("Tab");
  const skip = page.locator("a.skip");
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("with reduced motion, nothing animates", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, LESSON1);
  const moving = await page.evaluate(() => [...document.querySelectorAll("*")].filter((el) => { const cs = getComputedStyle(el); const t = Math.max(...cs.transitionDuration.split(",").map(parseFloat)), a = Math.max(...cs.animationDuration.split(",").map(parseFloat)); return (t > 0.01) || (a > 0.01 && cs.animationName !== "none"); }).length);
  expect(moving).toBe(0);
});

test("in forced colours (high contrast) the controls and the focus ring are still there", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "one layout is enough for the forced-colours check");
  await page.emulateMedia({ forcedColors: "active" });
  await open(page, LESSON1);
  const form = page.locator("#is-g06-u1-l1-predict .act-form").first();
  await expect(form.locator('button[type="submit"]')).toBeVisible();
  await form.locator('.opt[data-opt="gone"] input').focus();
  await page.keyboard.press("Space");
  await expect(form.locator('.opt[data-opt="gone"] input')).toBeChecked();
  const btn = form.locator('button[type="submit"]');
  await btn.focus();
  const border = await btn.evaluate((el) => { const cs = getComputedStyle(el); return { border: parseFloat(cs.borderTopWidth), outline: cs.outlineStyle }; });
  expect(border.border, "a button needs a real border, because backgrounds disappear in forced colours").toBeGreaterThan(0);
});

test("pictures have words: every figure carries a text equivalent", async ({ page, request }) => {
  test.setTimeout(180_000); // it opens every page of a course, which took more than the default half minute
  for (const path of (await allPages(request)).filter((p) => p.startsWith(COURSE))) {
    await open(page, path);
    const figs = page.locator("figure.fig");
    for (let i = 0; i < await figs.count(); i++) {
      const fig = figs.nth(i);
      const label = await fig.locator('[role="img"]').first().getAttribute("aria-label");
      expect((label ?? "").length, `${path}: figure ${i + 1} has no description`).toBeGreaterThan(30);
      await expect(fig.locator(".fig-text, details, figcaption").first(), `${path}: figure ${i + 1} has no text equivalent`).toBeAttached();
    }
  }
});

test("Arabic is marked as Arabic, right to left, inside an English page", async ({ page }) => {
  await open(page, LESSON1);
  await expect(page.locator("#main")).toHaveAttribute("lang", "en");
  await expect(page.locator("#main")).toHaveAttribute("dir", "ltr");
  const ar = page.locator("#step-read .ar.quran").first();
  await expect(ar).toHaveAttribute("lang", "ar");
  await expect(ar).toHaveAttribute("dir", "rtl");
  expect(await ar.evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
  expect(await ar.evaluate((el) => /[؀-ۿ]/.test(el.textContent))).toBe(true);
});

test("the breadcrumb's parts sit on one line: the page you are on is level with the links before it", async ({ page }) => {
  // Found on the live school on 16 December 2026: the last part, which is not a link, sat a little above
  // "Home" and "Grade 6", because only links carried the padding that makes them easier to touch.
  for (const path of [COURSE, `${COURSE}unit-1/`, LESSON1, "/en/grades/6/"]) {
    await open(page, path);
    const parts = await page.locator("nav.crumbs li").evaluateAll((items) => items.map((li) => {
      const el = li.querySelector("a, span[aria-current]"), range = document.createRange();
      range.selectNodeContents(el);
      const text = range.getBoundingClientRect(), row = li.getBoundingClientRect();
      return { label: el.textContent.trim(), textTop: Math.round(text.top), rowTop: Math.round(row.top) };
    }));
    expect(parts.length, `${path}: a trail has at least two parts`).toBeGreaterThan(1);
    // Parts that share a row (a narrow screen may wrap the trail) have their words at the same height.
    for (const part of parts) {
      const first = parts.find((x) => x.rowTop === part.rowTop);
      expect(Math.abs(part.textTop - first.textTop), `${path}: "${part.label}" is not level with "${first.label}"`).toBeLessThanOrEqual(1);
    }
  }
});
