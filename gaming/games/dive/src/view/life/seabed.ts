// The small animals of the bottom: sea stars, long-spined urchins, reef crabs, seahorses and giant clams; and, on
// the deeper slope, garden eels and sea fans.
//
// They do not swim about as the fishes do; each has a place on the seabed and a small life there, and each answers
// the diver in its own way:
//   star     lies where it is, the tips of its arms feeling slowly up and down;
//   urchin   stands in a cluster with others, its long spines turning toward whatever moves over it;
//   crab     walks sideways from point to point about its home; it runs from a diver who comes near, and if the
//            diver comes nearer still it stops, turns to face them and lifts its claws;
//   horse    the seahorse hangs upright just over the bottom beside a rock, its back fin a blur; it drifts a little
//            way along the rock and back, and turns its back on a diver and sinks toward the bottom;
//   clam     the giant clam lies open with its coloured mantle spread to the light, shuts fast when a shadow
//            comes over it, and opens again slowly;
//   eel      the garden eel stands out of its burrow in the deep sand with many others, facing the current and
//            swaying in it; it draws down into the sand when a diver comes near, and rises again slowly;
//   fan      the sea fan stands across the current on the deeper bottom and bends a little with it.
//
// Each keeps to its depth (`DEEP`, 19 December 2026): the clam needs the light and the seahorse the shallow weed,
// so neither is found low on the slope; the garden eels and the sea fans begin where those leave off.
//
// Where they are is decided as the fishes' homes are: from a lattice of the seabed, seeded, so the same star lies
// in the same place on every visit. They are made for the cells near the diver and let go when the diver is far.
// Each kind is one draw (life/herd.ts): the shader places every animal and moves its parts.
import * as THREE from "three/webgpu";
import { Fn, abs, attribute, cos, float, fract, max, mix, mx_noise_float, normalGeometry, normalLocal, positionGeometry, sin, smoothstep, step, vec3 } from "three/tsl";
import { Builder } from "./fish";
import { Herd } from "./herd";
import { inst, rotateQ } from "./shader";
import type { Eye, Obstacle } from "./types";
import { UPSTREAM, mixKey, seeded, smooth, wrapAngle } from "./util";

// (shader nodes are loosely typed here, as in the observatory: the arithmetic is checked by the pictures)
type N = any; // eslint-disable-line @typescript-eslint/no-explicit-any

export type Denizen = "star" | "urchin" | "crab" | "horse" | "clam" | "eel" | "fan";
export const DENIZENS: readonly Denizen[] = ["star", "urchin", "crab", "horse", "clam", "eel", "fan"];

/** The lattice: the side of a cell, metres. */
export const CELL = 5;
/** How far from the diver the small animals are made and let go, by tier. */
const REACH: Record<string, [number, number]> = { low: [14, 20], balanced: [20, 27] };
const REACH_FULL: [number, number] = [26, 34];
/** The most of each kind that may be drawn at once. */
const ROOM: Record<Denizen, number> = { star: 64, urchin: 96, crab: 48, horse: 24, clam: 24, eel: 160, fan: 72 };
/** No small animal lives shallower than this (the swell breaks there), metres. */
const SHALLOWEST = -2;
/**
 * The depths the small animals keep to, metres: no giant clam or seahorse lives deeper than its number, and no
 * garden eel or sea fan shallower than its own.
 */
export const DEEP = { clam: -24, horse: -26, eel: -24, fan: -18 } as const;
/** The garden eel: it draws down when the diver is nearer than `shy`, fast, to `least` of itself, and rises slowly. */
export const EEL = { shy: 3.4, least: 0.05, sinking: 5, rising: 0.3 };

/** The crab and the diver: it runs when the diver is nearer than `flee`, stands and threatens nearer than `stand`. */
export const CRAB = { flee: 2.4, stand: 1.1, calm: 3.2, walk: 0.1, run: 0.5, range: 1.3 };
/** The clam: it shuts when the diver is nearer than this, in about a fifth of a second, and opens over some seconds. */
export const CLAM = { shut: 1.7, closing: 6, opening: 0.35, least: 0.06 };
/** The seahorse: it turns away and sinks when the diver is nearer than this. */
export const HORSE = { wary: 1.6, drift: 0.3 };

export interface SeabedContext {
  seed: number;
  tier: string;
  /** the height of the bare bottom (sand, rock floor, paving) at a place */
  ground(x: number, z: number): number;
  /** true where something stands on the bottom (a rock, a coral head, masonry) and no animal can lie */
  covered(x: number, z: number): boolean;
  /** the rocks within `r` metres of a place */
  obstacles(x: number, z: number, r: number): Obstacle[];
  /** true where the bottom is what was built (paving, a terrace): no eel burrows there. Not given: all is sea bottom. */
  built?(x: number, z: number): boolean;
}

/** One small animal: where it lives, what it is like, and the state of its small life. */
export interface Animal {
  kind: Denizen;
  /** its home, and where it is now */
  hx: number;
  hz: number;
  x: number;
  y: number;
  z: number;
  /** the way it faces: forward is (sin yaw, cos yaw) on the map */
  yaw: number;
  size: number;
  variant: number;
  seed: number;
  /** the crab's errand; the seahorse's rock (the way out from it, and along it) */
  tx: number;
  tz: number;
  mode: number;
  timer: number;
  /** its legs' stride; how far they are striding (0 still .. 1); how far the claws are up or the shell is open */
  phase: number;
  gait: number;
  show: number;
  rnd: () => number;
}

// ---------------------------------------------------------------------------------------------------------------
// where they live

function animal(kind: Denizen, x: number, z: number, y: number, size: number, variant: number, rnd: () => number): Animal {
  return { kind, hx: x, hz: z, x, y, z, yaw: rnd() * Math.PI * 2, size, variant, seed: rnd(), tx: x, tz: z, mode: 0, timer: rnd() * 5, phase: rnd() * 6, gait: 0, show: kind === "clam" || kind === "eel" ? 1 : 0, rnd };
}

/**
 * The small animals of one cell of the lattice: the same every time for the same cell. Nothing lies where
 * something stands, on steep ground, or in the shallows.
 */
