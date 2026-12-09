#!/usr/bin/env node
// The gate's regression runner (fifth review, A2.3): one command that replays every failure case the outside reviews
// reproduced against the approval gate and the release boundary, on deterministic synthetic inputs, and writes the
// results as JSON: each case's name, the review it comes from, the exact mutation, what was expected, what happened,
// plus the runtime (Node, OpenSSL, platform), the commit and the SHA-256 of every module under test.
//
//   node tools/gate-demo.mjs [--out <results.json>]      (from university/; exit 0 only if every case passed)
//
// SYNTHETIC ONLY. Keys come from public seed strings (tools/lib/release-fixtures.mjs); they are never enrolled
// anywhere real, nothing they sign is an approval, and every artifact says FIXTURE. The runner writes only to a fresh
// scratch folder under the system's temporary folder (removed at the end) and to --out. It builds nothing for
// release, packs nothing for deployment and contacts no network.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stringify } from "yaml";
import { approvalProblems, envelope, fileHash, isDay, parseTrust, sourcesHash } from "./lib/approvals.mjs";
import { COMMIT, NOW, TRUST_SHA, FIXTURE_LABEL, fixtureKey, makeArtifact, makeAuthority, makeIntent, recomputeEveryHash, rewriteDeployManifest } from "./lib/release-fixtures.mjs";
import { INITIAL_STATE, verifyCandidate, verifyPointer } from "../verifier/verify.mjs";
import { verifierDigest } from "../verifier/pinned.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const UNI = path.resolve(HERE, "..");
const SCRATCH = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), "oie-gate-demo-"));
const scratch = (name) => { const d = path.join(SCRATCH, name); fs.mkdirSync(d, { recursive: true }); return d; };
const cases = [];
const SPKI_ED25519 = Buffer.from("302a300506032b6570032100", "hex");

/**
 * Run one case. `run` returns { refused: boolean, detail: string[] } or { skipped: reason }. `expected` is "refused"
 * or "accepted". A thrown error is a failed case, never a pass.
 */
function check(id, ref, name, mutation, expected, run) {
  let out;
  try { out = run(); } catch (e) { out = { error: String(e?.stack || e) }; }
  const actual = out.skipped ? "skipped" : out.error ? "error" : out.refused ? "refused" : "accepted";
  cases.push({ id, review_ref: ref, name, mutation, expected, actual, pass: out.skipped ? null : actual === expected, skipped: out.skipped ?? null, detail: (out.detail ?? (out.error ? [out.error] : [])).slice(0, 6) });
}

// ---------------------------------------------------------------------------------------------------------------------
// The approval gate (tools/lib/approvals.mjs), the fifth review's A2.1 fixture: three synthetic reviewers, one unit,
// inert content "fixture only", no sources.
const R = [0, 1, 2].map((n) => fixtureKey(`test-${n}`));
const ROLES = ["subject", "pedagogy", "rights"];
const content = path.join(scratch("content"), "content.txt");
fs.writeFileSync(content, "fixture only\n");
const enrol = (k, n, over = {}) => ({ id: k.id, person: `p-test-${n}`, name: "same fixture person", roles: [ROLES[n]], courses: ["ISL101"], public_key: k.pub, valid_from: "2026-01-01", valid_until: "2026-12-31", ...over });
const trustDoc = (over = {}, reviewers = R.map((k, n) => enrol(k, n))) => ({ schema: 3, epoch: 1, policy: 1, two_subject_reviews: [], revoked: [], reviewers, ...over });
const trustOf = (doc) => parseTrust(Buffer.from(stringify(doc)));
const rec = () => ({ unit: "ISL101", kind: "course", locale: "en", revision: 1, decision: "approved", rights: "cleared", content_sha256: fileHash(content), sources_sha256: sourcesHash([]), policy: 1, notes: "" });
const signed = (r, keys = R) => ({ ...r, signatures: keys.map((k, n) => { const s = { reviewer: k.id, role: ROLES[n], date: "2026-12-09" }; s.signature = crypto.sign(null, Buffer.from(envelope(r, s)), k.priv).toString("base64"); return s; }) });
const judge = (trustBytesDoc, record = signed(rec()), file = content) => {
  const { trust, errors } = trustOf(trustBytesDoc);
  if (errors.length) return { refused: true, detail: errors };
  const p = approvalProblems(record, { unit: "ISL101", contentFile: file, sourceFiles: [], kind: "course", trust, today: "2026-12-09" });
  return { refused: p.length > 0, detail: p };
};
const firstDigest = () => { const s = signed(rec()).signatures[0].signature; return crypto.createHash("sha256").update(Buffer.from(s, "base64")).digest("hex"); };

