import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { comparePerformance, type PerfBaseline, type PerfRecord } from "./copilot-granada-perf-compare";

const baseline = JSON.parse(readFileSync(new URL("./copilot-granada-perf-baseline.json", import.meta.url), "utf8")) as PerfBaseline[];
const measured = (): PerfRecord[] => baseline.map(b => ({ ...b, counters: { provided: { renderer: { drawCalls: b.drawCalls, triangles: b.triangles } } } }));
describe("Granada performance baseline", () => {
  it("compares the latest saved report and rejects increases over 15%", () => {
    const evidence = resolve(import.meta.dirname, "../../docs/gaming/evidence/copilot/granada");
    const files = readdirSync(evidence).filter(f => /^perf-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
    expect(files.length, "no measured performance report").toBeGreaterThan(0);
    const current = JSON.parse(readFileSync(resolve(evidence, files.at(-1)!), "utf8")) as PerfRecord[];
    expect(comparePerformance(baseline, current).filter(c => c.regression)).toEqual([]);
  });
  it("reports both increases and decreases without moving the baseline", () => {
    const current = measured();
    current[0].counters.provided!.renderer!.drawCalls *= 1.16;
    current[1].counters.provided!.renderer!.triangles *= 0.8;
    const result = comparePerformance(baseline, current);
    expect(result.filter(c => c.changed)).toHaveLength(2);
    expect(result.filter(c => c.regression)).toHaveLength(1);
  });
  it("fails on missing, duplicate or invalid measurements instead of silently passing", () => {
    expect(() => comparePerformance(baseline, [])).toThrow("six unique");
    const duplicate = measured(); duplicate[5] = duplicate[0];
    expect(() => comparePerformance(baseline, duplicate)).toThrow("six unique");
    const missing = measured(); missing[0].counters.provided = {};
    expect(() => comparePerformance(baseline, missing)).toThrow("no renderer");
    const invalid = measured(); invalid[0].counters.provided!.renderer!.triangles = NaN;
    expect(() => comparePerformance(baseline, invalid)).toThrow("positive and finite");
  });
});
