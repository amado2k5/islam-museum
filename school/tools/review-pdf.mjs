#!/usr/bin/env node
// Build one PDF of a whole course for an AI review (docs/reviews/ai-review.md), as the open-learning programme
// does with university/tools/review-pdf.mjs.
//
//   node tools/review-pdf.mjs [course id] --out <folder outside the repository>
//
// The course id defaults to the first in the catalogue. `--root <folder>` reads another school folder than this
// one (a temporary school, for a test or a measurement).
//
// It builds a preview of the school into a temporary folder, takes the content of every page of the course in
// teaching order (course page, adults' guide, each unit with its four lessons, investigation, two checks and
// summary, then the refreshers, the exhibition, the podcast script and the source list), opens every hint, answer
// and feedback panel, marks the correct options in words, and prints the lot to <id>-review.pdf with the Chrome
// that Playwright drives. It also writes <id>-review.html beside it.
//
// A picture made with an AI image tool (decision D43) is shown small beside the words that say what it shows, and
// a last section lists every such picture of the course with its tool, date, prompt and who looked at it, so a
// reviewer sees what a child sees. Each is put into the copy as a small JPEG: a full-size WebP is stored in a
// PDF without its compression, and sixty of them would make a file too large to upload.
//
// The review copy is what a learner can read, plus a locator line above each page (record id and file) so that a
// finding can be traced to its record. It is never committed and never published: --out must be outside the
// repository. The course is in English, so the copy is in English.
import { mkdirSync, readFileSync, writeFileSync, statSync, mkdtempSync } from "node:fs";
import { join, resolve, relative, isAbsolute } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { SCHOOL, REPO } from "../src/lib/util.mjs";
import { loadSite } from "../src/lib/load.mjs";
import { makeRoutes } from "../src/lib/routes.mjs";
import { buildSite } from "../src/build.mjs";
import { lessonLength } from "../src/lib/times.mjs";
import { encode } from "./picture.mjs";

/** A picture in the review copy: at most this many pixels on its long side, as JPEG of this quality. */
const THUMB = { type: "image/jpeg", side: 360, quality: 0.72 };

const args = process.argv.slice(2);
const oi = args.indexOf("--out"), ri = args.indexOf("--root");
const out = oi >= 0 ? resolve(args[oi + 1] || "") : "";
const ROOT = ri >= 0 ? resolve(args[ri + 1] || "") : SCHOOL;
const asked = args.find((a, i) => !a.startsWith("--") && i !== oi + 1 && (ri < 0 || i !== ri + 1));
if (!out) { console.error("usage: node tools/review-pdf.mjs [course id] --out <folder outside the repository> [--root <school folder>]"); process.exit(1); }
const rel = relative(REPO, out);
if (!rel.startsWith("..") && !isAbsolute(rel)) { console.error("--out must be outside the repository: a review copy is never committed"); process.exit(1); }

const site = loadSite({ root: ROOT });
const course = site.courses.find((c) => !c.fixture && (!asked || c.id === asked));
if (!course) { console.error(`no course "${asked}" in content/catalog.yaml`); process.exit(1); }
const routes = makeRoutes(site);
const many = site.courses.filter((c) => !c.fixture).length > 1;
const grade = site.catalog.grades.find((g) => g.id === course.grade).number;

const built = mkdtempSync(join(tmpdir(), "school-review-"));
const result = await buildSite({ root: ROOT, out: built, target: "preview", quiet: true, sourcesFor: course.id });
if (!result.ok) { console.error("the preview did not build:\n" + (result.errors ?? []).join("\n")); process.exit(1); }

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
const dir = `content/courses/${course.id}`;
const lessonFile = (l) => `${dir}/lessons/l${String(l.number).padStart(2, "0")}.yaml`;
const unitFile = (u) => `${dir}/units/u${u.number}.yaml`;

