// Granada's painted title picture is shown in the game's own brief, never by the shared device gate, and only once the
// file has loaded (so a host without the media keeps the brief as it was).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (p: string) => readFileSync(resolve(__dirname, p), "utf8");

describe("Granada title art", () => {
  it("is drawn by the game's brief, from the models' media base, after it loads", () => {
    const app = read("../src/ui/app.ts");
    expect(app).toContain("granada/title.webp");
    expect(app).toMatch(/titleArt\(\),\s*\n\s*h\("p", \{ class: "kicker" \}/);
    expect(app).toContain("art.hidden = true;");
    expect(app).toMatch(/img\.onload = \(\) => \{.*art\.hidden = false; \};/);
    expect(read("../src/ui/granada.css")).toContain(".brief-title-art");
  });
  it("is not in the shared device gate, which every game uses", () => {
    expect(read("../../../packages/platform/src/gate.ts")).not.toMatch(/granada|gr-title/i);
    expect(read("../../../packages/platform/src/gate.css")).not.toContain("gr-title");
  });
});
