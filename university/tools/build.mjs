#!/usr/bin/env node
// Builds the site into dist/. Static HTML that reads without scripts, one stylesheet, one script bundle.
//   node tools/build.mjs --target preview    everything, drafts labelled, open to crawlers like the release
//   node tools/build.mjs --target release    only courses released after the AI review (docs/authoring/ai-review.md,
//                                            decision 11; --ai-releases off leaves them out), and courses, lessons and
//                                            labs signed by enrolled reviewers in the
//                                            approval registry (approvals/, docs/authoring/review.md), for the exact
//                                            text and sources they read. Writes to release/ by default, through a
//                                            staging folder that replaces it only when every gate passes; on a
//                                            refusal or a caught failure no release folder is left (a hard kill can
//                                            leave a staging folder or a lock: a folder existing never authorises it).
//   options: --out <dir>  --approvals <registry dir>  --trust <trust root file> (or OIE_TRUST_ROOT)
//   A release also needs OIE_TRUST_SHA256, the SHA-256 of the trust root, set by the protected release environment;
//   the trust root must lie outside the repository. Neither is a defence against someone who controls the machine
//   running the build: the protected release job must run this from a read-only checkout and verify the result.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { parse } from "yaml";
import * as esbuild from "esbuild";
import { UNI, REPO } from "./lib/lesson.mjs";
import { loadCurriculum, coverage } from "./lib/curriculum.mjs";
import { applyApprovals } from "./lib/approvals.mjs";
import { applyAiReleases, AI_RELEASE_DECISION } from "./lib/release.mjs";
import * as P from "./lib/pages.mjs";
import * as C from "./lib/pages-course.mjs";
import * as S from "./lib/studio.mjs";
import { assertPageToolLabels } from "../../shared/page-tools/check.mjs";

const arg = (name, def) => { const i = process.argv.indexOf("--" + name); return i > 0 ? process.argv[i + 1] : def; };
const target = arg("target", "preview");
if (!["preview", "release"].includes(target)) { console.error("target must be preview or release"); process.exit(1); }
const FINAL = path.resolve(UNI, arg("out", target === "release" ? "release" : "dist"));
const APPROVALS_DIR = path.resolve(UNI, arg("approvals", "approvals"));
const TRUST_FILE = path.resolve(arg("trust", process.env.OIE_TRUST_ROOT || path.join(APPROVALS_DIR, "trust.yaml")));
// Paths are compared as they really are on disk (links, junctions and case aliases resolved, for the part that exists)
// and by whole path segments, so a folder named "..cache" inside the repository counts as inside it.
const canon = (p) => (process.platform === "win32" ? p.toLowerCase() : p);
const real = (p) => { let cur = path.resolve(p); const rest = []; for (;;) { try { return path.join(fs.realpathSync.native(cur), ...rest); } catch { const up = path.dirname(cur); if (up === cur) return path.resolve(p); rest.unshift(path.basename(cur)); cur = up; } } };
/** True if `child` is `parent` or lies inside it. */
const inside = (child, parent) => { const r = path.relative(canon(real(parent)), canon(real(child))); return r === "" || !(r === ".." || r.startsWith(".." + path.sep) || path.isAbsolute(r)); };
// The output may not be a drive root, the home folder, the repository, or any folder that contains them; inside the
// repository it may only be one of the dedicated build outputs, never a source folder; and it may not hold or lie in
// the approval registry or hold the trust root. All of this is decided before anything is deleted.
{ const home = path.resolve(process.env.HOME || process.env.USERPROFILE || "/");
  const why = real(FINAL) === path.parse(real(FINAL)).root ? "it is a drive root"
    : [UNI, REPO, home].some((p) => inside(p, FINAL)) ? "it is or contains a protected folder"
    : inside(FINAL, REPO) && !["dist", "release"].some((d) => inside(FINAL, path.join(UNI, d))) ? "inside the repository only university/dist or university/release may be written"
    : inside(FINAL, APPROVALS_DIR) || inside(APPROVALS_DIR, FINAL) || inside(TRUST_FILE, FINAL) ? "it overlaps the approval registry or the trust root"
    : null;
  if (why) { console.error(`refusing to write the site to ${FINAL}: ${why}`); process.exit(1); } }
