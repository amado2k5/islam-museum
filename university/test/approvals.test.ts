// The approval gate, tried against the failure cases of the second independent review (AUTH-01 to AUTH-15, R2-01 to
// R2-06). Keys here are throwaway test keys made for each run; no real reviewer's key is ever in the repository.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { stringify } from "yaml";
// @ts-expect-error: a plain module of the build tools, without types
import { approvalProblems, bytesHash, envelope, fileHash, lessonSources, loadApprovals, loadTrust, parseTrust, signatureDigest, sourceProblems, sourcesHash } from "../tools/lib/approvals.mjs";
// @ts-expect-error: a plain module of the build tools, without types
import { parseLesson } from "../tools/lib/lesson.mjs";

const UNI = path.resolve(__dirname, "..");
const COURSE = path.join(UNI, "curriculum", "courses", "ISL101", "course.yaml");
const LESSON = path.join(UNI, "curriculum", "courses", "ISL101", "lessons", "01-01.en.md");
const TODAY = "2026-12-09";
const temps: string[] = [];
// The real path of the temporary folder: on some systems it is itself reached through a link (macOS /var), and the
// gate refuses a registry or source reached through one.
const TMP = fs.realpathSync.native(os.tmpdir());
const tmp = (p: string) => { const d = fs.mkdtempSync(path.join(TMP, p)); temps.push(d); return d; };
afterAll(() => { for (const d of temps) fs.rmSync(d, { recursive: true, force: true }); });

type Key = { id: string; priv: crypto.KeyObject; pub: string };
const key = (id: string): Key => { const k = crypto.generateKeyPairSync("ed25519"); return { id, priv: k.privateKey, pub: k.publicKey.export({ type: "spki", format: "der" }).toString("base64") }; };
const A = key("rev-a"), B = key("rev-b"), C = key("rev-c"), D = key("rev-d"), X = key("not-enrolled");

/** One enrolment in a trust root: a throwaway key, a synthetic person reference, enrolled for 2026. */
const enrol = (k: Key, roles: string[], person = `p-${k.id}`) => ({ id: k.id, person, name: `Test ${k.id}`, roles, courses: ["*"], public_key: k.pub, valid_from: "2026-01-01", valid_until: "2026-12-31" });
/** A trust root (schema 3) with every required field, given its reviewers. */
const trustDoc = (reviewers: unknown[], extra: Record<string, unknown> = {}) => ({ schema: 3, epoch: 1, policy: 1, reviewers, revoked: [], two_subject_reviews: [], ...extra });
const writeTrust = (doc: unknown) => { const f = path.join(tmp("oie-trust-"), "trust.yaml"); fs.writeFileSync(f, stringify(doc)); return f; };
/** A trust root file enrolling A (subject), B (pedagogy), C (rights) and D (subject), four people, for 2026. */
function trustFile(extra: Record<string, unknown> = {}) {
  return writeTrust(trustDoc([enrol(A, ["subject"]), enrol(B, ["pedagogy"]), enrol(C, ["rights"]), enrol(D, ["subject"])], extra));
}
const trustOf = (f: string) => loadTrust(f).trust;
const sign = (rec: Record<string, unknown>, k: Key, role: string, date = "2026-06-01") => {
  const s = { reviewer: k.id, role, date } as Record<string, string>;
  s.signature = crypto.sign(null, Buffer.from(envelope(rec, s)), k.priv).toString("base64");
  return s;
};
/** A complete, correctly signed record for a content file and its sources. */
function record(unit: string, kind: string, contentFile: string, sourceFiles: string[], signers: [Key, string][] = [[A, "subject"], [B, "pedagogy"], [C, "rights"]]) {
  const rec: Record<string, unknown> = { unit, kind, locale: "en", revision: 1, decision: "approved", rights: "cleared", content_sha256: fileHash(contentFile), sources_sha256: sourcesHash(sourceFiles), policy: 1 };
  rec.signatures = signers.map(([k, role]) => sign(rec, k, role));
  return rec;
}
/** A copy of a real lesson, so a test can change it. */
function lessonCopy() { const f = path.join(tmp("oie-lesson-"), "01-01.en.md"); fs.copyFileSync(LESSON, f); return f; }
const lessonFiles = (f: string) => ({ unit: "ISL101/01-01", contentFile: f, sourceFiles: lessonSources(COURSE, parseLesson(fs.readFileSync(f, "utf8"))), kind: "lesson", today: TODAY });

