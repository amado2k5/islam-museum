// The build: same inputs give the same bytes, every page keeps the product's promises, and a
// release is impossible until named people have approved exactly what is being built.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildSite } from "../src/build.mjs";
import { sha256 } from "../src/lib/util.mjs";
import { SECURITY_HEADERS } from "../tools/serve.mjs";
import { makeRoot, tempDir, treeHashes, htmlPages, approveEverything, editYaml } from "./helpers.mjs";

const build = (root, target, out) => buildSite({ target, root, out, partial: true, quiet: true, commit: "0".repeat(40) });
const root = makeRoot();
const outA = join(tempDir(), "a");
const outB = join(tempDir(), "b");
let pages;

before(async () => {
  const a = await build(root, "preview", outA);
  assert.equal(a.ok, true, (a.errors ?? []).join("\n"));
  const b = await build(root, "preview", outB);
  assert.equal(b.ok, true);
  pages = await htmlPages(outA);
});

test("two builds of the same records are identical, byte for byte", async () => {
  assert.deepEqual(await treeHashes(outA), await treeHashes(outB));
});

test("the unit's pages are all there", () => {
  const base = "en/grades/6/islamic-studies/";
  for (const f of ["en/index.html", "en/grades/6/index.html", `${base}index.html`, `${base}unit-1/index.html`, `${base}the-missing-box/index.html`, `${base}the-nickname/index.html`, `${base}the-assembly-talk/index.html`, `${base}the-lost-afternoon/index.html`, `${base}unit-1/investigation/index.html`, `${base}unit-1/check-a/index.html`, `${base}unit-1/check-b/index.html`, `${base}unit-1/summary/index.html`, `${base}answers/index.html`, `${base}print/index.html`, "en/explore/index.html", "en/practice/index.html", "en/my-work/index.html", "en/help/index.html", "en/about/index.html", "en/privacy/index.html", "en/sources/index.html", "en/corrections/index.html", "404.html", "robots.txt", "llms.txt", "site.webmanifest", "sw.js", "favicon.svg", "build.json", "offline/manifest.json"]) {
    assert.ok(existsSync(join(outA, f)), `missing ${f}`);
  }
});

