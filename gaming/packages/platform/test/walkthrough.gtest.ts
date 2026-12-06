// The walkthrough film each game links to: the player's language where a film exists in it, English otherwise, none
// for a game without a film, and the Arabic parenthesis isolated.
import { describe, expect, it } from "vitest";
import { WALKTHROUGHS, walkthrough } from "../src/walkthrough";

describe("walkthrough", () => {
  it("links the Arabic film in Arabic and the English film in every other language", () => {
    expect(walkthrough("hudhud", "ar")?.url).toBe(WALKTHROUGHS.hudhud!.ar);
    for (const l of ["en", "ur", "fr", "es", "tr", "id"]) expect(walkthrough("hudhud", l)?.url).toBe(WALKTHROUGHS.hudhud!.en);
  });
  it("falls back to the English film and says so", () => {
    const w = walkthrough("kalima", "ar")!;
    expect(w.url).toBe(WALKTHROUGHS.kalima!.en);
    expect(w.label).toContain("⁦(بالإنجليزية)⁩");
    expect(walkthrough("kalima", "en")!.label).not.toContain("(");
  });
  it("shows nothing for a game with no film", () => {
    expect(walkthrough("atlas", "en")).toBeNull();
    expect(walkthrough("atlas", "ar")).toBeNull();
  });
  it("links the Golden Age's English film on every page, the Arabic page included, as it has no Arabic film", () => {
    expect(walkthrough("golden-age", "en")!.url).toContain("AQ_BdvEnzvU");
    expect(walkthrough("golden-age", "ar")!.url).toContain("AQ_BdvEnzvU");
    expect(walkthrough("golden-age", "ar")!.label).toContain("⁦(بالإنجليزية)⁩");
  });
  it("links only to the museum's YouTube films", () => {
    for (const films of Object.values(WALKTHROUGHS)) for (const url of Object.values(films)) expect(url).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/);
  });
});
