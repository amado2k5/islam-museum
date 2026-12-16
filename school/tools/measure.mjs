#!/usr/bin/env node
// Weighs every page of a built school against the plan's two starting budgets (Section 13):
//   250 KB compressed for a page's text, styles and scripts, fonts excluded;
//   1 MB compressed for an illustrated first view, fonts included.
//   node tools/measure.mjs               builds a preview into a temporary folder and weighs it
//   node tools/measure.mjs --dir dist    weighs a site that is already built
//   node tools/measure.mjs --json        the same as data
// Exit code 1 when a page is over a budget.
//
// What this is not: a speed test. It measures bytes as a server would send them compressed
// (gzip level 9 here; hosts usually serve Brotli, which is smaller). Cold and repeat loads on a
// modest Android phone, which the plan also asks for, need a person with a phone.
import { gzipSync, brotliCompressSync } from "node:zlib";
import { readFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { walk } from "../src/lib/util.mjs";

const CORE_BUDGET = 250 * 1024;
const VIEW_BUDGET = 1024 * 1024;
const arg = (name) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : null; };
const json = process.argv.includes("--json");

let dir = arg("--dir");
let temp = null;
if (!dir) {
  temp = mkdtempSync(join(tmpdir(), "school-measure-"));
  process.on("exit", () => rmSync(temp, { recursive: true, force: true }));
  const { buildSite } = await import("../src/build.mjs");
  const res = await buildSite({ target: "preview", out: temp, quiet: true });
  if (!res.ok) { console.error((res.errors ?? ["The build failed."]).join("\n")); process.exit(2); }
  dir = temp;
}
if (!existsSync(join(dir, "build.json"))) { console.error(`${dir} is not a built school (no build.json).`); process.exit(2); }

const cache = new Map();
const weigh = (rel) => {
  if (!cache.has(rel)) { const data = readFileSync(join(dir, rel)); cache.set(rel, { raw: data.length, gz: gzipSync(data, { level: 9 }).length, br: brotliCompressSync(data).length }); }
  return cache.get(rel);
};
const local = (url) => (url.startsWith("/") && !url.startsWith("//") ? url.slice(1).split(/[?#]/)[0] : null);

// Fonts a first view in English fetches: the Latin faces the stylesheet declares. Arabic-script
// faces are fetched only when a page shows Arabic text or the menus are in Arabic or Urdu, so
// they are counted for pages that contain a verse and listed apart for the two menu languages.
// woff2 is already compressed, so its size on disk is its size on the wire.
const fonts = walk(join(dir, "assets/fonts")).map((f) => ({ file: `assets/fonts/${f}`, bytes: readFileSync(join(dir, "assets/fonts", f)).length }));
const sum = (list) => list.reduce((n, f) => n + f.bytes, 0);
const latin = sum(fonts.filter((f) => /-latin-\d/.test(f.file)));
const quran = sum(fonts.filter((f) => /amiri-quran/.test(f.file)));
const naskh = sum(fonts.filter((f) => /noto-naskh/.test(f.file)));
const nastaliq = sum(fonts.filter((f) => /nastaliq/.test(f.file)));

const pages = walk(dir).filter((f) => f.endsWith(".html")).map((file) => {
  const html = readFileSync(join(dir, file), "utf8");
  const refs = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"|<script src="([^"]+)"/g)].map((m) => local(m[1] ?? m[2])).filter(Boolean);
  const parts = [file, ...new Set(refs)].map((rel) => ({ rel, ...weigh(rel) }));
  const core = parts.reduce((n, p) => n + p.gz, 0);
  const coreBr = parts.reduce((n, p) => n + p.br, 0);
  const hasVerse = /class="[^"]*\bq-ar\b|lang="ar"/.test(html.replace(/<header[\s\S]*?<\/header>/, ""));
  // Vocabulary words are set in the Arabic text face.
  const view = core + latin + (hasVerse ? quran : 0) + (/class="w-ar\b/.test(html) ? naskh : 0);
  return { page: `/${file.replace(/index\.html$/, "")}`, html: parts[0].gz, core, coreBr, view, hasVerse, figures: (html.match(/<svg[^>]*class="[^"]*\bfig-svg\b/g) ?? []).length };
}).sort((a, b) => b.core - a.core);

const maxView = Math.max(0, ...pages.map((p) => p.view));
const dict = (loc) => { const f = walk(join(dir, "assets")).find((x) => x.startsWith(`i18n.${loc}.`)); return f ? gzipSync(readFileSync(join(dir, "assets", f)), { level: 9 }).length : 0; };
const over = pages.filter((p) => p.core > CORE_BUDGET || p.view > VIEW_BUDGET);
const shared = [...cache.entries()].filter(([rel]) => !rel.endsWith(".html")).map(([rel, w]) => ({ file: rel, ...w }));
const data = {
  budgets: { coreBytes: CORE_BUDGET, firstViewBytes: VIEW_BUDGET, compression: "gzip -9 (Brotli shown for comparison)" },
  pages: pages.length, over: over.map((p) => p.page),
  heaviest: pages.slice(0, 5), lightest: pages.at(-1),
  median: pages[Math.floor(pages.length / 2)]?.core ?? 0,
  shared, fonts: { latin, quran, naskh, nastaliq, files: fonts },
  arabicMenusFirstView: maxView + naskh + dict("ar"), urduMenusFirstView: maxView + nastaliq + dict("ur"),
};
if (json) { console.log(JSON.stringify(data, null, 1)); process.exit(over.length ? 1 : 0); }

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
console.log(`${pages.length} pages weighed. Budgets: ${kb(CORE_BUDGET)} for text, styles and scripts; ${kb(VIEW_BUDGET)} for a first view with fonts.\n`);
console.log("Shared files (sent once, then cached):");
for (const s of shared) console.log(`  ${s.file.padEnd(34)} ${kb(s.gz).padStart(9)} gzip   ${kb(s.br).padStart(9)} Brotli`);
console.log(`  Latin fonts ${kb(latin)} · Qur'an face ${kb(quran)} (pages with a verse) · Arabic menu face ${kb(naskh)} · Urdu menu face ${kb(nastaliq)}\n`);
console.log("Heaviest pages (text, styles and scripts · first view with fonts):");
for (const p of pages.slice(0, 5)) console.log(`  ${kb(p.core).padStart(9)} · ${kb(p.view).padStart(9)}  ${p.page}`);
console.log(`Median page: ${kb(data.median)}. Lightest: ${kb(data.lightest.core)} ${data.lightest.page}`);
console.log(`Heaviest first view with Arabic menus: ${kb(data.arabicMenusFirstView)}; with Urdu menus: ${kb(data.urduMenusFirstView)}.`);
console.log(over.length ? `\nOVER BUDGET:\n${over.map((p) => `  ${p.page}  ${kb(p.core)} / ${kb(p.view)}`).join("\n")}` : "\nEvery page is inside both budgets.");
console.log("This measures bytes, not speed. A cold and a repeat load on a modest Android phone still need a person.");
process.exit(over.length ? 1 : 0);