check("G00", "A2.1", "the synthetic fixture itself is accepted", "none", "accepted", () => judge(trustDoc()));
check("G01", "R4-01", "one person under three keys", "all three `person` values p-same", "refused", () => judge(trustDoc({}, R.map((k, n) => enrol(k, n, { person: "p-same" })))));
check("G02", "R4-01", "one human under three person ids (registrar assumption, not a code defect)", "three distinct p-test-N, same display name", "accepted", () => judge(trustDoc()));
check("G03", "R3-02", "one key enrolled under several ids", "every public_key replaced by the first", "refused", () => judge(trustDoc({}, R.map((k, n) => enrol(k, n, { public_key: R[0].pub })))));
check("G04", "AUTH-04", "an ordinary revocation", "revoked: [{signature_sha256: d, reason}]", "refused", () => judge(trustDoc({ revoked: [{ signature_sha256: firstDigest(), reason: "fixture" }] })));
check("G05", "R5-01", "a revocation digest given as a list", "revoked: [{signature_sha256: [d], reason}]", "refused", () => judge(trustDoc({ revoked: [{ signature_sha256: [firstDigest()], reason: "fixture" }] })));
check("G06", "R4-04", "the revocation list left out", "no `revoked` field", "refused", () => { const d = trustDoc(); delete d.revoked; return judge(d); });
check("G07", "R3-03", "a signature in another base64 spelling", "final == removed from the first signature", "refused", () => { const r = signed(rec()); r.signatures[0].signature = r.signatures[0].signature.replace(/==$/, ""); return judge(trustDoc(), r); });
check("G08", "R3-04", "an impossible day", "isDay('2026-02-30')", "refused", () => ({ refused: !isDay("2026-02-30"), detail: [] }));
check("G09", "R5-02", "a canonical encoding with no point on the curve (y = 2)", "public key 02 00..00", "refused", () => judge(trustDoc({}, [enrol(R[0], 0, { public_key: Buffer.concat([SPKI_ED25519, Buffer.from("02" + "00".repeat(31), "hex")]).toString("base64") }), enrol(R[1], 1), enrol(R[2], 2)])));
const T8 = Buffer.from("c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac037a", "hex");
const { add, decodePoint, encodePoint } = await import("../verifier/ed25519.mjs");
const mixed = encodePoint(add(decodePoint(R[0].raw), decodePoint(T8)));
check("G10", "R5-02 (mixed order)", "a key on the curve but outside the prime-order subgroup", "first key + a torsion point of order 8", "refused", () => judge(trustDoc({}, [enrol(R[0], 0, { public_key: Buffer.concat([SPKI_ED25519, mixed]).toString("base64") }), enrol(R[1], 1), enrol(R[2], 2)])));
check("G11", "R4-02", "the identity point as a key", "public key 01 00..00", "refused", () => judge(trustDoc({}, [enrol(R[0], 0, { public_key: Buffer.concat([SPKI_ED25519, Buffer.from("01" + "00".repeat(31), "hex")]).toString("base64") }), enrol(R[1], 1), enrol(R[2], 2)])));
check("G12", "R4-03", "a trust root with no epoch", "no `epoch` field", "refused", () => { const d = trustDoc(); delete d.epoch; return judge(d); });
check("G13", "R4-06", "hard-linked content", "a second name for the content file", "refused", () => { const f = path.join(scratch("hard"), "content.txt"); fs.writeFileSync(f, "fixture only\n"); fs.linkSync(f, f + ".2"); return judge(trustDoc(), signed(rec()), f); });
check("G14", "R4-06", "content reached through a linked ancestor folder", "scratch/alias -> scratch/actual", "refused", () => {
  const actual = scratch("actual"); fs.writeFileSync(path.join(actual, "content.txt"), "fixture only\n");
  try { fs.symlinkSync(actual, path.join(SCRATCH, "alias"), "junction"); } catch (e) { return { skipped: `a link cannot be made here: ${e.code}` }; }
  return judge(trustDoc(), signed(rec()), path.join(SCRATCH, "alias", "content.txt"));
});

// ---------------------------------------------------------------------------------------------------------------------
// The release boundary (verifier/verify.mjs) against the host findings H1, H2, H3 and R5-16, and its own rules.
const S = [fixtureKey("authority-0"), fixtureKey("authority-1")];
const auth = makeAuthority([S[0]]);
const verify = (dir, intent, over = {}) => { const r = verifyCandidate({ dir, intent, authority: auth.bytes, authorityPin: auth.pin, state: INITIAL_STATE, environment: "uat", now: NOW, ...over }); return { refused: !r.ok, detail: r.problems, result: r }; };
let n = 0;
const art = (opts) => makeArtifact(path.join(SCRATCH, `artifact-${n++}`), opts);