export function denizens(ctx: SeabedContext, i: number, j: number): Animal[] {
  const key = mixKey(i, j, ctx.seed ^ 0x5eabed);
  const rnd = seeded(key);
  const out: Animal[] = [];
  const spot = (): [number, number] => [(i + 0.08 + 0.84 * rnd()) * CELL, (j + 0.08 + 0.84 * rnd()) * CELL];
  const lie = (kind: Denizen, x: number, z: number, size: number, variant: number): void => {
    const y = ctx.ground(x, z);
    if (y > SHALLOWEST || ctx.covered(x, z) || slope(ctx, x, z)[1] < 0.8) return;
    if (kind === "clam" && y < DEEP.clam) return;
    if ((kind === "eel" && (y > DEEP.eel || ctx.built?.(x, z))) || (kind === "fan" && y > DEEP.fan)) return;
    const a = animal(kind, x, z, y, size, variant, seeded(mixKey(out.length + 1, key, 0x51)));
    // (an eel faces the current it feeds from; a fan stands across it)
    if (kind === "eel" || kind === "fan") a.yaw = Math.atan2(UPSTREAM.x, UPSTREAM.z) + (a.rnd() - 0.5) * (kind === "eel" ? 1.1 : 0.7);
    out.push(a);
  };
  // sea stars: one or two
  if (rnd() < 0.36) {
    const n = 1 + Math.floor(rnd() * 2);
    for (let k = 0; k < n; k++) lie("star", ...spot(), 0.06 + 0.05 * rnd(), Math.floor(rnd() * 3));
  }
  // urchins: a cluster, close together
  if (rnd() < 0.22) {
    const [cx, cz] = spot();
    const n = 1 + Math.floor(rnd() * 4);
    for (let k = 0; k < n; k++) {
      const a = rnd() * Math.PI * 2;
      const d = k === 0 ? 0 : 0.22 + 0.3 * rnd();
      lie("urchin", cx + Math.cos(a) * d, cz + Math.sin(a) * d, 0.11 + 0.08 * rnd(), 0);
    }
  }
  // crabs
  if (rnd() < 0.28) {
    const n = 1 + Math.floor(rnd() * 1.7);
    for (let k = 0; k < n; k++) lie("crab", ...spot(), 0.075 + 0.055 * rnd(), rnd() < 0.3 ? 1 : 0);
  }
  // a giant clam
  if (rnd() < 0.13) lie("clam", ...spot(), 0.18 + 0.14 * rnd(), Math.floor(rnd() * 3));
  // seahorses: beside a rock, one or a pair
  if (rnd() < 0.2) {
    const cx = (i + 0.5) * CELL, cz = (j + 0.5) * CELL;
    const rocks = ctx.obstacles(cx, cz, CELL * 0.7).filter((o) => o.r > 0.35).sort((a, b) => a.x - b.x || a.z - b.z);
    const rock = rocks[0];
    if (rock) {
      const n = 1 + Math.floor(rnd() * 1.6);
      const a0 = rnd() * Math.PI * 2;
      for (let k = 0; k < n; k++) {
        const a = a0 + k * 0.5;
        const d = rock.r + 0.3;
        const x = rock.x + Math.cos(a) * d, z = rock.z + Math.sin(a) * d;
        const y = ctx.ground(x, z);
        if (y > SHALLOWEST || y < DEEP.horse || ctx.covered(x, z)) continue;
        const h = animal("horse", x, z, y, 0.1 + 0.07 * rnd(), Math.floor(rnd() * 3), seeded(mixKey(out.length + 1, key, 0x52)));
        // (the way out from the rock)
        h.tx = Math.cos(a);
        h.tz = Math.sin(a);
        out.push(h);
      }
    }
  }
  // (the animals of the deeper slope draw after all the others, so that those stay as they were)
  // garden eels: a colony on the deep sand, each in its own burrow
  if (rnd() < 0.34) {
    const [cx, cz] = spot();
    const n = 5 + Math.floor(rnd() * 8);
    for (let k = 0; k < n; k++) {
      const a = rnd() * Math.PI * 2;
      const d = 0.25 + 1.5 * Math.sqrt(rnd());
      lie("eel", cx + Math.cos(a) * d, cz + Math.sin(a) * d, 0.26 + 0.2 * rnd(), 0);
    }
  }
  // sea fans: one, two or three
  if (rnd() < 0.55) {
    const n = 1 + Math.floor(rnd() * 3.6);
    for (let k = 0; k < n; k++) lie("fan", ...spot(), 0.4 + 0.75 * rnd() * rnd() + 0.2 * rnd(), Math.floor(rnd() * 3));
  }
  return out;
}

/** The upward normal of the bottom at a place. */
export function slope(ctx: Pick<SeabedContext, "ground">, x: number, z: number): [number, number, number] {
  const e = 0.12;
  const dx = (ctx.ground(x + e, z) - ctx.ground(x - e, z)) / (2 * e);
  const dz = (ctx.ground(x, z + e) - ctx.ground(x, z - e)) / (2 * e);
  const l = Math.hypot(dx, 1, dz);
  return [-dx / l, 1 / l, -dz / l];
}

/** The turn that stands an animal on ground whose normal is `n`, facing `yaw`: a quaternion (x, y, z, w). */
export function standing(yaw: number, n: readonly [number, number, number], out: Float32Array | number[]): void {
  // first about the upright by the yaw, then the upright leant over to the normal
  const sy = Math.sin(yaw / 2), cy = Math.cos(yaw / 2);
  let tx = n[2], tz = -n[0], tw = 1 + n[1];
  const tl = Math.hypot(tx, tz, tw) || 1;
  tx /= tl; tz /= tl; tw /= tl;
  // (tx, 0, tz, tw) × (0, sy, 0, cy)
  out[0] = tx * cy - tz * sy;
  out[1] = tw * sy;
  out[2] = tz * cy + tx * sy;
  out[3] = tw * cy;
}

// ---------------------------------------------------------------------------------------------------------------
// their small lives

const UP: [number, number, number] = [0, 1, 0];

