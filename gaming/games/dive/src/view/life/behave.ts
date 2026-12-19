// What the fishes want, group by group: the rules of each way of life on the reef.
//
//   cloud   sea goldies and chromis over a coral head: each holds a station above the coral facing into the current,
//           darts out a little way to snap at plankton and drops back; when the diver comes close the cloud sinks
//           toward the coral and draws in;
//   loose   sergeants in the open water near a head: they wander from point to point a few metres up, loosely together;
//   school  fusiliers in mid-water: they swim as one (separation, alignment, cohesion) along a path of their own,
//           a fright spreads through them from fish to fish, and they flow round the diver;
//   pair    butterflyfish: two always together, travelling over the reef and stopping to pick at it nose-down;
//   graze   parrotfish: rowing from rock to rock, biting at the rock a few times head-down, moving on;
//   patrol  surgeonfish: up and down a stretch of the crest, their own territory;
//   cruise  the humphead wrasse: a slow round of its range, a few metres over the bottom;
//   hang    snappers by day: a close shoal that hardly moves, every fish facing the current in the shelter of a
//           head or an overhang; it opens round the diver as a curtain does and closes again behind;
//   roam    the angelfish: alone on a range of its own, and curious: it comes to look at a diver who is near,
//           turns its flank to them for a moment and goes on its way;
//   hunt    trevally: a small pack on a long round of the reef's edge that cruises and then runs; the small fish
//           of every head it passes take cover as they do from the diver;
//   clean   the cleaner wrasse: at its station by a head it dances, bobbing tail-up along a short figure of eight,
//           and it comes out to a diver who waits close by.
import type { Eye, Home, Obstacle } from "./types";
import { type Pool, move } from "./sim";
import { UPSTREAM, clamp, lerp, seeded, smooth } from "./util";

export type Kind = "cloud" | "loose" | "school" | "pair" | "graze" | "patrol" | "cruise" | "hang" | "roam" | "hunt" | "clean";
export interface Group {
  key: number;
  kind: Kind;
  pool: Pool;
  members: number[];
  /** the home or anchor: for a head, the centre of its top and its radius */
  x: number;
  y: number;
  z: number;
  r: number;
  /** the floor at the anchor */
  floor: number;
  obstacles: Obstacle[];
  /** a direction of its own (a path's long axis, a territory's line), radians */
  dir: number;
  /** numbers of its own for its path */
  a: number;
  b: number;
  fear: number;
  rnd: () => number;
  /** frames since the floor was last read for each member, staggered */
  tick: number;
}

/** The height of the top of a head at distance ρ from its centre: a low dome falling to its rim. */
export const headSurface = (g: Group, rho: number): number => Math.max(g.floor + 0.2, g.y - 1.4 * (rho / Math.max(g.r, 0.5)) ** 2);

/**
 * Where the hunters are, for the small fish to fear: x, y, z of each, as they were at the last step (`seen`) and as
 * they are being told at this one (`told`). The sea turns the page once a step.
 */
let seen: number[] = [];
let told: number[] = [];
export function turnHunters(): void {
  const t = seen;
  seen = told;
  told = t;
  told.length = 0;
}
/** How near a hunter is to a group's water: 1 inside it, falling to 0 a few metres out. */
function hunted(g: Group): number {
  let k = 0;
  for (let i = 0; i < seen.length; i += 3) {
    const d = Math.hypot(seen[i]! - g.x, (seen[i + 1]! - g.y) * 0.8, seen[i + 2]! - g.z);
    k = Math.max(k, smooth(g.r + 4.5, g.r + 1.5, d));
  }
  return k;
}

/** Steer round the solid rocks near a group: push out of each, sideways, while below its top. */
function avoidRocks(g: Group, i: number, out: { x: number; z: number }): void {
  const p = g.pool;
  const x = p.px[i]!, y = p.py[i]!, z = p.pz[i]!;
  out.x = 0;
  out.z = 0;
  for (const o of g.obstacles) {
    if (y > o.y + o.r * 0.25) continue;
    const dx = x - o.x, dz = z - o.z;
    const d = Math.hypot(dx, dz);
    const R = o.r * 0.85 + 0.25;
    if (d < R && d > 1e-4) {
      const push = (R - d) / R;
      out.x += (dx / d) * push * 1.5;
      out.z += (dz / d) * push * 1.5;
    }
  }
}

/** Flee the diver: a push away from the eye inside `shy` metres, strongest close; returns how afraid (0..1). */
function shyOf(p: Pool, i: number, eye: Eye, shy: number, out: { x: number; y: number; z: number }): number {
  const dx = p.px[i]! - eye.x, dy = p.py[i]! - eye.y, dz = p.pz[i]! - eye.z;
  const d = Math.hypot(dx, dy, dz);
  out.x = out.y = out.z = 0;
  if (d > shy || d < 1e-4) return 0;
  const k = 1 - d / shy;
  out.x = (dx / d) * k;
  out.y = (dy / d) * k;
  out.z = (dz / d) * k;
  return k;
}

const away = { x: 0, y: 0, z: 0 };
const rock = { x: 0, z: 0 };

function capSpeed(p: Pool, i: number, max: number): void {
  const s = Math.hypot(p.wx[i]!, p.wy[i]!, p.wz[i]!);
  if (s > max) {
    p.wx[i] = (p.wx[i]! / s) * max;
    p.wy[i] = (p.wy[i]! / s) * max;
    p.wz[i] = (p.wz[i]! / s) * max;
  }
}

/** Seek a point, arriving gently. */
function seek(p: Pool, i: number, tx: number, ty: number, tz: number, speed: number, slowing: number): void {
  const dx = tx - p.px[i]!, dy = ty - p.py[i]!, dz = tz - p.pz[i]!;
  const d = Math.hypot(dx, dy, dz);
  if (d < 1e-5) { p.wx[i] = p.wy[i] = p.wz[i] = 0; return; }
  const s = speed * Math.min(1, d / slowing);
  p.wx[i] = (dx / d) * s;
  p.wy[i] = (dy / d) * s;
  p.wz[i] = (dz / d) * s;
}

