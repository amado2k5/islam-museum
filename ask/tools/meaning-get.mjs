// Puts the tables of meaning (tools/meaning.mjs) where the index is built from, each checked by its SHA-256. They are
// attachments of a draft release, which only people with write access to the repository can see, so the GitHub command
// line (gh) fetches them. A table that is there already and right is left alone. Without the tables an index can still
// be built (node tools/all.mjs index); it then knows less of what words mean.
//   node tools/meaning-get.mjs [language ...]
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const ASK = join(dirname(fileURLToPath(import.meta.url)), ".."), HELD = join(ASK, ".cache", "meaning");
const { repo, release, files } = JSON.parse(readFileSync(join(ASK, "meaning.json"), "utf8"));
const sum = async (f) => { const h = createHash("sha256"); await pipeline(createReadStream(f), h); return h.digest("hex"); };
const right = async (f, sha256) => existsSync(f) && (await sum(f)) === sha256;
const want = process.argv.slice(2);
for (const [lang, { name, sha256 }] of Object.entries(files).filter(([l]) => !want.length || want.includes(l))) {
  // "deep" is the larger model's passage numbers for English (tools/deep.mjs) and "centres" the English passage groups
  // (tools/index.mjs), both held the same way
  const dir = join(ASK, ".cache", ...(["en", "deep", "centres"].includes(lang) ? [] : [lang])), at = join(dir, lang === "deep" ? "deep.bin" : lang === "centres" ? "centres.bin" : "meaning.bin"), held = join(HELD, name);
  if (await right(at, sha256)) { console.log(`${lang}: already here`); continue; }
  mkdirSync(dir, { recursive: true }); mkdirSync(HELD, { recursive: true });
  if (!(await right(held, sha256))) execFileSync("gh", ["release", "download", release, "--repo", repo, "--pattern", name, "--dir", HELD, "--clobber"], { stdio: "inherit" });
  if (!(await right(held, sha256))) throw new Error(`${name} is not the file meaning.json describes`);
  copyFileSync(held, `${at}.part`); renameSync(`${at}.part`, at); console.log(`${lang}: ${name}`);
}