/** One step of an animal's life. `time` is the sea's clock; `dt` is 0 for a still picture. */
export function live(a: Animal, ctx: SeabedContext, dt: number, time: number, eye: Eye): void {
  const ex = eye.x - a.x, ey = eye.y - a.y, ez = eye.z - a.z;
  const d = Math.hypot(ex, ey, ez);
  if (a.kind === "fan") return;
  if (a.kind === "eel") {
    const want = d < EEL.shy ? EEL.least : 1;
    a.show += (want - a.show) * Math.min(1, dt * (want < a.show ? EEL.sinking : EEL.rising));
    return;
  }
  if (a.kind === "clam") {
    const want = d < CLAM.shut ? CLAM.least : 1;
    a.show += (want - a.show) * Math.min(1, dt * (want < a.show ? CLAM.closing : CLAM.opening));
    return;
  }
  if (a.kind === "horse") {
    // along the rock and back, a little out from it, bobbing; the nearer the diver, the lower and the more turned away
    const wary = smooth(HORSE.wary + 0.8, HORSE.wary, d);
    a.show += (wary - a.show) * Math.min(1, dt * 1.5);
    const along = Math.sin(time * 0.11 + a.seed * 40) * HORSE.drift;
    const out = 0.06 * Math.sin(time * 0.23 + a.seed * 17);
    a.x = a.hx - a.tz * along + a.tx * out;
    a.z = a.hz + a.tx * along + a.tz * out;
    const ground = ctx.ground(a.x, a.z);
    a.y = ground + 0.05 + (0.16 + 0.05 * Math.sin(time * 0.6 + a.seed * 23)) * (1 - 0.75 * a.show);
    // facing the way it drifts; from a diver, the other way
    const way = Math.cos(time * 0.11 + a.seed * 40) >= 0 ? 1 : -1;
    let want = Math.atan2(-a.tz * way, a.tx * way);
    if (a.show > 0.3) want = Math.atan2(-ex, -ez);
    a.yaw += wrapAngle(want - a.yaw) * Math.min(1, dt * 1.2);
    return;
  }
  if (a.kind !== "crab") return;
  // ---- the crab
  const flat = Math.hypot(ex, ez);
  a.timer -= dt;
  if (a.mode !== 3 && d < CRAB.stand) a.mode = 3;
  else if (a.mode < 2 && d < CRAB.flee) {
    // away from the diver, not far from home
    const l = flat || 1;
    let tx = a.x - (ex / l) * 1.6, tz = a.z - (ez / l) * 1.6;
    const hd = Math.hypot(tx - a.hx, tz - a.hz);
    if (hd > CRAB.range * 2.2) { tx = a.hx + ((tx - a.hx) / hd) * CRAB.range * 2.2; tz = a.hz + ((tz - a.hz) / hd) * CRAB.range * 2.2; }
    a.tx = tx; a.tz = tz;
    a.mode = 2;
  }
  let speed = 0;
  if (a.mode === 0) {
    if (a.timer <= 0) {
      const ang = a.rnd() * Math.PI * 2;
      const r = CRAB.range * Math.sqrt(a.rnd());
      a.tx = a.hx + Math.cos(ang) * r;
      a.tz = a.hz + Math.sin(ang) * r;
      a.mode = 1;
    }
  } else if (a.mode === 1 || a.mode === 2) {
    speed = a.mode === 2 ? CRAB.run : CRAB.walk;
    const mx = a.tx - a.x, mz = a.tz - a.z;
    const m = Math.hypot(mx, mz);
    const step = speed * dt;
    const nx = a.x + (mx / (m || 1)) * Math.min(step, m), nz = a.z + (mz / (m || 1)) * Math.min(step, m);
    if (m < 0.03 || ctx.covered(nx, nz)) {
      // there, or something is in the way: stop and wait
      a.mode = 0;
      a.timer = 1.5 + 5 * a.rnd();
      speed = 0;
    } else {
      a.x = nx; a.z = nz;
      a.y = ctx.ground(nx, nz);
      // sideways: the body is turned across the way it goes, whichever way round is the less turning
      const across = Math.atan2(mx, mz) + Math.PI / 2;
      const turn = Math.abs(wrapAngle(across - a.yaw)) < Math.PI / 2 ? across : across + Math.PI;
      a.yaw += wrapAngle(turn - a.yaw) * Math.min(1, dt * 6);
    }
  } else {
    // standing its ground: facing the diver, claws up, until the diver has gone
    a.yaw += wrapAngle(Math.atan2(ex, ez) - a.yaw) * Math.min(1, dt * 5);
    if (d > CRAB.calm) { a.mode = 0; a.timer = 1 + 3 * a.rnd(); }
  }
  const striding = speed > 0 ? 1 : 0;
  a.gait += (striding - a.gait) * Math.min(1, dt * 8);
  a.phase += dt * (a.mode === 2 ? 22 : 9) * a.gait;
  a.show += ((a.mode === 3 ? 1 : 0) - a.show) * Math.min(1, dt * 5);
}

// ---------------------------------------------------------------------------------------------------------------
// their bodies. Local +Y is up, +Z forward; lengths are in units of the animal's measure (see each).

type P4 = readonly [number, number, number, number];
const BODY = 0, LIMB = 1, CLAW = 2;

/** A tube along points (x, y, z, radius), `sides` round. `out` runs from o0 at the first point to o1 at the last. */
function tube(b: Builder, pts: readonly P4[], sides: number, part: number, side: number, o0 = 0, o1 = 1, pivot: readonly number[] = [0, 0, 0], hinge: readonly number[] = [0, 1, 0], u = 0): void {
  const first = b.idx.length;
  const rings: number[] = [];
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k]!;
    const a = pts[Math.max(0, k - 1)]!, c = pts[Math.min(pts.length - 1, k + 1)]!;
    let tx = c[0] - a[0], ty = c[1] - a[1], tz = c[2] - a[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl; ty /= tl; tz /= tl;
    // a frame across the tube
    const ref = Math.abs(ty) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let n1x = ref[1]! * tz - ref[2]! * ty, n1y = ref[2]! * tx - ref[0]! * tz, n1z = ref[0]! * ty - ref[1]! * tx;
    const nl = Math.hypot(n1x, n1y, n1z) || 1;
    n1x /= nl; n1y /= nl; n1z /= nl;
    const n2x = ty * n1z - tz * n1y, n2y = tz * n1x - tx * n1z, n2z = tx * n1y - ty * n1x;
    rings.push(b.count);
    const o = o0 + ((o1 - o0) * k) / (pts.length - 1);
    for (let s = 0; s < sides; s++) {
      const ang = (s / sides) * Math.PI * 2;
      const ca = Math.cos(ang) * p[3], sa = Math.sin(ang) * p[3];
      b.vert([p[0] + n1x * ca + n2x * sa, p[1] + n1y * ca + n2y * sa, p[2] + n1z * ca + n2z * sa], [u, o], part, o, side, pivot, hinge);
    }
  }
  for (let k = 0; k < pts.length - 1; k++)
    for (let s = 0; s < sides; s++) {
      const s1 = (s + 1) % sides;
      const a0 = rings[k]! + s, a1 = rings[k]! + s1, c0 = rings[k + 1]! + s, c1 = rings[k + 1]! + s1;
      b.tri(a0, a1, c0);
      b.tri(a1, c1, c0);
    }
  b.normals(first);
}