const good = art();
const goodIntent = makeIntent(good, [S[0]]);
check("V00", "B1 task 3", "a synthetic approved release with its signed intent is accepted (fixture only)", "none", "accepted", () => verify(good, goodIntent));
check("V01", "H1, R5-03", "a self-declared release with no intent", "intent absent", "refused", () => verify(art(), undefined));
check("V02", "H1, R5-03", "an unapproved site labelled release, every hash recomputed, under a real intent for another artifact", "index.html replaced by UNAPPROVED FIXTURE; release-manifest.json and deploy manifest recomputed", "refused", () => {
  const d = art(); const intent = makeIntent(d, [S[0]]);
  fs.writeFileSync(path.join(d, "index.html"), '<!doctype html><html data-target="release"><body>UNAPPROVED FIXTURE</body></html>'); recomputeEveryHash(d);
  return verify(d, intent);
});
check("V03", "H1, R5-03", "a release with no release-manifest.json, its intent signed by a key outside the authority", "release-manifest.json removed, deploy manifest recomputed, intent signed by authority-1 (not enrolled)", "refused", () => {
  const d = art(); fs.rmSync(path.join(d, "release-manifest.json")); rewriteDeployManifest(d, "release");
  return verify(d, makeIntent(d, [S[1]], { release_manifest_sha256: "0".repeat(64) }));
});
check("V04", "H3, R5-05", "a previous preview's draft chunk inside a reviewed release, every hash recomputed", "assets/chunks/draft.js = DRAFT FIXTURE added; manifests recomputed", "refused", () => {
  const d = art(); const intent = makeIntent(d, [S[0]]);
  fs.writeFileSync(path.join(d, "assets/chunks/draft.js"), "// DRAFT FIXTURE"); recomputeEveryHash(d);
  return verify(d, intent);
});
const prev = art({ target: "preview" });
const prevResult = verify(prev, makeIntent(prev, [S[0]], { target: "preview" })).result;
const goodResult = verify(good, goodIntent).result;
check("V05", "H3, R5-05", "a release pointer that keeps a preview as the release before", "pointer {current: release, previous: preview}", "refused", () => {
  const p = verifyPointer({ current: goodResult.release_id, previous: prevResult.release_id, target: "release", commit: COMMIT }, { current: goodResult, previous: prevResult });
  return { refused: p.length > 0, detail: p };
});
check("V06", "H2, R5-04", "a rollback to a release with no current intent", "pointer back to an artifact whose intent was never presented", "refused", () => {
  const p = verifyPointer({ current: prevResult.release_id, previous: goodResult.release_id, target: "preview", commit: COMMIT }, { current: null, previous: goodResult });
  return { refused: p.length > 0, detail: p };
});
check("V07", "R5-16", "a symbolic link to a file outside the artifact", "assets/outside.txt -> scratch/outside.txt", "refused", () => {
  const d = art(); const out = path.join(scratch("outside"), "outside.txt"); fs.writeFileSync(out, "OUTSIDE FIXTURE ONLY");
  try { fs.symlinkSync(out, path.join(d, "assets", "outside.txt"), "file"); } catch (e) { return { skipped: `a symbolic link cannot be made here: ${e.code}` }; }
  return verify(d, goodIntent);
});
check("V08", "R5-16", "bytes from outside copied in, every hash recomputed", "assets/outside.txt = OUTSIDE FIXTURE ONLY; manifests recomputed", "refused", () => {
  const d = art(); const intent = makeIntent(d, [S[0]]);
  fs.writeFileSync(path.join(d, "assets", "outside.txt"), "OUTSIDE FIXTURE ONLY"); recomputeEveryHash(d);
  return verify(d, intent);
});
check("V09", "R5-16", "a hard link inside the artifact", "assets/app.js gets a second name", "refused", () => { const d = art(); const intent = makeIntent(d, [S[0]]); fs.linkSync(path.join(d, "assets", "app.js"), path.join(SCRATCH, `hl-${n}`)); return verify(d, intent); });
check("V10", "R5-03", "a preview intent presented for a release artifact", "intent target preview", "refused", () => verify(good, makeIntent(good, [S[0]], { target: "preview", release_manifest_sha256: null, trust_epoch: null, trust_sha256: null })));
check("V11", "R4-11", "an expired intent", "now after not_after", "refused", () => verify(good, goodIntent, { now: "2026-12-11T00:00:00Z" }));
check("V12", "R5-09", "an intent for UAT presented to production", "environment production", "refused", () => verify(good, goodIntent, { environment: "production" }));
check("V13", "R4-11", "a release authority that is not the pinned one", "authority file with a second signer added, pin unchanged", "refused", () => verify(good, goodIntent, { authority: makeAuthority([S[0], S[1]]).bytes }));
check("V14", "R4-03", "a replayed older trust root", "state already at trust epoch 2; intent and release manifest at epoch 1", "refused", () => verify(good, goodIntent, { state: { ...INITIAL_STATE, trust_epoch: 2, trust_sha256: "9".repeat(64) } }));
check("V15", "R4-03", "another trust root under an epoch already accepted", "state at trust epoch 1 with another digest", "refused", () => verify(good, goodIntent, { state: { ...INITIAL_STATE, trust_epoch: 1, trust_sha256: "9".repeat(64) } }));
check("V16", "R4-03", "a replayed older release authority", "state already at authority epoch 2", "refused", () => verify(good, goodIntent, { state: { ...INITIAL_STATE, authority_epoch: 2, authority_sha256: "9".repeat(64) } }));
check("V17", "R4-11", "an intent changed after signing", "commit changed to another 40-hex value", "refused", () => verify(good, { ...goodIntent, commit: "f".repeat(40) }));
check("V18", "R5-02", "a release authority whose signer key is of mixed order", "authority signer key = authority-0 + order-8 point", "refused", () => { const a = makeAuthority([{ id: "authority-0", pub: Buffer.concat([SPKI_ED25519, encodePoint(add(decodePoint(S[0].raw), decodePoint(T8)))]).toString("base64") }]); return verify(good, goodIntent, { authority: a.bytes, authorityPin: a.pin }); });
check("V19", "F14", "a withdrawn artifact", "authority lists the artifact's digest as withdrawn", "refused", () => { const a = makeAuthority([S[0]], { withdrawn: [goodIntent.artifact_sha256] }); return verify(good, goodIntent, { authority: a.bytes, authorityPin: a.pin }); });
check("V20", "R4-11", "one signature where the authority needs two", "threshold 2, one signer", "refused", () => { const a = makeAuthority([S[0], S[1]], { threshold: 2 }); return verify(good, goodIntent, { authority: a.bytes, authorityPin: a.pin }); });
check("V21", "R4-04", "an intent that names a key twice", "intent JSON with `target` repeated", "refused", () => verify(good, Buffer.from(JSON.stringify(goodIntent).replace('"target":"release"', '"target":"preview","target":"release"'))));

