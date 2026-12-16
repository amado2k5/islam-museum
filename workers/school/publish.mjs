// Publishes a packed release of the school into an environment's R2 bucket, and moves the pointer that makes it
// live. Run only by the school's deploy workflow (.github/workflows/school-deploy-env.yml), which the founder starts,
// with that environment's own S3 keys in AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY. It needs Node and the AWS CLI.
// No agent runs it against a real bucket (AGENTS.md, "no agent deploys anything"); the tests use a bucket in memory
// and a stand-in for the AWS CLI.
//
//   node workers/school/publish.mjs status   --bucket <name> --endpoint <url>
//   node workers/school/publish.mjs release  --bucket <name> --endpoint <url> --release <dir> [--target <release|preview>]
//                                            [--expect-commit <sha>] [--allow-preview] [--run <id>] [--dry-run]
//   node workers/school/publish.mjs rollback --bucket <name> --endpoint <url> [--allow-preview] [--run <id>] [--dry-run]
//
// What it may touch: objects under school/ in one of the school's two buckets, and nothing else. What it never
// does: delete an object, or write over a release. A release folder (school/r/<id>/) is written once; releasing and
// rolling back change one small file, the pointer. With --dry-run it writes nothing at all and says what it would do.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CHANNEL_FORMAT, CHANNEL_KEY, MANIFEST, PREFIX, RELEASE_ID, contentType, parseChannel, readManifest, releaseKey } from "./src/route.js";
import { checkRelease } from "./tools/check-release.mjs";
import { BUCKETS } from "./tools/environment.mjs";
import { releaseDigest, releaseIdOf } from "./tools/pack.mjs";

/** The pointer after releasing `id`. Releasing what is already live changes nothing and returns the pointer as it was. */
export function nextPointer(old, id, manifest, now, run = null) {
  if (!RELEASE_ID.test(id)) throw new Error(`"${id}" is not a release id`);
  if (old && old.current === id) return old;
  return { format: CHANNEL_FORMAT, version: 1, current: id, previous: old ? old.current : null, commit: manifest.commit, target: manifest.target, updatedAt: now, run };
}

/**
 * The pointer after going back to the release before. There must be one. Going back is a publication like any
 * other, so going back to a preview needs the same explicit permission as publishing one (`allowPreview`).
 */
export function rollbackPointer(old, now, run = null, { allowPreview = false } = {}) {
  if (!old) throw new Error("nothing has been released, so there is nothing to roll back");
  if (!old.previous) throw new Error(`the live release ${old.current} has no release before it to go back to`);
  if (old.previous.endsWith("-p") && !allowPreview) throw new Error(`the release before is a preview (${old.previous}); rolling back to it needs allow_preview, like publishing one`);
  return { format: CHANNEL_FORMAT, version: 1, current: old.previous, previous: old.current, commit: old.previous.slice(9).replace(/-p$/, ""), target: old.previous.endsWith("-p") ? "preview" : "release", updatedAt: now, run };
}

/** Refuses any bucket but the school's own two. The name must match exactly: no prefix, no look-alike. */
export function assertBucket(bucket) {
  if (!BUCKETS.includes(bucket)) throw new Error(`refusing the bucket "${bucket}": the school publishes only to ${BUCKETS.join(" or ")}`);
  return bucket;
}

/** Refuses any key that is not plainly inside school/. */
export function assertKey(key) {
  if (typeof key !== "string" || !key.startsWith(PREFIX) || key.split("/").some((s) => s === ".." || s === ".") || key.includes("//") || /[^A-Za-z0-9._\/-]/.test(key)) throw new Error(`refusing to touch "${key}": it is not under ${PREFIX}`);
  return key;
}

/**
 * Wraps a store so that every call is checked before it reaches the bucket, whatever the code above it asks for.
 * A store has five methods and no way to delete:
 *   read(key) -> text or null           write(key, text, { contentType, cacheControl })
 *   upload(dir, prefix, files)          putFile(file, key, { contentType })
 *   download(prefix, dir)
 */
export function guarded(store) {
  assertBucket(store.bucket);
  return {
    bucket: store.bucket,
    read: (key) => store.read(assertKey(key)),
    write: (key, text, options) => store.write(assertKey(key), text, options),
    upload: (dir, prefix, files) => store.upload(dir, assertKey(prefix), files),
    putFile: (file, key, options) => store.putFile(file, assertKey(key), options),
    download: (prefix, dir) => store.download(assertKey(prefix), dir),
  };
}