/** An ellipsoid about a centre. */
function blob(b: Builder, c: readonly number[], rx: number, ry: number, rz: number, around: number, rings: number, part: number, u = 0, out = 0): void {
  const first = b.idx.length;
  const starts: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const lat = (i / rings) * Math.PI;
    starts.push(b.count);
    for (let j = 0; j < around; j++) {
      const a = (j / around) * Math.PI * 2;
      b.vert([c[0]! + Math.cos(a) * Math.sin(lat) * rx, c[1]! + Math.cos(lat) * ry, c[2]! + Math.sin(a) * Math.sin(lat) * rz], [u, i / rings], part, out, 0);
    }
  }
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < around; j++) {
      const j1 = (j + 1) % around;
      const a0 = starts[i]! + j, a1 = starts[i]! + j1, c0 = starts[i + 1]! + j, c1 = starts[i + 1]! + j1;
      b.tri(a0, a1, c0);
      b.tri(a1, c1, c0);
    }
  b.normals(first);
}

/** A sea star: five arms from a small disc, each a low ridge tapering to a blunt tip. Its measure is an arm's length. */
export function starGeometry(): THREE.BufferGeometry {
  const b = new Builder();
  const first = b.idx.length;
  const across = [-1, -0.55, 0, 0.55, 1];
  const high = [0, 0.78, 1, 0.78, 0];
  const steps = 7;
  for (let k = 0; k < 5; k++) {
    const th = (k / 5) * Math.PI * 2;
    const dx = Math.sin(th), dz = Math.cos(th);
    const qx = dz, qz = -dx;
    const start = b.count;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const w = 0.3 * (1 - s) ** 0.8 + 0.07 * (1 - s * s) + 0.015;
      const h = (0.2 - 0.12 * s) * (i === steps ? 0.35 : 1);
      for (let j = 0; j < 5; j++) b.vert([dx * s + qx * across[j]! * w, high[j]! * h - 0.01, dz * s + qz * across[j]! * w], [s, (across[j]! + 1) / 2], BODY, s, k);
    }
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < 4; j++) {
        const a0 = start + i * 5 + j, a1 = a0 + 1, c0 = a0 + 5, c1 = c0 + 1;
        b.tri(a0, c0, a1);
        b.tri(a1, c0, c1);
      }
  }
  b.normals(first, [0, 1, 0]);
  return b.geometry();
}

/** A long-spined urchin: a small dark test and many needles. Its measure is the reach of its spines from its middle. */
export function urchinGeometry(seed = 7): THREE.BufferGeometry {
  const b = new Builder();
  const c = [0, 0.24, 0];
  blob(b, c, 0.27, 0.2, 0.27, 10, 6, BODY);
  const rnd = seeded(seed);
  const spines = 84;
  for (let k = 0; k < spines; k++) {
    // evenly over the upper sphere and a little below its middle
    const yy = 1 - (k + 0.5) / spines * 1.3;
    const r = Math.sqrt(Math.max(0, 1 - yy * yy));
    const a = k * 2.39996;
    const dir = [Math.cos(a) * r, yy, Math.sin(a) * r];
    const root = [c[0]! + dir[0]! * 0.25, c[1]! + dir[1]! * 0.18, c[2]! + dir[2]! * 0.25];
    const len = (0.5 + 0.28 * rnd()) * (yy < 0 ? 0.6 : 1);
    const tip = [root[0]! + dir[0]! * len, root[1]! + dir[1]! * len, root[2]! + dir[2]! * len];
    // the way it sways: across its own length
    let hx = -dir[2]!, hz = dir[0]!;
    const hl = Math.hypot(hx, hz) || 1;
    hx /= hl; hz /= hl;
    tube(b, [[root[0]!, root[1]!, root[2]!, 0.014], [tip[0]!, tip[1]!, tip[2]!, 0.002]], 3, LIMB, rnd() * 6.28, 0, 1, root, [hx, 0, hz]);
  }
  return b.geometry();
}

/** A reef crab: a broad carapace, eight walking legs, two claws carried before it. Its measure is the carapace's width. */
export function crabGeometry(): THREE.BufferGeometry {
  const b = new Builder();
  blob(b, [0, 0.24, 0], 0.5, 0.15, 0.36, 12, 6, BODY, 0);
  // the eyes on their short stalks
  for (const s of [-1, 1]) {
    tube(b, [[0.17 * s, 0.3, 0.3, 0.02], [0.18 * s, 0.4, 0.34, 0.016]], 4, BODY, 0, 0, 0, [0, 0, 0], [0, 1, 0], 0.5);
    blob(b, [0.18 * s, 0.42, 0.34], 0.035, 0.035, 0.035, 6, 4, BODY, 1);
  }
  // the legs: four a side, out and up to a knee and down to the ground
  for (const s of [-1, 1])
    for (let l = 0; l < 4; l++) {
      const zr = 0.2 - l * 0.14;
      const fan = 0.34 - l * 0.26;
      const root = [0.4 * s, 0.22, zr];
      const pts: P4[] = [
        [root[0]!, root[1]!, root[2]!, 0.05],
        [0.68 * s, 0.4, zr + fan * 0.5, 0.042],
        [0.92 * s, 0.3, zr + fan * 0.85, 0.032],
        [1.12 * s, 0.0, zr + fan * 1.05, 0.01],
      ];
      // (alternate legs step together: a leg and the next one on the other side)
      tube(b, pts, 4, LIMB, ((l + (s > 0 ? 0 : 1)) % 2) * Math.PI, 0, 1, root);
    }
  // the claws: an arm forward and in, ending in the fat hand
  for (const s of [-1, 1]) {
    const root = [0.36 * s, 0.22, 0.26];
    tube(b, [
      [root[0]!, root[1]!, root[2]!, 0.06],
      [0.56 * s, 0.26, 0.5, 0.06],
      [0.5 * s, 0.24, 0.7, 0.085],
      [0.36 * s, 0.22, 0.86, 0.075],
      [0.24 * s, 0.2, 0.98, 0.012],
    ], 5, CLAW, s, 0, 1, root);
  }
  return b.geometry();
}

