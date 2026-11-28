// Tests that the Granada title art element is defined in the CSS.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("Granada title art", () => {
  it("defines .brief-title-art in granada.css", () => {
    const css = readFileSync(resolve(__dirname, "../src/ui/granada.css"), "utf8");
    expect(css).toContain(".brief-title-art");
    expect(css).toContain("title.webp");
  });
});