describe("approval records", () => {
  it("accepts a record signed by three enrolled reviewers in their roles", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    expect(approvalProblems(record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles), { ...lessonFiles(f), trust: t })).toEqual([]);
  });

  it("approves nothing without a trust root", () => {
    const f = lessonCopy();
    const p = approvalProblems(record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles), { ...lessonFiles(f), trust: loadTrust(undefined).trust });
    expect(p[0]).toMatch(/no trust root/);
  });

  it("AUTH-01, R2-01: names typed into a record approve nothing; only enrolled keys count", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles, [[X, "subject"], [B, "pedagogy"], [C, "rights"]]);
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t })).toEqual(expect.arrayContaining(["signature 1: not-enrolled is not an enrolled reviewer", "no valid subject signature"]));
  });

  it("AUTH-02: one person cannot fill two roles, nor sign a role they are not enrolled for", () => {
    const f = lessonCopy();
    const both = trustFile();
    // Enrol A for subject and pedagogy, then have A sign both.
    const t = trustOf(both); t.reviewers.get("rev-a").roles = ["subject", "pedagogy"];
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles, [[A, "subject"], [A, "pedagogy"], [C, "rights"]]);
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t })).toContain("one person signed more than once; each role needs a different person");
    const rec2 = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles, [[A, "subject"], [C, "pedagogy"], [C, "rights"]]);
    expect(approvalProblems(rec2, { ...lessonFiles(f), trust: trustOf(trustFile()) })).toContain("signature 2: rev-c is not enrolled for the role pedagogy");
  });

  it("AUTH-02: a date must be real, not in the future, and inside the reviewer's enrolment", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    for (const [date, msg] of [["2027-01-02", "dated in the future"], ["2025-06-01", "dated outside rev-a's enrolment"], ["true", "date must be a real day"], ["2026-02-30", "date must be a real day"]] as const) {
      const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
      (rec.signatures as Record<string, string>[])[0] = sign(rec, A, "subject", date);
      expect(approvalProblems(rec, { ...lessonFiles(f), trust: t, today: "2026-12-31" }).join(" ")).toContain(msg);
    }
  });

  it("AUTH-15: changing any signed field after signing breaks the signature", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    rec.revision = 2;
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t }).filter((x: string) => x.includes("does not match"))).toHaveLength(3);
  });

  it("AUTH-04: a revoked signature no longer counts", () => {
    const f = lessonCopy();
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    const t = trustOf(trustFile({ revoked: [{ signature_sha256: signatureDigest((rec.signatures as unknown[])[0]), reason: "test" }] }));
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t })).toContain("signature 1: this signature has been revoked");
  });

  it("voids the approval when the text changes, and ignores a status typed inside the lesson", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/status: (draft|released)/, "status: approved"));
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t })).toContain("the text has changed since it was approved");
  });

  it("AUTH-06, AUTH-08: a changed or missing source voids the approval (real files, not a faked hash)", () => {
    const d = tmp("oie-src-"), content = path.join(d, "unit.md"), src = path.join(d, "source.yaml");
    fs.writeFileSync(content, "text\n"); fs.writeFileSync(src, "a: 1\n");
    const t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", content, [src]);
    const o = { unit: "ISL101/01-01", contentFile: content, sourceFiles: [src], kind: "lesson", today: TODAY, trust: t };
    expect(approvalProblems(rec, o)).toEqual([]);
    fs.writeFileSync(src, "a: 2\n");
    expect(approvalProblems(rec, o)).toContain("a source it rests on has changed since it was approved");
    fs.rmSync(src);
    expect(approvalProblems(rec, o).join(" ")).toContain("a source it rests on is missing");
  });

  it("a sensitive course needs two independent subject reviewers", () => {
    const f = lessonCopy(), t = trustOf(trustFile({ two_subject_reviews: ["ISL101"] }));
    const one = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    expect(approvalProblems(one, { ...lessonFiles(f), trust: t })).toContain("this unit is sensitive: it needs 2 independent subject reviewers");
    const two = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles, [[A, "subject"], [D, "subject"], [B, "pedagogy"], [C, "rights"]]);
    expect(approvalProblems(two, { ...lessonFiles(f), trust: t })).toEqual([]);
  });

  it("refuses a withdrawn decision, uncleared rights, another locale, a wrong kind or policy", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    Object.assign(rec, { decision: "withdrawn", rights: "pending", locale: "fr", kind: "course", policy: 2 });
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t })).toEqual(expect.arrayContaining(["decision is withdrawn", "rights are not recorded as cleared", "locale is fr, the unit is en", "kind must be lesson", "policy is 2, the trust root's is 1"]));
  });
});

describe("registry files (AUTH-05)", () => {
  it("accepts a record filed at its exact place and rejects every malformed one", () => {
    const dir = tmp("oie-registry-");
    fs.mkdirSync(path.join(dir, "ISL101")); fs.mkdirSync(path.join(dir, "labs"));
    fs.writeFileSync(path.join(dir, "ISL101", "01-01.yaml"), "unit: ISL101/01-01\n");
    fs.writeFileSync(path.join(dir, "labs", "logic-lab.yaml"), "unit: lab/logic-lab\n");
    expect(loadApprovals(dir).errors).toEqual([]);
    fs.writeFileSync(path.join(dir, "ISL101", "wrong-name.yaml"), "unit: ISL101/01-02\n");
    fs.writeFileSync(path.join(dir, "ISL101", "dup.yaml"), "unit: ISL101/01-01\n");
    fs.writeFileSync(path.join(dir, "ISL101", "extra.yaml"), "unit: ISL101/01-01/x\n");
    fs.writeFileSync(path.join(dir, "ISL101", "field.yaml"), "unit: ISL101/01-03\nsecret: 1\n");
    fs.writeFileSync(path.join(dir, "ISL101", "twice.yaml"), "unit: ISL101/01-04\nunit: ISL101/01-04\n");
    fs.writeFileSync(path.join(dir, "ISL101", "broken.yaml"), "unit: [\n");
    const e = loadApprovals(dir).errors.join("\n");
    for (const m of ["wrong-name.yaml: a record for ISL101/01-02 belongs in ISL101/01-02.yaml", "dup.yaml: a record for ISL101/01-01 belongs in", "a second record for ISL101/01-01", "extra.yaml: unit must be", "field.yaml: unknown field secret", "twice.yaml: does not parse", "broken.yaml: does not parse"]) expect(e).toContain(m);
  });
});

