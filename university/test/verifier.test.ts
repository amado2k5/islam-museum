// The release verifier prototype (university/verifier), on synthetic fixtures only (fifth review, task 3 of B1).
// Keys come from public seed strings and are never enrolled anywhere; see tools/lib/release-fixtures.mjs.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
// @ts-expect-error: plain modules without types
import { BASE, L, add, decodePoint, encodePoint, isIdentity, multiply, publicFromSeed, strictPointProblem, strictSignatureProblem } from "../verifier/ed25519.mjs";
// @ts-expect-error: plain modules without types
import { INITIAL_STATE, artifactDigest, readArtifact, verifyCandidate, verifyPointer } from "../verifier/verify.mjs";
// @ts-expect-error: plain modules without types
import { loadPinnedVerifier, verifierDigest } from "../verifier/pinned.mjs";
// @ts-expect-error: plain modules without types
import { NOW, fixtureKey, makeArtifact, makeAuthority, makeIntent, recomputeEveryHash } from "../tools/lib/release-fixtures.mjs";

const UNI = path.resolve(__dirname, "..");
const TMP = fs.realpathSync.native(os.tmpdir());
const temps: string[] = [];
const tmp = (p: string) => { const d = fs.mkdtempSync(path.join(TMP, p)); temps.push(d); return d; };
afterAll(() => { for (const d of temps) fs.rmSync(d, { recursive: true, force: true }); });
const S0 = fixtureKey("authority-0");
const AUTH = makeAuthority([S0]);
const verify = (dir: string, intent: unknown, over: Record<string, unknown> = {}) => verifyCandidate({ dir, intent, authority: AUTH.bytes, authorityPin: AUTH.pin, state: INITIAL_STATE, environment: "uat", now: NOW, ...over });
const PKCS8 = Buffer.from("302e020100300506032b657004220420", "hex");
const SPKI = Buffer.from("302a300506032b6570032100", "hex");
const T8 = Buffer.from("c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac037a", "hex");

describe("strict Ed25519 points (R5-02, mixed order)", () => {
  it("the curve arithmetic agrees with OpenSSL: [a]B is the public key node:crypto derives from the seed", () => {
    for (let i = 0; i < 12; i++) {
      const seed = crypto.randomBytes(32);
      const priv = crypto.createPrivateKey({ key: Buffer.concat([PKCS8, seed]), format: "der", type: "pkcs8" });
      const pub = Buffer.from(crypto.createPublicKey(priv).export({ format: "jwk" }).x as string, "base64url");
      expect(publicFromSeed(seed).equals(pub)).toBe(true);
      expect(strictPointProblem(pub)).toBeNull();
      expect(strictSignatureProblem(crypto.sign(null, Buffer.from("fixture"), priv))).toBeNull();
    }
    expect(isIdentity(multiply(BASE, L))).toBe(true);
    // RFC 8032 section 7.1, test 1: the secret key 9d61b1… has the public key d75a98….
    expect(publicFromSeed(Buffer.from("9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60", "hex")).toString("hex")).toBe("d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a");
  });

  it("refuses off-curve, small-order and mixed-order points; OpenSSL alone accepts the mixed-order key", () => {
    expect(strictPointProblem(Buffer.from("02" + "00".repeat(31), "hex"))).toMatch(/not a point of the curve/);
    expect(strictPointProblem(Buffer.from("01" + "00".repeat(31), "hex"))).toMatch(/small order/);
    expect(strictPointProblem(T8)).toMatch(/small order/);
    expect(strictPointProblem(Buffer.from("ed" + "ff".repeat(30) + "7f", "hex"))).toMatch(/non-canonical/);
    const k = fixtureKey("mixed");
    const mixed = encodePoint(add(decodePoint(k.raw), decodePoint(T8)));
    expect(strictPointProblem(mixed)).toMatch(/mixed order/);
    // The reason this check exists: OpenSSL takes the mixed-order encoding as a public key without complaint.
    expect(() => crypto.createPublicKey({ key: Buffer.concat([SPKI, mixed]), format: "der", type: "spki" })).not.toThrow();
    // A signature whose R is of mixed order is refused before verification.
    const sig = crypto.sign(null, Buffer.from("fixture"), k.priv);
    const r = encodePoint(add(decodePoint(sig.subarray(0, 32)), decodePoint(T8)));
    expect(strictSignatureProblem(Buffer.concat([r, sig.subarray(32)]))).toMatch(/mixed order/);
  });
});

