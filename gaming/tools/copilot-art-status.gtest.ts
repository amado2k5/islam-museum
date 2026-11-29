import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { buildArtStatus, inventory, sizeFromName, writeArtStatus, type ImageInfo, type Inventory } from "./copilot-art-status";

const dirs: string[] = [];
const fixture = () => { const dir = mkdtempSync(join(tmpdir(), "art-status-")); dirs.push(dir); return dir; };
afterEach(() => dirs.splice(0).forEach(dir => rmSync(dir, { recursive: true, force: true })));

// A tiny real PNG on disk; inject inspection metrics to exercise boundary cases without
// making the gaming unit suite depend on the optional art workstation's Python/Pillow.
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQ0AAAAASUVORK5CYII=", "base64");
const sha256 = createHash("sha256").update(png).digest("hex");
const info: ImageInfo = { width: 512, height: 768, sha256, transparent: true, corners: [0, 0, 0, 0], bbox: [10, 100, 400, 768], opaqueBbox: [10, 100, 400, 723] };
const spec = (names: string[], transparent = true): Inventory => ({ version: 1, sources: [], notes: [], groups: [
  { id: "fixture", directories: ["."], files: names.map(path => ({ path, transparent, character: "figure" })) },
] });

describe("disk art status", () => {
  it("keeps 918 expectations, including empty groups, all frames, and both Hudhud additions", () => {
    const result = buildArtStatus(fixture());
    expect(result.totals.expected).toBe(918);
    expect(result.totals.present).toBe(0);
    expect(result.groups.map(g => [g.id, g.expected])).toEqual([
      ["GR-A", 55], ["GR-B", 46], ["GR-C", 28], ["GR-D", 13], ["GR-E", 3], ["GR-F", 16],
      ["GR-G", 20], ["GR-H", 75], ["HH-CHAR", 380], ["PEOPLE granada", 132], ["PEOPLE golden-age", 132], ["EM", 18],
    ]);
    expect(new Set(inventory.groups.flatMap(g => g.files.map(f => f.path))).size).toBe(918);
    expect(result.groups.find(g => g.id === "HH-CHAR")!.characters.find(c => c.id === "hudhud")!.expected).toBe(26);
  });

  it("recognizes rectangular and square filename dimensions", () => {
    expect(sizeFromName("face-front-512.png")).toEqual([512, 512]);
    expect(sizeFromName("pose-1024x1536.png")).toEqual([1024, 1536]);
    expect(sizeFromName("walk-1.png")).toEqual([1, 1]);
    expect(sizeFromName("no-size.png")).toBeNull();
  });

  it("uses files without a manifest, preserves missing order, and writes hashes to both reports", () => {
    const dir = fixture();
    writeFileSync(join(dir, "idle-512x768.png"), png);
    const result = buildArtStatus(dir, spec(["idle-512x768.png", "z-512x768.png", "a-512x768.png"]), () => info, new Date("2026-11-30T02:00:00Z"));
    expect(result.date).toBe("2026-11-29");
    expect(result.totals).toEqual({ expected: 3, present: 1, valid: 1, missing: ["z-512x768.png", "a-512x768.png"] });
    const out = writeArtStatus(result, join(dir, "reports"));
    expect(readFileSync(out.md, "utf8")).toContain(sha256);
    expect(JSON.parse(readFileSync(out.json, "utf8")).groups[0].files[0].image.sha256).toBe(sha256);
  });

  it("counts a corrupt or multiply-faulty image once and continues past it", () => {
    const dir = fixture();
    for (const name of ["bad-512x768.png", "opaque-512.png", "blank-512.png"]) writeFileSync(join(dir, name), png);
    const result = buildArtStatus(dir, spec(["bad-512x768.png", "opaque-512.png", "blank-512.png"]), file => {
      if (file.includes("bad-")) throw new Error("corrupt PNG");
      return file.includes("blank-") ? { ...info, width: 512, height: 512, bbox: null }
        : { ...info, width: 16, height: 16, transparent: false, corners: [255, 255, 255, 255] };
    });
    expect(result.totals).toMatchObject({ expected: 3, present: 3, valid: 0 });
    expect(result.groups[0].files[1].faults).toHaveLength(3);
    expect(result.groups[0].files[2].faults).toContain("image has no visible content");
  });

  it("permits opaque turnaround sheets and catches a bad full-figure baseline", () => {
    const dir = fixture();
    writeFileSync(join(dir, "sheet-2048x1024.png"), png);
    writeFileSync(join(dir, "idle-512x768.png"), png);
    const expected = spec(["sheet-2048x1024.png", "idle-512x768.png"]);
    expected.groups[0].files[0].transparent = false;
    const result = buildArtStatus(dir, expected, file => file.includes("sheet-")
      ? { ...info, width: 2048, height: 1024, transparent: false, corners: [255, 255, 255, 255] }
      : { ...info, opaqueBbox: [10, 100, 400, 768] });
    expect(result.groups[0].files[0].faults).toEqual([]);
    expect(result.groups[0].files[1].faults.join()).toContain("lowest opaque row 767");
  });

  it("checks pose heights per character, including PEOPLE sprites, and reports extra files separately", () => {
    const dir = fixture();
    for (const name of ["front-512x768.png", "side-512x768.png", "extra-512.png"]) writeFileSync(join(dir, name), png);
    const result = buildArtStatus(dir, spec(["front-512x768.png", "side-512x768.png"]), file =>
      file.includes("side-") ? { ...info, opaqueBbox: [10, 200, 400, 723] } : info);
    expect(result.totals.present).toBe(2);
    expect(result.totals.valid).toBe(0);
    expect(result.groups[0].characters[0].faults).toHaveLength(2);
    expect(result.groups[0].unexpected.map(f => f.path)).toEqual(["extra-512.png"]);
  });
});
