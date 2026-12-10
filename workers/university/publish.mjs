// Publishes a packed release of the open-learning programme into an environment's R2 bucket, and moves the pointer
// that makes it live. Run only by the programme's deploy workflow (.github/workflows/university-deploy-env.yml), with
// that environment's own S3 keys in AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY. It needs Node and the AWS CLI.
//
//   node workers/university/publish.mjs status   --bucket <name> --endpoint <url>
//   node workers/university/publish.mjs release  --bucket <name> --endpoint <url> --release <dir> [--target <release|preview>] [--run <id>] [--dry-run]
//   node workers/university/publish.mjs rollback --bucket <name> --endpoint <url> [--run <id>] [--allow-preview] [--dry-run]
//
// What it may touch: objects under university/ and nothing else. What it never does: delete or overwrite a release.
// A release folder (university/r/<id>/) is written once; releasing and rolling back change one small file, the pointer.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CHANNEL_KEY, MANIFEST, PREFIX, RELEASE_ID, contentType, parseChannel, readManifest, releaseKey } from "./src/route.js";
import { checkRelease } from "./tools/check-release.mjs";
import { releaseIdOf } from "./tools/pack.mjs";

/** The pointer after releasing `id`. Releasing what is already live changes nothing and returns the pointer as it was. */
export function nextPointer(old, id, manifest, now, run = null) {
  if (!RELEASE_ID.test(id)) throw new Error(`"${id}" is not a release id`);
  if (old && old.current === id) return old;
  return { format: "im.university.channel", version: 1, current: id, previous: old ? old.current : null, commit: manifest.commit, target: manifest.target, updatedAt: now, run };
}

/**
 * The pointer after going back to the release before. There must be one. R5-04: going back is a publication like any
 * other, so going back to a preview needs the same explicit permission as publishing one (`allowPreview`).
 */
export function rollbackPointer(old, now, run = null, { allowPreview = false } = {}) {
  if (!old) throw new Error("nothing has been released, so there is nothing to roll back");
  if (!old.previous) throw new Error(`the live release ${old.current} has no release before it to go back to`);
  if (old.previous.endsWith("-p") && !allowPreview) throw new Error(`the release before is a preview (${old.previous}); rolling back to it needs allow_preview, like publishing one`);
  return { format: "im.university.channel", version: 1, current: old.previous, previous: old.current, commit: old.previous.slice(9).replace(/-p$/, ""), target: old.previous.endsWith("-p") ? "preview" : "release", updatedAt: now, run };
}

const fail = (problems) => {
  for (const p of problems.slice(0, 30)) console.error(`PROBLEM  ${p}`);
  throw new Error(`${problems.length} problem(s): not published`);
};

