// Lists painted versus code-drawn Hudhud cast parts in each Chapter 1 room.
// Usage: npm --prefix gaming run checks:hudhud-cast
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { leaveOpening } from "./hudhud-opening";
import { serveHudhud } from "./hudhud-serve";

const evidence = resolve(import.meta.dirname, "../../docs/gaming/evidence/copilot/hudhud");
mkdirSync(evidence, { recursive: true });
const served = await serveHudhud();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio","--window-size=1500,950","--force-device-scale-factor=1"] });

const rooms = [
  ["workshop", null],
  ["jazari", "startJazari"],
  ["tusi", "startTusi"],
  ["khwarizmi", "startKhwarizmi"],
  ["kindi", "startKindi"],
  ["idrisi", "startIdrisi"],
  ["razi", "startRazi"],
  ["karima", "startKarima"],
  ["battuta", "startBattuta"],
  ["coffee", "startCoffeeRoom"],
  ["jahiz", "startSortRoom"],
  ["alhambra", "startAlhambra"],
  ["samarkand", "startSamarkand"],
] as const;

const rows: unknown[] = [];
for (const [room, starter] of rooms) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 810 } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(served.url("lang=en&fresh=1&music=off&perf=1"), { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForFunction("Boolean(window.__HH__ && (window.__HH__.ready || window.__HH__.error))", undefined, { timeout: 60000 });
  await leaveOpening(page);
  if (starter) {
    await page.evaluate((name) => (window as any).__HH__[name](), starter);
  } else {
    await page.locator(".hub button.primary").click();
  }
  await page.waitForTimeout(7000);
  const state = await page.evaluate(`(() => {
    const h = window.__HH__;
    if (!h) return null;
    const info = h.info ? h.info() : null;
    return { where: h.where(), painted: info?.painted ?? null, info };
  })()`);
  rows.push({ room, ...(typeof state === "object" && state ? state : { where: null, painted: null }), errors });
  await context.close();
}
await browser.close();
await served.close();

const date = new Date().toISOString().slice(0, 10);
const report = { date, rooms: rows };
const md = ["# Hudhud Chapter 1 cast check", "", `Date: ${date}`, ""];
for (const r of rows as any[]) {
  const p = r.painted;
  md.push(`## ${r.room}`);
  md.push(`- bird: ${p?.bird ? "painted" : "code-drawn"}`);
  md.push(`- explorer: ${p?.keeper ? "painted" : "code-drawn"}`);
  md.push(`- backdrop: ${p?.backdrop ? "painted" : "code-drawn"}`);
  md.push(`- doors: ${p?.doors ? "painted" : "code-drawn"}`);
  md.push(`- props: ${p?.props?.length ? p.props.join(", ") : "code-drawn"}`);
  md.push(`- faces: ${p?.faces?.length ? p.faces.join(", ") : "code-drawn"}`);
  if (r.errors.length) md.push(`- errors: ${r.errors.join("; ")}`);
}
writeFileSync(resolve(evidence, `hudhud-cast-${date}.json`), JSON.stringify(report, null, 2));
writeFileSync(resolve(evidence, `hudhud-cast-${date}.md`), md.join("\n") + "\n");
console.log(JSON.stringify(report, null, 2));
