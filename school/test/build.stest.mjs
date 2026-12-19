// The build: same inputs give the same bytes, every page keeps the product's promises, and a
// release is made in one of two ways only: named people have approved exactly what is being
// built (D10), or the course was reviewed by AI, signed off, and says so on every page (D20).
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildFixtureSite as buildSite } from "./helpers.mjs";
import { sha256 } from "../src/lib/util.mjs";
import { SECURITY_HEADERS } from "../tools/serve.mjs";
import { makeRoot, tempDir, treeHashes, htmlPages, approveEverything, requireApprovals, aiRelease, editYaml, readYaml } from "./helpers.mjs";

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
    for (const m of html.matchAll(/<input\b[^>]*>/g)) {
      // The only extra input is an exact readonly link-copy fallback, never a learner response.
      if (m[0] === '<input type="url" readonly dir="ltr" data-page-link />') {
        const block = html.match(/<details class="page-tools"[^>]*>[\s\S]*?<\/details>/)?.[0] ?? "";
        assert.ok(block.includes(m[0]), `${file}: readonly link outside page tools`);
        assert.equal(html.split(m[0]).length - 1, 1, `${file}: duplicate readonly link`);
        continue;
      }
      assert.match(m[0], /type="(?:radio|checkbox|search|range)"/, `${file}: ${m[0]}`);
    }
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
test("where approvals are required, a release stops while nobody has approved the edition, and writes nothing", async () => {
  const strict = makeRoot();
  requireApprovals(strict);
  const out = join(tempDir(), "release");
  const res = await build(strict, "release", out);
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
  for (const { file, html } of released) assert.ok(!/review-band/.test(html), `${file}: an "unreviewed" notice on an approved edition`);
  const info = JSON.parse(readFileSync(join(out, "build.json"), "utf8"));
  assert.deepEqual([info.approved, info.releasable, info.release_basis, info.unreviewed], [true, true, "approvals", 0]);
});

// ---- released on AI review (the founder's decision D20) --------------------------------------------
const LESSON1 = "en/grades/6/islamic-studies/the-missing-box/index.html";
const releaseOf = async (r) => { const out = join(tempDir(), "release"); return { out, res: await build(r, "release", out) }; };

test("the school's own policy records the founder's decision, in the founder's words", () => {
  const { release, roles } = readYaml(root, "reviews/policy.yaml");
  assert.equal(release.approvals, "not-required");
  assert.equal(release.route, "ai-review");
  assert.deepEqual(release.reviewers, ["ChatGPT", "Gemini"]);
  assert.equal(release.authorized_by, "founder");
  assert.equal(release.date, "2026-12-16");
  assert.match(release.statements[0], /remove the requirement to have an approver/);
  assert.match(release.statements[0], /authorize all the courses to be released/);
  assert.match(release.statements[1], /once all medium to critical are resolved or dealt with/);
  assert.match(release.statements[1], /no human needed to sign off/);
  assert.ok(roles.length >= 6, "the reviews by named people that the school still asks for are named");
});

test("with no AI review recorded a course is not released, and no human approval is asked for", async () => {
  const { out, res } = await releaseOf(root);
  assert.equal(res.ok, false);
  assert.equal(res.stage, "release-gate");
  assert.equal(res.errors.length, 1, res.errors.join("\n"));
  assert.match(res.errors[0], /^is-g06: no AI review is recorded \(reviews\/is-g06\/review-log\.json is missing\)\. A course is released once ChatGPT and Gemini have reviewed it and every medium, high and critical finding is settled$/);
  assert.ok(!existsSync(out), "nothing was written");
});

