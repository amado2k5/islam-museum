import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { inspectImage, sizeFromName } from "./copilot-art-status";

describe("art status fixture", () => {
  it("reads PNG dimensions and transparent corners", () => {
    const dir = mkdtempSync(join(tmpdir(), "art-status-"));
    const file = join(dir, "test-32x32.png");
    execFileSync("python3", ["-c", ["import sys","from PIL import Image,ImageDraw","p=sys.argv[1]","im=Image.new('RGBA',(32,32),(0,0,0,0))","d=ImageDraw.Draw(im)","d.ellipse((8,8,24,24),fill=(120,80,40,255))","im.save(p,'PNG')"].join("\n"), file]);
    expect(sizeFromName(file)).toEqual([32,32]);
    const i = inspectImage(file);
    expect(i.width).toBe(32);
    expect(i.height).toBe(32);
    expect(i.corners.every((a) => a === 0)).toBe(true);
  });
});
