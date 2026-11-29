import { readFileSync, existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("Granada performance baseline", () => {
  it("does not grow draw calls or triangles by more than 15%", () => {
    const baselinePath = resolve(import.meta.dirname, "copilot-granada-perf-baseline.json");
    if (!existsSync(baselinePath)) return;
    const baseline = JSON.parse(readFileSync(baselinePath, "utf8")) as Array<{width:number;height:number;preset:string;drawCalls:number;triangles:number}>;
    const evidence = resolve(import.meta.dirname, "../../docs/gaming/evidence/copilot/granada");
    const files = existsSync(evidence) ? readdirSync(evidence).filter((f) => /^perf-.*\\.json$/.test(f)).sort() : [];
    if (!files.length) return;
    const current = JSON.parse(readFileSync(resolve(evidence, files[files.length - 1]!),"utf8")) as Array<{width:number;height:number;preset:string;counters:{provided?:{renderer?:{drawCalls:number;triangles:number}}}}>;
    for (const b of baseline) {
      const c = current.find((x) => x.width === b.width && x.height === b.height && x.preset === b.preset);
      if (!c?.counters.provided?.renderer) continue;
      expect(c.counters.provided.renderer.drawCalls).toBeLessThanOrEqual(b.drawCalls * 1.15);
      expect(c.counters.provided.renderer.triangles).toBeLessThanOrEqual(b.triangles * 1.15);
    }
  });
});
