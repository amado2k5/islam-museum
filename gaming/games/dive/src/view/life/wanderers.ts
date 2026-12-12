// The large wanderers of the reef: green turtles over the flat, reef mantas along the crest and the wall, and moon
// jellies drifting near the surface in the blue beyond. Each is found from a seeded lattice of its own (the same
// animal in the same water every time), made when the diver comes within reach, already under way.
import * as THREE from "three/webgpu";
import { Herd } from "./herd";
import { jellyGeometry, jellyMaterial, jellySkin } from "./jelly";
import { mantaGeometry, mantaMaterial, mantaSkin } from "./manta";
import { type Mover, Pool, headingQuat, move } from "./sim";
import { turtleGeometry, turtleMaterial, turtleSkin, turtleSkinGently } from "./turtle";
import type { Eye, LifeContext } from "./types";
import { clamp, mixKey, seeded, smooth, surge } from "./util";

const TURTLE: Mover = { key: "turtle", length: 1, cruise: 0.38, burst: 1.3, turn: 0.55, shy: 2.6, swim: { env: [0, 0, 0], wave: 1, beat0: 0.2, beatPerSpeed: 0.42, pec: 0, pecBeat0: 0.04, pecPerSpeed: 0, bodyShare: 1 } };
const MANTA: Mover = { key: "manta", length: 1, cruise: 0.85, burst: 2, turn: 0.32, shy: 4, swim: { env: [0, 0, 0], wave: 1, beat0: 0.16, beatPerSpeed: 0.12, pec: 0, pecBeat0: 0.05, pecPerSpeed: 0, bodyShare: 1 } };

interface Wanderer {
  key: number;
  kind: "turtle" | "manta" | "jelly";
  x: number;
  y: number;
  z: number;
  members: number[];
  /** path: its long axis, its radii, a phase */
  dir: number;
  a: number;
  b: number;
  phase: number;
  rnd: () => number;
}
const DEG = Math.PI / 180;
const MAKE = 80;
const DROP = 110;
function inReef(x: number, z: number, r0: number, r1: number): boolean {
  const r = Math.hypot(x, z);
  if (r < r0 || r > r1) return false;
  const a = Math.atan2(z, x) / DEG;
  return a > 62 && a < 118;
}

export class Wanderers {
  readonly group = new THREE.Group();
  private readonly turtles: Pool;
  private readonly mantas: Pool;
  private readonly herdT: Herd;
  private readonly herdM: Herd;
  private readonly herdJ: Herd;
  /** jellies keep their own small state: position, drift, pulse phase, the tilt of the bell */
  private readonly jelly = { cap: 0, alive: new Uint8Array(0), x: new Float32Array(0), y: new Float32Array(0), z: new Float32Array(0), vy: new Float32Array(0), ph: new Float32Array(0), rate: new Float32Array(0), size: new Float32Array(0), seed: new Float32Array(0), free: [] as number[] };
  private readonly all = new Map<number, Wanderer>();
  private lastX = 1e9;
  private lastZ = 1e9;
  private readonly sg = { x: 0, z: 0 };
  private readonly buf = { q: new Float32Array(4), ip: new Float32Array(4), ia: new Float32Array(4), il: new Float32Array(4) };

  private constructor(readonly ctx: LifeContext, skins: { turtle: THREE.Material; manta: THREE.Material; jelly: THREE.Material }) {
    this.group.name = "wanderers";
    const tier = ctx.quality.tier;
    const shadows = ctx.quality.shadow > 0;
    const capT = tier === "low" ? 2 : 4;
    const capM = tier === "low" ? 2 : 4;
    const capJ = tier === "low" ? 30 : tier === "balanced" ? 50 : 80;
    this.turtles = new Pool(TURTLE, capT);
    this.mantas = new Pool(MANTA, capM);
    const seed = ctx.seed;
    this.herdT = new Herd("turtle", [
      { geometry: turtleGeometry(0), capacity: capT, shadow: shadows },
      { geometry: turtleGeometry(1), capacity: capT, shadow: shadows },
      { geometry: turtleGeometry(2), capacity: capT, shadow: false },
    ], skins.turtle);
    this.herdM = new Herd("manta", [
      { geometry: mantaGeometry(0), capacity: capM, shadow: shadows },
      { geometry: mantaGeometry(1), capacity: capM, shadow: shadows },
      { geometry: mantaGeometry(2), capacity: capM, shadow: false },
    ], skins.manta);
    this.herdJ = new Herd("jelly", [
      { geometry: jellyGeometry(0), capacity: 12, shadow: false },
      { geometry: jellyGeometry(1), capacity: 40, shadow: false },
      { geometry: jellyGeometry(2), capacity: capJ, shadow: false },
    ], skins.jelly);
    // the jellies are drawn after everything solid
    this.herdJ.group.renderOrder = 10;
    this.group.add(this.herdT.group, this.herdM.group, this.herdJ.group);
    const j = this.jelly;
    j.cap = capJ;
    j.alive = new Uint8Array(capJ);
    for (const k of ["x", "y", "z", "vy", "ph", "rate", "size", "seed"] as const) j[k] = new Float32Array(capJ);
    for (let i = capJ - 1; i >= 0; i--) j.free.push(i);
  }

