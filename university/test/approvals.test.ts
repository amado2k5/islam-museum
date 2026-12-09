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
import { approvalProblems, bytesHash, envelope, fileHash, lessonSources, loadApprovals, loadTrust, signatureDigest, sourcesHash } from "../tools/lib/approvals.mjs";
// @ts-expect-error: a plain module of the build tools, without types
import { parseLesson } from "../tools/lib/lesson.mjs";

const UNI = path.resolve(__dirname, "..");
const COURSE = path.join(UNI, "curriculum", "courses", "ISL101", "course.yaml");
const LESSON = path.join(UNI, "curriculum", "courses", "ISL101", "lessons", "01-01.en.md");
const TODAY = "2026-12-09";
const temps: string[] = [];
const tmp = (p: string) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), p)); temps.push(d); return d; };
afterAll(() => { for (const d of temps) fs.rmSync(d, { recursive: true, force: true }); });

type Key = { id: string; priv: crypto.KeyObject; pub: string };
const key = (id: string): Key => { const k = crypto.generateKeyPairSync("ed25519"); return { id, priv: k.privateKey, pub: k.publicKey.export({ type: "spki", format: "der" }).toString("base64") }; };
const A = key("rev-a"), B = key("rev-b"), C = key("rev-c"), D = key("rev-d"), X = key("not-enrolled");

/** A trust root file enrolling A (subject), B (pedagogy), C (rights) and D (subject), for 2026. */
function trustFile(extra: Record<string, unknown> = {}) {
  const d = tmp("oie-trust-");
  const f = path.join(d, "trust.yaml");
  const r = (k: Key, roles: string[]) => ({ id: k.id, name: `Test ${k.id}`, roles, courses: ["*"], public_key: k.pub, valid_from: "2026-01-01", valid_until: "2026-12-31" });
  fs.writeFileSync(f, stringify({ policy: 1, reviewers: [r(A, ["subject"]), r(B, ["pedagogy"]), r(C, ["rights"]), r(D, ["subject"])], ...extra }));
  return f;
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
const lessonFiles = (f: string) => ({ contentFile: f, sourceFiles: lessonSources(COURSE, parseLesson(fs.readFileSync(f, "utf8"))), kind: "lesson", today: TODAY });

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
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t })).toContain("one reviewer signed more than once; each role needs a different person");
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
    fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/status: draft/, "status: approved"));
    expect(approvalProblems(rec, { ...lessonFiles(f), trust: t })).toContain("the text has changed since it was approved");
  });

  it("AUTH-06, AUTH-08: a changed or missing source voids the approval (real files, not a faked hash)", () => {
    const d = tmp("oie-src-"), content = path.join(d, "unit.md"), src = path.join(d, "source.yaml");
    fs.writeFileSync(content, "text\n"); fs.writeFileSync(src, "a: 1\n");
    const t = trustOf(trustFile());
    const rec = record("ISL101/01-01", "lesson", content, [src]);
    const o = { contentFile: content, sourceFiles: [src], kind: "lesson", today: TODAY, trust: t };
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
  const build = (approvals: string, out: string, env: Record<string, string> = {}) => { const t = path.join(approvals, "trust.yaml"); return spawnSync(process.execPath, ["tools/build.mjs", "--target", "release", "--approvals", approvals, "--out", out], { cwd: UNI, encoding: "utf8", env: { ...process.env, OIE_TRUST_ROOT: "", OIE_TRUST_SHA256: fs.existsSync(t) ? bytesHash(t) : "", ...env } }); };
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

  it("R3-15: a second release build into the same output is refused while the first holds the lock", () => {
    const out = path.join(tmp("oie-out-"), "release"); fs.writeFileSync(out + ".lock", "12345");
    const r = build(registry("some"), out);
    expect(r.status).toBe(7);
    expect(r.stderr).toContain("another release build holds");
  }, 120_000);

  it("refuses to write the site over the repository or a folder containing it", () => {
    const r = spawnSync(process.execPath, ["tools/build.mjs", "--target", "release", "--out", ".."], { cwd: UNI, encoding: "utf8" });
    expect(r.status).toBe(1); expect(r.stderr).toContain("refusing to write the site");
  }, 60_000);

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
    expect(lessonPages).toHaveLength(48);
    expect(lessonPages.every((f) => f.startsWith("en/courses/ISL101/"))).toBe(true);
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
    fs.writeFileSync(f, stringify({ policy: 1, reviewers: ["x-subject", "x-pedagogy", "x-rights"].map((id, i) => ({ id, roles: [["subject"], ["pedagogy"], ["rights"]][i], courses: ["*"], public_key: A.pub, valid_from: "2026-01-01", valid_until: "2026-12-31" })) }));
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
    fs.writeFileSync(f, stringify({ policy: 1, reviewers: [{ id: "a", roles: ["subject"], courses: ["*"], public_key: A.pub, valid_from: "2026-01-01", valid_until: "2026-02-30" }, { id: "b", roles: ["pedagogy"], courses: ["*"], public_key: B.pub, valid_from: "2026-12-31", valid_until: "2026-01-01" }] }));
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
    fs.writeFileSync(f, stringify({ reviewers: [{ id: "a", roles: ["subject"], public_key: A.pub, valid_from: "2026-01-01", valid_until: "2026-12-31" }, { id: "b", roles: ["pedagogy"], courses: "ISL101", public_key: B.pub, valid_from: "2026-01-01", valid_until: "2026-12-31" }, { id: "c", roles: ["rights", "owner"], courses: ["*"], public_key: C.pub, valid_from: "2026-01-01", valid_until: "2026-12-31", extra: 1 }], epoch: 3 }));
    const e = loadTrust(f).errors.join("\n");
    for (const m of ["policy must be a whole number", "reviewer a: courses must be a non-empty list", "reviewer b: courses must be a non-empty list", "reviewer c: unknown field extra", "reviewer c: roles must be a list", "trust root: unknown field epoch"]) expect(e).toContain(m);
  });

  it("R3-10: a lab named sensitive by its full id needs two subject reviewers", () => {
    const d = tmp("oie-lab-"), content = path.join(d, "lab.ts"); fs.writeFileSync(content, "export {};\n");
    const t = trustOf(trustFile({ two_subject_reviews: ["lab/inheritance-calculator"] }));
    const one = record("lab/inheritance-calculator", "lab", content, []);
    expect(approvalProblems(one, { contentFile: content, sourceFiles: [], kind: "lab", today: TODAY, trust: t })).toContain("this unit is sensitive: it needs 2 independent subject reviewers");
    const two = record("lab/inheritance-calculator", "lab", content, [], [[A, "subject"], [D, "subject"], [B, "pedagogy"], [C, "rights"]]);
    expect(approvalProblems(two, { contentFile: content, sourceFiles: [], kind: "lab", today: TODAY, trust: t })).toEqual([]);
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
    expect(r.status).toBe(1);
  }, 60_000);
});
