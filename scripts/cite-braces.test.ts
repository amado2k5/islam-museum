import { describe, expect, it } from "vitest";
import { DOUBLED_CITE } from "./validate.js";

describe("citation markers take single braces", () => {
  it("refuses a doubled brace on either side", () => {
    for (const bad of ["text {{cite:source-a p.1}}.", "text {{cite:source-a p.1} more", "text {cite:source-a p.1}} more"]) expect(DOUBLED_CITE.test(bad), bad).toBe(true);
  });
  it("accepts the ordinary marker, alone or side by side", () => {
    expect(DOUBLED_CITE.test("text {cite:source-a p.1} {cite:source-b}{cite:source/c 2/10}.")).toBe(false);
  });
});
