// The pure rules of DIVE's marine life: the body curves, the shared surge, and the heading of an animal.
import { describe, expect, it } from "vitest";
import { headingQuat } from "../src/view/life/sim";
import { SURGE_PERIOD, curve, surge } from "../src/view/life/util";
import { hash1, scaleCell } from "../src/view/life/skin";
import { rim, scuteAt } from "../src/view/life/turtle";

function rotate(q: ArrayLike<number>, v: [number, number, number]): [number, number, number] {
  const [x, y, z, w] = [q[0]!, q[1]!, q[2]!, q[3]!];
  const [vx, vy, vz] = v;
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
}

describe("life rules", () => {
  it("a body curve passes through its knots and does not overshoot between them", () => {
    const f = curve([[0, 0], [0.3, 1], [0.7, 1], [1, 0]]);
    expect(f(0)).toBeCloseTo(0, 6);
    expect(f(0.3)).toBeCloseTo(1, 6);
    expect(f(1)).toBeCloseTo(0, 6);
    for (let x = 0; x <= 1; x += 0.01) expect(f(x)).toBeLessThanOrEqual(1 + 1e-9);
  });

  it("the surge is gentle, the same at the same time, and drifts on the whole toward the reef", () => {
    const a = surge(12, { x: 0, z: 0 });
    expect(surge(12, { x: 0, z: 0 })).toEqual(a);
    let mean = 0, peak = 0;
    const n = 2000;
    for (let k = 0; k < n; k++) {
      const s = surge((k / n) * SURGE_PERIOD * 61, { x: 0, z: 0 });
      mean += s.z / n;
      peak = Math.max(peak, Math.hypot(s.x, s.z));
    }
    expect(mean).toBeLessThan(0);
    expect(peak).toBeLessThan(0.25);
  });

  it("an animal's heading turns its nose (+Z) to where it swims", () => {
    const q = new Float32Array(4);
    for (const h of [[1, 0, 0], [0, 0, -1], [0.6, 0.3, 0.74]] as const) {
      const n = Math.hypot(...h);
      headingQuat(h[0] / n, h[1] / n, h[2] / n, 0, q);
      const v = rotate(q, [0, 0, 1]);
      expect(v[0]).toBeCloseTo(h[0] / n, 4);
      expect(v[1]).toBeCloseTo(h[1] / n, 4);
      expect(v[2]).toBeCloseTo(h[2] / n, 4);
    }
  });
});

describe("the green turtle's carapace", () => {
  // sample the shell seen from above on a fine grid, inside the rim
  const seen = new Map<string, number>();
  const seams: number[] = [];
  for (let x = -0.45; x <= 0.45; x += 0.006)
    for (let z = -0.5; z <= 0.5; z += 0.006) {
      if (Math.hypot(x, z) > rim(Math.atan2(x, z)) * 0.995) continue;
      const s = scuteAt(x, z);
      seen.set(`${s.kind}:${s.index}`, (seen.get(`${s.kind}:${s.index}`) ?? 0) + 1);
      seams.push(s.seam);
    }
  const kinds = (k: string) => [...seen.keys()].filter((key) => key.startsWith(k + ":")).map((key) => +key.split(":")[1]!);
  it("has five vertebrals down the middle", () => {
    expect(kinds("vertebral").sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });
  it("has four costals on each side", () => {
    expect(kinds("costal").sort((a, b) => a - b)).toEqual([-4, -3, -2, -1, 1, 2, 3, 4]);
  });
  it("has marginals all round the rim, the nuchal among them", () => {
    const m = kinds("marginal");
    expect(m).toContain(0);
    expect(m.length).toBeGreaterThanOrEqual(24);
  });
  it("is never across a seam", () => {
    expect(Math.min(...seams)).toBeGreaterThanOrEqual(-1e-9);
  });
  it("is mirrored left and right", () => {
    for (const [x, z] of [[0.15, 0.1], [0.3, -0.2], [0.05, -0.3]] as const) {
      const a = scuteAt(x, z), b = scuteAt(-x, z);
      expect(a.kind).toBe(b.kind);
      expect(Math.abs(a.seam - b.seam)).toBeLessThan(1e-9);
    }
  });
});

describe("fish scales", () => {
  it("hash1 stays in [0, 1)", () => {
    for (let i = -500; i < 500; i++) {
      const h = hash1(i * 0.37);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(1);
    }
  });
  it("gives the same cell for the same point", () => {
    expect(scaleCell(0.31, 0.04, 0.02)).toEqual(scaleCell(0.31, 0.04, 0.02));
  });
  it("does not line its rows up into a grid", () => {
    // the column offset of row k against row 0 at the same t: a grid would give the same few values (0 and 1/2)
    const offs = new Set<number>();
    for (let k = 1; k < 12; k++) {
      const a = scaleCell(0.2, 0, 0.02), b = scaleCell(0.2, k * 0.02 * 0.72 + 0.001, 0.02);
      offs.add(+(((b.sx - a.sx) % 1 + 1) % 1).toFixed(2));
    }
    expect(offs.size).toBeGreaterThan(4);
  });
});