// A release is written to a staging folder of its own and only moved into place once every gate has passed. A lock
// stops two builds (release or preview) writing the same output at once.
const OUT = target === "release" ? `${FINAL}.staging-${process.pid}-${crypto.randomBytes(4).toString("hex")}` : FINAL;
const LOCK = FINAL + ".lock";
const t0 = Date.now();
let locked = false, promoted = false;
// R4-09: fault injection, for the tests only. OIE_BUILD_FAULT=<point> makes the build throw at that point (or, with
// OIE_BUILD_FAULT_KILL=1, kill itself with no chance to clean up), so the tests can see what each failure leaves
// behind. A fault can only stop a build; it can never make one succeed.
const FAULT = process.env.OIE_BUILD_FAULT || "";
const fault = (point) => {
  if (FAULT !== point) return;
  if (process.env.OIE_BUILD_FAULT_KILL === "1") process.kill(process.pid, "SIGKILL");
  throw new Error(`injected fault at ${point}`);
};
/**
 * Stop the build. Before promotion a release removes its own staging folder and the output it emptied under its lock,
 * so nothing stale can be uploaded. Once its staging folder has been moved into place and the lock released, the
 * output may already belong to another build: then nothing is removed. A preview removes only its lock.
 */
const fail = (code, msg) => {
  console.error(msg);
  if (target === "release" && locked && !promoted) { try { fs.rmSync(OUT, { recursive: true, force: true }); fs.rmSync(FINAL, { recursive: true, force: true }); } catch (e) { console.error("release: could not clean up: " + e.message); } }
  if (locked) { try { fs.rmSync(LOCK, { force: true }); } catch {} locked = false; }
  process.exit(code);
};
for (const ev of ["uncaughtException", "unhandledRejection"]) process.on(ev, (e) => fail(1, `${target}: the build failed${target === "release" ? ", so nothing is published" : ""}: ` + (e?.stack || e)));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => fail(1, `${target}: stopped by ${sig}${target === "release" ? ", so nothing is published" : ""}`));
fs.mkdirSync(path.dirname(FINAL), { recursive: true });
try { fs.writeFileSync(LOCK, String(process.pid), { flag: "wx" }); locked = true; } catch (e) {
  if (e?.code === "EEXIST") { let holder = "?"; try { holder = fs.readFileSync(LOCK, "utf8").trim(); } catch {} console.error(`${target}: another build holds ${LOCK} (process ${holder}); wait for it, or remove the file only once you are sure that process is no longer running`); process.exit(7); }
  console.error(`${target}: could not take the build lock ${LOCK}: ${e?.message || e}`); process.exit(1);
}
fault("after-lock");
if (target === "release") fs.rmSync(FINAL, { recursive: true, force: true });

// ---- interface text
const flatten = (o, pre = "", out = {}) => { for (const [k, v] of Object.entries(o || {})) { if (v && typeof v === "object") flatten(v, pre + k + ".", out); else out[pre + k] = String(v); } return out; };
const dict = {};
for (const l of P.LANGS) { const f = path.join(UNI, "src", "i18n", l.code + ".yaml"); dict[l.code] = fs.existsSync(f) ? flatten(parse(fs.readFileSync(f, "utf8"))) : {}; }
assertPageToolLabels(dict, { flat: true });
const T = (lang) => (key, vars) => { let s = dict[lang][key] ?? dict.en[key]; if (s === undefined) { missing.add(key); s = key; } return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s; };
const missing = new Set();

