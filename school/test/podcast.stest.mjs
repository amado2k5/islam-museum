// The companion episode. A script is not an episode: nothing may offer a player, a download or a
// feed until a recording exists, matches what was reviewed, and has been approved by name.
// The "recording" in these tests is stand-in bytes in a temporary copy of the school.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildFixtureSite as buildSite } from "./helpers.mjs";
import { loadSite } from "../src/lib/load.mjs";
import { checkSite } from "../src/lib/schema.mjs";
import { checkRelease } from "../src/lib/release.mjs";
import { makeRoot, tempDir, approveEverything, aiRelease, editYaml, standInRecording, readYaml } from "./helpers.mjs";

const PODCAST = "content/courses/is-g06/podcast.yaml";
const PAGE = "en/grades/6/islamic-studies/podcast/index.html";
const build = (root, target, out) => buildSite({ target, root, out, partial: true, quiet: true, commit: "0".repeat(40) });
const outDir = () => join(tempDir(), "out");

test("with no recording the page says so: no player, no download, no feed", async () => {
  const root = makeRoot({ extras: true });
  const out = outDir();
  const res = await build(root, "preview", out);
  assert.equal(res.ok, true, (res.errors ?? []).join("\n"));
  const html = readFileSync(join(out, PAGE), "utf8");
  assert.match(html, /has not been recorded yet/);
  assert.ok(!/<audio/.test(html), "a player without a recording");
  assert.ok(!/data-seek|data-speed|\sdownload/.test(html), "playback controls without a recording");
  assert.ok(!existsSync(join(out, "media")), "a media folder without a recording");
  assert.ok(!existsSync(join(out, "podcasts/feed.xml")), "a feed without an episode");
  for (const f of ["llms.txt", "index.html"]) if (existsSync(join(out, f))) assert.ok(!/feed\.xml/.test(readFileSync(join(out, f), "utf8")), `${f} points at a feed that does not exist`);
});

test("in a course released on its AI review an unrecorded episode is released as its script, and says so: no player, no feed", async () => {
  const root = makeRoot({ extras: true });
  aiRelease(root);
  const out = outDir();
  const res = await build(root, "release", out);
  assert.equal(res.ok, true, (res.errors ?? []).join("\n"));
  assert.ok(res.gate.unreviewed.includes("is-g06.podcast: the episode has no approved recording"), "the missing recording is still counted");
  const html = readFileSync(join(out, PAGE), "utf8");
  assert.match(html, /has not been recorded yet/);
  assert.ok(!/<audio/.test(html), "a player without a recording");
  assert.ok(!existsSync(join(out, "media")), "a media folder without a recording");
  assert.ok(!existsSync(join(out, "podcasts/feed.xml")), "a feed without an episode");
});

test("where approvals are required, an approved script alone does not open the release gate", async () => {
  const root = makeRoot({ extras: true });
  approveEverything(root);
  const gate = checkRelease(loadSite({ root }));
  assert.equal(gate.ok, false);
  assert.deepEqual(gate.missing, ["is-g06.podcast: the episode has no approved recording"]);
  const out = outDir();
  const res = await build(root, "release", out);
  assert.equal(res.ok, false);
  assert.ok(!existsSync(join(out, "index.html")), "a refused release wrote pages");
});