/** Place the members of a new group (stations, targets) and set them where they would be. */
export function settle(g: Group): void {
  const p = g.pool;
  const sp = p.species;
  const rnd = g.rnd;
  let k = -1;
  for (const i of g.members) {
    k++;
    const a = rnd() * Math.PI * 2;
    const seed = rnd();
    p.seed[i] = seed;
    p.timer[i] = rnd() * 3;
    if (g.kind === "cloud") {
      const anthias = sp.key === "anthias";
      const rho = Math.sqrt(rnd()) * g.r * (anthias ? 0.95 : 0.55);
      const lift = anthias ? 0.3 + rnd() ** 1.4 * 2.6 : 0.1 + rnd() * 0.65;
      let sx = g.x + Math.cos(a) * rho;
      let sz = g.z + Math.sin(a) * rho;
      if (anthias) { sx += UPSTREAM.x * g.r * 0.3; sz += UPSTREAM.z * g.r * 0.3; }
      p.sx[i] = sx;
      p.sz[i] = sz;
      p.sy[i] = headSurface(g, Math.hypot(sx - g.x, sz - g.z)) + lift;
      p.place(i, sx, p.sy[i]!, sz, UPSTREAM.x + (seed - 0.5) * 0.6, UPSTREAM.z);
    } else if (g.kind === "loose") {
      const rho = Math.sqrt(rnd()) * (g.r + 2.5);
      p.tx[i] = g.x + Math.cos(a) * rho;
      p.tz[i] = g.z + Math.sin(a) * rho;
      p.ty[i] = Math.min(-1.6, g.y + 1 + rnd() * 3);
      p.place(i, p.tx[i]!, p.ty[i]!, p.tz[i]!, Math.cos(a + 1.6), Math.sin(a + 1.6));
    } else if (g.kind === "school") {
      // an offset of its own inside the school, long along the way it swims
      p.sx[i] = (rnd() - 0.5) * 2;
      p.sy[i] = (rnd() - 0.5) * 2;
      p.sz[i] = (rnd() - 0.5) * 2;
      const [lx, ly, lz] = leader(g, 0);
      p.place(i, lx + p.sx[i]! * 5, ly + p.sy[i]! * 1.5, lz + p.sz[i]! * 3, Math.cos(g.dir), Math.sin(g.dir));
    } else if (g.kind === "hang") {
      // a place of its own in the shoal: spread evenly over a flat lens (a sunflower's seeds), in three layers
      const n = g.members.length;
      const rho = g.r * Math.sqrt((k + 0.5) / n);
      const ang = k * 2.39996 + g.key;
      p.sx[i] = g.x + Math.cos(ang) * rho + (rnd() - 0.5) * 0.12;
      p.sz[i] = g.z + Math.sin(ang) * rho + (rnd() - 0.5) * 0.12;
      p.sy[i] = g.y + (((k * 0.618) % 1) - 0.5) * Math.max(0.5, g.a) + (rnd() - 0.5) * 0.1;
      p.place(i, p.sx[i]!, p.sy[i]!, p.sz[i]!, UPSTREAM.x + (seed - 0.5) * 0.25, UPSTREAM.z);
    } else if (g.kind === "hunt") {
      // a place in the pack: a wedge behind its point
      const row = Math.ceil(k / 2);
      const side = k === 0 ? 0 : k % 2 ? 1 : -1;
      p.sx[i] = side * row * (0.55 + 0.2 * rnd());
      p.sz[i] = -row * (0.7 + 0.3 * rnd());
      p.sy[i] = (rnd() - 0.5) * 0.5;
      const [lx, ly, lz] = hunter(g, 0);
      p.place(i, lx + p.sx[i]!, ly + p.sy[i]!, lz + p.sz[i]!, Math.cos(g.dir), Math.sin(g.dir));
    } else if (g.kind === "clean") {
      // a station just off the head's flank, each on its own side
      const rho = g.r * (0.75 + 0.2 * rnd());
      p.sx[i] = g.x + Math.cos(a) * rho;
      p.sz[i] = g.z + Math.sin(a) * rho;
      p.sy[i] = headSurface(g, rho) + 0.3 + 0.25 * rnd();
      p.place(i, p.sx[i]!, p.sy[i]!, p.sz[i]!, Math.cos(a + 1.6), Math.sin(a + 1.6));
    } else if (g.kind === "pair" || g.kind === "graze") {
      // already at the rock, picking or biting
      pickPoint(g, rnd, pt, g.kind === "graze" ? 1.05 : 0.9);
      const hang = g.kind === "graze" ? sp.length * 0.62 : 0.12 + sp.length * 0.5;
      p.sx[i] = pt[0]!; p.sy[i] = pt[1]!; p.sz[i] = pt[2]!;
      p.tx[i] = pt[0]! + pt[3]! * hang; p.ty[i] = pt[1]! + pt[4]! * hang; p.tz[i] = pt[2]! + pt[5]! * hang;
      p.place(i, p.tx[i]!, p.ty[i]!, p.tz[i]!, -pt[3]! + Math.cos(a) * 0.3, -pt[5]! + Math.sin(a) * 0.3);
      p.mode[i] = 1;
      p.timer[i] = 0.5 + 2 * rnd();
    } else {
      const rho = (0.3 + 0.6 * rnd()) * g.r;
      const x = g.x + Math.cos(a) * rho;
      const z = g.z + Math.sin(a) * rho;
      p.place(i, x, Math.min(-2, g.floor + 1 + rnd()), z, Math.cos(a + 1.6), Math.sin(a + 1.6));
      p.tx[i] = x; p.ty[i] = p.py[i]!; p.tz[i] = z;
      p.mode[i] = 0;
      p.timer[i] = 0;
    }
    p.floor[i] = g.floor;
    p.low[i] = g.floor;
  }
}

/** Where a school's path is at a moment: an elongated loop round its anchor, rising and falling a little. */
export function leader(g: Group, time: number): [number, number, number] {
  const w = 0.62 / Math.max(6, (g.a + g.b) * 0.5);
  const ph = time * w + g.key * 1e-3;
  const ca = Math.cos(g.dir), sa = Math.sin(g.dir);
  const u = Math.cos(ph) * g.a;
  const v = Math.sin(ph) * g.b;
  return [g.x + ca * u - sa * v, g.y + Math.sin(ph * 0.7 + 1.3) * 1.2, g.z + sa * u + ca * v];
}

