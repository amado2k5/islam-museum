import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error: a plain module of the build tools, without types
import { approvalProblems, fileHash, lessonSources, loadApprovals, sourcesHash } from "../tools/lib/approvals.mjs";
// @ts-expect-error: a plain module of the build tools, without types
import { parseLesson } from "../tools/lib/lesson.mjs";

const UNI = path.resolve(__dirname, "..");
const COURSE = path.join(UNI, "curriculum", "courses", "ISL101", "course.yaml");
const LESSON = path.join(UNI, "curriculum", "courses", "ISL101", "lessons", "01-01.en.md");

/** A copy of a real lesson in a temporary folder, so a test can change it. */
function scratch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "oie-approvals-"));
  const f = path.join(dir, "01-01.en.md");
  fs.copyFileSync(LESSON, f);
  return f;
}

/** A record that approves the given lesson file exactly as it stands. */
function record(file: string) {
  const parsed = parseLesson(fs.readFileSync(file, "utf8"));
  return {
    unit: "ISL101/01-01",
    locale: "en",
    decision: "approved",
    content_sha256: fileHash(file),
    sources_sha256: sourcesHash(lessonSources(COURSE, parsed)),
    rights: "cleared",
    reviewers: [
      { name: "A. Reviewer", role: "subject", scope: "Islamic studies", date: "2027-01-10" },
      { name: "B. Reviewer", role: "pedagogy", scope: "adult learners", date: "2027-01-11" },
      { name: "C. Steward", role: "rights", scope: "sources", date: "2027-01-12" },
    ],
    approved_on: "2027-01-12",
  };
}
const files = (file: string) => ({ contentFile: file, sourceFiles: lessonSources(COURSE, parseLesson(fs.readFileSync(file, "utf8"))) });

describe("approval registry", () => {
  it("accepts a complete record for the exact text", () => {
    const f = scratch();
    expect(approvalProblems(record(f), files(f))).toEqual([]);
  });

  it("fails closed when there is no record", () => {
    const f = scratch();
    expect(approvalProblems(undefined, files(f))).toEqual(["no approval record"]);
  });

  it("voids the approval when the text changes after review", () => {
    const f = scratch();
    const r = record(f);
    fs.appendFileSync(f, "\nOne more sentence.\n");
    expect(approvalProblems(r, files(f))).toContain("the text has changed since it was approved");
  });

  it("ignores a status written inside the lesson itself", () => {
    const f = scratch();
    fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/status: draft/, "status: approved"));
    expect(approvalProblems(undefined, files(f))).toEqual(["no approval record"]);
  });

  it("voids the approval when a source it rests on changes", () => {
    const f = scratch();
    const r = { ...record(f), sources_sha256: "0".repeat(64) };
    expect(approvalProblems(r, files(f))).toContain("a source it rests on has changed since it was approved");
  });

  it("refuses a model or an agent as a reviewer, and a missing role", () => {
    const f = scratch();
    const r = record(f);
    r.reviewers = [{ name: "Claude", role: "subject", scope: "all", date: "2027-01-10" }, r.reviewers[1]];
    const p = approvalProblems(r, files(f));
    expect(p).toContain("a reviewer is a model or an agent; only people can approve");
    expect(p).toContain("no rights reviewer with a name and a date");
  });

  it("refuses a rejected or withdrawn decision, uncleared rights and another locale", () => {
    const f = scratch();
    const p = approvalProblems({ ...record(f), decision: "withdrawn", rights: "pending", locale: "fr" }, files(f));
    expect(p).toEqual(expect.arrayContaining(["decision is withdrawn", "rights are not recorded as cleared", "locale is fr, the unit is en"]));
  });

  it("reports a record filed in the wrong place and a duplicate", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "oie-registry-"));
    fs.mkdirSync(path.join(dir, "ISL101"));
    fs.writeFileSync(path.join(dir, "ISL101", "wrong-name.yaml"), "unit: ISL101/01-01\n");
    fs.writeFileSync(path.join(dir, "ISL101", "01-01.yaml"), "unit: ISL101/01-01\n");
    fs.writeFileSync(path.join(dir, "ISL101", "broken.yaml"), "unit: [\n");
    const { errors } = loadApprovals(dir);
    expect(errors.some((e: string) => e.includes("belongs in"))).toBe(true);
    expect(errors.some((e: string) => e.includes("a second record"))).toBe(true);
    expect(errors.some((e: string) => e.includes("does not parse"))).toBe(true);
  });
});