// End to end: the real build, against a temporary registry. Each run takes a few seconds.
describe("release build (R2-02, R2-03, R2-04, AUTH-10 to AUTH-13)", () => {
  /** The release build, with the trust root of the registry pinned as the protected environment would pin it. */
  const build = (approvals: string, out: string, env: Record<string, string> = {}) => { const t = path.join(approvals, "trust.yaml"); return spawnSync(process.execPath, ["tools/build.mjs", "--target", "release", "--approvals", approvals, "--out", out], { cwd: UNI, encoding: "utf8", env: { ...process.env, OIE_TRUST_ROOT: "", OIE_TRUST_SHA256: fs.existsSync(t) ? bytesHash(t) : "", OIE_AI_RELEASES: "off", ...env } }); };
  const registry = (lessons: "all" | "some") => {
    const dir = tmp("oie-reg-");
    fs.copyFileSync(trustFile(), path.join(dir, "trust.yaml"));
    fs.mkdirSync(path.join(dir, "ISL101"));
    fs.writeFileSync(path.join(dir, "ISL101", "course.yaml"), stringify(record("ISL101", "course", COURSE, [])));
    const ids = fs.readdirSync(path.dirname(LESSON)).filter((f) => f.endsWith(".en.md")).map((f) => f.slice(0, 5));
    for (const id of lessons === "all" ? ids : ids.slice(0, 2)) {
      const f = path.join(path.dirname(LESSON), `${id}.en.md`);
      fs.writeFileSync(path.join(dir, "ISL101", `${id}.yaml`), stringify(record(`ISL101/${id}`, "lesson", f, lessonSources(COURSE, parseLesson(fs.readFileSync(f, "utf8"))))));
    }
    return dir;
  };

  it("R3-01: a trust root inside the repository, an unset pin or a wrong pin approves nothing", () => {
    const out = path.join(tmp("oie-out-"), "release"), dir = registry("all");
    const inRepo = path.join(UNI, ".cache", `trust-test-${process.pid}.yaml`); fs.mkdirSync(path.dirname(inRepo), { recursive: true }); fs.copyFileSync(path.join(dir, "trust.yaml"), inRepo);
    try {
      const a = build(dir, out, { OIE_TRUST_ROOT: inRepo, OIE_TRUST_SHA256: bytesHash(inRepo) });
      expect(a.status).toBe(6); expect(a.stderr).toContain("is inside the repository");
    } finally { fs.rmSync(inRepo, { force: true }); }
    const b = build(dir, out, { OIE_TRUST_SHA256: "" }); expect(b.status).toBe(6); expect(b.stderr).toContain("OIE_TRUST_SHA256 is not set");
    const c = build(dir, out, { OIE_TRUST_SHA256: "0".repeat(64) }); expect(c.status).toBe(6); expect(c.stderr).toContain("does not match the pinned value");
    expect(fs.existsSync(out)).toBe(false);
  }, 240_000);

  it("R3-15: a second release build into the same output is refused while the first holds the lock, and deletes nothing", () => {
    const out = path.join(tmp("oie-out-"), "release"); fs.writeFileSync(out + ".lock", "12345");
    fs.mkdirSync(out); fs.writeFileSync(path.join(out, "marker.txt"), "SYNTHETIC MARKER");
    const r = build(registry("some"), out);
    expect(r.status).toBe(7);
    expect(r.stderr).toContain("another build holds");
    expect(fs.readFileSync(path.join(out, "marker.txt"), "utf8")).toBe("SYNTHETIC MARKER");
    expect(fs.readFileSync(out + ".lock", "utf8")).toBe("12345");
  }, 120_000);

  // R4-09: fault injection. Each case runs a full release build of a synthetic approved registry and stops it at one
  // point, then looks at what is left: the output, the staging folder and the lock.
  const left = (out: string) => ({ final: fs.existsSync(out), lock: fs.existsSync(out + ".lock"), staging: fs.readdirSync(path.dirname(out)).filter((n) => n.includes(".staging-")).length });
  it("R4-09: a failure before promotion, or between the rename and the promoted mark, leaves no release, no staging and no lock", () => {
    const dir = registry("all");
    for (const point of ["after-lock", "before-promote", "after-rename"]) {
      const out = path.join(tmp("oie-fault-"), "release");
      fs.mkdirSync(out); fs.writeFileSync(path.join(out, "old.html"), "stale");
      const r = build(dir, out, { OIE_BUILD_FAULT: point });
      expect(r.status, point + r.stderr).toBe(1);
      expect(r.stderr).toContain(`injected fault at ${point}`);
      expect(left(out), point).toEqual({ final: false, lock: false, staging: 0 });
    }
  }, 600_000);

  it("R4-09: a failure after promotion keeps the promoted release whole and releases the lock", () => {
    const dir = registry("all");
    const good = path.join(tmp("oie-fault-"), "release");
    expect(build(dir, good).status).toBe(0);
    const wantFiles = Object.keys(JSON.parse(fs.readFileSync(path.join(good, "release-manifest.json"), "utf8")).files).sort();
    for (const point of ["after-promote", "after-unlock"]) {
      const out = path.join(tmp("oie-fault-"), "release");
      const r = build(dir, out, { OIE_BUILD_FAULT: point });
      expect(r.status, point + r.stderr).toBe(1);
      expect(left(out), point).toEqual({ final: true, lock: false, staging: 0 });
      const m = JSON.parse(fs.readFileSync(path.join(out, "release-manifest.json"), "utf8"));
      expect(Object.keys(m.files).sort(), point).toEqual(wantFiles);
      // Every file the manifest lists is there, whole.
      for (const [f, h] of Object.entries(m.files)) expect(bytesHash(path.join(out, f)), `${point} ${f}`).toBe(h);
      expect(m.trust_epoch).toBe(1);
    }
  }, 600_000);

  it("R4-09: a hard kill before promotion leaves a staging folder and a lock, which block the next build and are never a release", () => {
    const out = path.join(tmp("oie-fault-"), "release");
    const r = build(registry("all"), out, { OIE_BUILD_FAULT: "before-promote", OIE_BUILD_FAULT_KILL: "1" });
    expect(r.status === null || r.status !== 0).toBe(true);
    expect(left(out)).toEqual({ final: false, lock: true, staging: 1 });
    // The stale staging folder has no deploy manifest and no signed intent: the release verifier refuses it.
    const staging = path.join(path.dirname(out), fs.readdirSync(path.dirname(out)).find((n) => n.includes(".staging-"))!);
    expect(fs.existsSync(path.join(staging, "release-manifest.json"))).toBe(true);
    const again = build(registry("all"), out);
    expect(again.status).toBe(7);
  }, 600_000);

  it("R4-03: a trust root older than the epoch floor approves nothing", () => {
    const out = path.join(tmp("oie-out-"), "release");
    const r = build(registry("all"), out, { OIE_TRUST_EPOCH_FLOOR: "2" });
    expect(r.status).toBe(6);
    expect(r.stderr).toContain("older than the newest accepted (2)");
    expect(fs.existsSync(out)).toBe(false);
  }, 240_000);

  it("refuses to write the site over the repository or a folder containing it", () => {
    const r = spawnSync(process.execPath, ["tools/build.mjs", "--target", "release", "--out", ".."], { cwd: UNI, encoding: "utf8" });
    expect(r.status).toBe(1); expect(r.stderr).toContain("refusing to write the site");
  }, 60_000);

  it("AI release (founder's decision of 10 December 2026): AI-released courses build with no trust root, recorded apart from the registry", () => {
    const out = path.join(tmp("oie-out-"), "release");
    const r = build(tmp("oie-empty-"), out, { OIE_AI_RELEASES: "on", OIE_TRUST_SHA256: "" });
    expect(r.status, r.stderr).toBe(0);
    const m = JSON.parse(fs.readFileSync(path.join(out, "release-manifest.json"), "utf8"));
    expect(m.trust_sha256).toBeNull();
    expect(m.ai_release.human_review).toBe("none");
    expect(m.units.length).toBeGreaterThan(0);
    expect(m.units.every((u: string) => m.ai_release.units.includes(u))).toBe(true);
    for (const c of m.ai_release.courses) { if (c.ai_review === "none") expect(c.released_by).toBe("founder"); else expect(c.signed_off_by).toMatch(/\bAI\b/); expect(c.human_review).toBe("none"); }
    // A released lesson page says how it was reviewed.
    const [code, id] = m.units.find((u: string) => u.includes("/")).split("/");
    expect(fs.readFileSync(path.join(out, "en", "courses", code, id, "index.html"), "utf8")).toContain("without human review");
  }, 240_000);

  it("with nothing approved, refuses and leaves no folder", () => {
    const out = path.join(tmp("oie-out-"), "release");
    const r = build(tmp("oie-empty-"), out);
    expect(r.status).toBe(2);
    expect(fs.existsSync(out)).toBe(false);
    expect(fs.existsSync(out + ".staging")).toBe(false);
  }, 120_000);

  it("a malformed registry removes an earlier release instead of leaving it", () => {
    const out = path.join(tmp("oie-out-"), "release");
    fs.mkdirSync(out); fs.writeFileSync(path.join(out, "old.html"), "stale");
    const dir = registry("some"); fs.writeFileSync(path.join(dir, "ISL101", "broken.yaml"), "unit: [\n");
    const r = build(dir, out);
    expect(r.status).toBe(3);
    expect(fs.existsSync(out)).toBe(false);
  }, 120_000);

  it("refuses a course whose lessons are only partly approved", () => {
    const out = path.join(tmp("oie-out-"), "release");
    const r = build(registry("some"), out);
    expect(r.status).toBe(5);
    expect(r.stderr).toContain("ISL101 (46 of 48 lessons not approved)");
    expect(fs.existsSync(out)).toBe(false);
  }, 120_000);

  it("releases a whole approved course, with no unapproved lab, lesson text or search entry, and a manifest", () => {
    const out = path.join(tmp("oie-out-"), "release");
    const r = build(registry("all"), out);
    expect(r.status, r.stderr).toBe(0);
    const files: string[] = []; const walk = (d: string) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else files.push(path.relative(out, p).replace(/\\/g, "/")); } }; walk(out);
    const lessonPages = files.filter((f) => /courses\/[A-Z]{3}\d{3}\/\d\d-\d\d\/index\.html$/.test(f));
    // Every lesson page is built in every interface language (7ebc7e57b2a): 48 approved lessons in each, and none of another course.
    const langs = [...new Set(lessonPages.map((f) => f.split("/")[0]))].sort();
    expect(langs).toEqual(["ar", "en", "es", "fr", "id", "tr", "ur"]);
    for (const l of langs) expect(lessonPages.filter((f) => f.startsWith(`${l}/`))).toHaveLength(48);
    expect(lessonPages.every((f) => /^[a-z]{2}\/courses\/ISL101\//.test(f))).toBe(true);
    expect(files.filter((f) => /labs\/[a-z-]+\/index\.html$/.test(f))).toEqual([]);
    expect(files.some((f) => f === "PREVIEW-NOT-FOR-RELEASE.txt")).toBe(false);
    const search = JSON.parse(fs.readFileSync(path.join(out, "assets/data/search.json"), "utf8")) as { c: string }[];
    expect(new Set(search.map((e) => e.c))).toEqual(new Set(["ISL101"]));
    const all = files.filter((f) => /\.(html|js|json)$/.test(f)).map((f) => fs.readFileSync(path.join(out, f), "utf8")).join("\n");
    expect(all).not.toContain("inheritance-calculator");
    const m = JSON.parse(fs.readFileSync(path.join(out, "release-manifest.json"), "utf8"));
    expect(m.units).toHaveLength(49);
    expect(m.trust_sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(m.registry_sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(Array.isArray(m.lessons_without_canary)).toBe(true);
    expect(fs.readdirSync(path.dirname(out)).filter((n) => n.includes("staging") || n.endsWith(".lock"))).toEqual([]);
    expect(m.canaries_checked).toBeGreaterThan(40);
    expect(Object.keys(m.files).length).toBe(files.length - 1);
  }, 180_000);
});

// The failures the third independent review reproduced (R3-02 to R3-10, R3-17, R3-20), each as a test that failed
// before the fix.
describe("third review: identity, revocation, dates, schema and paths", () => {
  it("R3-02: one key enrolled under several ids is refused", () => {
    const d = tmp("oie-trust-dup-"), f = path.join(d, "trust.yaml");
    fs.writeFileSync(f, stringify(trustDoc(["x-subject", "x-pedagogy", "x-rights"].map((id, i) => ({ ...enrol(A, [["subject"], ["pedagogy"], ["rights"]][i]), id })))));
    const { trust, errors } = loadTrust(f);
    expect(errors.join(" ")).toContain("uses the same key as x-subject");
    expect(trust.reviewers.size).toBe(1);
  });

  it("R3-03: a revoked signature cannot come back in another spelling", () => {
    const f = lessonCopy();
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    const sigs = rec.signatures as Record<string, string>[];
    const t = trustOf(trustFile({ revoked: [{ signature_sha256: signatureDigest(sigs[0]), reason: "test" }] }));
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t })).toContain("signature 1: this signature has been revoked");
    for (const spelling of [sigs[0].signature.replace(/=+$/, ""), sigs[0].signature + "\n", " " + sigs[0].signature, sigs[0].signature.replace(/\+/g, "-").replace(/\//g, "_")]) {
      const alt = { ...rec, signatures: [{ ...sigs[0], signature: spelling }, sigs[1], sigs[2]] };
      expect(approvalProblems(alt, { ...lessonFiles(f), trust: t })).toEqual(expect.arrayContaining(["no valid subject signature"]));
    }
  });

  it("R3-04: an impossible date is refused, in a signature and in an enrolment", () => {
    const d = tmp("oie-trust-date-"), f = path.join(d, "trust.yaml");
    fs.writeFileSync(f, stringify(trustDoc([{ ...enrol(A, ["subject"]), id: "a", valid_until: "2026-02-30" }, { ...enrol(B, ["pedagogy"]), id: "b", valid_from: "2026-12-31", valid_until: "2026-01-01" }])));
    expect(loadTrust(f).errors.filter((e: string) => e.includes("real days, in order"))).toHaveLength(2);
  });

  it("R3-07: the notes are signed; editing them afterwards breaks the signatures", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    rec.notes = "added after signing";
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t }).filter((x: string) => x.includes("does not match"))).toHaveLength(3);
  });

  it("R3-06: a record filed under another unit is refused even if every signature is good", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    expect(approvalProblems(rec, { ...lessonFiles(f), unit: "ISL101/01-02", trust: t })).toContain("the record is for ISL101/01-01, not ISL101/01-02");
  });

  it("R3-09: the trust root has a closed schema; missing policy or scope approves nothing", () => {
    const d = tmp("oie-trust-schema-"), f = path.join(d, "trust.yaml");
    fs.writeFileSync(f, stringify({ schema: 3, epoch: 1, revoked: [], two_subject_reviews: [], reviewers: [{ id: "a", person: "p-a", name: "A", roles: ["subject"], public_key: A.pub, valid_from: "2026-01-01", valid_until: "2026-12-31" }, { id: "b", person: "p-b", name: "B", roles: ["pedagogy"], courses: "ISL101", public_key: B.pub, valid_from: "2026-01-01", valid_until: "2026-12-31" }, { id: "c", person: "p-c", name: "C", roles: ["rights", "owner"], courses: ["*"], public_key: C.pub, valid_from: "2026-01-01", valid_until: "2026-12-31", extra: 1 }], ttl: 3 }));
    const e = loadTrust(f).errors.join("\n");
    for (const m of ["policy must be a whole number", "reviewer a: courses must be a non-empty list", "reviewer b: courses must be a non-empty list", "reviewer c: unknown field extra", "reviewer c: roles must be a list", "trust root: unknown field ttl"]) expect(e).toContain(m);
  });

  it("R3-10: a lab named sensitive by its full id needs two subject reviewers", () => {
    const d = tmp("oie-lab-"), content = path.join(d, "lab.ts"); fs.writeFileSync(content, "export {};\n");
    const t = trustOf(trustFile({ two_subject_reviews: ["lab/inheritance-calculator"] }));
    const one = record("lab/inheritance-calculator", "lab", content, []);
    expect(approvalProblems(one, { unit: "lab/inheritance-calculator", contentFile: content, sourceFiles: [], kind: "lab", today: TODAY, trust: t })).toContain("this unit is sensitive: it needs 2 independent subject reviewers");
    const two = record("lab/inheritance-calculator", "lab", content, [], [[A, "subject"], [D, "subject"], [B, "pedagogy"], [C, "rights"]]);
    expect(approvalProblems(two, { unit: "lab/inheritance-calculator", contentFile: content, sourceFiles: [], kind: "lab", today: TODAY, trust: t })).toEqual([]);
  });

  it.skipIf(process.platform === "win32")("R3-08: a backslash in a file name is not a folder separator", () => {
    const dir = tmp("oie-reg-bs-");
    fs.writeFileSync(path.join(dir, "ISL101\\01-01.yaml"), "unit: ISL101/01-01\n");
    expect(loadApprovals(dir).errors.join(" ")).toContain("a name with a backslash");
    expect(loadApprovals(dir).records.size).toBe(0);
  });

  it("R3-08: a registry folder that is a link is refused", () => {
    const real = tmp("oie-reg-real-"), parent = tmp("oie-reg-link-"), link = path.join(parent, "approvals");
    fs.mkdirSync(path.join(real, "ISL101")); fs.writeFileSync(path.join(real, "ISL101", "01-01.yaml"), "unit: ISL101/01-01\n");
    try { fs.symlinkSync(real, link, "junction"); } catch { return; } // no permission to make links here
    expect(loadApprovals(link).errors).toContain("the registry folder is a link");
    expect(loadApprovals(link).records.size).toBe(0);
  });

  it("R3-08: files that are not .yaml records are refused", () => {
    const dir = tmp("oie-reg-odd-"); fs.mkdirSync(path.join(dir, "ISL101"));
    fs.writeFileSync(path.join(dir, "ISL101", "01-01.yml"), "unit: ISL101/01-01\n");
    expect(loadApprovals(dir).errors.join(" ")).toContain("only .yaml records belong in the registry");
  });

  it("R3-17: the approvals check exits non-zero when a record does not approve its unit", () => {
    const dir = tmp("oie-reg-cli-"); fs.copyFileSync(trustFile(), path.join(dir, "trust.yaml")); fs.mkdirSync(path.join(dir, "ISL101"));
    const rec = record("ISL101", "course", COURSE, []); rec.revision = 2; // breaks every signature
    fs.writeFileSync(path.join(dir, "ISL101", "course.yaml"), stringify(rec));
    const r = spawnSync(process.execPath, ["tools/approvals.mjs", "check", "--approvals", dir], { cwd: UNI, encoding: "utf8", env: { ...process.env, OIE_TRUST_ROOT: "" } });
    expect(r.stdout).toContain("no   ISL101");
    expect(r.stdout).toContain("INVALID");
    expect(r.status).toBe(1);
  }, 60_000);
});