/** One step of a group's rules, then of its members' bodies. */
export function behave(g: Group, dt: number, time: number, eye: Eye, sx: number, sz: number, floorAt: (x: number, z: number) => number): void {
  const p = g.pool;
  const sp = p.species;
  const ms = g.members;
  g.tick++;
  // the floor under each member, read a few at a time
  for (let k = 0; k < ms.length; k++) {
    if ((k + g.tick) % 6 !== 0) continue;
    const i = ms[k]!;
    p.floor[i] = floorAt(p.px[i]!, p.pz[i]!);
  }
  // how near the diver is to the group as a whole
  const dEye = Math.hypot(eye.x - g.x, Math.max(0, eye.y - g.y) * 0.8, eye.z - g.z);
  const near = smooth(g.r + (sp.key === "anthias" ? 5 : 3.5), g.r + 1, dEye);
  // (the small fish of a head fear a hunting pack as they fear the diver)
  const dread = g.kind === "cloud" || g.kind === "loose" ? Math.max(near, hunted(g)) : near;
  g.fear += (dread - g.fear) * Math.min(1, dt * (dread > g.fear ? 3 : 0.45));

  switch (g.kind) {
    case "cloud": cloud(g, dt, time, eye); break;
    case "loose": loose(g, dt, time, eye); break;
    case "school": school(g, dt, time, eye); break;
    case "pair": pair(g, dt, time, eye); break;
    case "graze": graze(g, dt, time, eye); break;
    case "patrol": patrol(g, dt, time, eye, floorAt); break;
    case "cruise": cruise(g, dt, time, eye, floorAt); break;
    case "hang": hang(g, dt, time, eye); break;
    case "roam": roam(g, dt, time, eye, floorAt); break;
    case "hunt": hunt(g, dt, time, eye); break;
    case "clean": clean(g, dt, time, eye); break;
  }
  const carry = sp.length < 0.1 ? 0.75 : sp.length < 0.2 ? 0.45 : 0.2;
  for (const i of ms) {
    avoidRocks(g, i, rock);
    p.wx[i] = p.wx[i]! + rock.x * sp.cruise;
    p.wz[i] = p.wz[i]! + rock.z * sp.cruise;
    move(p, i, dt, sx, sz, carry);
  }
}

function cloud(g: Group, dt: number, time: number, eye: Eye): void {
  const p = g.pool;
  const sp = p.species;
  const ms = g.members;
  const anthias = sp.key === "anthias";
  const sep = sp.length * 2.4;
  for (let k = 0; k < ms.length; k++) {
    const i = ms[k]!;
    const seed = p.seed[i]!;
    // the station, swaying slowly, sinking toward the coral as the cloud takes fright
    const rho = Math.hypot(p.sx[i]! - g.x, p.sz[i]! - g.z);
    const surf = headSurface(g, rho);
    const f = g.fear;
    let tx = lerp(p.sx[i]!, g.x, f * 0.35) + Math.sin(time * 0.31 + seed * 40) * 0.18;
    let tz = lerp(p.sz[i]!, g.z, f * 0.35) + Math.cos(time * 0.27 + seed * 31) * 0.18;
    let ty = lerp(p.sy[i]!, surf + 0.1 + seed * 0.25, f * 0.9) + Math.sin(time * 0.43 + seed * 17) * 0.12;
    // a dart for plankton: out into the current and back
    p.timer[i] = p.timer[i]! - dt;
    if (p.mode[i] === 1) {
      tx = p.tx[i]!; ty = p.ty[i]!; tz = p.tz[i]!;
      if (p.timer[i]! <= 0) { p.mode[i] = 0; p.timer[i] = 1.5 + 3 * g.rnd(); }
    } else if (p.timer[i]! <= 0) {
      if (f < 0.4 && g.rnd() < (anthias ? 0.45 : 0.25)) {
        const reach = anthias ? 0.35 + 0.7 * g.rnd() : 0.2 + 0.3 * g.rnd();
        const side = (g.rnd() - 0.5) * 0.8;
        p.tx[i] = p.px[i]! + (UPSTREAM.x + side * UPSTREAM.z) * reach;
        p.tz[i] = p.pz[i]! + (UPSTREAM.z - side * UPSTREAM.x) * reach;
        p.ty[i] = p.py[i]! + (g.rnd() - 0.3) * 0.3;
        p.mode[i] = 1;
        p.timer[i] = 0.35 + 0.4 * g.rnd();
      } else p.timer[i] = 0.8 + 2.5 * g.rnd();
    }
    const dart = p.mode[i] === 1;
    seek(p, i, tx, ty, tz, dart ? sp.burst * 0.7 : sp.cruise * (1 + f * 2.5), dart ? 0.12 : 0.6);
    // keep a little apart from the others
    for (let q = 0; q < ms.length; q++) {
      if (q === k) continue;
      const j = ms[q]!;
      const dx = p.px[i]! - p.px[j]!, dy = p.py[i]! - p.py[j]!, dz = p.pz[i]! - p.pz[j]!;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > sep * sep || d2 < 1e-8) continue;
      const d = Math.sqrt(d2);
      const push = ((sep - d) / sep) * sp.cruise * 2.5;
      p.wx[i] = p.wx[i]! + (dx / d) * push;
      p.wy[i] = p.wy[i]! + (dy / d) * push * 0.5;
      p.wz[i] = p.wz[i]! + (dz / d) * push;
    }
    // and from the diver: away, and down into the coral
    const k2 = shyOf(p, i, eye, sp.shy, away);
    if (k2 > 0) {
      p.wx[i] = p.wx[i]! + away.x * sp.burst * k2;
      p.wy[i] = p.wy[i]! + (away.y - 0.6) * sp.burst * k2 * 0.6;
      p.wz[i] = p.wz[i]! + away.z * sp.burst * k2;
      p.mode[i] = 0;
    }
    capSpeed(p, i, sp.burst);
    // face into the current, each a little its own way
    const turn = (seed - 0.5) * 0.7 + Math.sin(time * 0.5 + seed * 20) * 0.25;
    const c = Math.cos(turn), s = Math.sin(turn);
    p.fx[i] = UPSTREAM.x * c - UPSTREAM.z * s;
    p.fz[i] = UPSTREAM.x * s + UPSTREAM.z * c;
    p.fy[i] = (seed - 0.45) * 0.35;
    p.maxPitch[i] = 0.7;
  }
}

