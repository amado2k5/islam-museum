import { describe, expect, it } from "vitest";
import { artOutputs } from "./copilot-granada-art-outputs";
import { inventory } from "./copilot-art-status";
import { NS_CURSORS, NS_FRAMES } from "../games/granada/src/ui/ns-art";

describe("Granada art output contract", () => {
  it("matches every existing GR-H cursor and frame path used by the game", () => {
    const files = inventory.groups.find(g => g.id === "GR-H")!.files;
    const outputs = files.flatMap(f => artOutputs(f.path, 128, 128));
    expect(outputs.filter(f => f.png).map(f => f.path).sort()).toEqual([...NS_CURSORS].sort());
    expect(outputs.filter(f => f.path.startsWith("ui/frames/")).map(f => f.path).sort()).toEqual([...NS_FRAMES].sort());
    expect(outputs.filter(f => f.png).every(f => f.width === 32 && f.height === 32)).toBe(true);
    expect(artOutputs("granada/ui/frames/panel-header-band-2172x240.png", 2172, 240)[0]).toMatchObject({ width: 2172, height: 240 });
    expect(artOutputs("granada/ui/crest/palace-on-hill-1024x1024.png", 1024, 1024)[0]).toMatchObject({ width: 256, path: "ui/crest/palace-on-hill-1024x1024-256.webp" });
    expect(artOutputs("granada/ui/placement/allowed-1024x1024.png", 1024, 1024)[0]).toMatchObject({ width: 512 });
  });
  it("handles plural brief folders and never overwrites the two event or map resolutions", () => {
    expect(artOutputs("granada/chains/olive-oil-1-grove-768x512.png", 768, 512)[0]).toMatchObject({ width: 384, height: 256 });
    expect(artOutputs("granada/fields/wheat-ripe-768x768.png", 768, 768)[0]).toMatchObject({ width: 384, height: 384 });
    for (const path of ["granada/events/harvest-festival-1536x864.png", "granada/map/kingdom-map-3072x2048.png"]) {
      const outputs = artOutputs(path, 3072, 2048);
      expect(outputs).toHaveLength(2);
      expect(new Set(outputs.map(f => f.path)).size).toBe(2);
    }
    expect(artOutputs("granada/map/parchment-panel-tile-1024.png", 1024, 1024)).toHaveLength(1);
    expect(artOutputs("granada/reference/pine-tree-1672x941.png", 1672, 941)).toEqual([]);
    expect(() => artOutputs("granada/../../escape.png", 1, 1)).toThrow("Unsafe art path");
  });
});