function main() {
  const [action, ...rest] = process.argv.slice(2);
  const opt = (name) => {
    const i = rest.indexOf(`--${name}`);
    return i >= 0 ? rest[i + 1] : undefined;
  };
  const dry = rest.includes("--dry-run");
  const bucket = opt("bucket");
  const endpoint = opt("endpoint");
  const run = opt("run") ?? null;
  if (!["status", "release", "rollback"].includes(action) || !bucket || !endpoint) {
    console.error("usage: node workers/university/publish.mjs <status|release|rollback> --bucket <name> --endpoint <url> [--release <dir>] [--target <release|preview>] [--run <id>] [--dry-run]");
    process.exit(2);
  }
  const s3 = (key) => {
    if (!key.startsWith(PREFIX)) throw new Error(`refusing to touch ${key}: it is not under ${PREFIX}`);
    return `s3://${bucket}/${key}`;
  };
  const aws = (args, options = {}) => execFileSync("aws", [...args, "--endpoint-url", endpoint], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024, ...options });
  /** An object's text, or null if it is not there. Any other failure stops the run. */
  const read = (key) => {
    try {
      return aws(["s3", "cp", s3(key), "-", "--only-show-errors"]);
    } catch (e) {
      const text = `${e.stderr ?? ""}${e.message ?? ""}`;
      if (/\(404\)|Not Found|NoSuchKey|does not exist/i.test(text)) return null;
      throw new Error(`could not read ${key}: ${text.trim()}`);
    }
  };
  const readPointer = () => {
    const text = read(CHANNEL_KEY);
    if (text === null) return null;
    const pointer = parseChannel(text);
    if (!pointer) throw new Error(`${CHANNEL_KEY} is in the bucket and is not a well-formed pointer: look at it before releasing over it`);
    return pointer;
  };
  const writePointer = (pointer) => {
    const dir = mkdtempSync(join(tmpdir(), "im-university-pointer-"));
    const file = join(dir, "channel.json");
    writeFileSync(file, `${JSON.stringify(pointer, null, 1)}\n`);
    aws(["s3", "cp", file, s3(CHANNEL_KEY), "--only-show-errors", "--content-type", "application/json", "--cache-control", "no-store"], { stdio: "inherit" });
    rmSync(dir, { recursive: true, force: true });
  };
  const now = new Date().toISOString();
  const say = (line) => console.log(line);

  const pointer = readPointer();
  say(pointer ? `live: ${pointer.current} (${pointer.target ?? "kind unknown"}; before it: ${pointer.previous ?? "none"}), set ${pointer.updatedAt ?? "at an unknown time"}` : "nothing has been released into this bucket yet");
  if (action === "status") return;

  if (action === "rollback") {
    const next = rollbackPointer(pointer, now, run, { allowPreview: rest.includes("--allow-preview") });
    const text = read(releaseKey(next.current, MANIFEST));
    if (text === null) throw new Error(`release ${next.current} is not in the bucket any more, so the pointer is left where it is`);
    const before = readManifest(text);
    if (!before || before.target !== next.target) throw new Error(`release ${next.current} has no usable deploy manifest of kind ${next.target}, so the pointer is left where it is`);
    say(`${dry ? "would roll back" : "rolling back"} from ${pointer.current} to ${next.current}`);
    if (!dry) writePointer(next);
    return;
  }

  const dir = resolve(opt("release") ?? "");
  const expectTarget = opt("target") ?? null;
  const expectTrust = opt("expect-trust") ?? null;
  const { manifest, problems } = checkRelease(dir, { expectTarget, expectTrust });
  if (problems.length) fail(problems);
  const manifestText = readFileSync(join(dir, MANIFEST), "utf8");
  const id = releaseIdOf(manifest);
  say(`checked: ${manifest.target} ${id}, ${manifest.files.length} files, ${manifest.pages} pages`);

  const there = read(releaseKey(id, MANIFEST));
  if (there !== null && there !== manifestText) throw new Error(`release ${id} is already in the bucket with a different manifest. A release is never overwritten: this needs a look`);
  if (there !== null) say(`release ${id} is already in the bucket, identical: nothing to upload`);
  else {
    say(`${dry ? "would upload" : "uploading"} ${manifest.files.length} files, ${(manifest.totalBytes / 1048576).toFixed(2)} MB, to ${s3(releaseKey(id, ""))}`);
    if (!dry) {
      // Content types are decided by the host from the name; they are set here as well so the bucket reads sensibly.
      for (const type of [...new Set(manifest.files.map((f) => contentType(f.path)))]) {
        const names = [...new Set(manifest.files.filter((f) => contentType(f.path) === type).map((f) => `*${f.path.slice(f.path.lastIndexOf("."))}`))];
        aws(["s3", "cp", dir, s3(releaseKey(id, "")), "--recursive", "--exclude", "*", ...names.flatMap((n) => ["--include", n]), "--exclude", MANIFEST, "--content-type", type, "--only-show-errors"], { stdio: "inherit" });
      }
      // The manifest goes last: its presence in the bucket means every other file is there.
      aws(["s3", "cp", join(dir, MANIFEST), s3(releaseKey(id, MANIFEST)), "--content-type", "application/json", "--only-show-errors"], { stdio: "inherit" });
    }
  }
  if (!dry) {
    // Read the whole release back and check it against its manifest, before anything points at it.
    const back = mkdtempSync(join(tmpdir(), "im-university-verify-"));
    aws(["s3", "cp", s3(releaseKey(id, "")), back, "--recursive", "--only-show-errors"], { stdio: "inherit" });
    const again = checkRelease(back, { expectTarget, expectCommit: manifest.commit, expectTrust });
    // The bucket's copy must be this manifest, byte for byte, not merely a manifest that agrees with itself.
    if (readFileSync(join(back, MANIFEST), "utf8") !== manifestText) again.problems.push("the bucket's deploy manifest is not the one that was uploaded");
    rmSync(back, { recursive: true, force: true });
    if (again.problems.length) fail(again.problems);
    say(`the bucket's copy of ${id} matches its manifest`);
  }
  const next = nextPointer(pointer, id, manifest, now, run);
  if (next === pointer) say(`${id} is already the live release: the pointer is left as it is`);
  else {
    say(`${dry ? "would make" : "making"} ${id} live (before it: ${next.previous ?? "none"})`);
    if (!dry) writePointer(next);
  }
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `release_id=${id}\n`, { flag: "a" });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    main();
  } catch (e) {
    console.error(`::error::${e.message}`);
    process.exit(1);
  }
}