function loose(g: Group, dt: number, time: number, eye: Eye): void {
  const p = g.pool;
  const sp = p.species;
  const ms = g.members;
  let cx = 0, cy = 0, cz = 0;
  for (const i of ms) { cx += p.px[i]!; cy += p.py[i]!; cz += p.pz[i]!; }
  cx /= ms.length; cy /= ms.length; cz /= ms.length;
  for (let k = 0; k < ms.length; k++) {
    const i = ms[k]!;
    p.timer[i] = p.timer[i]! - dt;
    const dT = Math.hypot(p.tx[i]! - p.px[i]!, p.tz[i]! - p.pz[i]!);
    if (p.timer[i]! <= 0 || dT < 0.4) {
      // a new point to swim to, within the group's water, nearer the coral when the diver is near
      const a = g.rnd() * Math.PI * 2;
      const rho = Math.sqrt(g.rnd()) * (g.r + 2.5) * (1 - g.fear * 0.4);
      p.tx[i] = g.x + Math.cos(a) * rho;
      p.tz[i] = g.z + Math.sin(a) * rho;
      p.ty[i] = Math.min(-1.6, g.y + lerp(1 + g.rnd() * 3, 0.5 + g.rnd(), g.fear));
      p.timer[i] = 3 + 5 * g.rnd();
    }
    seek(p, i, p.tx[i]!, p.ty[i]!, p.tz[i]!, sp.cruise * (0.45 + 0.25 * Math.sin(time * 0.4 + p.seed[i]! * 9)), 1.2);
    // loosely together: toward the others, aligned a little with the near ones, apart from the nearest
    p.wx[i] = p.wx[i]! + (cx - p.px[i]!) * 0.04;
    p.wy[i] = p.wy[i]! + (cy - p.py[i]!) * 0.04;
    p.wz[i] = p.wz[i]! + (cz - p.pz[i]!) * 0.04;
    for (let q = 0; q < ms.length; q++) {
      if (q === k) continue;
      const j = ms[q]!;
      const dx = p.px[i]! - p.px[j]!, dy = p.py[i]! - p.py[j]!, dz = p.pz[i]! - p.pz[j]!;
      const d = Math.hypot(dx, dy, dz);
      if (d < 0.5 && d > 1e-4) {
        const push = ((0.5 - d) / 0.5) * sp.cruise;
        p.wx[i] = p.wx[i]! + (dx / d) * push;
        p.wy[i] = p.wy[i]! + (dy / d) * push;
        p.wz[i] = p.wz[i]! + (dz / d) * push;
      } else if (d < 1.6) {
        p.wx[i] = p.wx[i]! + p.vx[j]! * 0.15;
        p.wz[i] = p.wz[i]! + p.vz[j]! * 0.15;
      }
    }
    const k2 = shyOf(p, i, eye, sp.shy, away);
    if (k2 > 0) {
      p.wx[i] = p.wx[i]! + away.x * sp.burst * k2;
      p.wy[i] = p.wy[i]! + away.y * sp.burst * k2 * 0.5;
      p.wz[i] = p.wz[i]! + away.z * sp.burst * k2;
    }
    capSpeed(p, i, sp.burst);
    p.fx[i] = p.fy[i] = p.fz[i] = 0;
    p.maxPitch[i] = 0.5;
  }
}

function school(g: Group, dt: number, time: number, eye: Eye): void {
  const p = g.pool;
  const sp = p.species;
  const ms = g.members;
  const [lx, ly, lz] = leader(g, time);
  const [nx, , nz] = leader(g, time + 1);
  // the path's heading, for the school's long axis
  let ux = nx - lx, uz = nz - lz;
  const ul = Math.hypot(ux, uz) || 1;
  ux /= ul; uz /= ul;
  // (a school of long fish keeps wider: the distances are the fusilier's, grown with the fish)
  const big = Math.max(1, sp.length / 0.3);
  const sepR = 0.34 * big, aliR = 1.2 * big, cohR = 2.2 * big;
  // fear spreads: a fish that sees another bolt bolts too
  for (const i of ms) p.fear[i] = Math.max(0, p.fear[i]! - dt * 0.7);
  for (let k = 0; k < ms.length; k++) {
    const i = ms[k]!;
    const x = p.px[i]!, y = p.py[i]!, z = p.pz[i]!;
    let sxa = 0, sya = 0, sza = 0, ax = 0, ay = 0, az = 0, n = 0, cx = 0, cy = 0, cz = 0, m = 0, fearMax = 0;
    for (let q = 0; q < ms.length; q++) {
      if (q === k) continue;
      const j = ms[q]!;
      const dx = x - p.px[j]!, dy = y - p.py[j]!, dz = z - p.pz[j]!;
      if (Math.abs(dx) > cohR || Math.abs(dz) > cohR || Math.abs(dy) > cohR) continue;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < sepR * sepR && d2 > 1e-8) {
        const d = Math.sqrt(d2);
        const s = (sepR - d) / sepR / d;
        sxa += dx * s; sya += dy * s; sza += dz * s;
      }
      if (d2 < aliR * aliR) { ax += p.vx[j]!; ay += p.vy[j]!; az += p.vz[j]!; n++; fearMax = Math.max(fearMax, p.fear[j]!); }
      if (d2 < cohR * cohR) { cx += p.px[j]!; cy += p.py[j]!; cz += p.pz[j]!; m++; }
    }
    if (fearMax * 0.86 > p.fear[i]!) p.fear[i] = fearMax * 0.86;
    // the fish's own place in the school, about the path point: long along the path, flat
    const len = 2.2 + Math.sqrt(ms.length) * 0.32;
    const ox = ux * p.sx[i]! * len - uz * p.sz[i]! * len * 0.45;
    const oz = uz * p.sx[i]! * len + ux * p.sz[i]! * len * 0.45;
    const tx = lx + ox, ty = ly + p.sy[i]! * len * 0.25, tz = lz + oz;
    const dx = tx - x, dy = ty - y, dz = tz - z;
    const dist = Math.hypot(dx, dy, dz) || 1;
    const cruise = sp.cruise * (1 + p.fear[i]! * 2.8);
    // seek: gently along the path, harder when far from one's place
    let wx = ux * cruise * 0.9 + (dx / dist) * cruise * clamp(dist / 4, 0.1, 1.2);
    let wy = (dy / dist) * cruise * clamp(dist / 4, 0.05, 0.6);
    let wz = uz * cruise * 0.9 + (dz / dist) * cruise * clamp(dist / 4, 0.1, 1.2);
    if (n) { wx += (ax / n - p.vx[i]!) * 0.8; wy += (ay / n - p.vy[i]!) * 0.4; wz += (az / n - p.vz[i]!) * 0.8; }
    if (m) { wx += (cx / m - x) * 0.25; wy += (cy / m - y) * 0.15; wz += (cz / m - z) * 0.25; }
    wx += sxa * cruise * 1.6; wy += sya * cruise * 0.8; wz += sza * cruise * 1.6;
    // the diver: a wide berth, and a fright that passes on
    const k2 = shyOf(p, i, eye, sp.shy, away);
    if (k2 > 0) {
      p.fear[i] = Math.max(p.fear[i]!, Math.min(1, k2 * 2));
      wx += away.x * sp.burst * k2 * 2;
      wy += away.y * sp.burst * k2;
      wz += away.z * sp.burst * k2 * 2;
    }
    p.wx[i] = wx; p.wy[i] = wy; p.wz[i] = wz;
    capSpeed(p, i, sp.burst);
    p.fx[i] = p.fy[i] = p.fz[i] = 0;
    p.low[i] = p.floor[i]! + 1.6;
    p.maxPitch[i] = 0.45;
  }
}