describe("the release verifier", () => {
  // The host's packer lives in workers/university; a workflow that checks out university/ alone skips this cross-check.
  const PACKER = path.resolve(__dirname, "..", "..", "workers", "university", "tools", "pack.mjs");
  it("accepts the real packer's output for a synthetic release, and the state moves forward only", async ({ skip }) => {
    if (!fs.existsSync(PACKER)) { skip(); return; }
    const { pack } = await import(pathToFileURL(PACKER).href);
    const built = makeArtifact(path.join(tmp("oie-v-built-"), "site"));
    fs.rmSync(path.join(built, "deploy-manifest.json"));
    const out = path.join(tmp("oie-v-pack-"), "r");
    pack(built, out, { target: "release", commit: "0123456789abcdef0123456789abcdef01234567", commitDate: "2026-12-09T12:00:00Z", dirty: false });
    const r1 = verify(out, makeIntent(out, [S0]));
    expect(r1.problems).toEqual([]);
    expect(r1.ok).toBe(true);
    expect(r1.release_id).toBe("20261209-0123456789a");
    expect(r1.next_state).toMatchObject({ trust_epoch: 1, authority_epoch: 1, authority_sha256: AUTH.pin });
    // A newer trust epoch is accepted from that state; the older one is then refused (R4-03).
    const newer = makeArtifact(path.join(tmp("oie-v-"), "a"), { trustEpoch: 2, trustSha: "6".repeat(64) });
    const r2 = verify(newer, makeIntent(newer, [S0], { trust_epoch: 2, trust_sha256: "6".repeat(64) }), { state: r1.next_state });
    expect(r2.ok, r2.problems.join("\n")).toBe(true);
    const r3 = verify(out, makeIntent(out, [S0]), { state: r2.next_state });
    expect(r3.ok).toBe(false);
    expect(r3.problems.join("\n")).toMatch(/trust root epoch 1 is older than epoch 2/);
  });

  it("H1 and H3 fail even when every hash inside the artifact is recomputed", () => {
    for (const [file, body] of [["index.html", "<!doctype html><html data-target=\"release\"><body>UNAPPROVED FIXTURE</body></html>"], ["assets/chunks/draft.js", "// DRAFT FIXTURE"]]) {
      const d = makeArtifact(path.join(tmp("oie-v-"), "a"));
      const intent = makeIntent(d, [S0]);
      fs.writeFileSync(path.join(d, file), body);
      recomputeEveryHash(d);
      const r = verify(d, intent);
      expect(r.ok).toBe(false);
      expect(r.problems).toContain("the artifact is not the one the intent authorises (its digest differs)");
    }
  });

  it("R5-16: a symbolic link to outside bytes is refused before anything is read (Linux CI; Windows needs a privilege)", ({ skip }) => {
    const d = makeArtifact(path.join(tmp("oie-v-"), "a"));
    const intent = makeIntent(d, [S0]);
    const outside = path.join(tmp("oie-v-out-"), "outside.txt"); fs.writeFileSync(outside, "OUTSIDE FIXTURE ONLY");
    try { fs.symlinkSync(outside, path.join(d, "assets", "outside.txt"), "file"); } catch { skip(); return; }
    expect(readArtifact(d).problems).toContain("assets/outside.txt is a link");
    expect(verify(d, intent).ok).toBe(false);
  });

  it("an artifact folder reached through a junction or link is refused", () => {
    const d = makeArtifact(path.join(tmp("oie-v-"), "a"));
    const alias = path.join(tmp("oie-v-alias-"), "via");
    fs.symlinkSync(d, alias, "junction");
    expect(readArtifact(alias).problems).toEqual(["the artifact folder is not a plain folder"]);
    // An ancestor folder that is a junction: the artifact itself is a plain folder, reached the wrong way.
    const up = path.join(tmp("oie-v-alias-"), "up");
    fs.symlinkSync(path.dirname(d), up, "junction");
    expect(readArtifact(path.join(up, path.basename(d))).problems.join("\n")).toMatch(/reached through a link or junction/);
  });

  it("a pointer may keep only a verified release of the same kind as the one before (H2, H3)", () => {
    const rel = makeArtifact(path.join(tmp("oie-v-"), "a"));
    const rel2 = makeArtifact(path.join(tmp("oie-v-"), "b"), { extra: { "en/new.html": "<!doctype html><html data-target=\"release\"><body>FIXTURE 2</body></html>" } });
    const pre = makeArtifact(path.join(tmp("oie-v-"), "c"), { target: "preview" });
    const a = verify(rel, makeIntent(rel, [S0])), b = verify(rel2, makeIntent(rel2, [S0])), p = verify(pre, makeIntent(pre, [S0], { target: "preview" }));
    expect([a.ok, b.ok, p.ok]).toEqual([true, true, true]);
    expect(verifyPointer({ current: b.release_id, previous: a.release_id, target: "release", commit: b.commit }, { current: b, previous: a })).toEqual([]);
    expect(verifyPointer({ current: a.release_id, previous: p.release_id, target: "release", commit: a.commit }, { current: a, previous: p }).join("\n")).toMatch(/cannot keep a preview/);
    expect(verifyPointer({ current: a.release_id, previous: null, target: "preview", commit: a.commit }, { current: a })).toContain("the pointer says preview; the verified candidate is a release");
  });

  it("the artifact digest depends on every path and byte, and on nothing else", () => {
    const d = makeArtifact(path.join(tmp("oie-v-"), "a"));
    const before = artifactDigest(readArtifact(d).files);
    fs.utimesSync(path.join(d, "index.html"), new Date(0), new Date(0));
    expect(artifactDigest(readArtifact(d).files)).toBe(before);
    fs.renameSync(path.join(d, "assets", "app.js"), path.join(d, "assets", "app2.js"));
    expect(artifactDigest(readArtifact(d).files)).not.toBe(before);
  });
});