test("a course reviewed by ChatGPT and Gemini, settled and signed off by the AI, is released, and every page says no person reviewed it", async () => {
  const signed = makeRoot();
  aiRelease(signed);
  const { out, res } = await releaseOf(signed);
  assert.equal(res.ok, true, (res.errors ?? []).join("\n"));
  assert.equal(res.gate.basis, "ai-review");
  assert.equal(res.gate.reviewed, false);
  assert.ok(res.gate.unreviewed.some((e) => /no "teacher" approval/.test(e)) && res.gate.unreviewed.some((e) => /no "scholar" approval/.test(e)), "what no person has reviewed is still counted");
  for (const { file, html } of await htmlPages(out)) {
    if (file === "index.html") continue;
    assert.ok(!/draft-band/.test(html), `${file}: the preview's band in a release`);
    assert.match(html, /<aside class="review-band"[^>]*>.*Written and checked by AI\. No teacher or scholar has reviewed these lessons yet\./s, `${file}: no notice that no person reviewed the lessons`);
    assert.ok(!/>Reviewed\.</.test(html), `${file}: says it was reviewed`);
  }
  const lesson = readFileSync(join(out, LESSON1), "utf8");
  assert.match(lesson, /class="tag tag-draft tag-ai"><span data-i18n="review\.tag">AI-reviewed</);
  assert.match(lesson, /<p class="review-note">.*Checked by other AI systems: ChatGPT, Gemini\. Not reviewed by a teacher or a scholar\./s);
  assert.ok(!/Draft written with AI help/.test(lesson), "a released lesson still calls itself a draft");
  assert.match(readFileSync(join(out, "llms.txt"), "utf8"), /Editorial status: AI-REVIEWED, NOT REVIEWED BY A PERSON\. .*reviewed by ChatGPT and Gemini \(AI systems\).*No teacher or scholar has reviewed them\./);
  assert.match(readFileSync(join(out, "robots.txt"), "utf8"), /User-agent: \*\nAllow: \//);
  // The build's own record says which route opened the gate, names the sign-off, and never calls the edition approved.
  const info = JSON.parse(readFileSync(join(out, "build.json"), "utf8"));
  assert.deepEqual([info.target, info.approved, info.releasable, info.release_basis], ["release", false, true, "ai-review"]);
  assert.ok(info.unreviewed > 0);
  assert.deepEqual(info.ai_release, [{ course: "is-g06", reviewed_by: ["ChatGPT", "Gemini"], signed_off_by: "Fixture model (AI)", date: "2027-01-15", human_review: "none", log: "reviews/is-g06/review-log.json" }]);
});

test("an AI review does not count until every medium, high and critical finding is fixed or rejected with a reason, by both reviewers, and signed off as AI", async () => {
  for (const [what, spoil, expected] of [
    ["an open medium finding", (log) => { log.issues[1].decision = "open"; }, /G-M01 \(medium\) is not settled/],
    ["a medium finding put off", (log) => { log.issues[1].decision = "deferred-low"; }, /G-M01 is rated medium and cannot be deferred/],
    ["a rejection without a reason", (log) => { delete log.issues[1].reason; }, /G-M01 is rejected without a reason/],
    ["a fix that does not say what changed", (log) => { delete log.issues[0].change; }, /C-H01 is marked fixed without saying what was changed/],
    ["a finding with no decision", (log) => { delete log.issues[0].decision; }, /C-H01 \(high\) is not settled/],
    ["one reviewer only", (log) => { log.reviews.pop(); }, /no review by Gemini is recorded/],
    ["a reviewer who did not read the whole course", (log) => { log.reviews[0].read_whole_pdf = false; }, /ChatGPT is not recorded as having read the whole course/],
    ["findings not kept as a file", (log) => { log.reviews[1].review_file = "reviews/is-g06/nowhere.md"; }, /the findings of Gemini are not kept as a file/],
    ["no sign-off", (log) => { delete log.sign_off; }, /carries no sign-off/],
    ["a sign-off that does not say it is an AI's", (log) => { log.sign_off.signed_off_by = "A teacher"; }, /must name the AI that signed it and end with \(AI\)/],
    ["a log that claims a person's review", (log) => { log.human_review = "Read by a scholar"; }, /human_review is "Read by a scholar"/],
  ]) {
    const spoiled = makeRoot();
    aiRelease(spoiled, spoil);
    const { out, res } = await releaseOf(spoiled);
    assert.equal(res.ok, false, what);
    assert.ok(res.errors.some((e) => expected.test(e)), `${what}:\n${res.errors.slice(0, 4).join("\n")}`);
    assert.ok(!existsSync(out), `${what}: something was written`);
  }
});

test("a course is released whole: one lesson still marked as a draft stops it", async () => {
  const partly = makeRoot();
  aiRelease(partly);
  editYaml(partly, "content/courses/is-g06/lessons/l02.yaml", (l) => { l.review = { status: "draft", authored_by: l.review.authored_by, human_review: "none" }; });
  const { out, res } = await releaseOf(partly);
  assert.equal(res.ok, false);
  assert.equal(res.stage, "release-gate");
  assert.deepEqual(res.errors, ['is-g06.u1.l2: review.status is "draft", not "released"']);
  assert.ok(!existsSync(out), "nothing was written");
});

test("no page can say AI-reviewed without a signed-off review behind it, not even in a preview", async () => {
  const claimed = makeRoot();
  editYaml(claimed, "content/courses/is-g06/lessons/l01.yaml", (l) => { l.review = { status: "released", authored_by: l.review.authored_by, ai_review: { by: ["ChatGPT", "Gemini"], date: "2027-01-10" }, revised_by: "Fixture model (AI)", released: "2027-01-15", human_review: "none", log: "reviews/is-g06/review-log.json" }; });
  const out = join(tempDir(), "preview");
  const res = await build(claimed, "preview", out);
  assert.equal(res.ok, false);
  assert.equal(res.stage, "check");
  assert.ok(res.errors.some((e) => /is-g06: no AI review is recorded/.test(e)), res.errors.join("\n"));
  // And a released record may not claim a person's review.
  const human = makeRoot();
  aiRelease(human);
  editYaml(human, "content/courses/is-g06/lessons/l01.yaml", (l) => { l.review.human_review = "Read by a teacher"; });
  const again = await build(human, "preview", join(tempDir(), "preview"));
  assert.equal(again.ok, false);
  assert.ok(again.errors.some((e) => /is-g06\.u1\.l1: review\.human_review is "Read by a teacher": a record released on AI review says "none"/.test(e)), again.errors.join("\n"));
});

test("a decision that does not say who decided, when and in what words decides nothing: the approvals are required again", async () => {
  const full = { approvals: "not-required", route: "ai-review", reviewers: ["ChatGPT", "Gemini"], authorized_by: "founder", date: "2026-12-16", statements: ["I authorize the release of the courses on their AI review."] };
  for (const [release, expected] of [
    [{ approvals: "not-required" }, /without the route "ai-review", the founder as authorized_by, a date, the statements/],
    [{ ...full, authorized_by: "an agent" }, /without the route "ai-review", the founder as authorized_by/],
    [{ ...full, date: "soon" }, /without the route "ai-review", the founder as authorized_by, a date/],
    [{ ...full, statements: [] }, /the statements that were given/],
    [{ ...full, route: "nothing" }, /without the route "ai-review"/],
    [{ ...full, reviewers: [] }, /at least one reviewer/],
    [{ approvals: "optional" }, /must be "required" or "not-required"/],
  ]) {
    const loose = makeRoot();
    aiRelease(loose);
    editYaml(loose, "reviews/policy.yaml", (p) => { p.release = release; });
    const { out, res } = await releaseOf(loose);
    assert.equal(res.ok, false, JSON.stringify(release));
    assert.equal(res.stage, "release-gate");
    assert.ok(res.errors.some((e) => expected.test(e)), res.errors.slice(-3).join("\n"));
    assert.ok(res.errors.some((e) => /no "teacher" approval/.test(e)), "the approvals are required again");
    assert.ok(!existsSync(out), "nothing was written");
  }
});

test("an AI release never lets a record call itself approved: that still needs the named approvals", async () => {
  const claimed = makeRoot();
  aiRelease(claimed);
  editYaml(claimed, "content/courses/is-g06/lessons/l01.yaml", (l) => { l.review = { status: "approved", authored_by: l.review.authored_by, human_review: "Nobody (test only)" }; });
  const { out, res } = await releaseOf(claimed);
  assert.equal(res.ok, false);
  assert.equal(res.stage, "release-gate");
  assert.ok(res.errors.some((e) => /is-g06\.u1\.l1: review\.status is "approved", and no "teacher" approval covers this text/.test(e)), res.errors.join("\n"));
  assert.ok(res.errors.some((e) => /is-g06\.u1\.l1: review\.status is "approved", and no "scholar" approval covers this text/.test(e)));
  assert.ok(!res.errors.some((e) => /is-g06\.u1\.l2/.test(e)), "a lesson released on its AI review is not what stops the release");
  assert.ok(!existsSync(out), "nothing was written");
});

test("a picture whose rights are pending stops a release on either route", async () => {
  const pending = makeRoot();
  aiRelease(pending);
  editYaml(pending, "assets/register.yaml", (r) => { r.assets.find((a) => a.id === "u1-empty-table").status = "pending-rights"; });
  const { out, res } = await releaseOf(pending);
  assert.equal(res.ok, false);
  assert.equal(res.stage, "release-gate");
  assert.deepEqual(res.errors, ['asset.u1-empty-table: status "pending-rights" (rights or production still pending)']);
  assert.ok(!existsSync(out), "nothing was written");
});

test("where approvals are required, one changed word after approval closes the gate again, naming the record", async () => {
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