/** A point on the rock of a head to pick at, and where a fish hangs to do it. */
function pickPoint(g: Group, rnd: () => number, out: number[], spread = 0.9): void {
  const a = rnd() * Math.PI * 2;
  const rho = (0.15 + spread * rnd()) * g.r;
  const x = g.x + Math.cos(a) * rho;
  const z = g.z + Math.sin(a) * rho;
  const y = headSurface(g, rho);
  // the rock point, and the outward direction of the rock there (up on the top, out on the flank)
  const slope = clamp(rho / g.r, 0, 1);
  out[0] = x; out[1] = y; out[2] = z;
  out[3] = Math.cos(a) * slope; out[4] = 1 - slope * 0.6; out[5] = Math.sin(a) * slope;
}
const pt = [0, 0, 0, 0, 0, 0];

function pair(g: Group, dt: number, time: number, eye: Eye): void {
  const p = g.pool;
  const sp = p.species;
  const [a, b] = g.members as [number, number | undefined];
  if (a === undefined) return;
  // the leader
  p.timer[a] = p.timer[a]! - dt;
  const fright = shyOf(p, a, eye, sp.shy, away);
  if (fright > 0.1 && p.mode[a] === 1) { p.mode[a] = 0; p.timer[a] = 0; }
  if (p.mode[a] === 0) {
    const d = Math.hypot(p.tx[a]! - p.px[a]!, p.ty[a]! - p.py[a]!, p.tz[a]! - p.pz[a]!);
    if (p.timer[a]! <= 0 && d > 2.5) p.timer[a] = 0.1;
    if (d < 0.18 || p.timer[a]! < -12) {
      p.mode[a] = 1;
      p.timer[a] = 1.4 + 2.6 * g.rnd();
    }
  } else if (p.timer[a]! <= 0) {
    // done picking here: to another place on the head, away from the diver if the diver is near
    pickPoint(g, g.rnd, pt);
    if (Math.hypot(pt[0]! - eye.x, pt[2]! - eye.z) < sp.shy + 1) pickPoint(g, g.rnd, pt);
    const hang = 0.12 + sp.length * 0.5;
    p.tx[a] = pt[0]! + pt[3]! * hang; p.ty[a] = pt[1]! + pt[4]! * hang; p.tz[a] = pt[2]! + pt[5]! * hang;
    // remember the rock point in the station slots
    p.sx[a] = pt[0]!; p.sy[a] = pt[1]!; p.sz[a] = pt[2]!;
    p.mode[a] = 0;
    p.timer[a] = 0;
  }
  if (p.mode[a] === 1) {
    // hang head-down at the rock, picking: small jabs
    const jab = Math.max(0, Math.sin(time * 5.5 + p.seed[a]! * 30)) * 0.05;
    seek(p, a, p.tx[a]! - (p.tx[a]! - p.sx[a]!) * jab * 4, p.ty[a]!, p.tz[a]! - (p.tz[a]! - p.sz[a]!) * jab * 4, sp.cruise * 0.4, 0.2);
    p.fx[a] = p.sx[a]! - p.px[a]!;
    p.fy[a] = p.sy[a]! - p.py[a]! - 0.05;
    p.fz[a] = p.sz[a]! - p.pz[a]!;
    p.maxPitch[a] = 1.05;
  } else {
    seek(p, a, p.tx[a]!, p.ty[a]!, p.tz[a]!, sp.cruise * (1 + fright * 2), 0.5);
    p.fx[a] = p.fy[a] = p.fz[a] = 0;
    p.maxPitch[a] = 0.6;
  }
  if (fright > 0) {
    p.wx[a] = p.wx[a]! + away.x * sp.burst * fright;
    p.wz[a] = p.wz[a]! + away.z * sp.burst * fright;
  }
  capSpeed(p, a, sp.burst);
  if (b === undefined) return;
  // the partner: beside the leader, a little behind, picking beside it
  const hl = Math.hypot(p.hx[a]!, p.hz[a]!) || 1;
  const fx = p.hx[a]! / hl, fz = p.hz[a]! / hl;
  const side = p.seed[b]! > 0.5 ? 1 : -1;
  const off = 0.22 + sp.length * 1.2;
  const tx = p.px[a]! - fz * off * side - fx * 0.12;
  const tz = p.pz[a]! + fx * off * side - fz * 0.12;
  const ty = p.py[a]! + 0.04;
  seek(p, b, tx, ty, tz, sp.cruise * 1.4, 0.35);
  if (p.mode[a] === 1) {
    p.fx[b] = p.sx[a]! - fz * off * side - p.px[b]!;
    p.fy[b] = p.sy[a]! - p.py[b]! - 0.05;
    p.fz[b] = p.sz[a]! + fx * off * side - p.pz[b]!;
    p.maxPitch[b] = 1.05;
  } else {
    p.fx[b] = p.hx[a]!; p.fy[b] = p.hy[a]!; p.fz[b] = p.hz[a]!;
    p.maxPitch[b] = 0.6;
  }
  const fb = shyOf(p, b, eye, sp.shy, away);
  if (fb > 0) {
    p.wx[b] = p.wx[b]! + away.x * sp.burst * fb;
    p.wz[b] = p.wz[b]! + away.z * sp.burst * fb;
  }
  capSpeed(p, b, sp.burst);
}

