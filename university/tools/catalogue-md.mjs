#!/usr/bin/env node
// Writes docs/catalogue-by-year.md: every course's name and description, year by year, from the course specifications.
//   node tools/catalogue-md.mjs
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { UNI } from "./lib/lesson.mjs";

const dir = path.join(UNI, "curriculum", "courses");
const courses = fs.readdirSync(dir).filter((c) => fs.existsSync(path.join(dir, c, "course.yaml"))).map((c) => parse(fs.readFileSync(path.join(dir, c, "course.yaml"), "utf8")));
const tracks = parse(fs.readFileSync(path.join(UNI, "curriculum", "tracks.yaml"), "utf8")).tracks;
const trackOf = (id) => tracks.find((t) => t.courses.includes(id));
const lessons = (c) => c.modules.reduce((n, m) => n + m.lessons.length, 0);
const written = (c) => { const d = path.join(dir, c.id, "lessons"); return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".en.md")).length : 0; };
const one = (s) => String(s || "").replace(/\s+/g, " ").trim();

const out = [
  "# Open Islamic Education: the courses, year by year",
  "",
  "Generated from the course specifications by `node tools/catalogue-md.mjs`; do not edit by hand. Every course is an",
  "AI draft that no qualified person has reviewed. \"Lessons written\" counts lesson texts that exist as drafts.",
  "",
];
const block = (c) => {
  const t = trackOf(c.id);
  out.push(`#### ${c.id}: ${one(c.title.en)}`, "");
  out.push(`${c.kind}${t ? `, specialization: ${one(t.title.en)}` : ""} · ${c.hours} hours · ${lessons(c)} lessons, ${written(c)} written${c.requires?.length ? ` · requires ${c.requires.join(", ")}` : ""}`, "");
  out.push(`*${one(c.short?.en)}*`, "", one(c.description?.en), "");
};
const bridge = courses.filter((c) => c.kind === "bridge").sort((a, b) => a.id.localeCompare(b.id));
if (bridge.length) { out.push("## Bridge units (before year 1, as needed)", ""); bridge.forEach(block); }
for (const y of [1, 2, 3, 4, 5]) {
  const inYear = courses.filter((c) => c.year === y && c.kind !== "bridge");
  out.push(`## Year ${y}`, "");
  for (const s of [...new Set(inYear.map((c) => c.semester))].sort((a, b) => a - b)) {
    const list = inYear.filter((c) => c.semester === s);
    const core = list.filter((c) => c.kind !== "elective").sort((a, b) => a.id.localeCompare(b.id));
    const elec = list.filter((c) => c.kind === "elective").sort((a, b) => a.id.localeCompare(b.id));
    out.push(`### Semester ${s}`, "");
    if (core.length) { out.push(core.length && elec.length ? "Core courses:" : "", ""); core.forEach((c) => block(c)); }
    if (elec.length) { out.push("Specialization courses (a learner takes the ones of their chosen specialization):", ""); elec.forEach((c) => block(c)); }
  }
}
const file = path.join(UNI, "docs", "catalogue-by-year.md");
fs.writeFileSync(file, out.join("\n").replace(/\n{3,}/g, "\n\n"));
console.log(`wrote ${path.relative(UNI, file)}: ${courses.length} courses`);