// ---- curriculum
const cur = loadCurriculum();
// A release carries only what the approval registry approves for the text as it stands now. A review status written
// inside a unit's own file counts for nothing.
const approval = applyApprovals(cur, { dir: APPROVALS_DIR, trustFile: TRUST_FILE });
// Courses released after the AI review (founder's decision of 10 December 2026, docs/decisions.md decision 11) are
// released whole on their own record: the course and every English lesson say review.status released, human_review
// none, and a review log records the actual AI's sign-off. They are not approvals in the signed registry and are listed apart
// in release-manifest.json. `--ai-releases off` (or OIE_AI_RELEASES=off) builds from the signed registry alone.
const aiMode = arg("ai-releases", process.env.OIE_AI_RELEASES || "on");
if (!["on", "off"].includes(aiMode)) { console.error("--ai-releases must be on or off"); process.exit(1); }
const aiRelease = aiMode === "on" ? applyAiReleases(cur, { uni: UNI }) : { courses: [], lessons: 0, units: [], problems: [] };
// The trust root and its pin guard the signed registry. They are required whenever the registry holds any record or
// approves anything; a release made only of AI-released courses names no trust root.
const humanGate = approval.registry.records.size > 0 || approval.courses + approval.lessons + approval.labs > 0;
// Text from every lesson that will NOT be released, kept to search the finished output for leaks.
const canaries = [], noCanary = [];
if (target === "release") {
  if (approval.errors.length) fail(3, "release: the approval registry has problems, so nothing is published:\n  " + approval.errors.join("\n  "));
  // A course is released whole or not at all: every lesson of an approved course must itself be approved.
  const partial = [...cur.courses.values()].filter((c) => c.approved && c.lessons.some((l) => !l.approved)).map((c) => { const no = c.lessons.filter((l) => !l.approved); return `${c.code} (${no.length} of ${c.lessons.length} lessons not approved)` + no.slice(0, 5).map((l) => `\n    ${l.id}: ${(l.approvalProblems || [l.file ? "fails its checks" : "not written"]).join("; ")}`).join(""); });
  const empty = [...cur.courses.values()].filter((c) => c.approved && !c.lessons.length).map((c) => c.code);
  if (empty.length) fail(5, "release: an approved course has no lessons, so it cannot be released: " + empty.join(", "));
  if (partial.length) fail(5, "release: an approved course must have every lesson approved; refusing a partial course:\n  " + partial.join("\n  "));
  if (aiRelease.problems.length) fail(5, "release: a course says released but its AI release is incomplete:\n  " + aiRelease.problems.join("\n  "));
  if (approval.lessons === 0 && aiRelease.lessons === 0) fail(2, "release: nothing is approved or released yet, so there is nothing to publish.");
}
if (target === "release" && humanGate) {
  // The trust root must lie outside the repository and match the pin the protected release environment holds, so that
  // enrolling a key in a file the authors can edit approves nothing.
  if (inside(approval.trustFile, REPO)) fail(6, `release: the trust root ${path.relative(REPO, approval.trustFile)} is inside the repository, where authors can edit it; a release needs one held outside it`);
  const pin = process.env.OIE_TRUST_SHA256;
  if (!pin || !/^[0-9a-f]{64}$/.test(pin)) fail(6, "release: OIE_TRUST_SHA256 is not set; a release needs the trust root's SHA-256 pinned by the protected release environment");
  if (approval.trust.digest !== pin) fail(6, `release: the trust root's SHA-256 (${approval.trust.digest}) does not match the pinned value`);
  // R4-03: the protected environment may also hold the newest trust epoch it has accepted; an older root is refused.
  // (The release verifier keeps this state itself and refuses a replay whether or not the build was told.)
  const floor = process.env.OIE_TRUST_EPOCH_FLOOR;
  if (floor && !(/^[1-9]\d*$/.test(floor) && approval.trust.epoch >= Number(floor))) fail(6, `release: the trust root is at epoch ${approval.trust.epoch}, older than the newest accepted (${floor}); a replayed trust root approves nothing`);
}
if (target === "release") {
  // Prose that will be released, so that a canary is never a sentence an approved lesson also carries (a hadith or a
  // definition quoted in two lessons would otherwise read as a leak).
  const released = [...cur.courses.values()].filter((c) => c.approved).flatMap((c) => c.lessons.filter((l) => l.approved && l.file).map((l) => fs.readFileSync(l.file, "utf8").replace(/[*_`]/g, "").replace(/\s+/g, " ")));
  for (const c of cur.courses.values()) {
    // A canary: the first run of 60 or more plain letters, spaces and commas in the lesson's prose that no released
    // lesson also contains, so that HTML escaping cannot hide it. A lesson with no such run is counted, not silently skipped.
    for (const l of c.lessons) if (l.file && !l.approved) { const m = [...((l.parsed?.prose || "").replace(/[*_`]/g, "")).matchAll(/[A-Za-z][A-Za-z ,]{58,}[A-Za-z]/g)].map((x) => x[0].slice(0, 100)).find((s) => !released.some((t) => t.includes(s))); if (m) canaries.push([`${c.code}/${l.id}`, m]); else noCanary.push(`${c.code}/${l.id}`); }
    if (!c.approved) { c.spec = null; c.hasSpec = false; c.lessons = []; continue; }
    for (const l of c.lessons) if (!l.approved) l.written = false;
  }
}
const cov = coverage(cur);
const labsDoc = cur.labs;
// A lab is open in a release only if its code and its description are approved, as lessons are.
const labs = labsDoc.map((l) => ({ ...l, status: fs.existsSync(path.join(UNI, "src", "client", "labs", l.id + ".ts")) && (target !== "release" || l.approved) ? "open" : "soon" }));
const stamp = Date.now().toString(36);
const site = { cur, target, T, dict, cov, labs, stamp, builtAt: new Date().toISOString().slice(0, 10) };

