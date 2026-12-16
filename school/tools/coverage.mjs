#!/usr/bin/env node
// Counts what the course really contains, from the records themselves. The release-readiness
// report quotes these numbers, so nobody has to count by hand or take a number on trust.
//   node tools/coverage.mjs            a table on the terminal, one for each course
//   node tools/coverage.mjs --json     the same as data
// It reports; it does not judge. `npm run check` and the release gate do the judging.
import { loadSite } from "../src/lib/load.mjs";
import { checkSite, flatten, ACTIVITY_TYPES } from "../src/lib/schema.mjs";
import { checkRelease, reviewedLocales } from "../src/lib/release.mjs";
import { words } from "../src/lib/util.mjs";

const site = loadSite();
const report = checkSite(site, { partial: true });
const gate = checkRelease(site);
const blocksOf = (rec) => (rec.steps ?? []).flatMap((s) => s.blocks ?? []);
const count = (list, fn) => list.filter(fn).length;
const assets = site.assets.assets ?? [];
const en = flatten(site.i18n.en);
const reviewed = reviewedLocales(site);
const menus = Object.fromEntries(Object.entries(site.i18n).map(([loc, d]) => { const f = flatten(d ?? {}); const have = Object.keys(en).filter((k) => k in f).length; return [loc, { messages: have, of: Object.keys(en).length, reviewed: reviewed.includes(loc) }]; }));
const snapshotRefs = (site.quranRefs?.refs ?? []).map((r) => `q:${typeof r === "string" ? r : r.ref}`);

/** What one course holds. */
function countCourse(course) {
  const units = [...course.unitRecords].sort((a, b) => a.number - b.number).map((u) => {
    const lessons = course.lessonRecords.filter((l) => l.unit === u.id).sort((a, b) => a.number - b.number);
    const blocks = lessons.flatMap(blocksOf);
    const acts = blocks.filter((b) => ACTIVITY_TYPES.includes(b.type));
    const inv = u.investigation ? blocksOf(u.investigation).filter((b) => ACTIVITY_TYPES.includes(b.type)).length : 0;
    const goals = (form) => new Set((form?.items ?? []).map((i) => i.goal)).size;
    return {
      unit: u.number, title: u.title, lessons: lessons.length,
      coreWords: lessons.map((l) => l.coreWords ?? 0),
      activities: acts.length, predict: count(acts, (b) => b.evidence === "predict"), guided: count(acts, (b) => b.evidence === "guided"), independent: count(acts, (b) => b.evidence === "independent"),
      retries: count(acts, (b) => b.retry), workedExamples: count(blocks, (b) => b.type === "example"),
      sourcesShown: count(blocks, (b) => b.type === "source" || b.type === "listen"), pictures: count(blocks, (b) => b.type === "figure"),
      investigationTasks: inv, checkA: u.checks?.a?.items?.length ?? 0, checkB: u.checks?.b?.items?.length ?? 0, checkAGoals: goals(u.checks?.a), checkBGoals: goals(u.checks?.b),
      recall: lessons.reduce((n, l) => n + (l.recall?.length ?? 0), 0),
      newTerms: lessons.reduce((n, l) => n + (l.terms?.length ?? 0), 0),
      review: [...new Set([u, ...lessons].map((r) => r.review?.status ?? "none"))].join("/"),
    };
  });
  const lessons = course.lessonRecords;
  const allRefs = new Set(lessons.flatMap((l) => l.sources ?? []));
  const podcastWords = (course.podcast?.chapters ?? []).flatMap((ch) => ch.lines ?? []).reduce((n, ln) => n + words(ln?.text), 0);
  return {
    course: course.id, title: course.title, edition: course.edition,
    totals: {
      units: units.length, lessons: lessons.length,
      investigations: count(course.unitRecords, (u) => u.investigation),
      checkPrompts: units.reduce((n, u) => n + u.checkA + u.checkB, 0),
      recallPrompts: units.reduce((n, u) => n + u.recall, 0),
      bridgeCards: course.bridges?.cards?.length ?? 0,
      exhibition: !!course.exhibition, podcastScript: !!course.podcast, podcastAudio: course.podcast?.audio?.status ?? "none",
      podcastWords,
      activities: units.reduce((n, u) => n + u.activities, 0),
      coreWords: lessons.reduce((n, l) => n + (l.coreWords ?? 0), 0),
      allWords: lessons.reduce((n, l) => n + words(JSON.stringify(l.steps)), 0),
      sourcesCited: allRefs.size, quranPassagesInSnapshot: snapshotRefs.length,
      hadithInRegister: site.hadith.reports?.length ?? 0,
      pictures: assets.length, picturesOriginal: count(assets, (a) => a.status === "original"), picturesPending: count(assets, (a) => a.status !== "original"),
    },
    units,
  };
}