/** The seahorse's middle line, from the tip of its curled tail to the end of its snout: z forward, y up, radius. */
const HORSE_LINE: readonly (readonly [number, number, number])[] = [
  [0.1, 0.1, 0.01], [0.15, 0.08, 0.014], [0.17, 0.03, 0.018], [0.12, 0.0, 0.022], [0.05, 0.02, 0.028], [0.01, 0.09, 0.034],
  [-0.01, 0.19, 0.042], [0.0, 0.31, 0.058], [0.03, 0.43, 0.084], [0.03, 0.54, 0.088], [0.0, 0.65, 0.072], [-0.03, 0.75, 0.054],
  [-0.03, 0.83, 0.054], [0.0, 0.9, 0.062], [0.06, 0.9, 0.054], [0.12, 0.875, 0.038], [0.2, 0.845, 0.024], [0.3, 0.815, 0.022], [0.32, 0.81, 0.006],
];
/** A seahorse, upright: its measure is its height. */
export function horseGeometry(): THREE.BufferGeometry {
  const b = new Builder();
  tube(b, HORSE_LINE.map(([z, y, r]) => [0, y, z, r] as const), 8, BODY, 0);
  // the coronet
  tube(b, [[0, 0.94, -0.01, 0.022], [0, 1.0, -0.035, 0.004]], 5, BODY, 0, 0.74, 0.74);
  // the back fin: a small fan, which is what it swims with
  const first = b.idx.length;
  const start = b.count;
  const n = 6;
  for (let k = 0; k <= n; k++) {
    const v = k / n;
    const y = 0.42 + 0.2 * v;
    const z0 = -0.05 - 0.02 * Math.sin(v * Math.PI);
    b.vert([0, y, z0], [1, v], LIMB, 0, k);
    b.vert([0, y + 0.02, z0 - 0.1 - 0.05 * Math.sin(v * Math.PI)], [1, v], LIMB, 1, k);
  }
  for (let k = 0; k < n; k++) {
    const a0 = start + k * 2;
    b.tri(a0, a0 + 1, a0 + 2);
    b.tri(a0 + 1, a0 + 3, a0 + 2);
  }
  b.normals(first, [1, 0, 0]);
  return b.geometry();
}

/** A garden eel standing out of the sand, its head bent to the current: its measure is its length above the sand. */
export function eelGeometry(): THREE.BufferGeometry {
  const b = new Builder();
  const r = 0.031;
  tube(b, [[0, -0.04, 0, r], [0, 0.2, 0, r], [0, 0.45, 0.01, r], [0, 0.66, 0.045, r], [0, 0.82, 0.11, r * 1.05], [0, 0.9, 0.19, r * 1.2], [0, 0.92, 0.26, r * 1.05], [0, 0.915, 0.31, 0.006]], 7, BODY, 0);
  return b.geometry();
}

/**
 * A sea fan: branches that fork again and again in one plane, across the current. Its measure is its height. The
 * `out` of each point is its height in the fan (so the shader bends the top more than the foot).
 */
export function fanGeometry(seed = 11): THREE.BufferGeometry {
  const b = new Builder();
  const rnd = seeded(seed);
  const grow = (x: number, y: number, ang: number, len: number, r: number, depth: number): void => {
    const [x1, y1] = [x + Math.sin(ang) * len, y + Math.cos(ang) * len];
    const bow = (rnd() - 0.5) * len * 0.16;
    tube(b, [[x, y, 0, r], [(x + x1) / 2 + Math.cos(ang) * bow, (y + y1) / 2 - Math.sin(ang) * bow, 0, r * 0.85], [x1, y1, 0, r * 0.7]], depth < 2 ? 5 : 4, BODY, 0, Math.max(0, y), Math.max(0, y1));
    if (depth >= 4) return;
    const turns = depth < 2 ? [-0.55, 0, 0.55] : [-0.4, 0.4];
    for (const t of turns) grow(x1, y1, ang + t + (rnd() - 0.5) * 0.3, len * (0.62 + 0.2 * rnd()), r * 0.7, depth + 1);
  };
  grow(0, -0.03, 0, 0.3, 0.03, 0);
  return b.geometry();
}

/** A giant clam: two fluted valves standing on their hinge, the mantle between their lips. Its measure is its length. */
export function clamGeometry(): THREE.BufferGeometry {
  const b = new Builder();
  const nu = 24, nv = 7;
  const long = (v: number) => 0.5 * (0.3 + 0.7 * Math.sin((v * Math.PI) / 2));
  const tall = (u: number, v: number) => 0.6 * v * (1 - 0.12 * u * u) + 0.05 * Math.cos(u * 5 * Math.PI) * v * v;
  for (const s of [-1, 1]) {
    const first = b.idx.length;
    const start = b.count;
    for (let i = 0; i <= nv; i++)
      for (let j = 0; j <= nu; j++) {
        const u = (j / nu) * 2 - 1;
        const v = i / nv;
        const bulge = 0.3 * Math.sin(v * Math.PI) ** 0.8 * (1 - 0.5 * u * u);
        const flute = 0.03 * Math.cos(u * 5 * Math.PI) * v;
        b.vert([u * long(v), tall(u, v), s * (bulge + flute + 0.012)], [u * 0.5 + 0.5, v], BODY, v, s);
      }
    for (let i = 0; i < nv; i++)
      for (let j = 0; j < nu; j++) {
        const a0 = start + i * (nu + 1) + j, a1 = a0 + 1, c0 = a0 + nu + 1, c1 = c0 + 1;
        if (s > 0) { b.tri(a0, a1, c0); b.tri(a1, c1, c0); }
        else { b.tri(a0, c0, a1); b.tri(a1, c0, c1); }
      }
    b.normals(first);
  }
  // the mantle: a strip from lip to lip, a little domed
  const first = b.idx.length;
  const start = b.count;
  const nm = 4;
  for (let i = 0; i <= nm; i++)
    for (let j = 0; j <= nu; j++) {
      const u = (j / nu) * 2 - 1;
      const c = (i / nm) * 2 - 1;
      b.vert([u * long(1) * 0.94, tall(u, 1) * 0.95 + 0.07 * Math.cos((c * Math.PI) / 2) * (1 - u * u * 0.6), c * 0.02], [u * 0.5 + 0.5, c * 0.5 + 0.5], LIMB, 1, c);
    }
  for (let i = 0; i < nm; i++)
    for (let j = 0; j < nu; j++) {
      const a0 = start + i * (nu + 1) + j, a1 = a0 + 1, c0 = a0 + nu + 1, c1 = c0 + 1;
      b.tri(a0, c0, a1);
      b.tri(a1, c0, c1);
    }
  b.normals(first, [0, 1, 0]);
  return b.geometry();
}