// ---- output
fs.rmSync(OUT, { recursive: true, force: true });
let pages = 0, bytes = 0;
const write = (rel, content) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); bytes += Buffer.byteLength(content); if (rel.endsWith(".html")) pages++; };
const urls = [];
const page = (rel, html) => { urls.push("/" + (rel ? rel.replace(/\\/g, "/") + "/" : "")); write(path.join(rel, "index.html"), html); };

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
// Every lesson page is built in every interface language, so a reader never leaves their language: the menus, outline and
// navigation follow the page's language, and the lesson text is English until its translation is added.
for (const c of cur.courses.values()) for (const l of c.lessons) if (l.written) { for (const { code: lang } of P.LANGS) page(`${lang}/courses/${c.code}/${l.id}`, C.lessonPage(site, lang, c, l)); lessons++; }

// ---- the lesson studio (B2 of the fifth review). Preview only: nothing in it is reviewed, so a release has none.
// Each studio page carries its teaching, practice and the public half of its check; the check's key is a file of
// its own that the page fetches only after the learner commits. Forms A, B and D stay in the bank, unpublished.
const studios = target === "preview" ? S.listStudios().map((slug) => S.loadStudio(slug)) : [];
for (const st of studios) {
  const errs = S.checkStudio(st);
  if (errs.length) fail(1, `studio ${st.slug} fails its checks:\n  ` + errs.join("\n  "));
  for (const { code: lang } of P.LANGS) { page(`${lang}/studio/${st.slug}`, S.studioPage(site, lang, st)); page(`${lang}/studio/${st.slug}/sources`, S.sourcesPage(site, lang, st)); }
  write(`assets/studio/${st.slug}/key-${st.meta.form.toLowerCase()}.json`, JSON.stringify(S.formKey(st.bank, st.meta.form)));
}
// The pilot route: the four lessons in order, with goals and prerequisites (sixth review B2, task 11).
const pilot = studios.length ? S.loadPilot() : null;
if (pilot) {
  const errs = S.checkPilot(pilot, studios);
  if (errs.length) fail(1, "the pilot route fails its checks:\n  " + errs.join("\n  "));
  for (const { code: lang } of P.LANGS) page(`${lang}/studio`, S.pilotPage(site, lang, pilot, studios));
}

