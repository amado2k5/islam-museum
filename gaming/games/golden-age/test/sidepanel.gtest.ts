// The side panel can be folded away and brought back, and the choice is kept (the DOM is checked in a page, see
// golden-age.gtest.ts for how the game's pages are opened in tests).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];

const here = (p: string) => new URL(p, import.meta.url);
describe("the side panel's fold", () => {
  it("has its two labels in every language", () => {
    for (const l of LANGS) {
      const d = JSON.parse(readFileSync(here(`../i18n/${l}.json`), "utf8")) as Record<string, string>;
      expect(d.side_hide, `${l} side_hide`).toBeTruthy();
      expect(d.side_show, `${l} side_show`).toBeTruthy();
      expect(d.side_hide).not.toBe(d.side_show);
    }
  });
  it("is wired: a hide button in the panel, a show button beside it, kept on the device", () => {
    const app = readFileSync(here("../src/ui/app.ts"), "utf8");
    expect(app).toContain('id: "side-hide"');
    expect(app).toContain('id: "side-show"');
    expect(app).toContain("SIDE_KEY");
    const css = readFileSync(here("../src/ui/golden-age.css"), "utf8");
    expect(css).toContain(".side[hidden]");
  });
});