test("every page: one h1, English main content, one canonical English address", () => {
  for (const { file, html } of pages) {
    if (file === "index.html") continue; // the root redirect stub
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${file}: h1 count`);
    assert.match(html, /<html lang="en" dir="ltr"/, `${file}: document language`);
    assert.match(html, /<main id="main" lang="en" dir="ltr"/, `${file}: main is English, left to right`);
    const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canon, `${file}: canonical`);
    assert.match(canon, /^https:\/\/school\.islam\.museum\/(en\/|404\.html$)/, `${file}: canonical host and /en/`);
    assert.ok(!/[?#]/.test(canon), `${file}: canonical carries no query (so never ?ui=)`);
    assert.ok(!/hreflang/.test(html), `${file}: no alternate-language links, because there is one English page`);
  }
});

test("every page: the school's own Home, and one separate link back to the museum in the header and the footer (and in a lesson's own navigation)", () => {
  for (const { file, html } of pages) {
    if (file === "index.html") continue; // the root redirect stub
    // The brand leads to the school's own home.
    assert.match(html, /<a class="brand" href="\/en\/">/, `${file}: the brand leads to the school's home`);
    // Two museum links, written with the English fallback; the page's script swaps in the menu language.
    const museum = html.match(/<a\b[^>]*data-museum[^>]*>/g) ?? [];
    // A lesson has a third, in its own "Where am I?" navigation. No other page has one in its content.
    const orient = html.match(/<details class="orient">[\s\S]*?<\/details>/)?.[0] ?? "";
    const inLesson = (orient.match(/data-museum/g) ?? []).length;
    assert.equal(inLesson, orient ? 1 : 0, `${file}: one museum link in the lesson's own navigation`);
    assert.equal(museum.length, 2 + inLesson, `${file}: museum links`);
    for (const a of museum) {
      assert.match(a, /href="https:\/\/islam\.museum\/en\/"/, `${file}: /en/ fallback`);
      assert.ok(!/target=|rel="[^"]*sponsored|\?|utm_|ping=/.test(a), `${file}: a plain same-tab link with no parameters`);
    }
    const head = html.slice(html.indexOf('<header class="site-head"'), html.indexOf("</header>"));
    const foot = html.slice(html.indexOf("<footer"), html.indexOf("</footer>"));
    assert.equal((head.match(/data-museum/g) ?? []).length, 1, `${file}: one museum link in the header`);
    assert.equal((foot.match(/data-museum/g) ?? []).length, 1, `${file}: one museum link in the footer`);
    // Nothing else in the page links to the museum's site or to the university's.
    assert.equal((html.match(/href="https:\/\/islam\.museum/g) ?? []).length, 2 + inLesson, `${file}: no other link to the museum`);
    assert.ok(!/href="https:\/\/university\.islam\.museum/.test(html), `${file}: no link to the university`);
  }
});

test("no page needs anything the content policy forbids", () => {
  const csp = SECURITY_HEADERS["content-security-policy"];
  assert.match(csp, /script-src 'self'/);
  assert.ok(!/unsafe-inline|unsafe-eval/.test(csp));
  for (const { file, html } of pages) {
    // A JSON-LD block is data, not code: the browser never runs it and the policy does not apply to it.
    assert.ok(!/<script(?![^>]*\b(?:src=|type="application\/ld\+json"))[^>]*>[^<]/.test(html), `${file}: inline script`);
    assert.ok(!/<style[\s>]/.test(html), `${file}: style element`);
    assert.ok(!/\sstyle="/.test(html), `${file}: style attribute`);
    assert.ok(!/\son[a-z]+="/.test(html), `${file}: inline event handler`);
    for (const m of html.matchAll(/<(?:script|link|img|audio|source)\b[^>]*\b(?:src|href)="([^"]+)"/g)) {
      if (/rel="canonical"/.test(m[0])) continue;
      assert.ok(m[1].startsWith("/") && !m[1].startsWith("//"), `${file}: outside resource ${m[1]}`);
    }
  }
});

test("no page carries a tracker, a form that posts, or a place to type an answer", () => {
  for (const { file, html } of pages) {
    assert.ok(!/google-analytics|gtag|googletagmanager|plausible|matomo|hotjar|segment\.|sentry|beacon/i.test(html), `${file}: analytics`);
    // method="dialog" only closes a dialog: it sends nothing anywhere.
    assert.ok(!/<form[^>]*\baction=/.test(html) && !/<form[^>]*\bmethod="(?!dialog")/.test(html), `${file}: a form that submits somewhere`);
    assert.ok(!/<textarea/.test(html), `${file}: free-text box`);
    for (const m of html.matchAll(/<input\b[^>]*>/g)) assert.match(m[0], /type="(?:radio|checkbox|search|range)"/, `${file}: ${m[0]}`);
    assert.ok(!/document\.cookie/.test(html));
  }
  for (const f of ["sw.js"]) assert.ok(!/document\.cookie|sendBeacon|XMLHttpRequest/.test(readFileSync(join(outA, f), "utf8")));
});

test("the browser scripts send nothing and write nothing unasked", async () => {
  const { walk } = await import("../src/lib/util.mjs");
  const scripts = walk(join(outA, "assets")).filter((f) => f.endsWith(".js"));
  assert.ok(scripts.some((f) => f.startsWith("app.")) && scripts.some((f) => f.startsWith("ui.")));
  for (const f of scripts) {
    const js = readFileSync(join(outA, "assets", f), "utf8");
    assert.ok(!/sendBeacon|XMLHttpRequest|WebSocket|document\.cookie|indexedDB|getUserMedia|geolocation/.test(js), `${f}: a forbidden browser feature`);
    assert.ok(!/https?:\/\/(?!school\.islam\.museum|islam\.museum|www\.w3\.org)/.test(js.replace(/https:\/\/(?:tanzil\.net|github\.com\/amado2k5\/islam-museum)[^"'`\s]*/g, "")), `${f}: an outside address`);
  }
  // The script that runs before the page is drawn only reads: it must never write to storage.
  const ui = readFileSync(join(outA, "assets", scripts.find((f) => f.startsWith("ui."))), "utf8");
  assert.ok(!/setItem|removeItem/.test(ui), "the early script writes to storage");
});

test("a preview says it is a draft and closes itself to search engines", () => {
  for (const { file, html } of pages) {
    if (file === "index.html") continue;
    assert.match(html, /<meta name="robots" content="noindex/, `${file}: noindex`);
    assert.match(html, /class="draft-band"/, `${file}: draft band`);
  }
  assert.match(readFileSync(join(outA, "robots.txt"), "utf8"), /User-agent: \*\nDisallow: \//);
  assert.ok(!existsSync(join(outA, "sitemap.xml")), "a preview publishes no sitemap");
  const info = JSON.parse(readFileSync(join(outA, "build.json"), "utf8"));
  assert.equal(info.target, "preview");
  assert.equal(info.approved, false);
  assert.equal(info.product, "school");
  assert.equal(info.partial, true);
});

test("the offline list matches the files exactly", () => {
  const m = JSON.parse(readFileSync(join(outA, "offline/manifest.json"), "utf8"));
  assert.equal(m.format, "im.school.offline/1");
  assert.ok(m.files.length > 20);
  for (const f of m.files) {
    const file = join(outA, f.path.endsWith("/") ? `${f.path}index.html` : f.path);
    const data = readFileSync(file);
    assert.equal(data.length, f.bytes, f.path);
    assert.equal(sha256(data), f.sha256, f.path);
  }
  assert.ok(m.files.some((f) => f.path === "/404.html"));
  assert.ok(!m.files.some((f) => /build\.json|robots|sitemap|offline\//.test(f.path)));
});

test("Qur'an text is shown exactly as in the snapshot, with its credit", () => {
  const snap = JSON.parse(readFileSync(join(root, "sources/quran.snapshot.json"), "utf8"));
  const html = pages.find((p) => p.file.endsWith("the-missing-box/index.html")).html;
  assert.ok(html.includes(snap.verses["49:6"].text), "the Arabic of 49:6 is on the page unchanged");
  assert.ok(html.includes(snap.verses["49:6"].en.replace(/&/g, "&amp;").replace(/"/g, "&quot;")) || html.includes(snap.verses["49:6"].en), "Pickthall's wording is unchanged");
  assert.match(html, /tanzil\.net/);
  assert.match(html, /lang="ar" dir="rtl"/);
});

test("the honorific is added after the full name and nowhere else", () => {
  const html = pages.find((p) => p.file.endsWith("the-assembly-talk/index.html")).html;
  // A no-break space keeps the sign on the same line as the name.
  assert.match(html, /Prophet Muhammad\u00a0<span class="hon" role="img" aria-label="[^"]+">/);
  assert.ok(!/(?<!Prophet Muhammad\u00a0)<span class="hon"/.test(html), "the sign appears only after the full name");
  const typed = readFileSync(join(root, "content/courses/is-g06/lessons/l03.yaml"), "utf8");
  assert.ok(!/ﷺ/.test(typed), "no honorific sign is typed in the lesson record");
});

test("answer options are never left in the order they were written", () => {
  const html = pages.find((p) => p.file.endsWith("the-missing-box/index.html")).html;
  const firstIsRight = [...html.matchAll(/<fieldset class="opts"[\s\S]*?<\/fieldset>/g)].map((m) => /^<fieldset[^>]*>\s*(?:<legend[\s\S]*?<\/legend>\s*)?<label class="opt"[^>]*data-correct/.test(m[0]));
  assert.ok(firstIsRight.length >= 6);
  assert.ok(firstIsRight.filter(Boolean).length < firstIsRight.length * 0.7, "the right answer is not usually first");
});

// ---- the release gate ---------------------------------------------------------------------------
test("a release stops while nobody has approved the edition, and writes nothing", async () => {
  const out = join(tempDir(), "release");
  const res = await build(root, "release", out);
  assert.equal(res.ok, false);
  assert.equal(res.stage, "release-gate");
  assert.ok(res.errors.some((e) => /no "teacher" approval/.test(e)));
  assert.ok(res.errors.some((e) => /no "scholar" approval/.test(e)));
  assert.ok(res.errors.some((e) => /release: no "founder" approval/.test(e)));
  assert.ok(res.errors.some((e) => /review\.status is "draft"/.test(e)));
  assert.ok(res.errors.some((e) => /open question is recorded/.test(e)));
  assert.ok(!existsSync(out), "nothing was written");
});

test("an edition approved by every required role builds as a release, open to search, with no draft marks", async () => {
  const approved = makeRoot();
  approveEverything(approved);
  const out = join(tempDir(), "release");
  const res = await build(approved, "release", out);
  assert.equal(res.ok, true, (res.errors ?? []).join("\n"));
  const released = await htmlPages(out);
  for (const { file, html } of released) {
    assert.ok(!/draft-band/.test(html), `${file}: draft band in a release`);
    if (!/^(404|index)\.html$/.test(file) && !/my-work|practice\/index/.test(file)) assert.ok(!/<meta name="robots" content="noindex/.test(html) || /answers|print/.test(file), `${file}: closed to search in a release`);
  }
  const robots = readFileSync(join(out, "robots.txt"), "utf8");
  assert.match(robots, /User-agent: \*\nAllow: \//);
  assert.match(robots, /Sitemap: https:\/\/school\.islam\.museum\/sitemap\.xml/);
  const txt = readFileSync(join(out, "sitemap.txt"), "utf8").trim().split("\n");
  assert.ok(txt.length >= 8);
  for (const u of txt) {
    assert.match(u, /^https:\/\/school\.islam\.museum\/en\//, u);
    assert.ok(!/[?#]|ui=|uat-|my-work/.test(u), u);
    const file = join(out, new URL(u).pathname, "index.html");
    assert.ok(existsSync(file), `sitemap lists a page that was not built: ${u}`);
    assert.ok(!/content="noindex/.test(readFileSync(file, "utf8")), `sitemap lists a noindex page: ${u}`);
  }
  assert.equal(JSON.parse(readFileSync(join(out, "build.json"), "utf8")).approved, true);
});

test("one changed word after approval closes the gate again, naming the record", async () => {
  const approved = makeRoot();
  approveEverything(approved);
  editYaml(approved, "content/courses/is-g06/lessons/l02.yaml", (l) => { l.title = "The nickname, revised"; });
  const out = join(tempDir(), "release");
  const res = await build(approved, "release", out);
  assert.equal(res.ok, false);
  assert.equal(res.stage, "release-gate");
  assert.ok(res.errors.some((e) => /is-g06\.u1\.l2: no "teacher" approval/.test(e)));
  assert.ok(res.errors.some((e) => /release: no "founder" approval/.test(e)), "the edition as a whole is reopened too");
  assert.ok(!res.errors.some((e) => /is-g06\.u1\.l1: /.test(e)), "untouched lessons keep their approvals");
  assert.ok(!existsSync(out));
});

test("an approval without a name, a date and a statement does not count", async () => {
  const approved = makeRoot();
  approveEverything(approved);
  editYaml(approved, "reviews/approvals.yaml", (a) => { for (const x of a.approvals) if (x.role === "scholar") x.name = ""; });
  const res = await build(approved, "release", join(tempDir(), "release"));
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => /no "scholar" approval/.test(e)));
});

test("an unknown target is refused", async () => {
  await assert.rejects(() => buildSite({ target: "production", root, out: join(tempDir(), "x"), quiet: true }), /Unknown target/);
});