/** The pages of the review copy, in teaching order: [heading, address, record id, file]. */
const pages = [
  [`Course page: ${course.title}`, routes.course(course), course.id, `${dir}/course.yaml`],
  ["For parents and teachers", many ? routes.courseAdults(course) : routes.adults(), `${course.id} adults' guide`, `${dir}/adults.yaml`],
];
for (const u of [...course.unitRecords].sort((a, b) => a.number - b.number)) {
  pages.push([`Unit ${u.number}: ${u.title}`, routes.unit(course, u), u.id, unitFile(u)]);
  for (const l of course.lessonRecords.filter((x) => x.unit === u.id).sort((a, b) => a.number - b.number)) {
    pages.push([`Unit ${u.number}, Lesson ${l.number}: ${l.title}`, routes.lesson(course, l), l.id, lessonFile(l)]);
  }
  pages.push([`Unit ${u.number} investigation`, routes.investigation(course, u), `${u.id} investigation`, unitFile(u)]);
  pages.push([`Unit ${u.number} check, form A`, routes.check(course, u, "a"), `${u.id} check A`, unitFile(u)]);
  pages.push([`Unit ${u.number} check, form B`, routes.check(course, u, "b"), `${u.id} check B`, unitFile(u)]);
  pages.push([`Unit ${u.number} summary`, routes.summary(course, u), `${u.id} summary`, unitFile(u)]);
}
pages.push(["Quick refreshers", routes.refreshers(course), `${course.id} refreshers`, `${dir}/bridges.yaml`]);
pages.push(["Final exhibition and self-review rubric", routes.exhibition(course), `${course.id} exhibition`, `${dir}/exhibition.yaml`]);
pages.push(["Podcast: draft script (no recording exists)", routes.podcast(course), `${course.id} podcast`, `${dir}/podcast.yaml`]);
pages.push(["Sources used in the course", routes.sources(), "source registers", "sources/"]);

