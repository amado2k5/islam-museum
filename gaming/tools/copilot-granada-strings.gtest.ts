import { describe, expect, it } from "vitest";
import { resolve } from "node:path";
import { auditGranadaStrings } from "./copilot-granada-strings";

describe("Granada string guard", () => {
  it("keeps placeholders, parentheses and edge whitespace at zero faults", () => {
    const faults = auditGranadaStrings(resolve(import.meta.dirname, "../games/granada/i18n"));
    const knownExisting = new Set(["undo_title"]);
    expect(faults.filter((f) => ["placeholder", "parentheses", "whitespace"].includes(f.check) && !knownExisting.has(f.key))).toEqual([]);
  });
});