// The failures the fourth independent review reproduced or derived from code (R4-01 to R4-09, R3-06), each as a test
// that failed before the fix. Every key is a throwaway test key; the degenerate keys and signatures are synthetic
// byte strings, never anyone's key.
const node = (args: string[]) => spawnSync(process.execPath, args, { cwd: UNI, encoding: "utf8", env: { ...process.env, OIE_TRUST_ROOT: "", OIE_TRUST_SHA256: "" } });
const spki = (raw: Buffer) => Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), raw]).toString("base64");
const without = (o: Record<string, unknown>, k: string) => { const c = { ...o }; delete c[k]; return c; };
const ED_L = 2n ** 252n + 27742317777372353535851937790883648493n;

describe("fourth review: keys, persons, schema, single read, paths and outputs", () => {
  it("R4-02: a public key that is the identity, of small order or not canonically encoded is refused at enrolment", () => {
    const identity = Buffer.alloc(32); identity[0] = 1;
    const identitySigned = Buffer.from(identity); identitySigned[31] = 0x80;
    const order2 = Buffer.from("ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f", "hex");
    const order4 = Buffer.alloc(32);
    const order8 = Buffer.from("c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac037a", "hex");
    const yIsPPlus1 = Buffer.from("eeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f", "hex"); // the identity again, y not reduced
    for (const raw of [identity, identitySigned, order2, order4, order8, yIsPPlus1]) {
      const { trust, errors } = loadTrust(writeTrust(trustDoc([{ ...enrol(A, ["subject"]), public_key: spki(raw) }])));
      expect(errors.join(" "), raw.toString("hex")).toMatch(/reviewer rev-a: public_key (is a point of small order|is a non-canonical encoding|must be a canonical base64 Ed25519 SPKI key)/);
      expect(trust.reviewers.size).toBe(0);
    }
    expect(loadTrust(writeTrust(trustDoc([{ ...enrol(A, ["subject"]), public_key: spki(identity) }]))).errors.join(" ")).toContain("public_key is a point of small order (such as the identity)");
    const ok = loadTrust(trustFile());
    expect(ok.errors).toEqual([]); expect(ok.trust.reviewers.size).toBe(4);
  });

  it("R4-02: a signature whose S is not below L, or whose R is the identity, is refused", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    const sigs = rec.signatures as Record<string, string>[];
    const b = Buffer.from(sigs[0].signature, "base64");
    let s = 0n; for (let i = 63; i >= 32; i--) s = (s << 8n) | BigInt(b[i]);
    s += ED_L; const plusL = Buffer.from(b); for (let i = 32; i < 64; i++) { plusL[i] = Number(s & 0xffn); s >>= 8n; }
    const alt = { ...rec, signatures: [{ ...sigs[0], signature: plusL.toString("base64") }, sigs[1], sigs[2]] };
    expect(approvalProblems(alt, { ...lessonFiles(f), trust: t })).toContain("signature 1: the signature is not strictly encoded: its S is not below the group order L");
    const degenerate = Buffer.alloc(64); degenerate[0] = 1; // identity R, zero S
    const deg = { ...rec, signatures: [{ ...sigs[0], signature: degenerate.toString("base64") }, sigs[1], sigs[2]] };
    expect(approvalProblems(deg, { ...lessonFiles(f), trust: t })).toContain("signature 1: the signature is not strictly encoded: its R is a point of small order (such as the identity)");
  });

  it("R4-01: one person under three keys and three ids cannot fill subject, pedagogy and rights", () => {
    const f = lessonCopy();
    const t = trustOf(writeTrust(trustDoc([enrol(A, ["subject"], "p-same"), enrol(B, ["pedagogy"], "p-same"), enrol(C, ["rights"], "p-same")])));
    expect(t.reviewers.size).toBe(3);
    expect(approvalProblems(record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles), { ...lessonFiles(f), trust: t })).toContain("one person signed more than once; each role needs a different person");
  });

  it("R4-01: two subject keys of one person do not make the two subject reviews of a sensitive unit", () => {
    const f = lessonCopy();
    const t = trustOf(writeTrust(trustDoc([enrol(A, ["subject"], "p-same"), enrol(B, ["pedagogy"]), enrol(C, ["rights"]), enrol(D, ["subject"], "p-same")], { two_subject_reviews: ["ISL101"] })));
    const p = approvalProblems(record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles, [[A, "subject"], [D, "subject"], [B, "pedagogy"], [C, "rights"]]), { ...lessonFiles(f), trust: t });
    expect(p).toContain("this unit is sensitive: it needs 2 independent subject reviewers");
  });

  it("R4-04: schema, person, name, revoked and two_subject_reviews are required, and a revocation needs a reason", () => {
    const r = enrol(A, ["subject"]), base = trustDoc([r]);
    const cases: [unknown, string][] = [
      [without(base, "schema"), "trust root: schema must be 3"],
      [{ ...base, schema: 1 }, "trust root: schema must be 3"],
      [{ ...base, schema: 2 }, "trust root: schema must be 3 (schema 2 had no epoch)"],
      [without(base, "epoch"), "trust root: epoch is required"],
      [{ ...base, epoch: 0 }, "trust root: epoch is required"],
      [{ ...base, epoch: "2" }, "trust root: epoch is required"],
      [{ ...base, epoch: 1.5 }, "trust root: epoch is required"],
      [without(base, "revoked"), "trust root: revoked is required"],
      [without(base, "two_subject_reviews"), "trust root: two_subject_reviews is required"],
      [{ ...base, revoked: [{ signature_sha256: "a".repeat(64) }] }, "each revocation is { signature_sha256: <64 hex>, reason: <non-empty text> }"],
      [{ ...base, revoked: [{ signature_sha256: "a".repeat(64), reason: "  " }] }, "each revocation is"],
      [trustDoc([without(r, "name")]), "reviewer rev-a: name must be non-empty text"],
      [trustDoc([{ ...r, name: "" }]), "reviewer rev-a: name must be non-empty text"],
      [trustDoc([{ ...r, name: null }]), "reviewer rev-a: name must be non-empty text"],
      [trustDoc([{ ...r, name: ["x"] }]), "reviewer rev-a: name must be non-empty text"],
      [trustDoc([without(r, "person")]), "reviewer rev-a: needs a person reference"],
      [trustDoc([{ ...r, person: "Same Person" }]), "reviewer rev-a: needs a person reference"],
    ];
    for (const [doc, msg] of cases) expect(loadTrust(writeTrust(doc)).errors.join("\n"), msg).toContain(msg);
    expect(loadTrust(writeTrust(base)).errors).toEqual([]);
  });

  it("R4-07: the trust root's digest is the SHA-256 of exactly the bytes that were parsed", () => {
    const f = trustFile(), bytes = fs.readFileSync(f);
    const h = (b: Buffer) => crypto.createHash("sha256").update(b).digest("hex");
    const a = parseTrust(bytes);
    expect(a.errors).toEqual([]); expect(a.trust.digest).toBe(h(bytes)); expect(a.trust.policy).toBe(1);
    const other = Buffer.from(bytes.toString("utf8").replace("policy: 1", "policy: 7"));
    const b = parseTrust(other);
    expect(b.trust.policy).toBe(7); expect(b.trust.digest).toBe(h(other)); expect(b.trust.digest).not.toBe(a.trust.digest);
    expect(loadTrust(f).trust.digest).toBe(bytesHash(f));
  });

  it("R4-06: a registry root or source reached through a linked or junctioned ancestor folder is refused", () => {
    const real = tmp("oie-anc-real-"), parent = tmp("oie-anc-link-"), alias = path.join(parent, "alias");
    fs.mkdirSync(path.join(real, "registry", "ISL101"), { recursive: true });
    const rec = path.join(real, "registry", "ISL101", "course.yaml"); fs.writeFileSync(rec, "unit: ISL101\n");
    try { fs.symlinkSync(real, alias, "junction"); } catch { return; } // no permission to make links here
    expect(loadApprovals(path.join(real, "registry")).errors).toEqual([]);
    const via = loadApprovals(path.join(alias, "registry"));
    expect(via.errors.join(" ")).toContain("the registry folder is reached through a link or junction");
    expect(via.records.size).toBe(0);
    expect(sourceProblems([rec])).toEqual([]);
    expect(sourceProblems([path.join(alias, "registry", "ISL101", "course.yaml")]).join(" ")).toContain("a source is reached through a link or junction");
  });

  it("R4-06: a hard-linked source or registry record is refused", () => {
    const d = tmp("oie-hl-"), src = path.join(d, "source.yaml"), content = path.join(d, "unit.md");
    fs.writeFileSync(src, "a: 1\n"); fs.writeFileSync(content, "text\n");
    const t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", content, [src]);
    const o = { unit: "ISL101/01-01", contentFile: content, sourceFiles: [src], kind: "lesson", today: TODAY, trust: t };
    expect(approvalProblems(rec, o)).toEqual([]);
    fs.linkSync(src, path.join(d, "second-name.yaml"));
    expect(sourceProblems([src]).join(" ")).toContain("a source has more than one name (a hard link)");
    expect(approvalProblems(rec, o).join(" ")).toContain("a hard link");
    const reg = tmp("oie-hl-reg-"); fs.mkdirSync(path.join(reg, "ISL101"));
    const rf = path.join(reg, "ISL101", "course.yaml"); fs.writeFileSync(rf, "unit: ISL101\n");
    expect(loadApprovals(reg).errors).toEqual([]);
    fs.linkSync(rf, path.join(d, "outside.yaml"));
    expect(loadApprovals(reg).errors.join(" ")).toContain("a record may not have more than one name (a hard link)");
  });

  it("R3-06: approvalProblems refuses to judge a record without being told the unit", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    const { unit, ...rest } = lessonFiles(f);
    expect(unit).toBe("ISL101/01-01");
    expect(approvalProblems(rec, { ...rest, trust: t })).toEqual(["no unit given: the caller must say which unit the record is to approve"]);
  });

  it("R4-05: the approvals check ends with EMPTY, READY or INVALID", () => {
    const empty = node(["tools/approvals.mjs", "check", "--approvals", tmp("oie-reg-none-")]);
    expect(empty.stdout).toContain("EMPTY: nothing is approved"); expect(empty.status).toBe(0);
    const dir = tmp("oie-reg-ready-"); fs.copyFileSync(trustFile(), path.join(dir, "trust.yaml")); fs.mkdirSync(path.join(dir, "ISL101"));
    const rec = record("ISL101", "course", COURSE, []);
    fs.writeFileSync(path.join(dir, "ISL101", "course.yaml"), stringify(rec));
    const ready = node(["tools/approvals.mjs", "check", "--approvals", dir]);
    expect(ready.stdout, ready.stdout).toContain("READY: all 1 records approve their units"); expect(ready.status).toBe(0);
    rec.revision = 2; fs.writeFileSync(path.join(dir, "ISL101", "course.yaml"), stringify(rec));
    const invalid = node(["tools/approvals.mjs", "check", "--approvals", dir]);
    expect(invalid.stdout).toContain("INVALID"); expect(invalid.status).toBe(1);
  }, 60_000);

  it("R4-08: an output inside the source tree, or over the registry, is refused before anything is deleted", () => {
    const reg = tmp("oie-reg-out-");
    for (const [target, out] of [["release", "curriculum"], ["release", "approvals"], ["release", "src"], ["release", "tools"], ["release", "dist/../curriculum"], ["release", "../data"], ["preview", "curriculum"], ["preview", "src"]]) {
      const r = node(["tools/build.mjs", "--target", target, "--out", out]);
      expect(r.status, `${target} ${out}`).toBe(1); expect(r.stderr).toContain("refusing to write the site");
    }
    const r = node(["tools/build.mjs", "--target", "release", "--approvals", reg, "--out", reg]);
    expect(r.status).toBe(1); expect(r.stderr).toContain("overlaps the approval registry");
    expect(fs.existsSync(path.join(UNI, "curriculum", "courses", "ISL101", "course.yaml"))).toBe(true);
    expect(fs.existsSync(path.join(UNI, "src", "client", "main.ts"))).toBe(true);
    expect(fs.existsSync(path.join(UNI, "curriculum.lock"))).toBe(false);
  }, 120_000);

  it("R4-08: a preview build into an output another build holds is refused and deletes nothing", () => {
    const out = path.join(tmp("oie-out-"), "site"); fs.mkdirSync(out); fs.writeFileSync(path.join(out, "keep.html"), "x"); fs.writeFileSync(out + ".lock", "12345");
    const r = node(["tools/build.mjs", "--target", "preview", "--out", out]);
    expect(r.status).toBe(7); expect(r.stderr).toContain("another build holds");
    expect(fs.existsSync(path.join(out, "keep.html"))).toBe(true);
  }, 60_000);

  it("R4-06: a trust root in a repository folder whose name starts with two dots is inside the repository", () => {
    const REPO = path.resolve(UNI, "..");
    const out = path.join(tmp("oie-out-"), "release");
    const reg = tmp("oie-reg-dots-"); fs.copyFileSync(trustFile(), path.join(reg, "trust.yaml")); fs.mkdirSync(path.join(reg, "ISL101"));
    fs.writeFileSync(path.join(reg, "ISL101", "course.yaml"), stringify(record("ISL101", "course", COURSE, [])));
    for (const id of fs.readdirSync(path.dirname(LESSON)).filter((n) => n.endsWith(".en.md")).map((n) => n.slice(0, 5))) {
      const f = path.join(path.dirname(LESSON), `${id}.en.md`);
      fs.writeFileSync(path.join(reg, "ISL101", `${id}.yaml`), stringify(record(`ISL101/${id}`, "lesson", f, lessonSources(COURSE, parseLesson(fs.readFileSync(f, "utf8"))))));
    }
    const dots = path.join(REPO, `..cache-oie-test-${process.pid}`), inRepo = path.join(dots, "trust.yaml");
    fs.mkdirSync(dots, { recursive: true }); fs.copyFileSync(path.join(reg, "trust.yaml"), inRepo);
    try {
      const r = spawnSync(process.execPath, ["tools/build.mjs", "--target", "release", "--approvals", reg, "--out", out], { cwd: UNI, encoding: "utf8", env: { ...process.env, OIE_TRUST_ROOT: inRepo, OIE_TRUST_SHA256: bytesHash(inRepo) } });
      expect(r.status, r.stderr).toBe(6); expect(r.stderr).toContain("is inside the repository");
    } finally { fs.rmSync(dots, { recursive: true, force: true }); }
    expect(fs.existsSync(out)).toBe(false);
  }, 180_000);
});

