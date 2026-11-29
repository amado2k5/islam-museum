import { describe, expect, it } from "vitest";
import { loadSizeBaseline, measureReleaseSizes, sizeGrowthFailures, type GameSize } from "./copilot-sizes";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const gaming = resolve(fileURLToPath(new URL("..", import.meta.url)));

describe("release first-move size budget", () => {
  it("allows up to 10% growth and rejects larger growth or an unrecorded game", () => {
    const baseline: GameSize[] = [{ game: "example", firstPageBytes: 1, firstMoveBytes: 100, firstMoveGzipBytes: 1, largestSingleFileBytes: 1 }];
    const withinBudget = [{ ...baseline[0]!, firstMoveBytes: 110 }];
    const overBudget = [{ ...baseline[0]!, firstMoveBytes: 111 }, { ...baseline[0]!, game: "new-game" }];
    expect(sizeGrowthFailures(baseline, withinBudget)).toEqual([]);
    expect(sizeGrowthFailures(baseline, overBudget)).toHaveLength(2);
  });

  it("keeps every game's JavaScript and JSON within 10% of its recorded size", async () => {
    const build = spawnSync("npm", ["run", "build:release"], { cwd: gaming, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    expect(build.error?.message, build.stderr || build.stdout).toBeUndefined();
    expect(build.status, build.stderr || build.stdout).toBe(0);
    const failures = sizeGrowthFailures(loadSizeBaseline(), await measureReleaseSizes());
    expect(failures).toEqual([]);
  }, 600_000);
});
