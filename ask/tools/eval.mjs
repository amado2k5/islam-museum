// Measures the engine on questions with known answers:  npm run eval   (-- --held for the held-out set, -- -v to list the misses)
import { DEV, HELD } from "../eval/questions.mjs";
import { plain } from "../src/engine/text.js";
import { localEngine } from "./local.mjs";
const e = localEngine(); await e.open();
const v = process.argv.includes("-v");
for (const [name, set] of process.argv.includes("--held") ? [["held-out", HELD]] : process.argv.includes("--all") ? [["dev", DEV], ["held-out", HELD]] : [["dev", DEV]]) {
  let one = 0, three = 0, sure = 0, asked = 0, none = 0, noneOk = 0, wrongSure = 0, ms = [], kb = [], files = [];
  for (const [q, want] of set) {
    e.stats.files = e.stats.bytes = 0; const t = performance.now(), r = await e.ask(q); ms.push(performance.now() - t); kb.push(e.stats.bytes / 1024); files.push(e.stats.files);
    if (!want) { none++; if (!r.found) noneOk++; else if (v) console.log(`  SAID ${r.confidence}: ${q} -> ${r.passages[0]?.card.id}`); continue; }
    asked++;
    // a passage with the subject only in its card's title still answers: the title is on the screen
    const say = [...r.facts.map((f) => plain(f.text)), ...r.passages.map((p) => `${p.card.label}. ${p.sentences.map(plain).join(" ")}`)];
    const a = want.test(say[0] ?? ""), b = say.slice(0, 3).some((s) => want.test(s));
    if (a) one++; if (b) three++; if (r.confidence === "high" || r.confidence === "good") { sure++; if (!b) wrongSure++; }
    if (v && !a) console.log(`  ${b ? "2-3 " : "MISS"} [${r.confidence}] ${q} -> ${r.facts[0] ? "FACT " + plain(r.facts[0].text).slice(0, 90) : `${r.passages[0]?.card.id} "${plain(r.passages[0]?.sentences[0] ?? "").slice(0, 90)}"`}`);
  }
  const med = (l) => l.sort((a, b) => a - b)[l.length >> 1].toFixed(0), pc = (a, b) => `${a}/${b} (${((100 * a) / b).toFixed(0)}%)`;
  console.log(`${name}: right in the first answer ${pc(one, asked)}, in the first three ${pc(three, asked)}; no-answer questions declined ${pc(noneOk, none)}; answered with confidence ${sure}, of which wrong ${wrongSure}; median ${med(ms)} ms, ${med(files)} files, ${med(kb)} KB before compression`);
}