test("a recording awaiting approval can be heard in a preview and is kept out of a release", async () => {
  const root = makeRoot({ extras: true });
  const data = standInRecording(root, "recorded");
  const out = outDir();
  const res = await build(root, "preview", out);
  assert.equal(res.ok, true, (res.errors ?? []).join("\n"));
  const html = readFileSync(join(out, PAGE), "utf8");
  assert.match(html, /<audio controls preload="none" src="\/media\/is-g06-en-01\.mp3"><\/audio>/);
  assert.ok(!/autoplay/.test(html), "audio must never start by itself");
  assert.equal((html.match(/data-speed="/g) ?? []).length >= 3, true, "speed choices");
  assert.equal((html.match(/data-seek="/g) ?? []).length, 7, "one 'play from here' per chapter");
  assert.match(html, /data-seek="0"/);
  // The last chapter's start, read from the script (12:35 on 16 December 2026), so that retiming the script does not break this.
  const [mm, ss] = readYaml(root, PODCAST).chapters.at(-1).start.split(":").map(Number);
  assert.match(html, new RegExp(`data-seek="${mm * 60 + ss}"`));
  assert.match(html, /href="\/media\/is-g06-en-01\.mp3" download/);
  assert.match(html, /Fixture voices \(test only\)\./);
  assert.ok(readFileSync(join(out, "media/is-g06-en-01.mp3")).equals(data), "the copied file differs from the recording");
  assert.ok(!existsSync(join(out, "podcasts/feed.xml")), "a feed for an unapproved recording");
  approveEverything(root);
  const gate = checkRelease(loadSite({ root }));
  assert.deepEqual(gate.missing, ["is-g06.podcast: the episode has no approved recording"]);
});

test("a recording that differs from the one reviewed stops the build", async () => {
  const root = makeRoot({ extras: true });
  standInRecording(root, "recorded");
  writeFileSync(join(root, "media/is-g06-en-01.mp3"), Buffer.alloc(8192, 9));
  const res = await build(root, "preview", outDir());
  assert.equal(res.ok, false);
  assert.match(res.errors.join("\n"), /does not match the size and SHA-256 that were reviewed/);
});

test("a recording named in the record but missing from the repository stops the build", async () => {
  const root = makeRoot({ extras: true });
  standInRecording(root, "recorded");
  editYaml(root, PODCAST, (p) => { p.audio.file = "is-g06-en-02.mp3"; });
  const res = await build(root, "preview", outDir());
  assert.equal(res.ok, false);
  assert.match(res.errors.join("\n"), /is not in the repository/);
});

test("a record cannot claim a recording without saying what it is", () => {
  const root = makeRoot({ extras: true });
  editYaml(root, PODCAST, (p) => { p.audio = { status: "approved" }; });
  const report = checkSite(loadSite({ root }), { partial: true });
  for (const field of ["file", "bytes", "seconds", "sha256", "published", "performers"]) assert.ok(report.errors.some((e) => e.includes(`audio.${field}`) && e.includes("is required once a recording exists")), `audio.${field} was not required`);
});

test("an approved recording is released with a feed that tells the truth about it", async () => {
  const root = makeRoot({ extras: true });
  const data = standInRecording(root, "approved");
  approveEverything(root);
  const out = outDir();
  const res = await build(root, "release", out);
  assert.equal(res.ok, true, (res.errors ?? []).join("\n"));
  assert.ok(readFileSync(join(out, "media/is-g06-en-01.mp3")).equals(data));
  const html = readFileSync(join(out, PAGE), "utf8");
  assert.match(html, /<audio controls preload="none"/);
  assert.ok(!/has not been recorded yet|draft-band/.test(html));
  const feed = readFileSync(join(out, "podcasts/feed.xml"), "utf8");
  assert.match(feed, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<rss version="2\.0"/);
  assert.equal((feed.match(/<item>/g) ?? []).length, 1);
  assert.match(feed, new RegExp(`<enclosure url="https://school\\.islam\\.museum/media/is-g06-en-01\\.mp3" length="${data.length}" type="audio/mpeg"/>`));
  assert.match(feed, /<itunes:duration>00:12:00<\/itunes:duration>/);
  assert.match(feed, /<podcast:transcript url="https:\/\/school\.islam\.museum\/en\/grades\/6\/islamic-studies\/podcast\/" type="text\/html" language="en"\/>/);
  assert.match(feed, /<guid isPermaLink="false">school\.islam\.museum:IS-G06-EN-01:[0-9a-f]{16}<\/guid>/);
  assert.ok(!/uat-school|localhost|<itunes:explicit>true/.test(feed));
});

test("a script too fast to say clearly is an error, and the checker reports the pace it counted", () => {
  const root = makeRoot({ extras: true });
  const calm = checkSite(loadSite({ root }), { partial: true });
  assert.ok(calm.stats.podcastWords > 1000, "the script's spoken words were not counted");
  editYaml(root, PODCAST, (p) => { p.target_minutes = 5; });
  const rushed = checkSite(loadSite({ root }), { partial: true });
  assert.ok(rushed.errors.some((e) => /a minute\): too fast for a young listener/.test(e)), rushed.errors.join("\n") || "no pace error");
});

test("an exact quotation must be a Qur'an passage the episode lists among its sources", () => {
  const root = makeRoot({ extras: true });
  editYaml(root, PODCAST, (p) => { p.chapters[0].lines.push({ who: "reciter", quote: "bukhari-1" }); });
  const a = checkSite(loadSite({ root }), { partial: true });
  assert.ok(a.errors.some((e) => /only a Qur'an reference can be quoted exactly/.test(e)));
  editYaml(root, PODCAST, (p) => { p.chapters[0].lines.pop(); p.sources = p.sources.filter((s) => s !== "q:49:6"); });
  const b = checkSite(loadSite({ root }), { partial: true });
  assert.ok(b.errors.some((e) => /q:49:6/.test(e)), b.errors.join("\n") || "a quoted passage missing from the sources was accepted");
});