// ---- data for the scripts
const catalog = {
  v: stamp,
  courses: Object.fromEntries([...cur.courses.values()].map((c) => [c.code, { k: c.kind, y: c.year, s: c.semester, st: c.strand, h: c.hours, t: c.title, r: c.requires, cc: c.concurrent || [], tr: c.track || null, ei: c.elective_index || null, sp: c.hasSpec ? 1 : 0, l: c.lessons.map((l) => [l.id, l.minutes, l.written ? 1 : 0]) }])),
  slots: cur.slots.map((s) => ({ c: s.code, s: s.semester, y: s.year, k: s.kind, st: s.strand, ei: s.elective_index || null })),
  tracks: cur.tracks.map((t) => ({ id: t.id, p: t.prefix, t: t.title, c: t.courses, f: t.foundation || [], a: t.alongside || [] })),
  strands: cur.programme.strands.map((s) => ({ id: s.id, t: s.title })),
};
write("assets/data/catalog.json", JSON.stringify(catalog));
const search = [];
for (const c of cur.courses.values()) {
  if (!c.hasSpec) continue;
  search.push({ k: "c", u: `courses/${c.code}/`, c: c.code, h: c.title.en, a: c.title.ar || "", x: c.short?.en || "" });
  for (const m of c.spec.modules || []) search.push({ k: "m", u: `courses/${c.code}/#m${m.n}`, c: c.code, h: m.title.en, a: m.title.ar || "", x: "" });
  for (const l of c.lessons) if (target !== "release" || l.approved) search.push({ k: "l", u: l.written ? `courses/${c.code}/${l.id}/` : `courses/${c.code}/#m${l.module}`, c: c.code, h: l.title.en, a: l.title.ar || "", x: "", w: l.written ? 1 : 0 });
  for (const t of c.spec.terms || []) search.push({ k: "t", u: `courses/${c.code}/#terms`, c: c.code, h: String(t.term), a: t.ar ? String(t.ar) : "", x: t.gloss?.en || "" });
}
write("assets/data/search.json", JSON.stringify(search));