// ---------------------------------------------------------------------------------------------------------------------
const git = (...a) => { try { return execFileSync("git", a, { cwd: UNI, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; } };
const fileSha = (rel) => crypto.createHash("sha256").update(fs.readFileSync(path.join(UNI, rel))).digest("hex");
const results = {
  format: "oie.gate-regression", version: 1, label: FIXTURE_LABEL,
  generated_at: new Date().toISOString(),
  runtime: { node: process.version, openssl: process.versions.openssl, platform: process.platform, arch: process.arch },
  commit: git("rev-parse", "HEAD"), working_tree_clean: git("status", "--porcelain", "--", ".") === "",
  modules: Object.fromEntries(["tools/lib/approvals.mjs", "verifier/verify.mjs", "verifier/ed25519.mjs", "verifier/pinned.mjs", "tools/lib/release-fixtures.mjs", "tools/gate-demo.mjs"].map((f) => [f, fileSha(f)])),
  verifier_digest: verifierDigest().digest,
  inputs: { trust_root_fixture_sha256: trustOf(trustDoc()).trust.digest, authority_fixture_sha256: auth.pin, trust_sha256_named: TRUST_SHA },
  summary: { cases: cases.length, passed: cases.filter((c) => c.pass === true).length, failed: cases.filter((c) => c.pass === false).length, skipped: cases.filter((c) => c.pass === null).length },
  cases,
};
fs.rmSync(SCRATCH, { recursive: true, force: true });
const outArg = process.argv.indexOf("--out");
const text = `${JSON.stringify(results, null, 1)}\n`;
if (outArg > 0) fs.writeFileSync(process.argv[outArg + 1], text);
for (const c of cases) console.log(`${c.pass === true ? "pass" : c.pass === false ? "FAIL" : "skip"}  ${c.id}  ${c.name}: expected ${c.expected}, ${c.actual}${c.skipped ? ` (${c.skipped})` : ""}`);
console.log(`${results.summary.passed} passed, ${results.summary.failed} failed, ${results.summary.skipped} skipped, of ${results.summary.cases} (Node ${process.version}, ${process.platform})`);
process.exit(results.summary.failed ? 1 : 0);
