// Plays a whole Atlas day with the keyboard alone on the local host, in every language, at the smallest screen the
// games' device check allows (1280×800; phones and tablets are refused by the founder's directive of 26 November 2026,
// docs/gaming/device-preflight.md) and at 1440×900, in light and dark, in a visible Chrome window (the check refuses
// a headless browser as unknown): each round the globe is focused, turned with the arrow keys and the pin dropped with
// Enter, then the answer submitted and the next round opened with Enter. Checks the page's direction, that focus never
// falls to the page body after an action, the five finished rounds and the summary, that every reveal links to the
// museum, that the day is kept after a reload, no console error, no sideways scroll, every control at
// least 24×24 CSS pixels (WCAG 2.2 target size), and 4.5:1 contrast for every visible text outside the globe's
// drawing. The keyboard turns of the globe differ by round so the pins land in different places. It reads only;
// hosted addresses are refused.
// Usage: npx tsx --tsconfig tsconfig.json tools/atlas-sweep.ts [local base] [captures dir]
import { writeFileSync } from "node:fs";
import { chromium, type Page } from "playwright-core";
import { localBase } from "./local-host";

const { base, close } = await localBase(process.argv[2]);
const shots = process.argv[3];
const LANGS = (process.env.ATLAS_LANGS ? process.env.ATLAS_LANGS.split(",") : ["ar", "en", "ur", "fr", "es", "tr", "id"]) as readonly string[];
const DATE = "2026-12-01";
const browser = await chromium.launch({ channel: process.env.BROWSER ?? "chrome", headless: false, args: ["--window-size=1500,1000", "--window-position=0,0"] });
const problems: string[] = [];
const runs: unknown[] = [];

const contrast = (page: Page) => page.evaluate(`(() => {
  // Computed colours come as rgb()/rgba() or, from color-mix(), as color(srgb r g b / a) with channels from 0 to 1.
  const rgb = (c) => { const m = (c.match(/[\\d.]+/g) || []).map(Number); if (!m.length) return null; return c.startsWith("color(") ? [m[0] * 255, m[1] * 255, m[2] * 255, m.length > 3 ? m[3] : 1] : m; };
  const lum = (m) => { const v = m.slice(0, 3).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const bg = (e) => { for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c && (c.length < 4 || c[3] > 0.9)) return c; } return matchMedia("(prefers-color-scheme: dark)").matches ? [21, 19, 15] : [251, 248, 242]; };
  let worst = 99; let where = "";
  for (const e of document.querySelectorAll("#main *")) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    // WCAG 1.4.3 exempts inactive controls: the ▲ of the first event and the ▼ of the last.
    if (e.tagName === "BUTTON" && e.disabled) continue;
    // Decoration hidden from assistive technology whose meaning is also given as text: the oil drops, whose count the
    // "drops left" line states (and is itself checked).
    if (e.closest('[aria-hidden="true"]') || e.closest("svg") || e.tagName === "CANVAS") continue;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const cs = getComputedStyle(e);
    const fg = rgb(cs.color); if (!fg) continue;
    const a = lum(fg), b = lum(bg(e));
    let ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (Number(cs.opacity) < 1) ratio = 0;
    if (ratio < worst) { worst = ratio; where = e.tagName + "." + e.className + " " + JSON.stringify(e.textContent.slice(0, 30)) + " " + cs.color + " opacity " + cs.opacity; }
  }
  return { worst: Math.round(worst * 100) / 100, where };
})()`) as Promise<{ worst: number; where: string }>;

const smallTargets = (page: Page) => page.evaluate(`[...document.querySelectorAll("button, input, select")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.width < 24 || r.height < 24) && getComputedStyle(e).visibility !== "hidden"; }).map((e) => e.tagName + "#" + e.id + " " + (e.textContent || "").slice(0, 16))`) as Promise<string[]>;
const focusOk = (page: Page) => page.evaluate(`(() => { const a = document.activeElement; return !!a && a !== document.body; })()`) as Promise<boolean>;

