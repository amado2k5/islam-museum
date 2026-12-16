// Arabic vocabulary and words of a verse (decision D28), in a browser. No course uses them yet, so the
// test builds a temporary school that does (Unit 1 with stand-in entries) and serves it on its own port.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildSite } from "../../src/build.mjs";
import { serve } from "../../tools/serve.mjs";
import { makeRoot, addWords, tempDir } from "../helpers.mjs";
import { expectNoSidewaysScroll, open, LESSON1, COURSE } from "./support.mjs";

let server, base, verse;
test.beforeAll(async () => {
  const root = makeRoot({ menus: true, extras: true });
  addWords(root);
  verse = JSON.parse(readFileSync(join(root, "sources", "quran.snapshot.json"), "utf8")).verses["1:2"].text;
  const out = join(tempDir("school-words-"), "site");
  const res = await buildSite({ root, out, target: "preview", quiet: true, partial: true, commit: "e2e" });
  if (!res.ok) throw new Error(res.errors.join("\n"));
  server = await serve({ dir: out, port: 0, quiet: true });
  base = `http://localhost:${server.address().port}`;
});
test.afterAll(() => new Promise((resolve) => server.close(resolve)));

test("words and marked verses read without scripts, in the snapshot's own text", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${base}${LESSON1}`);
  const block = page.locator("figure.verse-words");
  await expect(block).toBeVisible();
  expect(await block.locator("p.quran").textContent()).toBe(verse);
  await expect(block.locator("mark.qw")).toHaveCount(2);
  await expect(block.locator(".mark-list")).toContainText("Mark A, words 3, 4");
  await expect(page.locator("table.vocab th[scope=row]")).toHaveText(["kitabun", "hadha kitabun jadid", "rabbi"]);
  await expect(page.locator("bdi.w-ar").first()).toHaveAttribute("dir", "rtl");
  await context.close();
});

test("a page with words passes the automated checks, keeps its width and keeps its Arabic in every menu", async ({ page }) => {
  for (const path of [LESSON1, `${COURSE}print/`]) {
    await open(page, `${base}${path}`);
    await page.evaluate(() => { for (const s of document.querySelectorAll(".step")) s.classList.add("is-current"); });
    const res = await new AxeBuilder({ page }).options({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } }).analyze();
    expect(res.violations.map((v) => `${path} ${v.id}: ${v.nodes[0].target}`)).toEqual([]);
    await expectNoSidewaysScroll(page);
  }
  await open(page, `${base}${LESSON1}?ui=ar`);
  await expect(page.locator("figure.verse-words .mark-list [data-i18n='vocab.mark']")).toHaveText("العلامة A");
  expect(await page.locator("figure.verse-words p.quran").textContent()).toBe(verse);
});