const courses = site.courses.filter((c) => !c.fixture);
const counted = courses.map(countCourse);
// A passage is unused only when no course uses it.
const unusedSnapshotPassages = snapshotRefs.filter((r) => !courses.some((c) => c.lessonRecords.some((l) => (l.sources ?? []).includes(r)) || (c.podcast?.sources ?? []).includes(r) || JSON.stringify(c.exhibition ?? {}).includes(r) || JSON.stringify(c.unitRecords).includes(r)));
const school = {
  menus,
  check: { errors: report.errors.length, warnings: report.warnings.length },
  release: { open: gate.ok, route: gate.basis, missing: gate.missing.length, unreviewed: gate.unreviewed.length, approvalsRecorded: site.approvals?.approvals?.length ?? 0, recordsToApprove: gate.records.length },
  unusedSnapshotPassages,
};
// One course reads as before; several are listed under "courses".
const data = counted.length === 1 ? { course: counted[0].course, edition: counted[0].edition, totals: counted[0].totals, units: counted[0].units, ...school } : { courses: counted, ...school };

if (process.argv.includes("--json")) { console.log(JSON.stringify(data, null, 1)); process.exit(0); }

for (const { title, edition, totals: t, units } of counted) {
  console.log(`${title}, edition ${edition}\n`);
  console.log(`Units ${t.units} of 8 · lessons ${t.lessons} of 32 · investigations ${t.investigations} of 8 · check prompts ${t.checkPrompts} of 80 · recall prompts ${t.recallPrompts} of 64 · refresher cards ${t.bridgeCards} of 4`);
  console.log(`Exhibition: ${t.exhibition ? "written" : "missing"} · podcast script: ${t.podcastScript ? `written (${t.podcastWords} words)` : "missing"} · podcast audio: ${t.podcastAudio}`);
  console.log(`Activities in lessons: ${t.activities} · core reading: ${t.coreWords} words · sources cited: ${t.sourcesCited} · pictures: ${t.picturesOriginal} original, ${t.picturesPending} pending\n`);
  const row = (cells) => cells.map((c, i) => String(c).padEnd([5, 32, 8, 18, 22, 9, 9, 7, 10][i] ?? 10)).join("");
  console.log(row(["Unit", "Title", "Lessons", "Core words", "Predict/guided/alone", "Check A", "Check B", "Recall", "Review"]));
  for (const u of units) console.log(row([u.unit, u.title.slice(0, 30), u.lessons, u.coreWords.join(" "), `${u.predict}/${u.guided}/${u.independent}`, `${u.checkA} (${u.checkAGoals})`, `${u.checkB} (${u.checkBGoals})`, u.recall, u.review]));
  console.log("");
}
console.log(`Menu languages: ${Object.entries(menus).map(([l, m]) => `${l} ${m.messages}/${m.of}${l === "en" ? " (source)" : m.reviewed ? " reviewed by a named person" : " unreviewed"}`).join(" · ")}`);
console.log(`Checker: ${data.check.errors} error(s), ${data.check.warnings} warning(s) · Release gate: ${data.release.open ? "open" : `closed, ${data.release.missing} condition(s) missing`} · approvals recorded: ${data.release.approvalsRecorded} for ${data.release.recordsToApprove} records`);
if (data.unusedSnapshotPassages.length) console.log(`Snapshot passages no record uses: ${data.unusedSnapshotPassages.join(", ")}`);
