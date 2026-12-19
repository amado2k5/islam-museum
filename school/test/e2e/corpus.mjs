// The loops that visit every page of the school are the long part of the browser tests, so CI splits their pages
// across parallel jobs (docs/site/school-ci-capacity.md). Without SCHOOL_SHARD (every local run) a loop visits every
// page, as before. Each shard records what it actually visited; tools/corpus-coverage.mjs then proves that together
// the shards visited every page of every loop exactly once.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Every full-corpus loop, by the project it runs in. A new one is added here, or the coverage check refuses it. */
export const LOOPS = [
  { loop: "a11y", project: "desktop" },
  { loop: "a11y", project: "phone" },
  { loop: "reflow-320", project: "desktop" },
  { loop: "reflow-768", project: "desktop" },
  { loop: "reflow-1440", project: "desktop" },
];

/** The pages a build wrote that the loops must visit, from its build.json. */
export const corpusOf = (build) => build.pages.map((p) => p.path).filter((p) => p !== "/404.html");

/** "3/8" is the third of eight shards; nothing set is the whole corpus. Anything else is refused. */
export function parseShard(text) {
  if (!text) return { shard: 1, of: 1 };
  const m = /^([1-9]\d*)\/([1-9]\d*)$/.exec(text);
  if (!m || Number(m[1]) > Number(m[2])) throw new Error(`SCHOOL_SHARD must look like 3/8, not "${text}"`);
  return { shard: Number(m[1]), of: Number(m[2]) };
}

/** Every `of`-th page, so that long and short courses are spread evenly over the shards. */
export const sliceOf = (pages, { shard, of }) => pages.filter((_, i) => i % of === shard - 1);

/** A repeated page changes the digest too: the list is sorted, never made unique. */
export const digest = (paths) => createHash("sha256").update([...paths].sort().join("\n")).digest("hex");

/** Write what one loop visited, when CI asks for it with SCHOOL_LEDGER_DIR. */
export function record({ loop, project, all, checked }) {
  const dir = process.env.SCHOOL_LEDGER_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  const entry = { loop, project, ...parseShard(process.env.SCHOOL_SHARD), list: digest(all), count: checked.length, checked: digest(checked) };
  writeFileSync(join(dir, `${loop}.${project}.json`), JSON.stringify(entry));
}

/** A long loop says where it is, so that a run which is stopped shows how far it got. */
export function progress(label, done, total) {
  if (done % 100 === 0 || done === total) console.log(`${label}: ${done} of ${total} pages`);
}
