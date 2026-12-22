// Asks every question of a file (one a line) and prints, or saves, what a visitor would see.
//   node ask/tools/try.mjs ask/eval/gemini-50.md [out.json]
import { readFileSync, writeFileSync } from "node:fs";
import { localEngine } from "./local.mjs";
import { plain } from "../src/engine/text.js";
const e = localEngine(), out = [], cut = (s, n) => (s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, "")}…` : s);
for (const [i, q] of readFileSync(process.argv[2], "utf8").trim().split("\n").entries()) {
  const r = await e.ask(q), passages = r.found ? r.passages.slice(0, 5).map((p) => ({ title: p.card.label, url: p.card.url, text: plain(p.sentences.join(" ")), key: plain(p.sentences[Math.max(p.key, 0)] ?? "") })) : [];
  out.push({ n: i + 1, question: q, status: r.confidence, facts: r.facts.map((f) => plain(f.text)), steps: (r.steps ?? []).map((s) => plain(s.text)), passages });
  console.log(`\n${i + 1}. ${q}\n[${r.confidence}] ${r.facts.map((f) => cut(plain(f.text), 160)).join(" | ")}`); passages.forEach((p, j) => console.log(`  ${j + 1}) ${p.title}: ${cut(p.text, j ? 90 : 240)}`));
}
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
