import { describe, expect, it } from "vitest";
import { SCENE_DEPTH_IDS, sceneDepthFits } from "../site/src/lib/museum-scene-depth";

describe("native museum scene-depth eligibility", () => {
  it("allows the measured entrance and discovery without adding scroll space", () => {
    expect(sceneDepthFits(1280, 720, 112, 556, 52)).toBe(true);
    expect(sceneDepthFits(1280, 720, 112, 524, 52)).toBe(true);
    expect(sceneDepthFits(1440, 900, 112, 736, 52)).toBe(true);
  });
  it("falls back for narrow/short viewports and text that outgrows real available space", () => {
    expect(sceneDepthFits(1100, 900, 112, 500, 52)).toBe(false);
    expect(sceneDepthFits(1440, 649, 112, 400, 52)).toBe(false);
    expect(sceneDepthFits(1280, 720, 112, 559, 52)).toBe(false);
    expect(sceneDepthFits(1280, 720, 160, 524, 52)).toBe(false);
    expect(sceneDepthFits(320, 203, 112, 100, 52)).toBe(false);
  });
  it("rejects missing, negative or nonfinite geometry", () => {
    for (const body of [0, -1, NaN, Infinity]) expect(sceneDepthFits(1440, 900, 112, body, 52)).toBe(false);
    expect(sceneDepthFits(1440, 900, -1, 500, 52)).toBe(false);
    expect(sceneDepthFits(1440, 900, 112, 500, -1)).toBe(false);
  });
  it("opts in only the five reviewed presentation chapters, leaving engines static", () => {
    expect(SCENE_DEPTH_IDS).toEqual(["museum-entrance", "museum-discovery", "museum-today", "museum-world", "museum-art"]);
    for (const id of ["museum-time-browser", "museum-tour", "museum-calendar", "museum-explorers-1", "museum-learning", "museum-wings"])
      expect(SCENE_DEPTH_IDS).not.toContain(id);
  });
});
