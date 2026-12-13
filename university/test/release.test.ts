// The review state in a unit's own file (tools/lib/release.mjs): draft, or released after the AI review with no
// human review. A released record must say exactly that, and can never claim a human review.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
// @ts-ignore: plain ES module
import { checkReview, checkCourseRelease, applyAiReleases } from "../tools/lib/release.mjs";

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
  it("accepts a founder release without the AI review only when it says so and claims no review", () => {
    const bare = { status: "released", authored_by: "AI draft (Claude), 2026-12-01", ai_review: "none", released: "2026-12-13", released_by: "founder", human_review: "none", scope: "en" };
    expect(errs(bare)).toEqual([]);
    expect(errs({ ...bare, released_by: "Claude" }).join()).toMatch(/founder/);
    expect(errs({ ...bare, revised_by: "Claude (AI)" }).join()).toMatch(/neither/);
    const course = { code: "ABC101", spec: { review: bare }, hasSpec: true, lessons: [{ id: "01-01", written: true, parsed: { meta: { review: { status: "released" } } } }] };
    const out = applyAiReleases({ courses: new Map([["ABC101", course]]) });
    expect(out.problems).toEqual([]);
    expect((course as any).aiRelease).toMatchObject({ ai_review: "none", released_by: "founder", human_review: "none" });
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

  it("accepts and propagates the actual AI sign-off", () => {
    const uni = fs.mkdtempSync(path.join(os.tmpdir(), "airel-"));
    fs.mkdirSync(path.join(uni, "reviews", "ABC101"), { recursive: true });
    fs.writeFileSync(path.join(uni, "reviews", "ABC101", "review-log.json"), JSON.stringify({
      course: "ABC101",
      sign_off: { signed_off_by: "Devin (AI)", release_status: "released", human_review: "none" },
    }));
    const course = {
      code: "ABC101", spec: { review: { ...released, revised_by: "Devin (AI)" } }, hasSpec: true,
      lessons: [{ id: "01-01", written: true, parsed: { meta: { review: { status: "released" } } } }],
    };
    const out = applyAiReleases({ courses: new Map([["ABC101", course]]) }, { uni });
    expect(out.problems).toEqual([]);
    expect((course as any).aiRelease.signed_off_by).toBe("Devin (AI)");
    fs.rmSync(uni, { recursive: true, force: true });
  });
});