  /** The skins are painted here, one at a time, with the page's thread given back between them at the start
   * (`pause`, ui/boot.ts): the turtle's alone took seconds. What is painted does not change. */
  static async create(ctx: LifeContext, pause?: () => Promise<void>): Promise<Wanderers> {
    const tier = ctx.quality.tier;
    const seed = ctx.seed;
    // (the turtle's skin is painted at full size only where the machine has the time and memory for it)
    const size = tier === "extreme" || tier === "ultra" || tier === "high" ? 2048 : 1024;
    const turtle = turtleMaterial(pause ? await turtleSkinGently(seed + 101, size, pause) : turtleSkin(seed + 101, size), ctx.medium);
    await pause?.();
    const manta = mantaMaterial(mantaSkin(seed + 202));
    await pause?.();
    const jelly = jellyMaterial(jellySkin(seed + 303));
    await pause?.();
    return new Wanderers(ctx, { turtle, manta, jelly });
  }

  private floorAt = (x: number, z: number): number => this.ctx.terrain.height(x, z);

  private populate(eye: Eye, time: number): void {
    // first let go of what is far, so its animals can be used again
    for (const [key, w] of this.all)
      if (Math.hypot(w.x - eye.x, w.z - eye.z) > DROP + w.a) {
        for (const i of w.members) {
          if (w.kind === "turtle") this.turtles.give(i);
          else if (w.kind === "manta") this.mantas.give(i);
          else { this.jelly.alive[i] = 0; this.jelly.free.push(i); }
        }
        this.all.delete(key);
      }
    const lattice = (cell: number, salt: number, reach: number, make: (x: number, z: number, rnd: () => number, key: number) => Wanderer | undefined) => {
      const span = Math.ceil((MAKE + reach) / cell);
      const ci = Math.floor(eye.x / cell);
      const cj = Math.floor(eye.z / cell);
      for (let i = ci - span; i <= ci + span; i++)
        for (let j = cj - span; j <= cj + span; j++) {
          const key = mixKey(i, j, this.ctx.seed ^ salt);
          if (this.all.has(key)) continue;
          const rnd = seeded(key);
          const x = (i + 0.2 + 0.6 * rnd()) * cell;
          const z = (j + 0.2 + 0.6 * rnd()) * cell;
          if (Math.hypot(x - eye.x, z - eye.z) > MAKE + reach) continue;
          const w = make(x, z, rnd, key);
          if (!w) continue;
          this.all.set(key, w);
          this.prerun(w, time);
        }
    };
    // turtles over the flat and up to the crest
    lattice(85, 0x7177, 30, (x, z, rnd, key) => {
      if (!inReef(x, z, 240, 450) || rnd() > 0.6) return undefined;
      const i = this.turtles.take();
      if (i < 0) return undefined;
      const w: Wanderer = { key, kind: "turtle", x, y: this.floorAt(x, z), z, members: [i], dir: rnd() * Math.PI * 2, a: 18 + 14 * rnd(), b: 8 + 8 * rnd(), phase: rnd() * 100, rnd };
      this.turtles.size[i] = 0.85 + 0.3 * rnd();
      this.turtles.tint[i] = 1;
      this.turtles.seed[i] = rnd();
      const [px, py, pz, hx, hz] = this.turtlePath(w, time - 6);
      this.turtles.place(i, px, py, pz, hx, hz);
      return w;
    });
    // mantas along the outside of the crest and the top of the wall
    lattice(120, 0x3a77, 40, (x, z, rnd, key) => {
      if (!inReef(x, z, 445, 585) || rnd() > 0.65) return undefined;
      const members: number[] = [];
      const n = rnd() < 0.3 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const i = this.mantas.take();
        if (i < 0) break;
        this.mantas.size[i] = 3 + 0.8 * rnd();
        this.mantas.tint[i] = 1;
        this.mantas.seed[i] = rnd();
        members.push(i);
      }
      if (!members.length) return undefined;
      const floor = this.floorAt(x, z);
      const w: Wanderer = { key, kind: "manta", x, y: Math.max(-14, Math.min(-5, floor + 6)), z, members, dir: Math.atan2(z, x) + Math.PI / 2, a: 26 + 16 * rnd(), b: 9 + 6 * rnd(), phase: rnd() * 100, rnd };
      members.forEach((i, k) => {
        const [px, py, pz] = this.mantaPath(w, time - 6 - k * 4);
        const [qx, , qz] = this.mantaPath(w, time - 5 - k * 4);
        this.mantas.place(i, px + k * 3, py - k * 1.5, pz, qx - px, qz - pz);
      });
      return w;
    });
    // moon jellies in the blue beyond the wall, near the surface
    lattice(55, 0x1e11, 12, (x, z, rnd, key) => {
      if (!inReef(x, z, 545, 900) || rnd() > 0.7) return undefined;
      const j = this.jelly;
      const members: number[] = [];
      const n = 5 + Math.floor(rnd() * 10);
      for (let k = 0; k < n; k++) {
        const i = j.free.pop();
        if (i === undefined) break;
        j.alive[i] = 1;
        const a = rnd() * Math.PI * 2;
        const rr = Math.sqrt(rnd()) * 9;
        j.x[i] = x + Math.cos(a) * rr;
        j.z[i] = z + Math.sin(a) * rr;
        j.y[i] = -2.2 - rnd() * 7;
        j.vy[i] = 0;
        j.ph[i] = rnd() * Math.PI * 2;
        j.rate[i] = (0.75 + 0.5 * rnd()) * Math.PI * 2;
        j.size[i] = 0.09 + 0.06 * rnd();
        j.seed[i] = rnd();
        members.push(i);
      }
      if (!members.length) return undefined;
      return { key, kind: "jelly", x, y: -5, z, members, dir: 0, a: 0, b: 0, phase: 0, rnd };
    });
  }

  /** A turtle's round: a slow loop over its patch, rising now and then toward the surface to breathe. */
  private turtlePath(w: Wanderer, t: number): [number, number, number, number, number] {
    const per = 2 * Math.PI * Math.sqrt((w.a * w.a + w.b * w.b) / 2);
    const ph = ((t + w.phase) * TURTLE.cruise * 0.92) / per * 2 * Math.PI;
    const ca = Math.cos(w.dir), sa = Math.sin(w.dir);
    // the loop wanders: a second, slower term
    const u = Math.cos(ph) * w.a + Math.cos(ph * 0.37 + 1) * 6;
    const v = Math.sin(ph) * w.b + Math.sin(ph * 0.53) * 5;
    const x = w.x + ca * u - sa * v;
    const z = w.z + sa * u + ca * v;
    const floor = this.floorAt(x, z);
    // once in a long while it goes up for air: a slow climb to the surface and back down
    const cycle = ((t + w.phase * 7) / 160) % 1;
    const breath = smooth(0, 0.12, cycle) * (1 - smooth(0.22, 0.36, cycle));
    const y = floor + 1.3 + 0.8 * Math.sin(ph * 0.8) + breath * (-1.6 - (floor + 1.3));
    return [x, y, z, -Math.sin(ph) * w.a * ca - Math.cos(ph) * w.b * sa, -Math.sin(ph) * w.a * sa + Math.cos(ph) * w.b * ca];
  }
  private mantaPath(w: Wanderer, t: number): [number, number, number] {
    const per = 2 * Math.PI * Math.sqrt((w.a * w.a + w.b * w.b) / 2);
    const ph = ((t + w.phase) * MANTA.cruise * 0.95) / per * 2 * Math.PI;
    const ca = Math.cos(w.dir), sa = Math.sin(w.dir);
    const u = Math.cos(ph) * w.a;
    const v = Math.sin(ph) * w.b;
    const x = w.x + ca * u - sa * v;
    const z = w.z + sa * u + ca * v;
    const y = Math.max(this.floorAt(x, z) + 2.5, w.y + 2 * Math.sin(ph * 1.3));
    return [x, Math.min(-2.5, y), z];
  }

  private prerun(w: Wanderer, time: number): void {
    if (w.kind === "jelly") return;
    const dt = 1 / 10;
    for (let s = 60; s > 0; s--) this.step(w, dt, time - s * dt, { x: 1e6, y: 0, z: 1e6, fx: 0, fy: 0, fz: 1 });
  }

  private step(w: Wanderer, dt: number, time: number, eye: Eye): void {
    surge(time, this.sg);
    if (w.kind === "turtle") {
      const p = this.turtles;
      const i = w.members[0]!;
      // follow a point a few seconds ahead on the round
      const [tx, ty, tz] = this.turtlePath(w, time + 4);
      const dx = tx - p.px[i]!, dy = ty - p.py[i]!, dz = tz - p.pz[i]!;
      const d = Math.hypot(dx, dy, dz) || 1;
      const sp = TURTLE.cruise * clamp(d / 1.5, 0.3, 1.5);
      p.wx[i] = (dx / d) * sp; p.wy[i] = (dy / d) * sp; p.wz[i] = (dz / d) * sp;
      // a diver close by: it turns aside without hurry
      const ex = p.px[i]! - eye.x, ez = p.pz[i]! - eye.z, ey = p.py[i]! - eye.y;
      const de = Math.hypot(ex, ey, ez);
      if (de < TURTLE.shy) { p.wx[i] = p.wx[i]! + (ex / de) * 0.3; p.wz[i] = p.wz[i]! + (ez / de) * 0.3; }
      p.floor[i] = this.floorAt(p.px[i]!, p.pz[i]!);
      p.low[i] = p.floor[i]! + 0.25;
      p.maxPitch[i] = 0.55;
      move(p, i, dt, this.sg.x, this.sg.z, 0.1);
      // a turtle strokes and then glides: the stroke dies away for a few seconds now and then
      const glide = smooth(0.55, 0.7, Math.sin(time * 0.21 + p.seed[i]! * 20) * 0.5 + 0.5);
      p.amp[i] = p.amp[i]! * (1 - glide * 0.85);
      // and the flippers' phase slows with the stroke
      if (glide > 0.5) p.wave[i] = p.wave[i]! - dt * 2 * Math.PI * 0.3 * glide;
    } else if (w.kind === "manta") {
      const p = this.mantas;
      w.members.forEach((i, k) => {
        const [tx, ty, tz] = this.mantaPath(w, time + 5 - k * 4);
        const dx = tx + k * 3 - p.px[i]!, dy = ty - k * 1.5 - p.py[i]!, dz = tz - p.pz[i]!;
        const d = Math.hypot(dx, dy, dz) || 1;
        const sp = MANTA.cruise * clamp(d / 3, 0.4, 1.4);
        p.wx[i] = (dx / d) * sp; p.wy[i] = (dy / d) * sp; p.wz[i] = (dz / d) * sp;
        p.floor[i] = this.floorAt(p.px[i]!, p.pz[i]!);
        p.low[i] = p.floor[i]! + 1.5;
        p.maxPitch[i] = 0.35;
        move(p, i, dt, this.sg.x, this.sg.z, 0.05);
        // a manta's beat is slow and deep whatever its speed; between beats it glides with its wings level
        const glide = smooth(0.6, 0.8, Math.sin(time * 0.13 + p.seed[i]! * 30) * 0.5 + 0.5);
        p.amp[i] = clamp(0.85 * (1 - glide * 0.8), 0.12, 1);
      });
    }
  }

  update(dt: number, time: number, eye: Eye): void {
    if (Math.hypot(eye.x - this.lastX, eye.z - this.lastZ) > 5) {
      this.lastX = eye.x;
      this.lastZ = eye.z;
      this.populate(eye, time);
    }
    if (dt > 0) {
      const n = Math.min(4, Math.ceil(dt / (1 / 30)));
      const h = dt / n;
      for (let s = 0; s < n; s++) {
        const t = time - dt + (s + 1) * h;
        for (const w of this.all.values()) this.step(w, h, t, eye);
        // the jellies: each pulse lifts a little, the water carries them, they sink slowly between
        surge(t, this.sg);
        const j = this.jelly;
        for (let i = 0; i < j.cap; i++) {
          if (!j.alive[i]) continue;
          const f = ((j.ph[i]! / (Math.PI * 2)) % 1 + 1) % 1;
          const thrust = f < 0.28 ? 0.09 : -0.006;
          j.vy[i] = j.vy[i]! + (thrust - j.vy[i]! * 0.9) * h;
          j.y[i] = Math.min(-1.4, j.y[i]! + j.vy[i]! * h);
          j.x[i] = j.x[i]! + this.sg.x * 0.6 * h;
          j.z[i] = j.z[i]! + this.sg.z * 0.6 * h;
          j.ph[i] = j.ph[i]! + j.rate[i]! * h;
        }
      }
    }
    this.draw(eye, time);
  }

  private draw(eye: Eye, time: number): void {
    const { q, ip, ia, il } = this.buf;
    const visible = (x: number, y: number, z: number, size: number): number => {
      const dx = x - eye.x, dy = y - eye.y, dz = z - eye.z;
      const d = Math.hypot(dx, dy, dz);
      if (d > 140) return -1;
      if (d > size * 2 && (dx * eye.fx + dy * eye.fy + dz * eye.fz) / d < 0.35) return -1;
      return d;
    };
    for (const [pool, herd, near, mid] of [[this.turtles, this.herdT, 9, 40], [this.mantas, this.herdM, 6, 25]] as const) {
      herd.begin();
      for (let i = 0; i < pool.cap; i++) {
        if (!pool.alive[i]) continue;
        const size = pool.size[i]!;
        const d = visible(pool.px[i]!, pool.py[i]!, pool.pz[i]!, size);
        if (d < 0) continue;
        headingQuat(pool.hx[i]!, pool.hy[i]!, pool.hz[i]!, pool.bank[i]!, q);
        ip[0] = pool.px[i]!; ip[1] = pool.py[i]!; ip[2] = pool.pz[i]!; ip[3] = size;
        ia[0] = pool.wave[i]!; ia[1] = pool.amp[i]!; ia[2] = 0; ia[3] = pool.seed[i]! * 10;
        il[0] = 0; il[1] = 1; il[2] = 1; il[3] = 0;
        herd.push(d < size * near ? 0 : d < size * mid ? 1 : 2, ip, q, ia, il);
      }
      herd.end();
    }
    const j = this.jelly;
    const herd = this.herdJ;
    herd.begin();
    const quat = new THREE.Quaternion();
    const tilt = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < j.cap; i++) {
      if (!j.alive[i]) continue;
      const size = j.size[i]!;
      const d = visible(j.x[i]!, j.y[i]!, j.z[i]!, size);
      if (d < 0) continue;
      // the bell leans as it drifts, slowly, each its own way
      const s = j.seed[i]! * 50;
      tilt.set(0.35 * Math.sin(time * 0.05 + s), 1, 0.35 * Math.cos(time * 0.043 + s * 1.3)).normalize();
      quat.setFromUnitVectors(Y, tilt);
      q[0] = quat.x; q[1] = quat.y; q[2] = quat.z; q[3] = quat.w;
      ip[0] = j.x[i]!; ip[1] = j.y[i]!; ip[2] = j.z[i]!; ip[3] = size;
      ia[0] = j.ph[i]!; ia[1] = 1; ia[2] = 0; ia[3] = 0;
      il[0] = 0; il[1] = 1; il[2] = 1; il[3] = 0;
      herd.push(d < size * 10 ? 0 : d < size * 60 ? 1 : 2, ip, q, ia, il);
    }
    herd.end();
  }

  info(): Record<string, unknown> {
    const t = this.herdT.stats(), m = this.herdM.stats(), jj = this.herdJ.stats();
    const where = (p: Pool) => {
      const out: number[][] = [];
      for (let i = 0; i < p.cap; i++) if (p.alive[i]) out.push([+p.px[i]!.toFixed(2), +p.py[i]!.toFixed(2), +p.pz[i]!.toFixed(2), +(Math.atan2(p.hx[i]!, -p.hz[i]!) / DEG).toFixed(0)]);
      return out;
    };
    const jat: number[][] = [];
    for (let i = 0; i < this.jelly.cap && jat.length < 4; i++) if (this.jelly.alive[i]) jat.push([+this.jelly.x[i]!.toFixed(2), +this.jelly.y[i]!.toFixed(2), +this.jelly.z[i]!.toFixed(2)]);
    const jellies = this.jelly.alive.reduce((a, b) => a + b, 0);
    return {
      animals: this.turtles.used + this.mantas.used + jellies,
      triangles: t.triangles + m.triangles + jj.triangles,
      draws: t.draws + m.draws + jj.draws,
      turtle: { alive: this.turtles.used, drawn: t.drawn, finest: this.herdT.finest(), at: where(this.turtles) },
      manta: { alive: this.mantas.used, drawn: m.drawn, finest: this.herdM.finest(), at: where(this.mantas) },
      jelly: { alive: jellies, drawn: jj.drawn, finest: this.herdJ.finest(), at: jat },
    };
  }
}
