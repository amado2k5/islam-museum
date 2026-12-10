// The review state in a unit's own file (tools/lib/release.mjs): draft, or released after the AI review with no
// human review. A released record must say exactly that, and can never claim a human review.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
// @ts-ignore: plain ES module
import { checkReview, checkCourseRelease } from "../tools/lib/release.mjs";

const errs = (review: unknown, code = "ABC101") => { const out: string[] = []; checkReview(review, (m: string) => out.push(m), { code }); return out; };
const released = {
  status: "released", authored_by: "AI draft (Claude), 2026-12-01", ai_review: { by: "ChatGPT", date: "2026-12-10" },
  revised_by: "Claude (AI)", released: "2026-12-10", human_review: "none", scope: "en", log: "reviews/ABC101/review-log.json",
};

describe("review state", () => {
  it("accepts a draft and a complete released record", () => {
    expect(errs({ status: "draft", authored_by: "AI draft (Claude), 2026-12-01" })).toEqual([]);
    expect(errs(released)).toEqual([]);
  });
  it("refuses an unknown state and a missing author", () => {
    expect(errs({ status: "approved", authored_by: "x" }).join()).toMatch(/must be one of/);
    expect(errs({ status: "draft" }).join()).toMatch(/authored_by/);
  });
  it("refuses any claim of a human review", () => {
    expect(errs({ ...released, human_review: "scholar" }).join()).toMatch(/human_review must be "none"/);
    expect(errs({ ...released, revised_by: "Claude (AI), reviewed by Dr X" }).join()).toMatch(/must not claim a human/);
    expect(errs({ ...released, note: "approved by the board" }).join()).toMatch(/must not claim a human/);
  });
  it("requires the AI reviewer, real dates, the English scope and the course's log", () => {
    expect(errs({ ...released, ai_review: { by: "someone", date: "2026-12-10" } }).join()).toMatch(/ChatGPT/);
    expect(errs({ ...released, released: "2026-02-30" }).join()).toMatch(/released must be a date/);
    expect(errs({ ...released, released: "2026-12-09" }).join()).toMatch(/before the AI review/);
    expect(errs({ ...released, scope: "all" }).join()).toMatch(/English text only/);
    expect(errs({ ...released, revised_by: "Claude" }).join()).toMatch(/revised_by/);
    expect(errs(released, "XYZ101").join()).toMatch(/reviews\/XYZ101/);
  });
  it("releases a course whole: every English lesson or none", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rel-"));
    const fm = (s: string) => `---\ncourse: ABC101\nreview: { status: ${s}, authored_by: "x" }\n---\n`;
    fs.writeFileSync(path.join(dir, "01-01.en.md"), fm("released"));
    fs.writeFileSync(path.join(dir, "01-02.en.md"), fm("draft"));
    fs.writeFileSync(path.join(dir, "01-02.ar.md"), fm("draft"));
    expect(checkCourseRelease("ABC101", { status: "released" }, dir).join()).toMatch(/1 English lesson/);
    expect(checkCourseRelease("ABC101", { status: "draft" }, dir).join()).toMatch(/say released: 01-01/);
    fs.writeFileSync(path.join(dir, "01-02.en.md"), fm("released"));
    expect(checkCourseRelease("ABC101", { status: "released" }, dir)).toEqual([]);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
