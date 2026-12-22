// Publishes a packed release of ask.islam.museum into an environment's R2 bucket and moves the pointer that makes it
// live. Run only by .github/workflows/ask-deploy-env.yml, which the founder starts. No agent runs it against a real
// bucket (AGENTS.md, "no agent deploys anything"); the tests use a stand-in.
//
//   node workers/ask/publish.mjs status   --bucket <name> --endpoint <url>
//   node workers/ask/publish.mjs release  --bucket <name> --endpoint <url> --release <dir> [--dry-run]
//   node workers/ask/publish.mjs rollback --bucket <name> --endpoint <url> [--dry-run]
//
// It touches objects under ask/ in one of two buckets. It never deletes, and never writes over a finished release.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CHANNEL_FORMAT, CHANNEL_KEY, CONTENT_TYPES, MANIFEST, PREFIX, parseChannel, releaseKey } from "./src/route.js";
import { problems } from "./tools/pack.mjs";

export const BUCKETS = ["islam-museum-search", "islam-museum-uat"];

/** The AWS CLI against R2's S3 endpoint. read(key), write(key, text), upload(dir, prefix), list(prefix) -> Map(key, size). */
export function awsStore({ bucket, endpoint, bin = "aws" }) {
  const at = (key) => { if (!key.startsWith(PREFIX) || /\.\.|\/\/|[^A-Za-z0-9._\/-]/.test(key)) throw new Error(`refusing to touch "${key}": it is not under ${PREFIX}`); return `s3://${bucket}/${key}`; };
  const aws = (args) => execFileSync(bin, [...args, "--endpoint-url", endpoint], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 });
  return {
    bucket,
    read(key) {
      try { return aws(["s3", "cp", at(key), "-", "--only-show-errors"]); } catch (e) {
        const text = `${e.stderr ?? ""}${e.message ?? ""}`;
        // only "this object is not there" means null: a missing bucket or a refused key must never read as "nothing released yet"
        if (!/NoSuchBucket/i.test(text) && /\(404\)|Not Found|NoSuchKey|does not exist/i.test(text)) return null;
        throw new Error(`could not read ${key}: ${text.trim()}`);
      }
    },
    write(key, text) {
      const dir = mkdtempSync(join(tmpdir(), "im-ask-")), file = join(dir, "object");
      try { writeFileSync(file, text); aws(["s3", "cp", file, at(key), "--only-show-errors", "--content-type", "application/json", "--cache-control", "no-store"]); } finally { rmSync(dir, { recursive: true, force: true }); }
    },
    upload(dir, prefix) {
      for (const [ext, type] of Object.entries(CONTENT_TYPES)) aws(["s3", "cp", dir, at(prefix), "--recursive", "--exclude", "*", "--include", `*.${ext}`, "--exclude", MANIFEST, "--content-type", type, "--only-show-errors"]);
    },
    list(prefix) {
      at(prefix);
      const out = JSON.parse(aws(["s3api", "list-objects-v2", "--bucket", bucket, "--prefix", prefix, "--query", "Contents[].[Key,Size]", "--output", "json"]) || "null");
      return new Map(out ?? []);
    },
  };
}

export function publish({ action, store, dir = null, dry = false, now = new Date().toISOString(), log = console.log }) {
  if (!BUCKETS.includes(store.bucket)) throw new Error(`refusing the bucket "${store.bucket}": this site publishes only to ${BUCKETS.join(" or ")}`);
  const text = store.read(CHANNEL_KEY), old = text === null ? null : parseChannel(text);
  if (text !== null && !old) throw new Error(`${CHANNEL_KEY} is in the bucket and is not a well-formed pointer: look at it first`);
  log(old ? `live in ${store.bucket}: ${old.current} (before it: ${old.previous ?? "none"})` : `nothing has been released into ${store.bucket} yet`);
  const point = (current, previous) => {
    log(`${dry ? "would make" : "making"} ${current} live (before it: ${previous ?? "none"})`);
    if (!dry) store.write(CHANNEL_KEY, `${JSON.stringify({ format: CHANNEL_FORMAT, version: 1, current, previous, updatedAt: now })}\n`);
    return current;
  };
  if (action === "status") return old?.current ?? null;
  if (action === "rollback") {
    if (!old?.previous) throw new Error("there is no release to go back to");
    if (store.read(releaseKey(old.previous, MANIFEST)) === null) throw new Error(`release ${old.previous} is not whole in the bucket, so the pointer stays where it is`);
    return point(old.previous, old.current);
  }
  if (action !== "release") throw new Error(`unknown action "${action}"`);
  const { manifest, list } = problems(dir);
  if (list.length) throw new Error(`not published: ${list.slice(0, 10).join("; ")}`);
  const id = manifest.release, there = store.read(releaseKey(id, MANIFEST));
  if (there !== null && JSON.parse(there).digest !== manifest.digest) throw new Error(`release ${id} is already in the bucket with other content; a release is never overwritten`);
  if (there !== null) log(`release ${id} is already in the bucket: nothing to upload`);
  else {
    log(`${dry ? "would upload" : "uploading"} ${manifest.files.length} files, ${(manifest.bytes / 1e6).toFixed(0)} MB, to ${releaseKey(id, "")}`);
    if (!dry) {
      store.upload(dir, releaseKey(id, ""));
      const have = store.list(releaseKey(id, "")), wrong = manifest.files.filter(([p, size]) => have.get(releaseKey(id, p)) !== size);
      if (wrong.length) throw new Error(`${wrong.length} file(s) did not arrive whole (${wrong[0][0]}): the pointer stays where it is`);
      store.write(releaseKey(id, MANIFEST), JSON.stringify(manifest)); // last: its presence means every other file is there
      log("every file arrived with its size");
    }
  }
  return old?.current === id ? id : point(id, old?.current ?? null);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [action, ...rest] = process.argv.slice(2), opt = (n) => { const i = rest.indexOf(`--${n}`); return i >= 0 ? rest[i + 1] : undefined; };
  try {
    if (!opt("bucket") || !opt("endpoint")) throw new Error("--bucket and --endpoint are needed");
    const id = publish({ action, store: awsStore({ bucket: opt("bucket"), endpoint: opt("endpoint") }), dir: opt("release") ? resolve(opt("release")) : null, dry: rest.includes("--dry-run") });
    if (process.env.GITHUB_OUTPUT && id) writeFileSync(process.env.GITHUB_OUTPUT, `release_id=${id}\n`, { flag: "a" });
  } catch (e) { console.error(`::error::${e.message}`); process.exit(1); }
}
