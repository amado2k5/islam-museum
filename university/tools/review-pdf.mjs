#!/usr/bin/env node
// Build one PDF of a course's English text for the AI review (docs/authoring/ai-review.md):
// the English fields of course.yaml, then every English lesson in module and lesson order.
//
//   node tools/review-pdf.mjs <CODE> --out <folder outside the repository>
//
// It writes <CODE>-review.html and <CODE>-review.pdf into --out. The PDF is printed by a headless Microsoft Edge or
// Google Chrome. The output is a review copy only: it is never committed and never published. Translations are left
// out on purpose: the review covers the English text.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parse, stringify } from "yaml";
import { UNI, REPO, parseLesson, lessonFiles } from "./lib/lesson.mjs";
import { md, esc } from "./lib/render.mjs";

const args = process.argv.slice(2);
const code = (args.find((a) => !a.startsWith("--")) || "").toUpperCase();
const oi = args.indexOf("--out");
const out = oi >= 0 ? path.resolve(args[oi + 1] || "") : "";
if (!/^[A-Z]{3}\d{3}$/.test(code) || !out) { console.error("usage: node tools/review-pdf.mjs <CODE> --out <folder>"); process.exit(1); }
const rel = path.relative(REPO, out);
if (!rel.startsWith("..") && !path.isAbsolute(rel)) { console.error("--out must be outside the repository: review PDFs are never committed"); process.exit(1); }

const dir = path.join(UNI, "curriculum", "courses", code);
const spec = parse(fs.readFileSync(path.join(dir, "course.yaml"), "utf8"));

// Keep only the English of every language map ({ en, ar, ... }), so the review copy carries the English text alone.
const LANG = new Set(["en", "ar", "ur", "fr", "es", "tr", "id"]);
function englishOnly(v) {
  if (Array.isArray(v)) return v.map(englishOnly);
  if (v && typeof v === "object") {
    const ks = Object.keys(v);
    if (ks.length && ks.includes("en") && ks.every((k) => LANG.has(k))) return v.en;
    return Object.fromEntries(ks.filter((k) => !(LANG.has(k) && k !== "en" && "en" in v)).map((k) => [k, englishOnly(v[k])]));
  }
  return v;
}
const specEn = englishOnly(spec);
const title = specEn.title || code;

const files = lessonFiles(code).map((f) => (typeof f === "string" ? f : f.file || f.path)).filter((f) => f && /\.en\.md$/.test(f)).sort();
const titleOf = new Map();
for (const m of specEn.modules || []) for (const l of m.lessons || []) titleOf.set(`${m.n}-${l.n}`, { module: m.title, lesson: l.title, kind: l.kind });

let toc = "", body = "";
for (const f of files) {
  const raw = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
  const L = parseLesson(raw);
  const m = L.meta || {};
  const t = titleOf.get(`${m.module}-${m.lesson}`) || {};
  const id = `m${m.module}-l${m.lesson}`;
  toc += `<li><a href="#${id}">Module ${m.module}, Lesson ${m.module}.${m.lesson}: ${esc(m.title)}</a></li>`;
  const sources = (m.sources || []).map((s) => `<li><b>[${esc(s.id)}]</b> (${esc(s.kind)}) ${esc(s.cite)}</li>`).join("");
  const text = raw.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/\[\[quran:(\d+:\d+(?:-\d+)?)(?:#(\d+)(?:-(\d+))?)?\]\]/g, (all, ref) => `Qur'an ${ref}`);
  body += `<section class="lesson" id="${id}"><h1>Module ${m.module} (${esc(t.module || "")}), Lesson ${m.module}.${m.lesson}: ${esc(m.title)}</h1>
<p class="meta">${esc(code)} | ${esc(t.kind || "")} | ${m.minutes} minutes | file ${esc(path.basename(f))}</p>
<h2>Sources listed for this lesson</h2><ul class="src">${sources}</ul>${md(text)}</section>`;
}

const intro = `<section class="cover"><h1>${esc(code)}: ${esc(title)}</h1>
<p>Open Islamic Education (university.islam.museum), the free course programme of islam.museum. English text of the course
specification and of all ${files.length} lessons, built ${new Date().toISOString().slice(0, 10)} for review.</p>
<p>The lessons were written by an AI model (Claude) from the sources each lesson lists. Exercises, review cards and
other interactive blocks appear below as their source text. Qur'an passages are shown by reference only: the site
displays them from the frozen Tanzil text.</p>
<h2>Contents</h2><ol><li><a href="#spec">Course specification</a></li>${toc}</ol></section>
<section class="lesson" id="spec"><h1>Course specification (course.yaml, English fields)</h1><pre>${esc(stringify(specEn, { lineWidth: 110 }))}</pre></section>`;

const css = `body{font:10.5pt/1.45 "Segoe UI",Arial,sans-serif;margin:0 1.5cm;color:#111}h1{font-size:15pt;margin:0 0 .3em}h2{font-size:12.5pt;margin:1em 0 .3em}h3{font-size:11pt}
.lesson{page-break-before:always}.meta{color:#555;font-size:9pt}pre{white-space:pre-wrap;font:8.5pt/1.35 Consolas,monospace;background:#f5f5f5;padding:.5em;border:1px solid #ddd}
table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:2px 5px;font-size:9.5pt}blockquote{border-left:3px solid #999;margin-left:0;padding-left:.8em}ul.src{font-size:9pt}
[lang=ar],.q-inline{font-family:"Amiri","Traditional Arabic","Segoe UI",serif}`;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(code)} review copy</title><style>${css}</style></head><body>${intro}${body}</body></html>`;

fs.mkdirSync(out, { recursive: true });
const htmlFile = path.join(out, `${code}-review.html`), pdfFile = path.join(out, `${code}-review.pdf`);
fs.writeFileSync(htmlFile, html);
const browsers = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"];
const exe = browsers.find((b) => fs.existsSync(b));
if (!exe) { console.log(`wrote ${htmlFile}; no Edge or Chrome found to print the PDF`); process.exit(0); }
execFileSync(exe, ["--headless", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${pdfFile}`, "file:///" + htmlFile.replace(/\\/g, "/")], { stdio: "ignore", timeout: 300000 });
console.log(`${code}: ${files.length} English lessons; wrote ${pdfFile} (${(fs.statSync(pdfFile).size / 1048576).toFixed(1)} MB)`);