// ---------------------------------------------------------------------------------------------------------------
// how they are drawn. The per-animal numbers: ia = (a phase, the stride or the shell's opening, the claws, 0);
// il = (variant, brightness, 0, 0).

const parts = (): { fin: N; pivot: N; hinge: N } => ({ fin: attribute("fin", "vec4"), pivot: attribute("pivot", "vec3"), hinge: attribute("hinge", "vec3") });
const pick = (v: N, a: N, b: N, c: N): N => mix(mix(a, b, step(0.5, v)), c, step(1.5, v));

function material(move: (p: N, fin: N, pivot: N, hinge: N, ia: N) => N, paint: (fin: N, il: N, ia: N) => { colour: N; rough: N; glow?: N }): THREE.MeshStandardNodeMaterial {
  const mat = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  const { ip, iq, ia, il } = inst() as { ip: N; iq: N; ia: N; il: N };
  const { fin, pivot, hinge } = parts();
  mat.positionNode = Fn(() => {
    const p = vec3(positionGeometry).toVar();
    const pl = move(p, fin, pivot, hinge, ia);
    normalLocal.assign(rotateQ(iq, vec3(normalGeometry) as N));
    return rotateQ(iq, pl.mul(ip.w)).add(ip.xyz);
  })();
  const look = paint(fin, il, ia);
  mat.colorNode = look.colour.mul(il.y);
  mat.roughnessNode = look.rough;
  mat.metalnessNode = float(0);
  if (look.glow) mat.emissiveNode = look.glow;
  return mat;
}

export function starMaterial(): THREE.MeshStandardNodeMaterial {
  return material(
    // the arms' tips feel up and down, each in its own time
    (p, fin, _pivot, _hinge, ia) => vec3(p.x, p.y.add(fin.y.mul(fin.y).mul(0.07).mul(sin(ia.x.add(fin.z.mul(2.1))).add(0.4))), p.z),
    (fin, il) => {
      const g = positionGeometry as N;
      const grain = mx_noise_float(g.mul(26));
      const plates = smoothstep(0.1, 0.3, mx_noise_float(g.mul(9).add(il.x.mul(7))));
      // red with cream plates along the arms; plain deep blue; orange mottled with brown
      const red = mix(vec3(0.72, 0.1, 0.07), vec3(0.92, 0.8, 0.6), plates.mul(smoothstep(0.12, 0.3, fin.y)).mul(float(1).sub(smoothstep(0.7, 0.9, fin.y))));
      const blue = mix(vec3(0.07, 0.2, 0.7), vec3(0.14, 0.34, 0.85), grain.mul(0.5).add(0.5));
      const orange = mix(vec3(0.88, 0.45, 0.1), vec3(0.45, 0.2, 0.08), plates.mul(0.8));
      const colour = pick(il.x, red, blue, orange).mul(grain.mul(0.18).add(0.9));
      return { colour, rough: float(0.75) };
    },
  );
}

export function urchinMaterial(): THREE.MeshStandardNodeMaterial {
  return material(
    // the spines sway, each about its own root
    (p, fin, _pivot, hinge, ia) => p.add(hinge.mul(fin.y).mul(step(0.5, fin.x)).mul(sin(ia.x.add(fin.z)).mul(0.07))),
    (fin) => {
      const g = positionGeometry as N;
      const spine = step(0.5, fin.x);
      // black, the spines faintly banded; an orange ring on the top of the test
      const banded = mix(vec3(0.02, 0.02, 0.035), vec3(0.09, 0.08, 0.11), step(0.5, fract(fin.y.mul(7))).mul(0.6));
      const ring = smoothstep(0.37, 0.4, g.y).mul(float(1).sub(smoothstep(0.425, 0.44, g.y)));
      const test = mix(vec3(0.025, 0.02, 0.035), vec3(0.95, 0.38, 0.06), ring);
      return { colour: mix(test, banded, spine), rough: mix(float(0.55), float(0.35), spine) };
    },
  );
}

export function crabMaterial(): THREE.MeshStandardNodeMaterial {
  return material(
    (p, fin, _pivot, _hinge, ia) => {
      const leg = step(0.5, fin.x).mul(step(fin.x, 1.5));
      const claw = step(1.5, fin.x);
      // a leg lifts and reaches as it strides; the claws go up and apart when it threatens
      const ph = ia.x.add(fin.z);
      const stride = fin.y.mul(ia.y).mul(leg);
      const up = max(sin(ph), 0).mul(0.16).mul(stride);
      const reach = cos(ph).mul(0.13).mul(stride);
      const lift = fin.y.mul(ia.z).mul(claw);
      return vec3(p.x.add(reach).add(lift.mul(fin.z).mul(0.22)), p.y.add(up).add(lift.mul(0.5)), p.z.sub(lift.mul(0.12)));
    },
    (fin, il) => {
      const g = positionGeometry as N;
      const leg = step(0.5, fin.x).mul(step(fin.x, 1.5));
      const claw = step(1.5, fin.x);
      const eye = step(0.9, (attribute("uv", "vec2") as N).x).mul(float(1).sub(leg)).mul(float(1).sub(claw));
      const mottle = smoothstep(0.05, 0.35, mx_noise_float(g.mul(11)));
      // a red-brown reef crab, or a pale sandy one
      const shell = mix(mix(vec3(0.5, 0.13, 0.07), vec3(0.8, 0.45, 0.3), mottle.mul(0.6)), mix(vec3(0.72, 0.62, 0.48), vec3(0.45, 0.36, 0.28), mottle.mul(0.7)), step(0.5, il.x));
      const limb = mix(shell.mul(1.15), shell.mul(0.45), step(0.5, fract(fin.y.mul(3.5))).mul(0.6));
      const hand = mix(shell.mul(1.1), vec3(0.1, 0.06, 0.05), smoothstep(0.78, 0.86, fin.y));
      const colour = mix(mix(mix(shell, limb, leg), hand, claw), vec3(0.02, 0.02, 0.02), eye);
      return { colour, rough: float(0.5) };
    },
  );
}