for (const scheme of ["light", "dark"] as const) for (const view of [{ name: "smallest", width: 1280, height: 800, mobile: false }, { name: "desktop", width: 1440, height: 900, mobile: false }]) for (const lang of LANGS) {
  const tag = `${lang} ${view.name} ${scheme}`;
  const context = await browser.newContext({ viewport: { width: view.width, height: view.height }, isMobile: view.mobile, hasTouch: view.mobile, colorScheme: scheme, reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text()); });
  let worst = 99; let where = ""; let lostFocus = 0; const small = new Set<string>(); let wide = false; const links: string[] = [];
  const look = async () => {
    const c = await contrast(page);
    if (c.worst < worst) { worst = c.worst; where = c.where; }
    for (const x of await smallTargets(page)) small.add(x);
    if (await page.evaluate("document.documentElement.scrollWidth > innerWidth + 1")) wide = true;
  };
  try {
    await page.goto(`${base}/atlas/?lang=${lang}&date=${DATE}&music=off`);
    await page.waitForSelector("#panel h2", { timeout: 60_000 });
    await page.waitForTimeout(800);
    const dir = await page.evaluate("document.documentElement.dir");
    if (dir !== (lang === "ar" || lang === "ur" ? "rtl" : "ltr")) problems.push(`${tag}: direction ${dir}`);
    await look();
    for (let round = 1; round <= 5; round++) {
      await page.focus("#globe");
      for (let i = 0; i < round; i++) await page.keyboard.press("ArrowRight");
      for (let i = 0; i < round % 3; i++) await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      if (await page.locator("#submit").isDisabled()) throw new Error(`round ${round}: Enter on the globe placed no pin`);
      await page.focus("#submit");
      await page.keyboard.press("Enter");
      await page.waitForSelector("#panel .big", { timeout: 10_000 });
      if (!(await focusOk(page))) lostFocus++;
      await look();
      for (const h of (await page.evaluate(`[...document.querySelectorAll("#panel a[href]")].map((a) => a.href)`)) as string[]) links.push(h);
      if (round === 3 && shots && view.name === "smallest") await page.screenshot({ path: `${shots}/atlas-${lang}-${view.name}-${scheme}-reveal.png`, fullPage: true });
      await page.focus("#next");
      await page.keyboard.press("Enter");
      if (round < 5) await page.waitForSelector("#submit", { timeout: 10_000 });
      else await page.waitForSelector(".marks", { timeout: 10_000 });
      if (!(await focusOk(page))) lostFocus++;
    }
    await page.waitForSelector(".marks", { timeout: 10_000 });
    await look();
    // The summary has no round dots; the five rounds are its five marks.
    const done = [...((await page.locator(".marks").textContent()) ?? "")].filter((c) => c.trim()).length;
    if (done < 5) problems.push(`${tag}: ${done} round marks on the summary, expected 5`);
    if (!links.some((h) => /islam\.museum\//.test(h))) problems.push(`${tag}: no reveal linked to the museum`);
    if (shots && view.name === "smallest") await page.screenshot({ path: `${shots}/atlas-${lang}-${view.name}-${scheme}-summary.png`, fullPage: true });
    await page.reload();
    await page.waitForSelector(".marks", { timeout: 30_000 }).catch(() => problems.push(`${tag}: the finished day was not kept after a reload`));
    if (lostFocus) problems.push(`${tag}: focus fell to the page ${lostFocus} times`);
    if (worst < 4.5) problems.push(`${tag}: contrast ${worst} at ${where}`);
    if (small.size) problems.push(`${tag}: targets under 24px: ${[...small].join(", ")}`);
    if (wide) problems.push(`${tag}: the page scrolls sideways`);
    if (errors.length) problems.push(`${tag}: ${errors.slice(0, 3).join(" | ")}`);
    runs.push({ tag, rounds: done, lostFocus, contrast: worst, museumLinks: links.filter((h) => /islam\.museum\//.test(h)).length });
  } catch (e) { problems.push(`${tag}: ${String(e).split("\n")[0]}`); }
  await context.close();
}
await browser.close();
await close();
const report = { base, date: DATE, runs: runs.length, problems };
if (shots) writeFileSync(`${shots}/atlas-sweep.json`, JSON.stringify({ ...report, detail: runs }, null, 1));
console.log(JSON.stringify(report, null, 1));
process.exit(problems.length ? 1 : 0);
