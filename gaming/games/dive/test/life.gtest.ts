// The pure rules of DIVE's marine life: the body curves, the shared surge, and the heading of an animal.
import { describe, expect, it } from "vitest";
import { headingQuat } from "../src/view/life/sim";
import { SURGE_PERIOD, curve, surge } from "../src/view/life/util";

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
