// Builds DIVE's ocean from the museum's records: reads data/ at the commit that is checked out, runs the compiler
// (src/data/compile.ts) and writes games/dive/data/generated/ with a manifest that names the commit and holds the
// SHA-256 of every file. The output is not kept in git: the release build makes it afresh (package.json
// "prebuild:release"), so a release always carries the records of the commit it was built from.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/compile.ts [--profile release|small] [--out <dir>] [--cache <file>]
//
// Nothing is fetched and nothing outside --out is written. Reading the records takes about a minute.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse } from "yaml";
import { compile, type ExpeditionSource } from "../src/data/compile";
import type { SignatureSource } from "../src/data/layout";
import { RELEASE, SMALL } from "../src/data/select";
import type { Entity, Predicate, Stub, WorldManifest } from "../src/data/types";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../../../..");
const arg = (name: string, fallback: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
};
const out = resolve(arg("out", join(here, "../data/generated")));
const profile = arg("profile", "release") === "small" ? SMALL : RELEASE;
const cache = arg("cache", "");

/** The classes DIVE reads, in the order of the museum's own list (scripts/lib.ts CLASSES): the order decides which
 *  of two edges written for the same pair is kept. Scripture, media and the classes of other front doors are not read. */
const READ: readonly string[] = ["person", "group", "polity", "event", "period", "journey", "place", "building", "object", "work", "concept", "language", "practice", "question", "invention", "sport"];

// The parser builds every string out of pieces of the file's text, and each piece keeps the whole text (and the
// parser's working copies of it) alive: the 42,683 records and 13,165 sources of 8 December 2026 held 4 GB that
// way, past Node's default heap, and the compile stopped with "heap out of memory" on a 128 GB machine. Writing the
// value out and reading it back leaves plain strings of their own (about 0.7 GB for the same records). The values
// are the same: the digest of the compiled ocean did not change.
const yaml = <T>(file: string): T => {
  try {
    return JSON.parse(JSON.stringify(parse(readFileSync(file, "utf8")))) as T;
  } catch (e) {
    throw new Error(`YAML parse failed in ${file}: ${e instanceof Error ? e.message : e}`);
  }
};
const files = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".yaml")).sort().map((f) => join(dir, f)) : []);
const git = (...args: string[]): string => {
  try {
    return execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
};

const t0 = Date.now();
const commit = git("rev-parse", "--short=11", "HEAD");
const commitDate = git("show", "-s", "--format=%cI", "HEAD");
let entities: Entity[];
let sources: Map<string, Entity>;
// The cache is for a developer's repeated runs only: one record a line, so no single string is too long to hold.
const readLines = (file: string): Entity[] => readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Entity);
if (cache && existsSync(`${cache}.commit`) && readFileSync(`${cache}.commit`, "utf8") === commit) {
  entities = readLines(`${cache}.entities`);
  sources = new Map(readLines(`${cache}.sources`).map((s) => [s.id, s]));
} else {
  entities = READ.flatMap((cls) => files(join(repo, "data", cls)).map((f) => yaml<Entity>(f)));
  const src = files(join(repo, "data", "source")).map((f) => yaml<Entity>(f));
  sources = new Map(src.map((s) => [s.id, s]));
  if (cache) {
    writeFileSync(`${cache}.entities`, entities.map((e) => JSON.stringify(e)).join("\n"));
    writeFileSync(`${cache}.sources`, src.map((e) => JSON.stringify(e)).join("\n"));
    writeFileSync(`${cache}.commit`, commit);
  }
}
// scripts/lib.ts loadStubs: the shared list, then every lane's own list, in name order
const stubs: Stub[] = [join(repo, "data", "_stubs.yaml"), ...files(join(repo, "data", "_stubs.d"))].flatMap((f) => (existsSync(f) ? (yaml<Stub[] | null>(f) ?? []) : [])).filter((s) => s && typeof s.id === "string");
const predicates = yaml<Record<string, Predicate>>(join(repo, "schema", "predicates.yaml"));
// The museum's own frame-stripper, used as it stands so DIVE's summaries read exactly as the museum's pages do.
const scaffold = (await import(pathToFileURL(join(repo, "scripts", "scaffold.ts")).href)) as { stripScaffold: (text: string | undefined, lang: string) => { text: string; scaffold: boolean } };
const signatures = JSON.parse(readFileSync(join(here, "../data/signatures.json"), "utf8")) as SignatureSource[];
const expeditions = JSON.parse(readFileSync(join(here, "../data/expeditions.json"), "utf8")) as ExpeditionSource[];
console.log(`read ${entities.length} records, ${sources.size} sources, ${stubs.length} wanted records at ${commit} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);

const t1 = Date.now();
const result = compile({ entities, stubs, predicates, sources, commit, commitDate, profile, signatures, expeditions, stripScaffold: scaffold.stripScaffold });

rmSync(out, { recursive: true, force: true });
const digests: Record<string, string> = {};
let bytes = 0;
for (const [path, value] of [...result.files].sort(([a], [b]) => (a < b ? -1 : 1))) {
  const text = JSON.stringify(value);
  const file = join(out, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  digests[path] = createHash("sha256").update(text).digest("hex");
  bytes += Buffer.byteLength(text);
}
const digest = createHash("sha256").update(Object.entries(digests).map(([p, d]) => `${p}:${d}`).join("\n")).digest("hex");
const manifest: WorldManifest = { ...result.manifest, files: digests, digest };
writeFileSync(join(out, "world.json"), JSON.stringify(manifest));
writeFileSync(join(out, "report.json"), `${JSON.stringify({ ...result.report, counts: manifest.counts, bytes, files: result.files.size }, null, 1)}\n`);
const c = manifest.counts;
console.log(`ocean ${profile.name} from ${commit}: ${c.records} records (${c.gaps} gaps), ${c.edges} relationships between them, ${c.sources} sources shelved, ${manifest.clusters.length} clusters, ${manifest.chunks.length} chunks`);
console.log(`  by ecosystem ${JSON.stringify(c.byEco)}`);
console.log(`  ${result.files.size + 1} files, ${(bytes / 1_048_576).toFixed(1)} MB, digest ${digest.slice(0, 16)}, compiled in ${((Date.now() - t1) / 1000).toFixed(1)} s`);
