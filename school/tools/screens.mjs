#!/usr/bin/env node
// Takes representative pictures of a built school, for the evidence folder. Local only: it serves the built
// folder on this machine and contacts nothing else.
//   node tools/screens.mjs --dir dist/preview --out docs/evidence/<date>/screens [--banner http://localhost:4324/index.html]
// --course <id> chooses the course whose pages are pictured (default: the first in the catalogue).
// --banner adds pictures of the museum's School banner from a local stand-alone render of it.
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { loadSite } from "../src/lib/load.mjs";
import { makeRoutes } from "../src/lib/routes.mjs";

const arg = (name) => { const i = process.argv.indexOf(`--${name}`); return i === -1 ? undefined : process.argv[i + 1]; };
const dir = resolve(arg("dir") ?? "dist/preview");
const out = resolve(arg("out") ?? "docs/evidence/screens");
const banner = arg("banner");
if (!existsSync(join(dir, "en", "index.html"))) { console.error(`${dir} is not a built school (no en/index.html)`); process.exit(1); }
mkdirSync(out, { recursive: true });

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".webmanifest": "application/manifest+json", ".png": "image/png", ".ico": "image/x-icon" };
const server = createServer((req, res) => {
  let path = join(dir, decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname));
  if (!path.startsWith(dir)) { res.writeHead(403).end(); return; }
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
  if (!existsSync(path)) { res.writeHead(404, { "content-type": "text/html" }).end(existsSync(join(dir, "404.html")) ? readFileSync(join(dir, "404.html")) : "not found"); return; }
  res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(readFileSync(path));
});
await new Promise((r) => server.listen(0, "127.0.0.1", () => r(undefined)));
const address = /** @type {import("node:net").AddressInfo} */ (server.address());
const base = `http://127.0.0.1:${address.port}`;

const site = loadSite();
const course = site.courses.find((c) => !c.fixture && (!arg("course") || c.id === arg("course")));
if (!course) { console.error(`no course "${arg("course")}" in content/catalog.yaml`); process.exit(1); }
const routes = makeRoutes(site);
const COURSE = routes.course(course);
const lessons = [...course.lessonRecords].sort((a, b) => a.number - b.number);
const [first, tenth, last] = [lessons[0], lessons[9] ?? lessons.at(-1), lessons.at(-1)].map((l) => routes.lesson(course, l));
const browser = await chromium.launch({ channel: process.env.SCHOOL_E2E_CHANNEL || undefined });
const made = [];
/**
 * @param {string} name
 * @param {string} url
 * @param {{ width: number, height?: number, locale?: string, full?: boolean, before?: (page: import("@playwright/test").Page) => Promise<void>, context?: import("@playwright/test").BrowserContextOptions }} opts
 */
async function shot(name, url, { width, height = 900, locale = "en-GB", full = false, before, context = {} }) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale, ...context });
  const page = await ctx.newPage();
  await page.goto(url);
  if (url.startsWith(base)) await page.locator("html[data-ready]").waitFor({ state: "attached" });
  if (before) await before(page);
  await page.screenshot({ path: join(out, `${name}.jpg`), type: "jpeg", quality: 72, fullPage: full });
  made.push(`${name}.jpg  ${width}px  ${url.replace(base, "")}`);
  await ctx.close();
}

await shot("school-home-1440", `${base}/en/`, { width: 1440 });
await shot("school-course-768", `${base}${COURSE}`, { width: 768, height: 1024 });
await shot("school-lesson1-390", `${base}${first}`, { width: 390, height: 844, context: { isMobile: true, hasTouch: true } });
await shot("school-lesson1-320", `${base}${first}`, { width: 320, height: 640, context: { isMobile: true, hasTouch: true } });
await shot("school-lesson1-arabic-menus-1280", `${base}${first}?ui=ar`, { width: 1280 });
await shot("school-lesson1-urdu-menus-390", `${base}${first}?ui=ur`, { width: 390, height: 844, context: { isMobile: true, hasTouch: true } });
await shot("school-lesson1-where-am-i-arabic-menus-390", `${base}${first}?ui=ar`, { width: 390, height: 844, context: { isMobile: true, hasTouch: true }, before: async (page) => { await page.locator("#main details.orient > summary").click(); } });
await shot("school-last-lesson-deep-link-1440", `${base}${last}`, { width: 1440 });
await shot("school-lesson10-source-panel-1440", `${base}${tenth}`, { width: 1440, before: async (page) => { const go = page.locator('[data-go="read"]').first(); if (await go.count()) await go.click(); } });
await shot("school-answers-1440", `${base}${COURSE}answers/`, { width: 1440 });
await shot("school-podcast-1440", `${base}${COURSE}podcast/`, { width: 1440 });
await shot("school-privacy-768", `${base}/en/privacy/`, { width: 768, height: 1024 });

if (banner) {
  const first = async (page) => page.locator(".scf-box").first();
  await shot("banner-rest-1440", banner, { width: 1440, height: 420 });
  await shot("banner-hover-1440", banner, { width: 1440, height: 420, before: async (page) => { await (await first(page)).hover(); await page.waitForTimeout(700); } });
  await shot("banner-keyboard-focus-1440", banner, { width: 1440, height: 420, before: async (page) => { await page.keyboard.press("Tab"); await page.waitForTimeout(700); } });
  await shot("banner-reduced-motion-hover-1440", banner, { width: 1440, height: 420, context: { reducedMotion: "reduce" }, before: async (page) => { await (await first(page)).hover(); await page.waitForTimeout(300); } });
  await shot("banner-forced-colours-1440", banner, { width: 1440, height: 420, context: { forcedColors: "active" } });
  await shot("banner-768", banner, { width: 768, height: 520 });
  await shot("banner-390", banner, { width: 390, height: 640, context: { isMobile: true, hasTouch: true } });
  await shot("banner-320", banner, { width: 320, height: 640, context: { isMobile: true, hasTouch: true } });
  await shot("banner-all-languages-1280", banner, { width: 1280, full: true });
}
await browser.close();
server.close();
console.log(made.join("\n"));
