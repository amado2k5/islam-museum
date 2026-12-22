// Runs a step once for each of the seven languages, English first:  node tools/all.mjs corpus|index [lang ...]
// One at a time: each holds the text of the whole museum in memory.
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LANGS } from "../src/engine/lang/list.js";
const [step, ...only] = process.argv.slice(2), dir = dirname(fileURLToPath(import.meta.url));
if (!["corpus", "index"].includes(step)) { console.error("usage: all.mjs corpus|index [lang ...]"); process.exit(2); }
for (const l of ["en", ...LANGS.filter((x) => x !== "en")]) {
  if (only.length && !only.includes(l)) continue;
  console.log(`\n${step}: ${l}`);
  const r = spawnSync(process.execPath, ["--max-old-space-size=12288", ...(step === "corpus" ? ["--import", "tsx"] : []), join(dir, `${step}.mjs`), ...(l === "en" ? [] : ["--lang", l])], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
