// Builds each upgradable plot's geometry plain and upgraded in Node (no browser): proves every upgrade adds
// triangles inside the plot's footprint, and prints the per-plot triangle delta for the PR.
// Usage: npx tsx --tsconfig tsconfig.json tools/golden-age-upgrade-check.ts
import { buildPlot, type PlotLook } from "../games/golden-age/src/view/board";
import { looksOf } from "../games/golden-age/src/view/looks";
import { newGame } from "../games/golden-age/src/rules";
import { WHAT_ENDURES } from "../games/golden-age/src/scenarios";

const UPGRADABLE: Array<[number, string]> = [
  [0, "granary"],
  [2, "farm"],
  [10, "school"],
  [11, "bath"],
  [13, "workshop"],
  [18, "house"],
  [27, "market"],
];

const base = newGame(WHAT_ENDURES, 7);
// The plots the chapter starts with; upgrade each in turn.
const rows: Array<Record<string, unknown>> = [];
let problems = 0;
for (const [plot, type] of UPGRADABLE) {
  const s0 = { ...base, upgraded: [] as number[] };
  const s1 = { ...base, upgraded: [plot] };
  const l0 = looksOf(s0).looks[plot]!;
  const l1 = looksOf(s1).looks[plot]!;
  if (l0.type !== type || l1.type !== type) { rows.push({ plot, expected: type, got: `${l0.type}/${l1.type}` }); problems++; continue; }
  if (!l1.upgraded || l0.upgraded) { rows.push({ plot, problem: `upgraded flag ${l0.upgraded}->${l1.upgraded}` }); problems++; continue; }
  const g0 = buildPlot(7, plot, l0);
  const g1 = buildPlot(7, plot, { ...l1 } as PlotLook);
  // Bounds of every vertex, to check the change stays inside the plot.
  const bounds = (g: typeof g0) => {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (const c of g.chunks) {
      const p = c.mesh.positions;
      for (let i = 0; i < p.length; i += 3) {
        for (let k = 0; k < 3; k++) {
          const v = p[i + k]!;
          if (v < min[k]!) min[k] = v;
          if (v > max[k]!) max[k] = v;
        }
      }
    }
    return { min, max };
  };
  const b0 = bounds(g0);
  const b1 = bounds(g1);
  // The upgrade may grow the plot's bounds (a second storey) but must not push the footprint past what the
  // plain build already reaches — quay and river works are identical in both, so they cancel out.
  const over = [0, 2].some((k) => b1.min[k]! < b0.min[k]! - 0.5 || b1.max[k]! > b0.max[k]! + 0.5);
  const dTris = g1.triangles - g0.triangles;
  if (dTris <= 0 || over) problems++;
  rows.push({ plot, type, tris: `${g0.triangles}->${g1.triangles}`, dTris, maxY: `${b0.max[1]!.toFixed(1)}->${b1.max[1]!.toFixed(1)}`, footprintGrowth: over });
}
console.log(JSON.stringify({ rows, problems }, null, 1));