describe("fifth review: typed revocations and points on the curve", () => {
  it("R5-01: a revocation digest given as a list (or any non-string) is refused, never silently ignored", () => {
    const f = lessonCopy();
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    const d = signatureDigest((rec.signatures as Record<string, string>[])[0]);
    const base = trustDoc([enrol(A, ["subject"]), enrol(B, ["pedagogy"]), enrol(C, ["rights"])]);
    for (const bad of [[d], { d }, 7, null, true]) {
      const { trust, errors } = loadTrust(writeTrust({ ...base, revoked: [{ signature_sha256: bad, reason: "fixture" }] }));
      expect(errors.join("\n"), JSON.stringify(bad)).toContain("each revocation is { signature_sha256: <64 hex>, reason: <non-empty text> }");
      expect(trust.revoked.size).toBe(0);
    }
    expect(loadTrust(writeTrust({ ...base, revoked: [{ signature_sha256: d, reason: "a" }, { signature_sha256: d, reason: "b" }] })).errors).toContain("trust root: a signature is revoked twice");
    expect(loadTrust(writeTrust({ ...base, two_subject_reviews: ["ISL101", "ISL101"] })).errors).toContain("trust root: two_subject_reviews names a unit twice");
    // The string form still works: the signature is refused.
    const t = trustOf(writeTrust({ ...base, revoked: [{ signature_sha256: d, reason: "fixture" }] }));
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t })).toContain("signature 1: this signature has been revoked");
  });

  it("R5-02: a key on the curve but outside the prime-order subgroup (mixed order) is refused at enrolment", async () => {
    // @ts-expect-error: a plain module without types
    const { add, decodePoint, encodePoint } = await import("../verifier/ed25519.mjs");
    const raw = Buffer.from(crypto.createPublicKey(A.priv).export({ format: "jwk" }).x as string, "base64url");
    const t8 = decodePoint(Buffer.from("c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac037a", "hex"));
    const mixed = Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), encodePoint(add(decodePoint(raw), t8))]).toString("base64");
    const e = loadTrust(writeTrust(trustDoc([{ ...enrol(A, ["subject"]), public_key: mixed }]))).errors.join(" | ");
    expect(e).toContain("mixed order");
  });

  it("R5-02: a canonical encoding that names no point of the curve (y = 2) is refused at enrolment", () => {
    const y2 = Buffer.alloc(32); y2[0] = 2;
    const { trust, errors } = loadTrust(writeTrust(trustDoc([{ ...enrol(A, ["subject"]), public_key: spki(y2) }])));
    expect(errors.join(" ")).toContain("reviewer rev-a: public_key is not a point of the curve (no x exists for its y)");
    expect(trust.reviewers.size).toBe(0);
    // A real key of each enrolled fixture still passes.
    expect(loadTrust(trustFile()).errors).toEqual([]);
  });

  it("R5-02: a signature whose R names no point of the curve is refused before verification", () => {
    const f = lessonCopy(), t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", f, lessonFiles(f).sourceFiles);
    const sigs = rec.signatures as Record<string, string>[];
    const b = Buffer.from(sigs[0].signature, "base64"); b.fill(0, 0, 32); b[0] = 2;
    const alt = { ...rec, signatures: [{ ...sigs[0], signature: b.toString("base64") }, sigs[1], sigs[2]] };
    expect(approvalProblems(alt, { ...lessonFiles(f), trust: t })).toContain("signature 1: the signature is not strictly encoded: its R is not a point of the curve (no x exists for its y)");
  });
});
