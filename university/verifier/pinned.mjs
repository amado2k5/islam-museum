// The pinned code path of the release verifier. A protected job must not run whatever verifier the repository holds
// today: an author who can change the repository could change the verifier too (R5-06). So the job keeps, outside the
// repository, the digest of the verifier it has had reviewed (OIE_VERIFIER_SHA256), and loads the verifier only
// through this function, which:
//   1. reads every file of the verifier folder once, refusing links, hard links and anything not a plain file;
//   2. computes the folder's digest (the same artifact digest the verifier uses) and refuses on any difference;
//   3. writes exactly those bytes into a new private folder and imports the verifier from there, so the code that runs
//      is the code that was hashed, whatever happens to the original folder afterwards.
// This file itself is part of the digest; the job's own copy of it is the one fetched at the pinned commit. Nothing
// here stops someone who controls the machine running the job; that is what the protected environment is for.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { artifactDigest, readArtifact } from "./verify.mjs";

export const VERIFIER_DIR = path.dirname(fileURLToPath(import.meta.url));

/** The digest of a verifier folder, or the reasons it cannot have one. */
export function verifierDigest(dir = VERIFIER_DIR) {
  const { files, problems } = readArtifact(dir);
  return problems.length ? { digest: null, files, problems } : { digest: artifactDigest(files), files, problems };
}

/** Load the verifier at `dir` only if its digest is `pin`. Returns { verifier, digest, problems }. */
export async function loadPinnedVerifier(dir, pin) {
  if (typeof pin !== "string" || !/^[0-9a-f]{64}$/.test(pin)) return { verifier: null, digest: null, problems: ["no verifier pin: the protected environment must hold OIE_VERIFIER_SHA256"] };
  const { digest, files, problems } = verifierDigest(dir);
  if (problems.length) return { verifier: null, digest, problems };
  if (digest !== pin) return { verifier: null, digest, problems: [`the verifier at ${dir} is not the pinned one (digest ${digest.slice(0, 12)}…, pin ${pin.slice(0, 12)}…)`] };
  const run = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), "oie-verifier-"));
  for (const [rel, bytes] of files) {
    fs.mkdirSync(path.dirname(path.join(run, rel)), { recursive: true });
    fs.writeFileSync(path.join(run, rel), bytes, { flag: "wx", mode: 0o444 });
  }
  const verifier = await import(pathToFileURL(path.join(run, "verify.mjs")).href);
  return { verifier, digest, problems: [], runDir: run };
}