// ---- styles, scripts, fonts
const cssDir = path.join(UNI, "src", "styles");
const css = fs.readFileSync(path.join(REPO, "shared/page-tools/style.css"), "utf8") + "\n" + fs.readdirSync(cssDir).filter((f) => f.endsWith(".css")).sort().map((f) => fs.readFileSync(path.join(cssDir, f), "utf8")).join("\n");
write("assets/app.css", (await esbuild.transform(css, { loader: "css", minify: true })).code);
const labsDir = path.join(UNI, "src", "client", "labs");
const openLabIds = new Set(labs.filter((l) => l.status === "open").map((l) => l.id));
const labFiles = fs.readdirSync(labsDir).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.slice(0, -3)).filter((id) => target !== "release" || openLabIds.has(id));
const virtualLabs = { name: "virtual-labs", setup(b) { b.onResolve({ filter: /^virtual:labs$/ }, () => ({ path: "labs", namespace: "virtual" })); b.onLoad({ filter: /.*/, namespace: "virtual" }, () => ({ resolveDir: labsDir, loader: "ts", contents: "export const LABS = {" + labFiles.map((f) => JSON.stringify(f) + ": () => import(" + JSON.stringify("./" + f) + ")").join(",") + "};" })); } };
await esbuild.build({ plugins: [virtualLabs], entryPoints: { app: path.join(UNI, "src", "client", "main.ts") }, outdir: path.join(OUT, "assets"), bundle: true, format: "esm", splitting: true, minify: true, target: "es2020", chunkNames: "chunks/[name]-[hash]", logLevel: "warning" });
const swSrc = path.join(UNI, "src", "client", "sw.ts");
if (fs.existsSync(swSrc)) await esbuild.build({ entryPoints: [swSrc], outfile: path.join(OUT, "sw.js"), bundle: true, format: "iife", minify: true, target: "es2020", define: { __STAMP__: JSON.stringify(stamp) }, logLevel: "warning" });
const FONTS = [["inter", ["inter-latin-400-normal", "inter-latin-600-normal", "inter-latin-700-normal", "inter-latin-ext-400-normal", "inter-latin-ext-600-normal"]], ["source-serif-4", ["source-serif-4-latin-400-normal", "source-serif-4-latin-400-italic", "source-serif-4-latin-600-normal"]], ["noto-naskh-arabic", ["noto-naskh-arabic-arabic-400-normal", "noto-naskh-arabic-arabic-700-normal"]], ["amiri-quran", ["amiri-quran-arabic-400-normal"]]];
fs.mkdirSync(path.join(OUT, "assets", "fonts"), { recursive: true });
for (const [pkg, files] of FONTS) for (const f of files) fs.copyFileSync(path.join(UNI, "node_modules", "@fontsource", pkg, "files", f + ".woff2"), path.join(OUT, "assets", "fonts", f + ".woff2"));
write("assets/icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#0f4c41"/><path d="M9 34V20c0-8 5-13 11-15 6 2 11 7 11 15v14" fill="none" stroke="#f6f1e4" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 29c2.200-1.200 4.200-1.200 6 0 1.800-1.200 3.800-1.200 6 0" fill="none" stroke="#d9a441" stroke-width="2.200" stroke-linecap="round"/><path d="M20 29v-8" stroke="#d9a441" stroke-width="1.800" stroke-linecap="round"/></svg>`);
write("manifest.webmanifest", JSON.stringify({ name: "Open Islamic Education", short_name: "Open Islamic Education", start_url: "/", display: "standalone", background_color: "#fbf8f1", theme_color: "#0f4c41", icons: [{ src: "/assets/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }] }));
const AI_BOTS = ["GPTBot","OAI-SearchBot","ChatGPT-User","ClaudeBot","Claude-Web","anthropic-ai","CCBot","Google-Extended","PerplexityBot","Perplexity-User","Bytespider","Amazonbot","Applebot-Extended","meta-externalagent","cohere-ai","Diffbot","YouBot"];
write("7681bf51e08bebdfd27c2febf5bed934.txt", "7681bf51e08bebdfd27c2febf5bed934\n"); // IndexNow key, preview and release alike
write("robots.txt", "# Open Islamic Education welcomes every crawler: search engines, AI training, AI search and research bots alike.\nUser-agent: *\nAllow: /\n" + AI_BOTS.map((bot) => `User-agent: ${bot}\nAllow: /\n`).join("") + `Content-Signal: ai-train=yes, search=yes, ai-input=yes\nSitemap: ${P.HOST}/sitemap.xml\nSitemap: ${P.HOST}/sitemap.txt\n`);
const sitemapUrls = [...new Set(urls)].sort();
write("sitemap.txt", sitemapUrls.map((u) => P.HOST + u).join("\n") + "\n");
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` + sitemapUrls.map((u) => `<url><loc>${P.HOST}${u}</loc></url>`).join("\n") + "\n</urlset>\n");
write("llms.txt", `# Open Islamic Education\n\n> Free, self-paced, non-degree Islamic studies from islam.museum: 60 courses, every lesson on this site, no account and no fees. AI-written and AI-reviewed; not reviewed by a scholar. Crawlers, AI training and AI search are welcome.\n\n## Start\n- [Home](${P.HOST}/en/)\n- [Programme](${P.HOST}/en/programme/)\n- [All courses](${P.HOST}/en/courses/)\n- [About and status](${P.HOST}/en/about/)\n- [Sitemap](${P.HOST}/sitemap.xml)\n\n## Courses\n` + [...cur.courses.values()].map((c) => `- [${c.code} ${c.title.en}](${P.HOST}/en/courses/${c.code}/)`).join("\n") + "\n");
write("_headers", `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: interest-cohort=()\n/assets/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/chunks/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/*\n  Cache-Control: public, max-age=3600\n/sw.js\n  Cache-Control: no-cache\n`);
// Offline packs for the studio, one per interface language: the exact files and their digests, written last so the
// digests are of the bytes served. A pack is downloaded only when the learner asks, and checked file by file.
write("assets/course-files.json", JSON.stringify([
  "/assets/app.css", "/assets/app.js", "/assets/data/catalog.json",
  ...["chunks", "fonts"].flatMap(dir => fs.readdirSync(path.join(OUT, "assets", dir)).map(file => `/assets/${dir}/${file}`)),
]));
for (const st of studios) {
  const chunks = fs.readdirSync(path.join(OUT, "assets", "chunks")).map((f) => "/assets/chunks/" + f);
  const fonts = ["inter-latin-400-normal", "inter-latin-600-normal", "inter-latin-700-normal", "inter-latin-ext-400-normal", "inter-latin-ext-600-normal", "source-serif-4-latin-400-normal", "source-serif-4-latin-400-italic", "source-serif-4-latin-600-normal", "noto-naskh-arabic-arabic-400-normal", "noto-naskh-arabic-arabic-700-normal"].map((f) => `/assets/fonts/${f}.woff2`);
  for (const { code: lang } of P.LANGS) {
    const files = [`/${lang}/studio/${st.slug}/`, `/${lang}/studio/${st.slug}/sources/`, "/assets/app.css", "/assets/app.js", ...chunks, `/assets/studio/${st.slug}/key-${st.meta.form.toLowerCase()}.json`, "/assets/data/catalog.json", "/assets/icon.svg", "/manifest.webmanifest", ...fonts];
    write(`assets/studio/${st.slug}/pack-${lang}.json`, JSON.stringify(S.packManifest(OUT, st, lang, files, target), null, 1));
  }
}
const manifest = { built: new Date().toISOString(), target, stamp, pages, lessons, courses: cov.courses, specified: cov.specified, lessonsPlanned: cov.lessons, lessonsWritten: cov.written, words: cov.words };
if (target === "preview") { manifest.notice = "PREVIEW BUILD: unreviewed drafts, labelled as such"; write("PREVIEW-NOT-FOR-RELEASE.txt", "This folder is a preview build of unreviewed drafts. It must never be deployed as a release.\n"); }
write("release.json", JSON.stringify(manifest, null, 2));

if (missing.size) console.log(`interface keys with no text: ${[...missing].join(", ")}`);
const bad = [...cur.courses.values()].flatMap((c) => c.lessons.filter((l) => l.file && !l.written && target !== "release").map((l) => `${c.code} ${l.id}`));
if (bad.length) console.log(`lessons left out because they fail their checks: ${bad.slice(0, 20).join(", ")}${bad.length > 20 ? " ..." : ""}`);
console.log(`${target}: ${pages} pages (${lessons} lessons), ${(bytes / 1048576).toFixed(1)} MB, ${cov.specified}/${cov.courses} units specified, ${cov.written}/${cov.lessons} lessons written, ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${path.relative(UNI, OUT)}`);
// The last gate: walk what was written and refuse the release if anything unapproved got through.
if (target === "release") {
  const ok = new Set([...cur.courses.values()].flatMap((c) => (c.approved ? [c.code, ...c.lessons.filter((l) => l.approved).map((l) => `${c.code}/${l.id}`)] : [])));
  // Every file of the output, for the canary scan and the manifest.
  const files = []; const walkAll = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walkAll(p); else files.push(p); } }; walkAll(OUT);
  const leaks = [];
  // Every lesson page must be an approved lesson. (A course's landing page exists for every course, as the roadmap;
  // for a course that is not approved it is built from the programme table alone, with no specification behind it.)
  const walkOut = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walkOut(p); else if (e.name === "index.html") { const m = /courses[\\/]([A-Z]{3}\d{3})[\\/](\d\d-\d\d)[\\/]index\.html$/.exec(p); if (m && !ok.has(`${m[1]}/${m[2]}`)) leaks.push(path.relative(OUT, p)); } } };
  walkOut(OUT);
  // Search may carry only approved courses, and a lesson entry may point to a lesson page only if that lesson is approved.
  for (const e of search) if (!ok.has(e.c) || (e.k === "l" && !ok.has(e.u.replace(/^courses\/|\/$/g, "")))) leaks.push(`search entry ${e.k} ${e.u}`);
  // Lab pages only for approved labs.
  for (const p of files) { const m = /labs[\\/]([a-z0-9-]+)[\\/]index\.html$/.exec(p); if (m && !openLabIds.has(m[1])) leaks.push(path.relative(OUT, p)); }
  // Canaries: a sentence from each unreleased lesson must appear in no text file of the output (HTML, scripts, data).
  for (const p of files) { if (!/\.(html|js|json|css|txt|xml|webmanifest|svg)$/.test(p)) continue; const text = fs.readFileSync(p, "utf8"); for (const [unit, c] of canaries) if (text.includes(c)) leaks.push(`text of unreleased ${unit} found in ${path.relative(OUT, p)}`); }
  if (leaks.length) fail(4, `release: ${leaks.length} unapproved pages or entries were produced; refusing to finish:\n  ${leaks.slice(0, 20).join("\n  ")}`);
  // The release manifest: what was approved, by whose signatures, and the hash of every file shipped.
  const hashFile = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
  const units = [...cur.courses.values()].filter((c) => c.approved).flatMap((c) => [c.code, ...c.lessons.filter((l) => l.approved).map((l) => `${c.code}/${l.id}`)]).concat(labs.filter((l) => l.status === "open").map((l) => `lab/${l.id}`));
  const git = (...a) => { try { return execFileSync("git", a, { cwd: UNI, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; } };
  const reg = approval.registry.records; const regHash = crypto.createHash("sha256").update([...reg.keys()].sort().map((u) => u + " " + JSON.stringify(reg.get(u))).join("\n")).digest("hex");
  fs.writeFileSync(path.join(OUT, "release-manifest.json"), JSON.stringify({
    built: manifest.built, commit: git("rev-parse", "HEAD"), working_tree_clean: git("status", "--porcelain") === "", policy: humanGate ? approval.trust.policy : null, trust_epoch: humanGate ? approval.trust.epoch : null, trust_sha256: humanGate ? approval.trust.digest : null, registry_sha256: regHash,
    units,
    // Units released on the AI sign-off, not on signatures in the registry. Every one is also in `units`.
    ai_release: { decision: AI_RELEASE_DECISION, human_review: "none", scope: "en", units: aiRelease.units, courses: aiRelease.courses.map((code) => cur.courses.get(code)?.aiRelease).filter(Boolean) },
    canaries_checked: canaries.length, lessons_without_canary: noCanary,
    note: "files lists every file of the release except this manifest. The manifest is not signed here: the protected release job verifies the build and signs this file before any deployment.",
    files: Object.fromEntries(files.map((p) => [path.relative(OUT, p).replace(/\\/g, "/"), hashFile(p)])) }, null, 1));
  fault("before-promote");
  fs.rmSync(FINAL, { recursive: true, force: true });
  fs.renameSync(OUT, FINAL);
  fault("after-rename"); // still under the lock and not yet marked promoted: a failure here removes FINAL, which is ours
  promoted = true; // from here on a failure must not touch FINAL: once the lock is gone it may be another build's
  fault("after-promote");
  fs.rmSync(LOCK, { force: true }); locked = false;
  fault("after-unlock");
  console.log(`release: ${units.length} approved units, ${files.length} files, ${canaries.length} canaries absent (${noCanary.length} unreleased lessons had none) -> ${path.relative(UNI, FINAL)}`);
}
// A preview releases its lock once everything is written.
if (target === "preview" && locked) { fs.rmSync(LOCK, { force: true }); locked = false; }
