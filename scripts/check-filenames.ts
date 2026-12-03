// Every path in the repository must be a legal file name on Windows, macOS and Linux (founder instruction of the
// laptop lane, 3 Dec 2026). The slug `nul` is a reserved Windows device name: data/place/nul.yaml and seven
// content/<lang>/place/nul.md files broke every plain Windows checkout until they became place/nul-lamta.
// Part of `npm run validate`; `--staged` (the pre-commit hook) and `--paths` (lane landers) check only the paths given.
// It lists paths with git and never reads a file, so it is fast and light on memory.
//
//   node --import tsx scripts/check-filenames.ts            every tracked path plus untracked, not-ignored paths
//   node --import tsx scripts/check-filenames.ts --staged   the paths staged for commit (added, copied, modified, renamed)
//   node --import tsx scripts/check-filenames.ts --paths [file]   one path per line, from `file` or standard input
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Windows device names; a name is reserved with any extension (nul.md is as bad as nul) and in any case. */
const RESERVED = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])$/i;
const BAD_CHARS = /[<>:"|?*\\\u0000-\u001f]/;
export const MAX_PATH = 240;
export const MAX_COMPONENT_BYTES = 255;

/** The broken rules of one path (empty when it is fine). */
export function problems(path: string): string[] {
  const out: string[] = [];
  if (path.length > MAX_PATH) out.push(`path is ${path.length} characters (limit ${MAX_PATH})`);
  for (const c of path.split("/")) {
    if (c === "") { out.push("empty path component"); continue; }
    const base = c.split(".")[0];
    if (RESERVED.test(base)) out.push(`"${c}": "${base}" is a reserved Windows device name`);
    const bad = BAD_CHARS.exec(c);
    if (bad) out.push(`"${c}": character ${JSON.stringify(bad[0])} is not allowed in a Windows file name`);
    if (/[. ]$/.test(c)) out.push(`"${c}": a name may not end in a dot or a space`);
    if (c === ".DS_Store" || c.startsWith("._")) out.push(`"${c}": macOS metadata file`);
    if (Buffer.byteLength(c, "utf8") > MAX_COMPONENT_BYTES) out.push(`"${c.slice(0, 40)}...": longer than ${MAX_COMPONENT_BYTES} bytes`);
  }
  return out;
}

/** Errors for a whole list of paths: per-path rules plus folder collisions by case or Unicode normalisation. */
export function check(paths: string[]): string[] {
  const errors: string[] = [];
  const seen = new Map<string, string>(); // folded full path -> first path that had it
  for (const path of paths) {
    for (const why of problems(path)) errors.push(`${path}: ${why}`);
    const key = path.normalize("NFC").toLowerCase();
    const prev = seen.get(key);
    if (prev !== undefined && prev !== path) errors.push(`${path}: differs from ${prev} only by letter case or Unicode normalisation`);
    else seen.set(key, path);
  }
  return errors;
}

function git(args: string[]): string[] {
  const out = execFileSync("git", args, { maxBuffer: 1 << 30 }).toString("utf8");
  return out.split("\0").filter(Boolean);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  let paths: string[];
  if (args[0] === "--staged") paths = git(["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"]);
  else if (args[0] === "--paths") paths = readFileSync(args[1] ?? 0, "utf8").split("\n").map((s) => s.trim()).filter(Boolean);
  else paths = [...new Set([...git(["ls-files", "-z"]), ...git(["ls-files", "-z", "--others", "--exclude-standard"])])];
  const errors = check(paths);
  for (const e of errors) console.log("ERROR " + e);
  console.log(`check-filenames: ${paths.length} paths, ${errors.length} errors`);
  if (errors.length) process.exit(1);
}