export function horseMaterial(): THREE.MeshStandardNodeMaterial {
  return material(
    (p, fin, _pivot, _hinge, ia) => {
      const isFin = step(0.5, fin.x);
      // the back fin beats many times a second; the tail sways slowly
      const flutter = sin(ia.x.add(fin.z.mul(1.4))).mul(0.035).mul(fin.y).mul(isFin);
      const tail = float(1).sub(smoothstep(0, 0.35, fin.y)).mul(float(1).sub(isFin));
      return vec3(p.x.add(flutter).add(sin(ia.y).mul(0.03).mul(tail)), p.y, p.z);
    },
    (fin, il) => {
      const g = positionGeometry as N;
      const isFin = step(0.5, fin.x);
      const base = pick(il.x, vec3(0.9, 0.7, 0.14), vec3(0.62, 0.32, 0.12), vec3(0.2, 0.16, 0.14));
      // the rings of bony plates down the body, a paler belly, pale freckles, a dark eye
      const rings = smoothstep(0.3, 0.5, abs(fract(fin.y.mul(30)).sub(0.5)));
      const freckle = smoothstep(0.35, 0.5, mx_noise_float(g.mul(40)));
      let colour: N = base.mul(mix(float(1), float(0.62), rings));
      colour = mix(colour, base.mul(1.5).add(0.1), freckle.mul(0.5));
      const eyeAt = vec3(abs(g.x), g.y, g.z).sub(vec3(0.052, 0.9, 0.035)).length();
      colour = mix(colour, vec3(0.02, 0.02, 0.02), float(1).sub(smoothstep(0.016, 0.022, eyeAt)));
      colour = mix(colour, base.mul(1.3).add(0.15), isFin);
      return { colour, rough: float(0.6) };
    },
  );
}

export function clamMaterial(): THREE.MeshStandardNodeMaterial {
  return material(
    (p, fin, _pivot, _hinge, ia) => {
      const mantle = step(0.5, fin.x);
      const open = ia.y;
      // the valves swing apart on the hinge; the mantle spreads between their lips and draws down as they shut
      const valveZ = p.z.add(fin.z.mul(open).mul(0.13).mul(fin.y).mul(fin.y));
      const mantleZ = fin.z.mul(open.mul(0.15).add(0.012));
      return vec3(p.x, p.y.sub(mantle.mul(float(1).sub(open)).mul(0.1)), mix(valveZ, mantleZ, mantle));
    },
    (fin, il, ia) => {
      const g = positionGeometry as N;
      const mantle = step(0.5, fin.x);
      const uv = attribute("uv", "vec2") as N;
      // the shell: chalky, with growth lines, greened by algae toward the hinge
      const lines = smoothstep(0.35, 0.5, abs(fract(fin.y.mul(11)).sub(0.5)));
      let shell: N = mix(vec3(0.5, 0.46, 0.38), vec3(0.34, 0.31, 0.26), lines.mul(0.6));
      shell = mix(shell, vec3(0.2, 0.27, 0.16), float(1).sub(smoothstep(0.15, 0.9, fin.y)).mul(0.75));
      // the mantle: electric blue, sea green or gold-brown, with a darker pattern and a bright rim of small eyes
      const base = pick(il.x, vec3(0.06, 0.36, 0.95), vec3(0.08, 0.66, 0.5), vec3(0.6, 0.42, 0.1));
      const pattern = smoothstep(-0.1, 0.25, mx_noise_float(vec3(uv.x.mul(34), uv.y.mul(9), il.x.mul(5))));
      const rim = smoothstep(0.72, 0.95, abs(fin.z));
      const dots = step(0.55, fract(uv.x.mul(40))).mul(rim);
      let flesh: N = mix(base.mul(0.3), base, pattern);
      flesh = mix(flesh, base.mul(0.6).add(vec3(0.25, 0.4, 0.35)), dots);
      void g;
      return { colour: mix(shell, flesh, mantle), rough: mix(float(0.85), float(0.3), mantle), glow: flesh.mul(mantle).mul(ia.y).mul(0.05) };
    },
  );
}

export function eelMaterial(): THREE.MeshStandardNodeMaterial {
  return material(
    (p, fin, _pivot, _hinge, ia) => {
      // it sways more the higher up its body, and when it draws down the whole of it sinks into the sand
      const sway = fin.y.mul(fin.y);
      const x = p.x.add(sin(ia.x.add(fin.y.mul(3.2))).mul(0.14).mul(sway));
      const z = p.z.add(sin(ia.x.mul(0.7).add(fin.y.mul(2.1))).mul(0.11).mul(sway));
      return vec3(x, p.y.sub(float(1).sub(ia.y).mul(0.97)), z);
    },
    (_fin, _il) => {
      const g = positionGeometry as N;
      // pale, closely spotted dark, with a dark eye
      const spots = smoothstep(0.2, 0.42, mx_noise_float(vec3(g.x.mul(90), g.y.mul(30), g.z.mul(90))));
      let colour: N = mix(vec3(0.8, 0.76, 0.62), vec3(0.2, 0.16, 0.12), spots.mul(0.85));
      const eyeAt = vec3(abs(g.x), g.y, g.z).sub(vec3(0.026, 0.925, 0.24)).length();
      colour = mix(colour, vec3(0.02, 0.02, 0.02), float(1).sub(smoothstep(0.012, 0.018, eyeAt)));
      return { colour, rough: float(0.5) };
    },
  );
}