/** The store the deploy workflow uses: the AWS CLI against R2's S3 endpoint. `bin` is replaced by a stand-in in tests. */
export function awsStore({ bucket, endpoint, bin = "aws" }) {
  const at = (key) => `s3://${bucket}/${key}`;
  const aws = (args) => execFileSync(bin, [...args, "--endpoint-url", endpoint], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });
  const put = (file, key, { contentType: type, cacheControl } = {}) => aws(["s3", "cp", file, at(key), "--only-show-errors", ...(type ? ["--content-type", type] : []), ...(cacheControl ? ["--cache-control", cacheControl] : [])]);
  return {
    bucket,
    /** An object's text, or null if it is not there. Any other failure stops the run. */
    read(key) {
      try {
        return aws(["s3", "cp", at(key), "-", "--only-show-errors"]);
      } catch (e) {
        const text = `${e.stderr ?? ""}${e.message ?? ""}`;
        // Only "this object is not there" means null. A bucket that is not there, a refused key or a network
        // failure must never read as "nothing has been released yet".
        if (!/NoSuchBucket/i.test(text) && /\(404\)|Not Found|NoSuchKey|does not exist/i.test(text)) return null;
        throw new Error(`could not read ${key}: ${text.trim()}`);
      }
    },
    write(key, text, options) {
      const dir = mkdtempSync(join(tmpdir(), "im-school-write-"));
      try {
        writeFileSync(join(dir, "object"), text);
        put(join(dir, "object"), key, options);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
    putFile: put,
    /** Uploads `files` ({ path, type }) from `dir` under `prefix`, one call per kind of file so each gets its type. */
    upload(dir, prefix, files) {
      for (const type of [...new Set(files.map((f) => f.type))].sort()) {
        const names = [...new Set(files.filter((f) => f.type === type).map((f) => `*${f.path.slice(f.path.lastIndexOf("."))}`))].sort();
        aws(["s3", "cp", dir, at(prefix), "--recursive", "--exclude", "*", ...names.flatMap((n) => ["--include", n]), "--exclude", MANIFEST, "--content-type", type, "--only-show-errors"]);
      }
    },
    download(prefix, dir) {
      aws(["s3", "cp", at(prefix), dir, "--recursive", "--only-show-errors"]);
    },
  };
}

const failWith = (problems, log) => {
  for (const p of problems.slice(0, 30)) log(`PROBLEM  ${p}`);
  throw new Error(`${problems.length} problem(s): not published`);
};

/**
 * One run of the publisher against `store`. Returns { pointer, releaseId, changed }: the pointer as it stands
 * afterwards (or would stand, in a dry run), and whether anything was (or would be) written.
 */
export function publish({ action, store: raw, releaseDir = null, expectTarget = null, expectCommit = null, allowPreview = false, run = null, dry = false, now = new Date().toISOString(), log = console.log }) {
  if (!["status", "release", "rollback"].includes(action)) throw new Error(`unknown action "${action}": status, release or rollback`);
  const store = guarded(raw);
  const readPointer = () => {
    const text = store.read(CHANNEL_KEY);
    if (text === null) return null;
    const pointer = parseChannel(text);
    if (!pointer) throw new Error(`${CHANNEL_KEY} is in the bucket and is not a well-formed pointer: look at it before releasing over it`);
    return pointer;
  };
  const writePointer = (pointer) => store.write(CHANNEL_KEY, `${JSON.stringify(pointer, null, 1)}\n`, { contentType: "application/json", cacheControl: "no-store" });

  const pointer = readPointer();
  log(pointer ? `live in ${store.bucket}: ${pointer.current} (${pointer.target}; before it: ${pointer.previous ?? "none"}), set ${pointer.updatedAt}` : `nothing has been released into ${store.bucket} yet`);
  if (action === "status") return { pointer, releaseId: pointer?.current ?? null, changed: false };

  if (action === "rollback") {
    const next = rollbackPointer(pointer, now, run, { allowPreview });
    // The pointer is moved only to a release that is still whole: its manifest is there and is of the right kind.
    const text = store.read(releaseKey(next.current, MANIFEST));
    if (text === null) throw new Error(`release ${next.current} is not in the bucket any more, so the pointer is left where it is`);
    const before = readManifest(text);
    if (!before || before.target !== next.target) throw new Error(`release ${next.current} has no usable deploy manifest of kind ${next.target}, so the pointer is left where it is`);
    log(`${dry ? "would roll back" : "rolling back"} from ${pointer.current} to ${next.current}; no file is uploaded or removed`);
    if (!dry) writePointer(next);
    return { pointer: next, releaseId: next.current, changed: true };
  }

  if (!releaseDir) throw new Error("release needs --release <dir>, a folder made by workers/school/tools/pack.mjs");
  const dir = resolve(releaseDir);
  const first = checkRelease(dir, { expectTarget, expectCommit });
  if (first.failed) failWith(first.problems, log);
  const manifest = first.manifest;
  // A draft becomes the live school only when the person starting the run said so, here as in a rollback.
  if (manifest.target === "preview" && !allowPreview) throw new Error("this is a preview (every lesson an unreviewed draft); publishing it needs allow_preview");
  const manifestText = readFileSync(join(dir, MANIFEST), "utf8");
  const id = releaseIdOf(manifest);
  log(`checked: ${manifest.target} ${id}, ${manifest.files.length} files, ${manifest.pages} pages, edition ${manifest.edition}`);

  // A release folder is written once. If this id is already in the bucket it must be the same release, file for
  // file (the same digest); the run and toolchain that built it may differ. Anything else needs a person's look.
  const there = store.read(releaseKey(id, MANIFEST));
  const existing = there === null ? null : readManifest(there);
  if (there !== null && (!existing || existing.digest !== manifest.digest || releaseDigest(existing) !== manifest.digest)) throw new Error(`release ${id} is already in the bucket with other content${existing?.run ? ` (built by run ${existing.run})` : ""}. A release is never overwritten: this needs a look`);
  if (existing) log(`release ${id} is already in the bucket, identical${existing.run && existing.run !== manifest.run ? ` (built by run ${existing.run})` : ""}: nothing to upload`);
  else {
    log(`${dry ? "would upload" : "uploading"} ${manifest.files.length} files, ${(manifest.totalBytes / 1048576).toFixed(2)} MB, to ${store.bucket}/${releaseKey(id, "")}`);
    if (!dry) {
      // Content types are decided by the host from the name; they are set here as well so the bucket reads sensibly.
      store.upload(dir, releaseKey(id, ""), manifest.files.map((f) => ({ path: f.path, type: contentType(f.path) })));
      // The manifest goes last: its presence in the bucket means every other file is there.
      store.putFile(join(dir, MANIFEST), releaseKey(id, MANIFEST), { contentType: "application/json" });
    }
  }
  if (!dry) {
    // Read the whole release back and check it against its manifest, before anything points at it.
    const back = mkdtempSync(join(tmpdir(), "im-school-verify-"));
    try {
      store.download(releaseKey(id, ""), back);
      const again = checkRelease(back, { expectTarget, expectCommit: manifest.commit });
      if (again.failed) failWith(again.problems, log);
      // The bucket's copy must be this very release, not merely a release that agrees with itself.
      if (again.manifest.digest !== manifest.digest) failWith(["the bucket's deploy manifest describes another release than the one checked"], log);
      if (!existing && readFileSync(join(back, MANIFEST), "utf8") !== manifestText) failWith(["the bucket's deploy manifest is not the one that was uploaded"], log);
    } finally {
      rmSync(back, { recursive: true, force: true });
    }
    log(`the bucket's copy of ${id} matches its manifest`);
  }
  const next = nextPointer(pointer, id, manifest, now, run);
  if (next === pointer) log(`${id} is already the live release: the pointer is left as it is`);
  else {
    log(`${dry ? "would make" : "making"} ${id} live (before it: ${next.previous ?? "none"})`);
    if (!dry) writePointer(next);
  }
  return { pointer: next, releaseId: id, changed: next !== pointer || !existing };
}

/** The command line. `makeStore` and `env` are replaced in tests. */
export function main(argv, { makeStore = awsStore, env = process.env, log = console.log } = {}) {
  const [action, ...rest] = argv;
  const opt = (name) => {
    const i = rest.indexOf(`--${name}`);
    return i >= 0 ? rest[i + 1] : undefined;
  };
  const bucket = opt("bucket");
  const endpoint = opt("endpoint");
  if (!["status", "release", "rollback"].includes(action) || !bucket || !endpoint) {
    const error = new Error("usage: node workers/school/publish.mjs <status|release|rollback> --bucket <name> --endpoint <url> [--release <dir>] [--target <release|preview>] [--expect-commit <sha>] [--allow-preview] [--run <id>] [--dry-run]");
    error.usage = true;
    throw error;
  }
  // The bucket is checked before a store is even made, so a wrong name never reaches a command line.
  assertBucket(bucket);
  const result = publish({ action, store: makeStore({ bucket, endpoint }), releaseDir: opt("release") ?? null, expectTarget: opt("target") ?? null, expectCommit: opt("expect-commit") ?? null, allowPreview: rest.includes("--allow-preview"), run: opt("run") ?? null, dry: rest.includes("--dry-run"), log });
  if (env.GITHUB_OUTPUT && result.releaseId) writeFileSync(env.GITHUB_OUTPUT, `release_id=${result.releaseId}\ntarget=${result.pointer?.target ?? ""}\n`, { flag: "a" });
  return result;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    console.error(e.usage ? e.message : `::error::${e.message}`);
    process.exit(e.usage ? 2 : 1);
  }
}
