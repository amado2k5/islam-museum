#!/usr/bin/env node
// Proves that the sharded browser loops visited every page exactly once (docs/site/school-ci-capacity.md).
//   node tools/corpus-coverage.mjs collect   in a shard job: its ledgers, as one job output "shard<n>"
//   node tools/corpus-coverage.mjs verify    afterwards: the outputs in LEDGERS, for SHARDS shards, against the
//                                            pages of the preview in dist/preview
import { appendFileSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LOOPS, corpusOf, digest, parseShard, sliceOf } from "../test/e2e/corpus.mjs";

/**
 * Every reason the shards' reports do not add up to the whole corpus; none means they do.
 * @param {string[]} pages the pages every loop must visit
 * @param {Record<string, string>} outputs "shard<n>" to the JSON list of that shard's ledgers
 * @param {number} shards how many shards there must be
 */
export function coverageProblems(pages, outputs, shards) {
  const found = [];
  if (!Number.isInteger(shards) || shards < 1) return [`the number of shards is not a positive whole number: ${shards}`];
  if (!pages.length || new Set(pages).size !== pages.length) return ["the page list is empty or lists a page twice"];
  const slices = Array.from({ length: shards }, (_, i) => sliceOf(pages, { shard: i + 1, of: shards }));
  if (digest(slices.flat()) !== digest(pages)) return ["the shards' slices do not add up to the page list"];
  const names = slices.map((_, i) => `shard${i + 1}`);
  for (const name of Object.keys(outputs)) if (!names.includes(name)) found.push(`${name}: a shard that should not exist`);
  for (const [i, name] of names.entries()) {
    let entries;
    try { entries = JSON.parse(outputs[name]); } catch { entries = null; }
    if (!Array.isArray(entries)) { found.push(`${name}: reported nothing`); continue; }
    for (const { loop, project } of LOOPS) {
      const mine = entries.filter((e) => e?.loop === loop && e?.project === project);
      const where = `${name}, ${loop} (${project})`;
      if (mine.length !== 1) { found.push(`${where}: ${mine.length ? "reported twice" : "missing"}`); continue; }
      const [e] = mine;
      if (e.shard !== i + 1 || e.of !== shards) found.push(`${where}: says it is shard ${e.shard}/${e.of}`);
      else if (e.list !== digest(pages)) found.push(`${where}: was run against another page list`);
      else if (e.count !== slices[i].length || e.checked !== digest(slices[i])) found.push(`${where}: visited ${e.count} pages, not exactly its ${slices[i].length}`);
    }
    if (entries.length !== LOOPS.length) found.push(`${name}: ${entries.length} loops reported, not ${LOOPS.length}`);
  }
  return found;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const command = process.argv[2];
  if (command === "collect") {
    const { shard } = parseShard(process.env.SCHOOL_SHARD);
    const dir = process.env.SCHOOL_LEDGER_DIR;
    const entries = readdirSync(dir).sort().map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
    appendFileSync(process.env.GITHUB_OUTPUT, `shard${shard}=${JSON.stringify(entries)}\n`);
    console.log(`Shard ${shard}: ${entries.length} loops recorded`);
  } else if (command === "verify") {
    const pages = corpusOf(JSON.parse(readFileSync(new URL("../dist/preview/build.json", import.meta.url), "utf8")));
    const shards = Number(process.env.SHARDS);
    const found = coverageProblems(pages, JSON.parse(process.env.LEDGERS || "{}"), shards);
    if (found.length) { console.error(`::error::The page loops did not cover the school exactly once:\n${found.join("\n")}`); process.exit(1); }
    console.log(`Covered exactly once: ${pages.length} pages in each of ${LOOPS.length} loops, over ${shards} shards`);
  } else { console.error("Use: corpus-coverage.mjs collect | verify"); process.exit(2); }
}
