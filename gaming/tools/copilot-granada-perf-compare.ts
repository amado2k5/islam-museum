export interface PerfBaseline { width: number; height: number; preset: string; drawCalls: number; triangles: number }
export interface PerfRecord {
  width: number; height: number; preset: string;
  counters: { heapMb?: number; frames?: { p50Ms: number; p95Ms: number; p99Ms: number; over33_3: number };
    provided?: { renderer?: { drawCalls: number; triangles: number; textures?: number; geometries?: number; models?: string[]; modelFailures?: string[] } } };
}
export const perfKey = (row: { width: number; height: number; preset: string }) => `${row.width}x${row.height}/${row.preset}`;

export function comparePerformance(baseline: PerfBaseline[], current: PerfRecord[]) {
  const required = [1280, 1920].flatMap(width => ["low", "medium", "high"].map(preset => `${width}x${width === 1280 ? 800 : 1080}/${preset}`));
  for (const [label, rows] of [["baseline", baseline], ["measurements", current]] as const) {
    const keys = rows.map(perfKey);
    if (keys.length !== required.length || new Set(keys).size !== keys.length || required.some(k => !keys.includes(k)))
      throw new Error(`${label} must contain exactly the six unique preset/size pairs`);
  }
  return baseline.flatMap(before => {
    const row = current.find(r => perfKey(r) === perfKey(before))!;
    const after = row.counters?.provided?.renderer;
    if (!after) throw new Error(`${perfKey(row)} has no renderer measurements`);
    return (["drawCalls", "triangles"] as const).map(metric => {
      if (!Number.isFinite(before[metric]) || before[metric] <= 0 || !Number.isFinite(after[metric]) || after[metric] <= 0)
        throw new Error(`${perfKey(row)} ${metric} must be positive and finite`);
      const percent = 100 * (after[metric] / before[metric] - 1);
      return { pair: perfKey(row), metric, before: before[metric], after: after[metric], percent,
        changed: Math.abs(percent) > 15, regression: percent > 15 };
    });
  });
}
