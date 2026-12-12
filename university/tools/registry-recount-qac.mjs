#!/usr/bin/env node
// Recount the root s-l-m in a locally acquired Quranic Arabic Corpus morphology file, for the evidence registry.
//   node tools/registry-recount-qac.mjs <morphology file> [root]      (root defaults to slm)
// Prints the file's SHA-256 and length, then the number of word positions per lemma of the root, split by part of
// speech, verb form and verbal-noun mark. It reads the file and never changes it; it prints no corpus text beyond
// lemma labels.
//
// The line format assumed (tab-separated LOCATION, FORM, TAG, FEATURES; a STEM segment's features carry POS:,
// LEM:, ROOT: and a verb form such as (IV), and VN marks a verbal noun) is the one the corpus documents for
// version 0.4. It has not yet been tried on the real file: the script refuses to report if no line matches, so a
// different format cannot pass for a count of zero.
import crypto from "node:crypto";
import fs from "node:fs";

const LINE = /^\((\d+):(\d+):(\d+):(\d+)\)\t[^\t]*\t[^\t]*\t(.*)$/;

/** Count word positions per lemma for one root. Returns { lines, matched, rows: [{lemma, pos, form, vn, count}] }. */
export function recount(text, root = "slm") {
  const groups = new Map();
  let lines = 0, matched = 0;
  for (const raw of text.split(/\r?\n/)) {
    if (!raw || raw.startsWith("#") || raw.startsWith("LOCATION")) continue;
    lines++;
    const m = LINE.exec(raw);
    if (!m) continue;
    matched++;
    const feats = m[5].split("|");
    if (!feats.includes("STEM") || !feats.includes(`ROOT:${root}`)) continue;
    const lemma = (feats.find((f) => f.startsWith("LEM:")) || "LEM:?").slice(4);
    const pos = (feats.find((f) => f.startsWith("POS:")) || "POS:?").slice(4);
    const form = (feats.find((f) => /^\([IVX]+\)$/.test(f)) || "(I)").slice(1, -1);
    const vn = feats.includes("VN");
    const key = JSON.stringify([lemma, pos, form, vn]);
    if (!groups.has(key)) groups.set(key, new Set());
    groups.get(key).add(`${m[1]}:${m[2]}:${m[3]}`);
  }
  const rows = [...groups.entries()].map(([k, s]) => { const [lemma, pos, form, vn] = JSON.parse(k); return { lemma, pos, form, vn, count: s.size }; });
  rows.sort((a, b) => b.count - a.count || (a.lemma < b.lemma ? -1 : 1));
  return { lines, matched, rows };
}

if (process.argv[1] && process.argv[1].endsWith("registry-recount-qac.mjs")) {
  const [file, root = "slm"] = process.argv.slice(2);
  if (!file) { console.log("Usage: registry-recount-qac.mjs <morphology file> [root]"); process.exit(1); }
  const bytes = fs.readFileSync(file);
  const r = recount(bytes.toString("utf8"), root);
  console.log(`sha256 ${crypto.createHash("sha256").update(bytes).digest("hex")}  bytes ${bytes.length}`);
  if (!r.matched) { console.log(`No line of ${r.lines} matches the expected format; nothing is reported.`); process.exit(2); }
  console.log(`${r.matched} of ${r.lines} data lines in the expected format`);
  for (const x of r.rows) console.log(`${String(x.count).padStart(5)}  LEM:${x.lemma}  POS:${x.pos}  form ${x.form}${x.vn ? "  verbal noun" : ""}`);
  console.log(`(Root ${root}. Word positions with a STEM segment of this root, grouped by lemma.)`);
}