function graze(g: Group, dt: number, time: number, eye: Eye): void {
  const p = g.pool;
  const sp = p.species;
  for (const i of g.members) {
    p.timer[i] = p.timer[i]! - dt;
    const fright = shyOf(p, i, eye, sp.shy, away);
    if (fright > 0.15 && p.mode[i] === 1) { p.mode[i] = 0; p.timer[i] = 0; }
    if (p.mode[i] === 0) {
      const d = Math.hypot(p.tx[i]! - p.px[i]!, p.ty[i]! - p.py[i]!, p.tz[i]! - p.pz[i]!);
      if (d < 0.22 || p.timer[i]! < -15) { p.mode[i] = 1; p.timer[i] = 2.5 + 3.5 * g.rnd(); }
      else if (p.timer[i]! <= 0 && d < 0.5) p.timer[i] = 0;
    } else if (p.timer[i]! <= 0) {
      pickPoint(g, g.rnd, pt, 1.05);
      if (Math.hypot(pt[0]! - eye.x, pt[2]! - eye.z) < sp.shy + 1.5) pickPoint(g, g.rnd, pt, 1.05);
      const hang = sp.length * 0.62;
      p.tx[i] = pt[0]! + pt[3]! * hang; p.ty[i] = pt[1]! + pt[4]! * hang; p.tz[i] = pt[2]! + pt[5]! * hang;
      p.sx[i] = pt[0]!; p.sy[i] = pt[1]!; p.sz[i] = pt[2]!;
      p.mode[i] = 0;
      p.timer[i] = 0;
    }
    if (p.mode[i] === 1) {
      // biting: the head goes down to the rock and comes up, about once a second
      const bite = Math.max(0, Math.sin(time * 5.2 + p.seed[i]! * 50));
      seek(p, i, lerp(p.tx[i]!, p.sx[i]!, bite * 0.25), lerp(p.ty[i]!, p.sy[i]!, bite * 0.25), lerp(p.tz[i]!, p.sz[i]!, bite * 0.25), sp.cruise * 0.35, 0.15);
      p.fx[i] = p.sx[i]! - p.px[i]!;
      p.fy[i] = p.sy[i]! - p.py[i]! - 0.1 - bite * 0.12;
      p.fz[i] = p.sz[i]! - p.pz[i]!;
      p.maxPitch[i] = 1.0;
    } else {
      seek(p, i, p.tx[i]!, p.ty[i]! + 0.4, p.tz[i]!, sp.cruise * (1 + fright * 2), 1);
      p.fx[i] = p.fy[i] = p.fz[i] = 0;
      p.maxPitch[i] = 0.6;
    }
    if (fright > 0) {
      p.wx[i] = p.wx[i]! + away.x * sp.burst * fright;
      p.wy[i] = p.wy[i]! + Math.max(0, away.y) * sp.burst * fright * 0.4;
      p.wz[i] = p.wz[i]! + away.z * sp.burst * fright;
    }
    capSpeed(p, i, sp.burst);
  }
}

function patrol(g: Group, dt: number, time: number, eye: Eye, floorAt: (x: number, z: number) => number): void {
  const p = g.pool;
  const sp = p.species;
  for (const i of g.members) {
    p.timer[i] = p.timer[i]! - dt;
    const d = Math.hypot(p.tx[i]! - p.px[i]!, p.tz[i]! - p.pz[i]!);
    if (d < 1 || p.timer[i]! <= 0) {
      // to the other end of the beat, or a turn about the middle
      const end = p.mode[i] === 0 ? 1 : -1;
      p.mode[i] = p.mode[i] === 0 ? 1 : 0;
      const along = end * g.a * (0.6 + 0.4 * g.rnd());
      const across = (g.rnd() - 0.5) * 3;
      const x = g.x + Math.cos(g.dir) * along - Math.sin(g.dir) * across;
      const z = g.z + Math.sin(g.dir) * along + Math.cos(g.dir) * across;
      p.tx[i] = x; p.tz[i] = z; p.ty[i] = Math.min(-1.6, floorAt(x, z) + 0.7 + 1.2 * g.rnd());
      p.timer[i] = 12 + 8 * g.rnd();
    }
    const wob = Math.sin(time * 0.6 + p.seed[i]! * 13) * 0.4;
    seek(p, i, p.tx[i]! + wob, p.ty[i]!, p.tz[i]! - wob, sp.cruise * (0.7 + 0.2 * Math.sin(time * 0.3 + p.seed[i]! * 5)), 1.5);
    const k2 = shyOf(p, i, eye, sp.shy, away);
    if (k2 > 0) {
      p.wx[i] = p.wx[i]! + away.x * sp.burst * k2;
      p.wz[i] = p.wz[i]! + away.z * sp.burst * k2;
    }
    capSpeed(p, i, sp.burst);
    p.fx[i] = p.fy[i] = p.fz[i] = 0;
    p.low[i] = p.floor[i]! + 0.3;
    p.maxPitch[i] = 0.45;
  }
}

