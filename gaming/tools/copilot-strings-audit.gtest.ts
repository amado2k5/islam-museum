import { describe, expect, it } from "vitest";
import { auditStrings, placeholders, trimEdgeWhitespace, wrapArabicParentheses } from "./copilot-strings-audit";

describe("Copilot game string audit", () => {
  it("keeps placeholder mismatches at zero", () => {
    expect(placeholders("Round {n} of {total}")).toEqual(["n", "total"]);
    const { findings } = auditStrings();
    expect(findings.filter((finding) => finding.kind === "placeholder")).toEqual([]);
  });

  it("keeps Arabic/Urdu parentheses and edge whitespace at zero", () => {
    const { findings } = auditStrings();
    expect(findings.filter((finding) => ["parentheses", "whitespace"].includes(finding.kind))).toEqual([]);
  });

  it("isolates every parenthesis in Arabic or Urdu text", () => {
    expect(wrapArabicParentheses("اختر (نعم)")).toBe("اختر ⁦(نعم)⁩");
    expect(wrapArabicParentheses("اردو (متن)")).toBe("اردو ⁦(متن)⁩");
  });

  it("trims edge whitespace and doubled punctuation", () => {
    expect(trimEdgeWhitespace("  hello   world!!  ")).toBe("hello world!");
  });
});