/** The content of one built page, made readable on paper: every panel open, correct options named, no controls. */
function contentOf(address) {
  const html = readFileSync(join(built, address, "index.html"), "utf8");
  let main = html.match(/<main\b[^>]*>([\s\S]*)<\/main>/)?.[1];
  if (!main) throw new Error(`${address}: no <main>`);
  main = main
    .replace(/<script\b[\s\S]*?<\/script>/g, "")
    // The choices of a branching activity share a `name`, so a browser keeps only one of them open. On paper
    // a reviewer must see what is behind every choice (the first review of is-g06 could not: doubt D07).
    .replace(/(<details\b[^>]*?)\sname="[^"]*"/g, "$1")
    .replace(/<details\b(?![^>]*\bopen\b)/g, "<details open")
    // Buttons and other controls that only work with the page's script say nothing a reviewer needs.
    .replace(/<p class="act-btns[^"]*">[\s\S]*?<\/p>/g, "")
    .replace(/<button\b[\s\S]*?<\/button>/g, "")
    .replace(/<input\b[^>]*>/g, "")
    // Pictures and fonts are fetched from the temporary build.
    .replace(/(\s(?:src|href))="\/(?!\/)/g, (m, attr) => `${attr}="${pathToFileURL(built).href}/`);
  // Name the correct option in words, so the mark survives text extraction.
  main = main.split(/(?=<div class="opt\b)/).map((chunk) => {
    const tag = chunk.match(/^<div class="opt\b[^>]*>/)?.[0] ?? "";
    return /\bdata-correct\b/.test(tag) ? chunk.replace('<span class="opt-t">', '<span class="opt-t"><strong>[Correct answer]</strong> ') : chunk;
  }).join("");
  return main;
}

const today = new Date().toISOString().slice(0, 10);
let toc = "", body = "";
pages.forEach(([heading, address, record, file], i) => {
  toc += `<li><a href="#p${i}">${esc(heading)}</a></li>`;
  body += `<section class="page" id="p${i}"><p class="loc"><strong>${esc(heading)}</strong><br>Address: ${esc(address)} | Record: ${esc(record)} | File: school/${esc(file)}</p>${contentOf(address)}</section>`;
});

// The vocabulary as its author recorded it, with how each form was checked: a reviewer must see that too.
if (course.vocabulary) {
  const rows = course.vocabulary.entries.map((e) => `<tr><td>${esc(e.id)}</td><td>${e.ar ? `<bdi lang="ar" dir="rtl">${esc(e.ar)}</bdi>` : `Qur'an ${esc(e.quran)}, word ${esc(e.word)}`}</td><td>${esc(e.translit)}</td><td>${esc(e.meaning)}${e.note ? `<br>${esc(e.note)}` : ""}</td><td>${esc(e.verified)}</td></tr>`).join("");
  body += `<section class="page" id="p${pages.length}"><p class="loc"><strong>Arabic vocabulary of the course</strong><br>Record: ${esc(course.id)}.vocabulary | File: school/${dir}/vocabulary.yaml</p><table><thead><tr><th>Id</th><th>Arabic</th><th>Latin letters</th><th>Meaning</th><th>How it was checked</th></tr></thead><tbody>${rows}</tbody></table></section>`;
  toc += `<li><a href="#p${pages.length}">Arabic vocabulary of the course</a></li>`;
}

// Every picture of the course made with an AI image tool, with what its register entry records about it.
const used = JSON.stringify([course.unitRecords, course.lessonRecords, course.bridges ?? null, course.exhibition ?? null]);
const generated = site.assets.assets.filter((a) => a.generated && used.includes(JSON.stringify(a.id)));
if (generated.length) {
  const art = pathToFileURL(built).href + "/";
  const rows = generated.map((a) => {
    const file = result.files.find((f) => f.startsWith(`assets/art/${a.file.replace(/\.webp$/, "")}.`) && f.endsWith(".webp"));
    return `<tr><td>${file ? `<img class="pic" src="${art}${file}" alt="">` : ""}</td><td><strong>${esc(a.id)}</strong>: ${esc(a.title)}<br><em>Alternative text:</em> ${esc(a.alt_before)}<br><em>Text equivalent:</em> ${a.text_equivalent.map(esc).join(" ")}<br><em>Made with:</em> ${esc(a.generated.tool)}, ${esc(a.generated.date)}. <em>Looked at by:</em> ${esc(a.generated.checked_by)}<br><em>Prompt:</em> ${esc(a.generated.prompt)}</td></tr>`;
  }).join("");
  const n = pages.length + (course.vocabulary ? 1 : 0);
  body += `<section class="page" id="p${n}"><p class="loc"><strong>Pictures made with an AI image tool</strong><br>Record: picture register | File: school/assets/register.yaml and school/assets/register.d/</p><p>Each picture is shown small. Check that it shows what its words say. Made-up, drawn people of today may be part of a present-day scene, fully and modestly dressed. A picture must not show a prophet, an angel, a Companion or anything of the unseen; a real person, a portrait or a likeness; any person in a scene of the past; a body showing how to pray or wash; a real named place or building; or letters, numbers, writing, a logo, a flag, a map or a watermark.</p><table class="pics"><tbody>${rows}</tbody></table></section>`;
  toc += `<li><a href="#p${n}">Pictures made with an AI image tool</a></li>`;
}

const lessons = course.lessonRecords.length, units = course.unitRecords.length;
const cover = `<section class="cover"><h1>${esc(course.title)}</h1>
<p><strong>Review copy, built ${today}. Not published.</strong> Islam Museum School (school.islam.museum), the free school of islam.museum.
Grade ${grade} (ages ${grade + 5} to ${grade + 6}). Edition ${esc(course.edition)}.</p>
<p>This is the whole course as a learner can read it: ${units} units, ${lessons} lessons of about ${lessonLength([course])} minutes, one investigation and two
check forms per unit, four refreshers, a final exhibition and a podcast script. Every hint, model answer and feedback panel is shown
open. In a multiple-choice question the right option is marked "[Correct answer]" and each option is followed by the feedback a
learner gets for choosing it. Sorting and ordering tasks show their model answer. Qur'an verses are shown from the frozen Tanzil
text with the Pickthall (1930) translation; reports are cited by collection and number.</p>
<p>The lessons were drafted by an AI model (Claude) and have had an AI pre-review only. No teacher, scholar or other person has
reviewed them. The line above each page gives its address, its record id and its file, so a finding can name its place exactly.</p>${generated.length ? `
<p>${generated.length} picture(s) of this course were made with an AI image tool. Each is shown here small, beside the words that say what it
shows; on the site it is larger. The last section lists every one with its tool, date, prompt and who looked at it.</p>` : ""}
<h2>Contents</h2><ol>${toc}</ol></section>`;

const css = `@page{size:A4;margin:1.4cm}
body{font:10.5pt/1.45 "Helvetica Neue",Arial,sans-serif;color:#111;margin:0}
h1{font-size:15pt;margin:.2em 0 .3em}h2{font-size:12.5pt;margin:1em 0 .3em}h3{font-size:11pt;margin:.8em 0 .2em}h4{font-size:10.5pt;margin:.6em 0 .2em}
.page{page-break-before:always}.loc{font-size:8.5pt;color:#333;background:#eee;border:1px solid #bbb;padding:.35em .5em;margin:0 0 .8em}
details{border-left:2px solid #999;margin:.3em 0 .5em;padding-left:.6em}summary{font-weight:bold;font-size:9.5pt;color:#333;list-style:none}
.opt{margin:.35em 0 .35em 1em}.opt .fb{margin-left:1em}fieldset{border:0;padding:0;margin:0}
table{border-collapse:collapse;margin:.4em 0}td,th{border:1px solid #bbb;padding:2px 5px;font-size:9.5pt;vertical-align:top;text-align:left}
blockquote{border-left:3px solid #999;margin:.4em 0;padding-left:.8em}
ol.ayat{list-style:none;padding:0;margin:.3em 0}.ayah-n{font-weight:bold;font-size:9pt;margin:.5em 0 0}
mark.qw{background:none;color:inherit;text-decoration:underline;text-underline-offset:.35em}
.qw[data-tag]::after{content:"[" attr(data-tag) "]";font:700 7pt sans-serif;vertical-align:sub;unicode-bidi:isolate;direction:ltr;display:inline-block}
.q-numbered .qw::after{content:attr(data-w);font:7pt sans-serif;vertical-align:sub;unicode-bidi:isolate;display:inline-block}
.q-numbered .qw[data-tag]::after{content:attr(data-w) " [" attr(data-tag) "]"}
[lang=ar]{font-family:"Geeza Pro","Al Bayan","Traditional Arabic",serif;font-size:13pt;line-height:1.9}
img,svg{max-width:11cm;max-height:8cm;height:auto}figure{margin:.5em 0}figcaption{font-size:9pt;color:#333}
img.pic{max-width:4.5cm;max-height:4.5cm;width:auto;vertical-align:middle;border:1px solid #bbb}.pic-svg svg{max-width:2.5cm;max-height:2.5cm;vertical-align:middle}
.opt img.pic,.sort-item img.pic,.order-item img.pic,.boxes img.pic{max-width:2.5cm;max-height:2.5cm;margin-right:.5em}
.fig-pic{display:grid;grid-template-columns:4.7cm 1fr;column-gap:.7em;align-items:start;break-inside:avoid}.fig-pic .fig-art{grid-row:1 / span 5}
table.pics td{break-inside:avoid}table.pics tr{break-inside:avoid}
.vh,.js-only,[hidden],nav,.pager,.next-choices,.step-go,.lesson-steps{display:none}.pic-alt{display:block}a{color:inherit;text-decoration:none}
li a>*{margin-right:.5em}
ul,ol{margin:.3em 0 .3em 1.3em;padding:0}`;
let doc = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(course.id)} review copy</title><style>${css}</style></head><body>${cover}${body}</body></html>`;

const channel = process.env.SCHOOL_E2E_CHANNEL || undefined;
const browser = await chromium.launch({ channel });
const page = await browser.newPage();

// Every WebP picture becomes one small JPEG inside the copy, whatever the number of places that show it.
const prefix = pathToFileURL(built).href + "/";
const shown = [...new Set([...doc.matchAll(/<img class="pic" src="([^"]+\.webp)"/g)].map((m) => m[1]))];
for (const src of shown) {
  const small = await encode(page, readFileSync(join(built, decodeURIComponent(src.slice(prefix.length)))), "image/webp", THUMB);
  doc = doc.replaceAll(`src="${src}"`, `src="data:image/jpeg;base64,${small.data.toString("base64")}"`);
}

mkdirSync(out, { recursive: true });
const htmlFile = join(out, `${course.id}-review.html`), pdfFile = join(out, `${course.id}-review.pdf`);
writeFileSync(htmlFile, doc);
await page.goto(pathToFileURL(htmlFile).href, { waitUntil: "load" });
await page.pdf({ path: pdfFile, format: "A4", printBackground: true });
const pageCount = await page.evaluate(() => document.querySelectorAll("section.page").length);
await browser.close();

const words = doc.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
console.log(`${course.id}: ${pageCount} site pages (${units} units, ${lessons} lessons), about ${words} words${shown.length ? `, ${shown.length} picture(s) shown small` : ""}`);
console.log(`wrote ${pdfFile} (${(statSync(pdfFile).size / 1048576).toFixed(1)} MB) and ${htmlFile}`);
