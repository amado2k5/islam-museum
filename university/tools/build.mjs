#!/usr/bin/env node
// Builds the site into dist/. Static HTML that reads without scripts, one stylesheet, one script bundle.
//   node tools/build.mjs --target preview    everything, drafts labelled, closed to search engines (default)
//   node tools/build.mjs --target release    only courses and lessons approved in the approval registry (approvals/),
//                                            for the exact text and sources the reviewers read; fails closed
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import * as esbuild from "esbuild";
import { UNI, REPO } from "./lib/lesson.mjs";
import { loadCurriculum, coverage } from "./lib/curriculum.mjs";
import { applyApprovals } from "./lib/approvals.mjs";
import * as P from "./lib/pages.mjs";
import * as C from "./lib/pages-course.mjs";

const arg = (name, def) => { const i = process.argv.indexOf("--" + name); return i > 0 ? process.argv[i + 1] : def; };
const target = arg("target", "preview");
const OUT = path.resolve(UNI, arg("out", "dist"));
const t0 = Date.now();
if (!["preview", "release"].includes(target)) { console.error("target must be preview or release"); process.exit(1); }

// ---- interface text
const flatten = (o, pre = "", out = {}) => { for (const [k, v] of Object.entries(o || {})) { if (v && typeof v === "object") flatten(v, pre + k + ".", out); else out[pre + k] = String(v); } return out; };
const dict = {};
for (const l of P.LANGS) { const f = path.join(UNI, "src", "i18n", l.code + ".yaml"); dict[l.code] = fs.existsSync(f) ? flatten(parse(fs.readFileSync(f, "utf8"))) : {}; }
const T = (lang) => (key, vars) => { let s = dict[lang][key] ?? dict.en[key]; if (s === undefined) { missing.add(key); s = key; } return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s; };
const missing = new Set();

// ---- curriculum
const cur = loadCurriculum();
// A release carries only what the approval registry approves for the text as it stands now. A review status written
// inside a unit's own file counts for nothing.
const approval = applyApprovals(cur);
if (target === "release") {
  if (approval.errors.length) { console.error("release: the approval registry has problems, so nothing is published:\n  " + approval.errors.join("\n  ")); process.exit(3); }
  for (const c of cur.courses.values()) {
    if (!c.approved) { c.spec = null; c.hasSpec = false; c.lessons = []; continue; }
    for (const l of c.lessons) if (!l.approved) l.written = false;
  }
}
const cov = coverage(cur);
const labsDoc = cur.labs;
const labs = labsDoc.map((l) => ({ ...l, status: fs.existsSync(path.join(UNI, "src", "client", "labs", l.id + ".ts")) ? "open" : "soon" }));
const stamp = Date.now().toString(36);
const site = { cur, target, T, dict, cov, labs, stamp, builtAt: new Date().toISOString().slice(0, 10) };

// ---- output
fs.rmSync(OUT, { recursive: true, force: true });
let pages = 0, bytes = 0;
const write = (rel, content) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); bytes += Buffer.byteLength(content); if (rel.endsWith(".html")) pages++; };
const page = (rel, html) => write(path.join(rel, "index.html"), html);