describe("the pinned code path", () => {
  it("the verifier imports nothing from the authoring tools, the packer or the host", () => {
    for (const f of ["verify.mjs", "ed25519.mjs", "pinned.mjs"]) {
      const imports = [...fs.readFileSync(path.join(UNI, "verifier", f), "utf8").matchAll(/^import .* from "([^"]+)";$/gm)].map((m) => m[1]);
      for (const i of imports) expect(i.startsWith("node:") || /^\.\/[a-z0-9]+\.mjs$/.test(i), `${f} imports ${i}`).toBe(true);
    }
  });

  it("loads the verifier only when its digest equals the pin, and runs the bytes it hashed", async () => {
    const { digest, problems } = verifierDigest();
    expect(problems).toEqual([]);
    const copy = tmp("oie-v-copy-");
    for (const f of fs.readdirSync(path.join(UNI, "verifier"))) fs.copyFileSync(path.join(UNI, "verifier", f), path.join(copy, f));
    const ok = await loadPinnedVerifier(copy, digest);
    expect(ok.problems).toEqual([]);
    temps.push(ok.runDir);
    const d = makeArtifact(path.join(tmp("oie-v-"), "a"));
    expect(ok.verifier.verifyCandidate({ dir: d, intent: makeIntent(d, [S0]), authority: AUTH.bytes, authorityPin: AUTH.pin, state: INITIAL_STATE, environment: "uat", now: NOW }).ok).toBe(true);
    // One changed byte in the verifier, and it is not loaded.
    fs.appendFileSync(path.join(copy, "verify.mjs"), "\n// changed\n");
    const changed = await loadPinnedVerifier(copy, digest);
    expect(changed.verifier).toBeNull();
    expect(changed.problems[0]).toMatch(/is not the pinned one/);
    expect((await loadPinnedVerifier(copy, undefined as unknown as string)).problems[0]).toMatch(/no verifier pin/);
  });
});

describe("the gate regression runner (A2.3)", () => {
  it("replays every case, writes machine-readable results, and every case passes", () => {
    const out = path.join(tmp("oie-gd-"), "results.json");
    const r = spawnSync(process.execPath, ["tools/gate-demo.mjs", "--out", out], { cwd: UNI, encoding: "utf8" });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const res = JSON.parse(fs.readFileSync(out, "utf8"));
    expect(res.format).toBe("oie.gate-regression");
    expect(res.summary.failed).toBe(0);
    expect(res.cases.length).toBeGreaterThanOrEqual(36);
    for (const c of res.cases) expect(Object.keys(c).sort()).toEqual(["actual", "detail", "expected", "id", "mutation", "name", "pass", "review_ref", "skipped"]);
    expect(res.runtime.node).toBe(process.version);
    expect(Object.values(res.modules).every((h) => /^[0-9a-f]{64}$/.test(h as string))).toBe(true);
    // Only the symbolic-link case may be skipped, and only where links need a privilege (Windows).
    for (const c of res.cases.filter((x: { pass: unknown }) => x.pass === null)) expect(process.platform === "win32" && c.id === "V07", c.id).toBe(true);
  }, 120_000);
});