function cruise(g: Group, dt: number, time: number, eye: Eye, floorAt: (x: number, z: number) => number): void {
  const p = g.pool;
  const sp = p.species;
  for (const i of g.members) {
    p.timer[i] = p.timer[i]! - dt;
    const d = Math.hypot(p.tx[i]! - p.px[i]!, p.tz[i]! - p.pz[i]!);
    if (d < 2.5 || p.timer[i]! <= 0) {
      const a = g.rnd() * Math.PI * 2;
      const rho = (0.3 + 0.7 * g.rnd()) * g.r;
      const x = g.x + Math.cos(a) * rho;
      const z = g.z + Math.sin(a) * rho;
      p.tx[i] = x; p.tz[i] = z; p.ty[i] = Math.min(-2.5, floorAt(x, z) + 1.6 + 2 * g.rnd());
      p.timer[i] = 40;
    }
    seek(p, i, p.tx[i]!, p.ty[i]!, p.tz[i]!, sp.cruise * (0.65 + 0.2 * Math.sin(time * 0.17 + p.seed[i]! * 7)), 3);
    const k2 = shyOf(p, i, eye, sp.shy, away);
    if (k2 > 0) {
      p.wx[i] = p.wx[i]! + away.x * sp.cruise * k2 * 2;
      p.wz[i] = p.wz[i]! + away.z * sp.cruise * k2 * 2;
    }
    capSpeed(p, i, sp.burst);
    p.fx[i] = p.fy[i] = p.fz[i] = 0;
    p.low[i] = p.floor[i]! + 0.8;
    p.maxPitch[i] = 0.35;
  }
}

/** How far the diver's coming opens a resting shoal: a fish within this of the eye is moved out to it. */
export const PARTING = 1.9;

function hang(g: Group, _dt: number, time: number, eye: Eye): void {
  const p = g.pool;
  const sp = p.species;
  // the shoal breathes as one: a slow sway with the swell, the same for all
  const swayX = Math.sin(time * 0.52 + g.key) * 0.14;
  const swayZ = Math.cos(time * 0.41 + g.key * 1.7) * 0.14;
  for (const i of g.members) {
    const seed = p.seed[i]!;
    let tx = p.sx[i]! + swayX + Math.sin(time * 0.8 + seed * 40) * 0.04;
    let ty = p.sy[i]! + Math.sin(time * 0.6 + seed * 23) * 0.05;
    let tz = p.sz[i]! + swayZ;
    // the diver parts the shoal: a place that would be too near is moved straight out from the eye
    const dx = tx - eye.x, dy = ty - eye.y, dz = tz - eye.z;
    const d = Math.hypot(dx, dy, dz);
    let moved = 0;
    if (d < PARTING && d > 1e-4) {
      moved = (PARTING - d) / PARTING;
      const out = (PARTING - d) / d;
      tx += dx * out; ty += dy * out * 0.5; tz += dz * out;
    }
    seek(p, i, tx, ty, tz, sp.cruise * (0.8 + 3 * moved), 0.35);
    capSpeed(p, i, sp.burst);
    // all one way, into the current
    p.fx[i] = UPSTREAM.x + (seed - 0.5) * 0.22;
    p.fz[i] = UPSTREAM.z;
    p.fy[i] = 0;
    p.maxPitch[i] = 0.3;
  }
}

/** The curious fish: how near the diver must be for it to come, how near it comes, and how long between looks. */
export const CURIOUS = { from: 8, to: 2.3, rest: 28 };

function roam(g: Group, dt: number, time: number, eye: Eye, floorAt: (x: number, z: number) => number): void {
  const p = g.pool;
  const sp = p.species;
  for (const i of g.members) {
    p.timer[i] = p.timer[i]! - dt;
    // (its `fear` is the time until it will care to look at the diver again)
    p.fear[i] = Math.max(0, p.fear[i]! - dt);
    const ex = eye.x - p.px[i]!, ey = eye.y - p.py[i]!, ez = eye.z - p.pz[i]!;
    const dEye = Math.hypot(ex, ey, ez);
    const wander = (): void => {
      const a = g.rnd() * Math.PI * 2;
      const rho = (0.25 + 0.75 * g.rnd()) * g.r;
      const x = g.x + Math.cos(a) * rho;
      const z = g.z + Math.sin(a) * rho;
      p.tx[i] = x; p.tz[i] = z; p.ty[i] = Math.min(-2, floorAt(x, z) + 0.8 + 1.6 * g.rnd());
      p.mode[i] = 0;
      p.timer[i] = 30;
    };
    if (p.mode[i] === 0) {
      const d = Math.hypot(p.tx[i]! - p.px[i]!, p.tz[i]! - p.pz[i]!);
      if (d < 1.2 || p.timer[i]! <= 0) wander();
      if (p.fear[i] === 0 && dEye < CURIOUS.from && dEye > CURIOUS.to + 0.6) { p.mode[i] = 2; p.timer[i] = 14; }
      seek(p, i, p.tx[i]!, p.ty[i]!, p.tz[i]!, sp.cruise * (0.6 + 0.2 * Math.sin(time * 0.21 + p.seed[i]! * 9)), 2);
      p.fx[i] = p.fy[i] = p.fz[i] = 0;
    } else if (p.mode[i] === 2) {
      // coming to look: to a point before the diver's mask, a little to one side
      const side = p.seed[i]! > 0.5 ? 0.5 : -0.5;
      const tx = eye.x + eye.fx * CURIOUS.to - eye.fz * side;
      const tz = eye.z + eye.fz * CURIOUS.to + eye.fx * side;
      const ty = Math.min(-1.5, Math.max(p.floor[i]! + 0.6, eye.y - 0.15));
      seek(p, i, tx, ty, tz, sp.cruise * 0.9, 1.5);
      p.fx[i] = p.fy[i] = p.fz[i] = 0;
      if (Math.hypot(tx - p.px[i]!, tz - p.pz[i]!) < 0.5 || dEye < CURIOUS.to) { p.mode[i] = 3; p.timer[i] = 2.5 + 2.5 * g.rnd(); }
      else if (p.timer[i]! <= 0 || dEye > CURIOUS.from + 4) { p.fear[i] = CURIOUS.rest * 0.5; wander(); }
    } else {
      // the look: still, its flank turned to the diver, one eye on them
      p.wx[i] = p.wy[i] = p.wz[i] = 0;
      const l = Math.hypot(ex, ez) || 1;
      const side = p.seed[i]! > 0.5 ? 1 : -1;
      p.fx[i] = (-ez / l) * side;
      p.fz[i] = (ex / l) * side;
      p.fy[i] = 0;
      if (p.timer[i]! <= 0) { p.fear[i] = CURIOUS.rest; wander(); }
    }
    // too close is too close, whatever it was doing
    const k2 = shyOf(p, i, eye, sp.shy, away);
    if (k2 > 0) {
      p.wx[i] = p.wx[i]! + away.x * sp.burst * k2;
      p.wz[i] = p.wz[i]! + away.z * sp.burst * k2;
      if (p.mode[i] !== 0 && k2 > 0.3) { p.fear[i] = CURIOUS.rest; wander(); }
    }
    capSpeed(p, i, sp.burst);
    p.low[i] = p.floor[i]! + 0.4;
    p.maxPitch[i] = 0.4;
  }
}

