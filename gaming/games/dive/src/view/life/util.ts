// Small numeric helpers shared by the animals: curves through knots, seeded noise, and the sea's surge.
import { mixKey, seeded } from "../reef/rocks";

export { mixKey, seeded };
export type Knots = readonly (readonly [number, number])[];

export const clamp = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * A smooth curve through knots (x ascending), monotone between them (Fritsch–Carlson), so a fish's outline never
 * bulges past the points that describe it. Outside the knots it holds the end values.
 */
export function curve(knots: Knots): (x: number) => number {
  const n = knots.length;
  const xs = knots.map((k) => k[0]);
  const ys = knots.map((k) => k[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1]! - ys[i]!) / (xs[i + 1]! - xs[i]!));
  const m: number[] = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1]! * d[i]! <= 0 ? 0 : (d[i - 1]! + d[i]!) / 2;
  m[0] = d[0] ?? 0;
  m[n - 1] = d[n - 2] ?? 0;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i]! / d[i]!;
    const b = m[i + 1]! / d[i]!;
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i]!;
      m[i + 1] = t * b * d[i]!;
    }
  }
  return (x: number) => {
    if (x <= xs[0]!) return ys[0]!;
    if (x >= xs[n - 1]!) return ys[n - 1]!;
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]!) i++;
    const h = xs[i + 1]! - xs[i]!;
    const t = (x - xs[i]!) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i]! + (t3 - 2 * t2 + t) * h * m[i]! + (-2 * t3 + 3 * t2) * ys[i + 1]! + (t3 - t2) * h * m[i + 1]!;
  };
}

/** Value noise on a lattice, seeded: smooth, in 0..1. */
export function noise2(seed: number): (x: number, y: number) => number {
  const hash = (i: number, j: number): number => {
    let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(seed | 0, 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  return (x: number, y: number) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const fx = x - i;
    const fy = y - j;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j);
    const b = hash(i + 1, j);
    const c = hash(i, j + 1);
    const e = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v;
  };
}
export function fbm(seed: number): (x: number, y: number, octaves?: number) => number {
  const n = noise2(seed);
  return (x, y, octaves = 3) => {
    let s = 0;
    let w = 0.5;
    let f = 1;
    let t = 0;
    for (let o = 0; o < octaves; o++) {
      s += n(x * f + o * 17.3, y * f - o * 9.1) * w;
      t += w;
      w *= 0.5;
      f *= 2.03;
    }
    return s / t;
  };
}

/**
 * The surge: the to-and-fro of the swell felt on the reef, one function of the sea's clock for every animal. It runs
 * along the line the swell comes in on (from the open sea in the south toward the north), with a period near seven
 * seconds, a lesser beat on it, and a slow mean drift toward the reef. Metres per second, x and z.
 */
export const SURGE_PERIOD = 7.1;
export function surge(time: number, out: { x: number; z: number }, strength = 1): { x: number; z: number } {
  const s = Math.sin((2 * Math.PI * time) / SURGE_PERIOD) + 0.35 * Math.sin((2 * Math.PI * time) / 3.05 + 1.1);
  // the swell runs a little east of north; the mean current sets toward the reef top
  const along = (0.11 * s - 0.045) * strength;
  out.x = along * 0.28;
  out.z = along * 0.96;
  return out;
}
/** The way a fish holding station faces: into the mean current, which comes from the open sea (south, +z). */
export const UPSTREAM = { x: 0.28, z: 0.96 };

/** Angle in (−π, π]. */
export const wrapAngle = (a: number): number => {
  a = (a + Math.PI) % (2 * Math.PI);
  if (a < 0) a += 2 * Math.PI;
  return a - Math.PI;
};