page("", P.rootPage(site));
write("404.html", P.notFoundPage(site));
let about = fs.readFileSync(path.join(UNI, "src", "content", "about.en.md"), "utf8");
const tz = path.join(REPO, "data", "work", "quran-source", "tanzil-uthmani-v1.1.txt");
const notice = fs.existsSync(tz) ? fs.readFileSync(tz, "utf8").split(/\r?\n/).filter((l) => l.startsWith("#")).map((l) => l.replace(/^#\s?/, "")).join("\n").trim() : "";
about = about.replace("<!--tanzil-->", notice ? "The notice that accompanies the Tanzil text:\n\n```text\n" + notice + "\n```" : "");

for (const { code: lang } of P.LANGS) {
  page(lang, P.homePage(site, lang));
  page(`${lang}/programme`, P.programmePage(site, lang));
  page(`${lang}/explore`, C.explorerPage(site, lang));
  page(`${lang}/pathways`, P.pathwaysPage(site, lang));
  page(`${lang}/courses`, P.cataloguePage(site, lang));
  page(`${lang}/glossary`, P.glossaryPage(site, lang));
  page(`${lang}/search`, P.searchPage(site, lang));
  page(`${lang}/progress`, P.progressPage(site, lang));
  page(`${lang}/review`, P.reviewPage(site, lang));
  page(`${lang}/labs`, P.labsPage(site, lang));
  for (const lab of labs) if (lab.status === "open") page(`${lang}/labs/${lab.id}`, P.labPage(site, lang, lab));
  page(`${lang}/about`, P.aboutPage(site, lang, about));
  for (const c of cur.courses.values()) page(`${lang}/courses/${c.code}`, C.coursePage(site, lang, c));
}
let lessons = 0;
for (const c of cur.courses.values()) for (const l of c.lessons) if (l.written) { page(`en/courses/${c.code}/${l.id}`, C.lessonPage(site, "en", c, l)); lessons++; }

// ---- data for the scripts
const catalog = {
  v: stamp,
  courses: Object.fromEntries([...cur.courses.values()].map((c) => [c.code, { k: c.kind, y: c.year, s: c.semester, st: c.strand, h: c.hours, t: c.title, r: c.requires, cc: c.concurrent || [], tr: c.track || null, ei: c.elective_index || null, sp: c.hasSpec ? 1 : 0, l: c.lessons.map((l) => [l.id, l.minutes, l.written ? 1 : 0]) }])),
  slots: cur.slots.map((s) => ({ c: s.code, s: s.semester, y: s.year, k: s.kind, st: s.strand, ei: s.elective_index || null })),
  tracks: cur.tracks.map((t) => ({ id: t.id, p: t.prefix, t: t.title, c: t.courses, f: [...(t.foundation || []), ...(t.alongside || [])] })),
  strands: cur.programme.strands.map((s) => ({ id: s.id, t: s.title })),
};
write("assets/data/catalog.json", JSON.stringify(catalog));
const search = [];
for (const c of cur.courses.values()) {
  if (!c.hasSpec) continue;
  search.push({ k: "c", u: `courses/${c.code}/`, c: c.code, h: c.title.en, a: c.title.ar || "", x: c.short?.en || "" });
  for (const m of c.spec.modules || []) search.push({ k: "m", u: `courses/${c.code}/#m${m.n}`, c: c.code, h: m.title.en, a: m.title.ar || "", x: "" });
  for (const l of c.lessons) search.push({ k: "l", u: l.written ? `courses/${c.code}/${l.id}/` : `courses/${c.code}/#m${l.module}`, c: c.code, h: l.title.en, a: l.title.ar || "", x: "", w: l.written ? 1 : 0 });
  for (const t of c.spec.terms || []) search.push({ k: "t", u: `courses/${c.code}/#terms`, c: c.code, h: String(t.term), a: t.ar ? String(t.ar) : "", x: t.gloss?.en || "" });
}
write("assets/data/search.json", JSON.stringify(search));

// ---- styles, scripts, fonts
const cssDir = path.join(UNI, "src", "styles");
const css = fs.readdirSync(cssDir).filter((f) => f.endsWith(".css")).sort().map((f) => fs.readFileSync(path.join(cssDir, f), "utf8")).join("\n");
write("assets/app.css", (await esbuild.transform(css, { loader: "css", minify: true })).code);
const labsDir = path.join(UNI, "src", "client", "labs");
const labFiles = fs.readdirSync(labsDir).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.slice(0, -3));
const virtualLabs = { name: "virtual-labs", setup(b) { b.onResolve({ filter: /^virtual:labs$/ }, () => ({ path: "labs", namespace: "virtual" })); b.onLoad({ filter: /.*/, namespace: "virtual" }, () => ({ resolveDir: labsDir, loader: "ts", contents: "export const LABS = {" + labFiles.map((f) => JSON.stringify(f) + ": () => import(" + JSON.stringify("./" + f) + ")").join(",") + "};" })); } };
await esbuild.build({ plugins: [virtualLabs], entryPoints: { app: path.join(UNI, "src", "client", "main.ts") }, outdir: path.join(OUT, "assets"), bundle: true, format: "esm", splitting: true, minify: true, target: "es2020", chunkNames: "chunks/[name]-[hash]", logLevel: "warning" });
const swSrc = path.join(UNI, "src", "client", "sw.ts");
if (fs.existsSync(swSrc)) await esbuild.build({ entryPoints: [swSrc], outfile: path.join(OUT, "sw.js"), bundle: true, format: "iife", minify: true, target: "es2020", define: { __STAMP__: JSON.stringify(stamp) }, logLevel: "warning" });
const FONTS = [["inter", ["inter-latin-400-normal", "inter-latin-600-normal", "inter-latin-700-normal", "inter-latin-ext-400-normal", "inter-latin-ext-600-normal"]], ["source-serif-4", ["source-serif-4-latin-400-normal", "source-serif-4-latin-400-italic", "source-serif-4-latin-600-normal"]], ["noto-naskh-arabic", ["noto-naskh-arabic-arabic-400-normal", "noto-naskh-arabic-arabic-700-normal"]], ["amiri-quran", ["amiri-quran-arabic-400-normal"]]];
fs.mkdirSync(path.join(OUT, "assets", "fonts"), { recursive: true });
for (const [pkg, files] of FONTS) for (const f of files) fs.copyFileSync(path.join(UNI, "node_modules", "@fontsource", pkg, "files", f + ".woff2"), path.join(OUT, "assets", "fonts", f + ".woff2"));
write("assets/icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#0f4c41"/><path d="M9 34V20c0-8 5-13 11-15 6 2 11 7 11 15v14" fill="none" stroke="#f6f1e4" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 29c2.200-1.200 4.200-1.200 6 0 1.800-1.200 3.800-1.200 6 0" fill="none" stroke="#d9a441" stroke-width="2.200" stroke-linecap="round"/><path d="M20 29v-8" stroke="#d9a441" stroke-width="1.800" stroke-linecap="round"/></svg>`);
write("manifest.webmanifest", JSON.stringify({ name: "Open Islamic Education", short_name: "Open Islamic Education", start_url: "/", display: "standalone", background_color: "#fbf8f1", theme_color: "#0f4c41", icons: [{ src: "/assets/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }] }));
write("robots.txt", target === "release" ? `User-agent: *\nAllow: /\nSitemap: ${P.HOST}/sitemap.txt\n` : "User-agent: *\nDisallow: /\n");
write("_headers", `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: interest-cohort=()\n${target === "release" ? "" : "  X-Robots-Tag: noindex, nofollow\n"}/assets/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/chunks/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/*\n  Cache-Control: public, max-age=3600\n/sw.js\n  Cache-Control: no-cache\n`);
const manifest = { built: new Date().toISOString(), target, stamp, pages, lessons, courses: cov.courses, specified: cov.specified, lessonsPlanned: cov.lessons, lessonsWritten: cov.written, words: cov.words };
write("release.json", JSON.stringify(manifest, null, 2));

if (missing.size) console.log(`interface keys with no text: ${[...missing].join(", ")}`);
const bad = [...cur.courses.values()].flatMap((c) => c.lessons.filter((l) => l.file && !l.written && target !== "release").map((l) => `${c.code} ${l.id}`));
if (bad.length) console.log(`lessons left out because they fail their checks: ${bad.slice(0, 20).join(", ")}${bad.length > 20 ? " ..." : ""}`);
console.log(`${target}: ${pages} pages (${lessons} lessons), ${(bytes / 1048576).toFixed(1)} MB, ${cov.specified}/${cov.courses} units specified, ${cov.written}/${cov.lessons} lessons written, ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${path.relative(UNI, OUT)}`);
// The last gate: walk what was written and refuse the release if anything unapproved got through.
if (target === "release") {
  const ok = new Set([...cur.courses.values()].flatMap((c) => (c.approved ? [c.code, ...c.lessons.filter((l) => l.approved).map((l) => `${c.code}/${l.id}`)] : [])));
  const leaks = [];
  // Every lesson page must be an approved lesson. (A course's landing page exists for every course, as the roadmap;
  // for a course that is not approved it is built from the programme table alone, with no specification behind it.)
  const walkOut = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walkOut(p); else if (e.name === "index.html") { const m = /courses[\\/]([A-Z]{3}\d{3})[\\/](\d\d-\d\d)[\\/]index\.html$/.exec(p); if (m && !ok.has(`${m[1]}/${m[2]}`)) leaks.push(path.relative(OUT, p)); } } };
  walkOut(OUT);
  // Search may carry only approved courses, and a lesson entry may point to a lesson page only if that lesson is approved.
  for (const e of search) if (!ok.has(e.c) || (e.k === "l" && e.w && !ok.has(e.u.replace(/^courses\/|\/$/g, "")))) leaks.push(`search entry ${e.k} ${e.u}`);
  if (leaks.length) { console.error(`release: ${leaks.length} unapproved pages or entries were produced; refusing to finish:\n  ${leaks.slice(0, 20).join("\n  ")}`); fs.rmSync(OUT, { recursive: true, force: true }); process.exit(4); }
}
if (target === "release" && cov.specified === 0) { console.error("release: nothing is approved yet, so there is nothing to publish."); fs.rmSync(OUT, { recursive: true, force: true }); process.exit(2); }
