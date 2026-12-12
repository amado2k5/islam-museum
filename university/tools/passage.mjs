#!/usr/bin/env node
// Look up primary texts held in the museum's graph, so that an author quotes verified wording.
//   node tools/passage.mjs quran 2:255          the Pickthall translation the site will show (the Arabic is inserted by the build)
//   node tools/passage.mjs find نيات الأعمال     passages (hadith and other texts) whose Arabic or English has every word
//   node tools/passage.mjs find bukhari intentions
//   node tools/passage.mjs show passage/bukhari-api-1
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { UNI, REPO, parseQuranRef, quranFile } from "./lib/lesson.mjs";

const DIR = path.join(REPO, "data", "passage");
const CACHE = path.join(UNI, ".cache", "passages.json");
const norm = (s) => String(s || "").toLowerCase().replace(/[ً-ٰٟـ]/g, "").replace(/[آأإ]/g, "ا").replace(/ى/g, "ي").replace(/[’'`ʿʾ]/g, "");

export function passageIndex() {
  if (fs.existsSync(CACHE)) return JSON.parse(fs.readFileSync(CACHE, "utf8"));
  const out = [];
  for (const f of fs.readdirSync(DIR)) {
    if (f.startsWith("quran-") || !f.endsWith(".yaml")) continue;
    const raw = fs.readFileSync(path.join(DIR, f), "utf8");
    const pick = (k) => { const m = new RegExp(`^${k}:\\s*"((?:[^"\\\\]|\\\\.)*)"`, "m").exec(raw); return m ? m[1].replace(/\\"/g, '"') : ""; };
    const text = pick("text");
    if (!text) continue;
    const label = /^label:\s*\{[^\n]*?\ben:\s*"((?:[^"\\]|\\.)*)"/m.exec(raw) || /^label:\s*\n(?:\s+\w+:.*\n)*?\s+en:\s*"((?:[^"\\]|\\.)*)"/m.exec(raw);
    const work = /^work:\s*(\S+)/m.exec(raw);
    out.push({ id: "passage/" + f.replace(/\.yaml$/, ""), work: work ? work[1] : "", ref: pick("ref"), label: label ? label[1] : "", text });
  }
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  fs.writeFileSync(CACHE, JSON.stringify(out));
  return out;
}

export function museumPassage(id) {
  const f = path.join(DIR, String(id).replace(/^passage\//, "") + ".yaml");
  if (!/^passage\/[a-z0-9-]+$/.test(String(id)) || !fs.existsSync(f)) return null;
  const d = parse(fs.readFileSync(f, "utf8"));
  return { id: d.id, work: d.work, ref: String(d.ref ?? ""), label: d.label?.en || "", text: d.text || "" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"))) {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === "quran") {
    const r = parseQuranRef(rest[0] || "");
    if (!r) { console.log('Give a reference like 2:255 or 96:1-5.'); process.exit(1); }
    for (let a = r.from; a <= r.to; a++) {
      if (!fs.existsSync(quranFile(r.sura, a))) { console.log(`${r.sura}:${a} does not exist.`); process.exit(1); }
      const d = parse(fs.readFileSync(quranFile(r.sura, a), "utf8"));
      console.log(`${r.sura}:${a}  ${d.translations?.en?.text || "(no translation)"}`);
    }
    console.log("(Pickthall, 1930, public domain. The site inserts the Arabic; never type it.)");
  } else if (cmd === "find" && rest.length) {
    const want = rest.map(norm);
    const hits = passageIndex().filter((p) => { const hay = norm(p.text) + " " + norm(p.label) + " " + norm(p.work); return want.every((w) => hay.includes(w)); });
    for (const p of hits.slice(0, 12)) console.log(`${p.id}  [${p.label}]\n   ${p.text.slice(0, 600)}\n`);
    console.log(`${hits.length} passage(s) match${hits.length > 12 ? "; showing 12, add a word to narrow" : ""}.`);
  } else if (cmd === "show" && rest[0]) {
    const p = museumPassage(rest[0]);
    console.log(p ? `${p.id}  [${p.label}]  ${p.work} ${p.ref}\n${p.text}` : "No such passage.");
  } else {
    console.log("Usage: passage.mjs quran S:A[-B] | find <words> | show passage/<id>");
  }
}