export function fanMaterial(): THREE.MeshStandardNodeMaterial {
  return material(
    // the whole fan leans to and fro with the water, its top the most
    (p, fin, _pivot, _hinge, ia) => vec3(p.x.add(sin(ia.x.mul(0.5)).mul(0.015).mul(fin.y)), p.y, p.z.add(sin(ia.x.mul(0.6).add(p.x.mul(3))).mul(0.06).mul(fin.y).mul(fin.y))),
    (_fin, il) => {
      const g = positionGeometry as N;
      // red, orange or violet, with the pale specks of its polyps
      // (the muted colours such fans have at depth: plum, ochre, slate)
      const base = pick(il.x, vec3(0.42, 0.15, 0.2), vec3(0.55, 0.4, 0.18), vec3(0.3, 0.27, 0.42));
      const polyps = smoothstep(0.3, 0.5, mx_noise_float(g.mul(70)));
      const shade = smoothstep(-0.02, 0.02, g.z).mul(0.3).add(0.7);
      return { colour: mix(base, vec3(0.8, 0.76, 0.68), polyps.mul(0.3)).mul(shade), rough: float(0.85) };
    },
  );
}

// ---------------------------------------------------------------------------------------------------------------

const MAKERS: Record<Denizen, { geometry: () => THREE.BufferGeometry; material: () => THREE.Material }> = {
  star: { geometry: starGeometry, material: starMaterial },
  urchin: { geometry: () => urchinGeometry(), material: urchinMaterial },
  crab: { geometry: crabGeometry, material: crabMaterial },
  horse: { geometry: horseGeometry, material: horseMaterial },
  clam: { geometry: clamGeometry, material: clamMaterial },
  eel: { geometry: eelGeometry, material: eelMaterial },
  fan: { geometry: () => fanGeometry(), material: fanMaterial },
};

export class Seabed {
  readonly group = new THREE.Group();
  private readonly herds = new Map<Denizen, Herd>();
  private readonly cells = new Map<number, { i: number; j: number; animals: Animal[] }>();
  private readonly make: number;
  private readonly drop: number;
  private lastX = 1e9;
  private lastZ = 1e9;
  private readonly q = new Float32Array(4);
  private readonly ip = new Float32Array(4);
  private readonly ia = new Float32Array(4);
  private readonly il = new Float32Array(4);

  constructor(readonly ctx: SeabedContext) {
    this.group.name = "seabed";
    [this.make, this.drop] = REACH[ctx.tier] ?? REACH_FULL;
    for (const kind of DENIZENS) {
      const m = MAKERS[kind];
      const herd = new Herd(kind, [{ geometry: m.geometry(), capacity: ROOM[kind], shadow: false }], m.material());
      this.herds.set(kind, herd);
      this.group.add(herd.group);
    }
  }

  private populate(eye: Eye): void {
    for (const [key, c] of this.cells) if (Math.hypot((c.i + 0.5) * CELL - eye.x, (c.j + 0.5) * CELL - eye.z) > this.drop) this.cells.delete(key);
    const span = Math.ceil(this.make / CELL);
    const ci = Math.floor(eye.x / CELL), cj = Math.floor(eye.z / CELL);
    for (let i = ci - span; i <= ci + span; i++)
      for (let j = cj - span; j <= cj + span; j++) {
        if (Math.hypot((i + 0.5) * CELL - eye.x, (j + 0.5) * CELL - eye.z) > this.make) continue;
        const key = mixKey(i, j, 0x5eabed);
        if (!this.cells.has(key)) this.cells.set(key, { i, j, animals: denizens(this.ctx, i, j) });
      }
  }

  update(dt: number, time: number, eye: Eye): void {
    if (Math.hypot(eye.x - this.lastX, eye.z - this.lastZ) > 2) {
      this.lastX = eye.x;
      this.lastZ = eye.z;
      this.populate(eye);
    }
    const { q, ip, ia, il } = this;
    for (const herd of this.herds.values()) herd.begin();
    for (const c of this.cells.values())
      for (const a of c.animals) {
        live(a, this.ctx, dt, time, eye);
        const dx = a.x - eye.x, dy = a.y - eye.y, dz = a.z - eye.z;
        const d = Math.hypot(dx, dy, dz);
        // behind the diver, or too far to be seen at its size: not drawn
        if (d > 2 && (dx * eye.fx + dy * eye.fy + dz * eye.fz) / d < 0.35) continue;
        if (d > this.drop) continue;
        standing(a.yaw, a.kind === "horse" || a.kind === "eel" || a.kind === "fan" ? UP : slope(this.ctx, a.x, a.z), q);
        ip[0] = a.x; ip[1] = a.y; ip[2] = a.z; ip[3] = a.size;
        ia[0] = a.kind === "crab" ? a.phase : a.kind === "horse" ? time * 16 + a.seed * 50 : time * (a.kind === "star" ? 0.5 : 1.1) + a.seed * 30;
        ia[1] = a.kind === "clam" || a.kind === "eel" ? a.show : a.kind === "horse" ? time * 1.1 + a.seed * 9 : a.gait;
        ia[2] = a.kind === "crab" ? a.show : 0;
        ia[3] = 0;
        il[0] = a.variant; il[1] = 0.88 + 0.24 * a.seed; il[2] = 0; il[3] = 0;
        this.herds.get(a.kind)!.push(0, ip, q, ia, il);
      }
    for (const herd of this.herds.values()) herd.end();
  }

  info(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    let animals = 0;
    for (const kind of DENIZENS) {
      const all: Animal[] = [];
      for (const c of this.cells.values()) for (const a of c.animals) if (a.kind === kind) all.push(a);
      all.sort((a, b) => Math.hypot(a.x - this.lastX, a.z - this.lastZ) - Math.hypot(b.x - this.lastX, b.z - this.lastZ));
      animals += all.length;
      const st = this.herds.get(kind)!.stats();
      out[kind] = { alive: all.length, drawn: st.drawn[0], triangles: st.triangles, at: all.slice(0, 8).map((a) => [+a.x.toFixed(2), +a.y.toFixed(2), +a.z.toFixed(2), a.variant, a.mode]) };
    }
    return { animals, cells: this.cells.size, ...out };
  }
}