/**
 * Where a hunting pack's point is at a moment: a long loop round its anchor, taken unevenly, so the pack idles along
 * one stretch and runs the next. The fourth number is how hard it is running (0 idling .. 1 at full run).
 */
export function hunter(g: Group, time: number): [number, number, number, number] {
  const w = 0.75 / Math.max(8, (g.a + g.b) * 0.5);
  const base = time * w + g.key * 1e-3;
  // (the wobble's slope stays under one, so the pack never goes backward along its loop)
  const ph = base + 0.3 * Math.sin(base * 3);
  const run = 0.5 + 0.5 * Math.cos(base * 3);
  const ca = Math.cos(g.dir), sa = Math.sin(g.dir);
  const u = Math.cos(ph) * g.a;
  const v = Math.sin(ph) * g.b;
  return [g.x + ca * u - sa * v, g.y + Math.sin(ph * 0.9 + 0.7) * 1.5, g.z + sa * u + ca * v, run];
}

function hunt(g: Group, _dt: number, time: number, eye: Eye): void {
  const p = g.pool;
  const sp = p.species;
  const [lx, ly, lz, run] = hunter(g, time);
  const [nx, , nz] = hunter(g, time + 0.5);
  let ux = nx - lx, uz = nz - lz;
  const ul = Math.hypot(ux, uz) || 1;
  ux /= ul; uz /= ul;
  // the pack closes up as it runs
  const open = 1.25 - 0.5 * run;
  for (const i of g.members) {
    const tx = lx + (ux * p.sz[i]! - uz * p.sx[i]!) * open;
    const tz = lz + (uz * p.sz[i]! + ux * p.sx[i]!) * open;
    const ty = ly + p.sy[i]!;
    const dx = tx - p.px[i]!, dy = ty - p.py[i]!, dz = tz - p.pz[i]!;
    const dist = Math.hypot(dx, dy, dz) || 1;
    const speed = lerp(sp.cruise, sp.burst * 0.8, run);
    const pull = clamp(dist / 2.5, 0.1, 1.3);
    p.wx[i] = ux * speed * 0.7 + (dx / dist) * speed * pull;
    p.wy[i] = (dy / dist) * speed * pull * 0.5;
    p.wz[i] = uz * speed * 0.7 + (dz / dist) * speed * pull;
    // round the diver, not through them
    const k2 = shyOf(p, i, eye, sp.shy, away);
    if (k2 > 0) {
      p.wx[i] = p.wx[i]! + away.x * sp.burst * k2 * 1.5;
      p.wy[i] = p.wy[i]! + away.y * sp.burst * k2 * 0.6;
      p.wz[i] = p.wz[i]! + away.z * sp.burst * k2 * 1.5;
    }
    capSpeed(p, i, sp.burst);
    p.fx[i] = p.fy[i] = p.fz[i] = 0;
    p.low[i] = p.floor[i]! + 1.2;
    p.maxPitch[i] = 0.4;
    told.push(p.px[i]!, p.py[i]!, p.pz[i]!);
  }
}

/** The cleaner's dance: how many bobs a second, and how far the diver may be for it to come out to them. */
export const DANCE = { beat: 0.7, reach: 3.2, near: 0.75 };

function clean(g: Group, dt: number, time: number, eye: Eye): void {
  const p = g.pool;
  const sp = p.species;
  for (const i of g.members) {
    const seed = p.seed[i]!;
    p.timer[i] = p.timer[i]! - dt;
    if (p.timer[i]! <= 0) {
      // now and then to another station round the head
      const a = g.rnd() * Math.PI * 2;
      const rho = g.r * (0.75 + 0.2 * g.rnd());
      p.sx[i] = g.x + Math.cos(a) * rho;
      p.sz[i] = g.z + Math.sin(a) * rho;
      p.sy[i] = headSurface(g, rho) + 0.3 + 0.25 * g.rnd();
      p.timer[i] = 14 + 16 * g.rnd();
    }
    // the centre of the dance: the station, or before a diver who waits close by
    let cx = p.sx[i]!, cy = p.sy[i]!, cz = p.sz[i]!;
    const ex = eye.x - cx, ey = eye.y - cy, ez = eye.z - cz;
    const dEye = Math.hypot(ex, ey, ez);
    if (dEye < DANCE.reach && dEye > DANCE.near) {
      const k = (dEye - DANCE.near) / dEye;
      cx += ex * k; cy += ey * k - 0.1; cz += ez * k;
    }
    // a figure of eight on its side, and the bob: the tail goes up as the head goes down
    const ph = time * 0.9 + seed * 30;
    const bob = Math.sin(time * DANCE.beat * Math.PI * 2 + seed * 17);
    const ax = Math.cos(seed * 6.28), az = Math.sin(seed * 6.28);
    const along = Math.sin(ph) * 0.22;
    seek(p, i, cx + ax * along, cy + Math.sin(ph * 2) * 0.07 + bob * 0.03, cz + az * along, sp.cruise * 1.6, 0.25);
    capSpeed(p, i, sp.burst);
    const way = Math.cos(ph) >= 0 ? 1 : -1;
    p.fx[i] = ax * way;
    p.fz[i] = az * way;
    p.fy[i] = -0.25 + bob * 0.75;
    p.maxPitch[i] = 0.85;
  }
}

/** A group's own generator, from where it lives. */
export const groupRandom = (key: number): (() => number) => seeded(key ^ 0x5bd1e995);
export type { Home };
