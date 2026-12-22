// The engine over the index on disk, for the tests, the evaluation and the command line:  node tools/local.mjs "Who was al-Biruni?"
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createEngine } from "../src/engine/engine.js";
import { PACKS, languageOf } from "../src/engine/lang/index.js";
export const DIST = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
export function localEngine(lang = "en", dir = join(DIST, "i", ...(lang === "en" ? [] : [lang])), stats = { files: 0, bytes: 0 }) {
  const read = (p) => { const b = readFileSync(join(dir, p)); stats.files++; stats.bytes += b.length; return b; };
  return { ...createEngine({ json: async (p) => JSON.parse(read(p)), bytes: async (p) => new Uint8Array(read(p)), pack: PACKS[lang] }), stats };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const made = {};
  for (const q of process.argv.slice(2)) {
    const lang = languageOf(q), e = (made[lang] ??= localEngine(lang)); await e.open();
    e.stats.files = e.stats.bytes = 0; const t = performance.now(), r = await e.ask(q);
    console.log(`\n### ${q}\n[${lang} ${r.confidence}] ${(performance.now() - t).toFixed(0)} ms, ${e.stats.files} files, ${(e.stats.bytes / 1024).toFixed(0)} KB${r.unknown.length ? `; not in the museum: ${r.unknown}` : ""}${r.notes.length ? `; ${r.notes}` : ""}`);
    for (const f of r.facts) console.log(`  FACT ${f.text}`);
    for (const f of r.steps ?? []) console.log(`  step ${f.text}`);
    for (const p of r.passages.slice(0, 3)) console.log(`  ${p.score} c${p.cover} a${p.asked} ${p.card.id} [${p.kind}/${p.heading}] ${p.asks ? `Q: ${p.asks} A: ` : ""}${p.sentences[Math.max(p.key, 0)].slice(0, 220)}`);
    if (r.followups.length) console.log(`  next: ${r.followups.join(" | ")}`);
  }
}
