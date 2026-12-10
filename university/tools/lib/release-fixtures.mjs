// SYNTHETIC FIXTURES ONLY, for the release verifier's tests and the gate regression runner (tools/gate-demo.mjs).
// Every key here is derived from a public seed string, so anyone can recompute it: it is never a credential, never
// enrolled in a real trust root or release authority, and nothing signed with it is an approval. Every artifact made
// here says "FIXTURE" in its pages. Nothing in this file may be used by a build, a pack or a deploy.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { AUTHORITY_FORMAT, DEPLOY_MANIFEST, INTENT_FORMAT, PACK_FORMAT, RELEASE_MANIFEST, artifactDigest, intentMessage, readArtifact, sha256 } from "../../verifier/verify.mjs";

export const FIXTURE_LABEL = "SYNTHETIC FIXTURE: not a credential, not an approval, never enrolled";
const PKCS8_ED25519 = Buffer.from("302e020100300506032b657004220420", "hex");

/** A deterministic Ed25519 key from a public seed string: { id, priv, pub (SPKI base64), raw }. */
export function fixtureKey(id) {
  const seed = crypto.createHash("sha256").update(`oie synthetic fixture key, never enrolled: ${id}`).digest();
  const priv = crypto.createPrivateKey({ key: Buffer.concat([PKCS8_ED25519, seed]), format: "der", type: "pkcs8" });
  const pubKey = crypto.createPublicKey(priv);
  return { id, seed, priv, pub: pubKey.export({ type: "spki", format: "der" }).toString("base64"), raw: Buffer.from(pubKey.export({ format: "jwk" }).x, "base64url") };
}

export const COMMIT = "0123456789abcdef0123456789abcdef01234567";
export const COMMIT_DATE = "2026-12-09T12:00:00Z";
export const TRUST_SHA = "7".repeat(64);
const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const page = (target, body = "FIXTURE") => `<!doctype html><html lang="en" data-target="${target}"><head>${target === "preview" ? '<meta name="robots" content="noindex, nofollow">' : ""}<title>fixture</title></head><body>${body}</body></html>`;

const writeAll = (dir, files) => { for (const [p, body] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true }); fs.writeFileSync(path.join(dir, p), body); } };
const walkFiles = (dir) => { const out = []; const v = (d, r) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const rel = r ? `${r}/${e.name}` : e.name; if (e.isDirectory()) v(path.join(d, e.name), rel); else out.push(rel); } }; v(dir, ""); return out.sort(); };

/**
 * A packed artifact as the packer would write it, in `dir` (created): pages, a chunk, and for a release the build's
 * release-manifest.json (trust epoch and digest given) listing every file. Returns the folder.
 */
export function makeArtifact(dir, { target = "release", trustEpoch = 1, trustSha = TRUST_SHA, extra = {}, units = ["FIXTURE101"], commit = COMMIT } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const files = { "index.html": page(target), "404.html": page(target, "404 FIXTURE"), "assets/app.js": "// FIXTURE", "assets/chunks/lab-FIXTURE.js": "// FIXTURE CHUNK", "release.json": JSON.stringify({ target, built: COMMIT_DATE }), ...Object.fromEntries(LANGS.map((l) => [`${l}/index.html`, page(target)])), ...extra };
  if (target === "preview") files["PREVIEW-NOT-FOR-RELEASE.txt"] = "fixture preview\n";
  writeAll(dir, files);
  if (target === "release") {
    const hashes = Object.fromEntries(Object.entries(files).map(([p, b]) => [p, sha256(Buffer.from(b))]));
    fs.writeFileSync(path.join(dir, RELEASE_MANIFEST), JSON.stringify({ commit, working_tree_clean: true, policy: 1, trust_epoch: trustEpoch, trust_sha256: trustSha, registry_sha256: "8".repeat(64), units, note: FIXTURE_LABEL, files: hashes }));
  }
  rewriteDeployManifest(dir, target, commit);
  return dir;
}

/** What an attacker who can run code would do after changing files: recompute the pack's own manifest to agree. */
export function rewriteDeployManifest(dir, target, commit = commitOf(dir)) {
  fs.rmSync(path.join(dir, DEPLOY_MANIFEST), { force: true });
  const files = walkFiles(dir).map((p) => { const b = fs.readFileSync(path.join(dir, p)); return { path: p, bytes: b.length, sha256: sha256(b) }; });
  fs.writeFileSync(path.join(dir, DEPLOY_MANIFEST), JSON.stringify({ format: PACK_FORMAT, version: 1, target, commit, commitDate: COMMIT_DATE, dirty: false, builtAt: COMMIT_DATE, pages: files.filter((f) => f.path.endsWith(".html")).length, totalBytes: files.reduce((n, f) => n + f.bytes, 0), scriptHashes: [], files }, null, 1));
}

/** ... and the release build's manifest too, so that every hash inside the artifact agrees with every file. */
export function recomputeEveryHash(dir, target = "release") {
  if (target === "release") {
    const rmFile = path.join(dir, RELEASE_MANIFEST);
    const rm = JSON.parse(fs.readFileSync(rmFile, "utf8"));
    rm.files = Object.fromEntries(walkFiles(dir).filter((p) => p !== RELEASE_MANIFEST && p !== DEPLOY_MANIFEST).map((p) => [p, sha256(fs.readFileSync(path.join(dir, p)))]));
    fs.writeFileSync(rmFile, JSON.stringify(rm));
  }
  rewriteDeployManifest(dir, target);
}

export const digestOf = (dir) => { const a = readArtifact(dir); if (a.problems.length) throw new Error(a.problems.join("; ")); return artifactDigest(a.files); };

/** A release authority file (bytes) and its pin. */
export function makeAuthority(signers, { epoch = 1, threshold = 1, withdrawn = [] } = {}) {
  const bytes = Buffer.from(JSON.stringify({ format: AUTHORITY_FORMAT, version: 1, epoch, threshold, signers: signers.map((k) => ({ id: k.id, public_key: k.pub })), withdrawn_artifacts: withdrawn, note: FIXTURE_LABEL }, null, 1));
  return { bytes, pin: sha256(bytes) };
}

/** A release intent for the artifact in `dir`, signed by `signers`. Fields may be overridden. */
export function makeIntent(dir, signers, over = {}) {
  const target = over.target ?? "release";
  const rm = path.join(dir, RELEASE_MANIFEST);
  const intent = {
    format: INTENT_FORMAT, version: 1, intent_id: crypto.createHash("sha256").update(JSON.stringify(over) + dir).digest("hex").slice(0, 32),
    environment: "uat", target, artifact_sha256: digestOf(dir),
    release_manifest_sha256: target === "release" && fs.existsSync(rm) ? sha256(fs.readFileSync(rm)) : null,
    commit: commitOf(dir), trust_epoch: target === "release" ? 1 : null, trust_sha256: target === "release" ? TRUST_SHA : null, authority_epoch: 1,
    not_before: "2026-12-09T00:00:00Z", not_after: "2026-12-10T00:00:00Z", note: FIXTURE_LABEL, ...over,
  };
  delete intent.signatures;
  intent.signatures = signers.map((k) => ({ signer: k.id, signature: crypto.sign(null, intentMessage(intent, k.id), k.priv).toString("base64") }));
  return intent;
}

/** The commit an artifact folder was packed from (COMMIT when it has no deploy manifest yet). */
export function commitOf(dir) { try { return JSON.parse(fs.readFileSync(path.join(dir, DEPLOY_MANIFEST), "utf8")).commit ?? COMMIT; } catch { return COMMIT; } }

export const NOW = "2026-12-09T13:00:00Z";
