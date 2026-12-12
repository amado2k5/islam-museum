// The rock of the reef as a body with a shape of its own, where the ground was a painted slope.
//
// The ground of data/terrain.ts is a field of heights: one height at each point, a metre apart under the diver. It
// gives the reef its plan (where the spurs lie and how the grooves wind) and cannot give it a face: a wall of it is
// a flat ramp with a photograph of rubble on it, and nothing on it can overhang. The outside review of 8 December
// 2026 named exactly that (findings D01 and D07): a picture of cracks on a shape that has none.
//
// So wherever the ground is reef rock and steep (the walls of the grooves, their rims, the drop of the reef), the
// rock is built again as a solid: a crust of limestone over the ground, thick and thin in lumps at three sizes,
// stepped out in shelves that overhang the wall beneath them. The crust is defined at every point of space (is
// this point rock or water?), and its surface is found by cutting space into small cubes and joining the points
// where rock meets water: so a shelf can jut out and a hollow can run in under it. Where it stands the painted
// ground is sunk out of sight beneath it (view/floor.ts), so a wall is this rock and nothing else; where the
// ground levels out it ends in a low lip of rock; and it leaves the sand and the flat of the reef alone (there
// the ground lies as a height should, and the stones and colonies that stand on it stay where they are).
//
// It is made in squares, the nearest first, at two finenesses: cubes a third of a metre across round the diver,
// twice that farther off. The same rule gives the same rock on every machine: it depends on the place and the seed.
//
// What stands on a wall stands on this, not on the ground under it: the corals take their footing from its
// surface (`spots`), and a diver is stopped by it (`floor`: the top of the rock at a place, so no one swims in
// under a shelf, which is a matter for a later day).
import * as THREE from "three/webgpu";
import type { Terrain } from "../../data/terrain";
import type { Pair } from "../media";
import { type Bounds, type BoundsData, COARSE, FINE, Ground, type Level, REACH, type Shape, crustShape, rockAt } from "./crust-field";
import type { CrustAsk, CrustInit, CrustMade } from "./crust.worker";
import { builtRockMaterial } from "./rocks";

export { COARSE, CRUST, FINE, Ground, boundsOf, crustShape, crustShare, shelfAt, sunkAmong, sunkUnder, thickAt } from "./crust-field";
export type { Bounds, BoundsData, Level, Shape } from "./crust-field";

/** A square's surface as the renderer takes it (the arrays are used as they are, not copied). */
export function geometryOf(shape: Shape): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(shape.position, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(shape.normal, 3));
  geometry.setAttribute("cavity", new THREE.BufferAttribute(shape.cavity, 1));
  geometry.setIndex(new THREE.BufferAttribute(shape.index, 1));
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  return geometry;
}
/** The crust of one square, made here and now (the page's workers make them off its thread: this is for pictures, tests and the first sight of the sea). */
export function crustOf(terrain: Terrain, seed: number, level: Level, ix: number, iz: number, bounds: Bounds): { geometry: THREE.BufferGeometry | null; ground: Ground } {
  const { shape, ground } = crustShape(terrain, seed, level, ix, iz, bounds);
  return { geometry: shape ? geometryOf(shape) : null, ground };
}

interface Square {
  mesh: THREE.Mesh | null;
  ground: Ground;
  /** the points of its surface that stand clear of the ground: x, y, z and which way the rock faces, six numbers each */
  spots?: Float32Array;
}
export interface Spot {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
}
/** What the crust's workers are told once, so that their ground and their bounds are the page's own (crust.worker.ts). */
export interface CrustHands {
  /** how many workers; 0 makes every square on the page's own thread, one a frame */
  workers: number;
  bounds: BoundsData;
  /** given by a test in place of the browser's own (a worker cannot be started outside one) */
  start?: () => Worker;
}
interface Wanted {
  level: Level;
  i: number;
  j: number;
  d: number;
}
const big = COARSE.cell * COARSE.cells;
const small = FINE.cell * FINE.cells;
const nameOf = (level: Level, i: number, j: number): string => `${level === FINE ? "f" : "c"}${i},${j}`;

/**
 * The crust round the diver: squares made nearest first and let go when left behind.
 *
 * While the diver swims, the squares are made by workers off the page's own thread and taken up as they come back
 * (at most `TAKE` in a frame); the page's thread only asks and takes. A picture, and the first sight of the sea,
 * cannot wait for them: `fill` makes every square wanted there and then, on this thread. Without workers (a test,
 * or a browser that will not start one) a square is made on this thread, one a frame, as it was before.
 */
export class Crust {
  readonly group = new THREE.Group();
  private readonly material: THREE.MeshStandardNodeMaterial;
  private readonly fine = new Map<string, Square>();
  private readonly coarse = new Map<string, Square>();
  /** milliseconds the slowest square took to make (on whichever thread made it), and how many were made */
  slowest = 0;
  made = 0;
  /** milliseconds this thread spent making squares, all told, and taking up those the workers made */
  spent = 0;
  taken = 0;
  /** squares made by the workers, and milliseconds the workers spent on them */
  workerMade = 0;
  workerMs = 0;
  private at = { x: 1e9, z: 1e9 };
  private readonly workers: Worker[] = [];
  private readonly idle: Worker[] = [];
  /** squares asked of a worker and not yet back, by their names; and what each asking was for */
  private readonly flying = new Map<string, number>();
  private readonly asked = new Map<number, { level: Level; i: number; j: number; worker: Worker }>();
  private readonly back: CrustMade[] = [];
  private nextId = 1;
  /** coarser squares asked for beyond the crust's own reach (a coral square needs the rock it stands on) */
  private readonly extra = new Map<string, { i: number; j: number }>();
  /** the ground of squares not made yet, read when a diver's floor or a colony's footing was asked there */
  private readonly grounds = new Map<string, Ground>();
  /** where the wanted squares were last looked over, and whether anything was then still missing or has been asked for since */
  private looked = { x: 1e9, z: 1e9 };
  private more = true;
  /** how many squares may be taken up from the workers in one frame */
  static readonly TAKE = 2;
  /** the bounds as plain numbers, where they were given so (the seabed's own worker asks them too: view/floor.ts) */
  readonly boundsData?: BoundsData;
  constructor(
    private readonly terrain: Terrain,
    private readonly seed: number,
    stone: Pair,
    readonly bounds: Bounds,
    /** metres: within `fine` the finer squares; within `coarse` squares are made as the diver nears; none is kept past `keep` */
    private readonly reach: { fine: number; coarse: number; keep: number },
    hands?: CrustHands,
  ) {
    this.group.name = "crust";
    this.material = builtRockMaterial(stone, 0.85, 0.16);
    this.boundsData = hands?.bounds;
    if (hands && hands.workers > 0) {
      try {
        for (let k = 0; k < hands.workers; k++) {
          const w = hands.start ? hands.start() : new Worker(new URL("./crust.worker.ts", import.meta.url), { type: "module" });
          const init: CrustInit = { kind: "init", ground: terrain.seed, clusters: terrain.clusters, seed, bounds: hands.bounds };
          w.postMessage(init);
          w.onmessage = (e: MessageEvent<CrustMade>) => {
            this.back.push(e.data);
            const was = this.asked.get(e.data.id);
            if (was) this.idle.push(was.worker);
          };
          // (a worker that fails is not asked again; the squares it held are asked of another, or made here)
          w.onerror = () => {
            for (const [id, a] of this.asked) if (a.worker === w) { this.asked.delete(id); this.flying.delete(nameOf(a.level, a.i, a.j)); }
            const k2 = this.workers.indexOf(w);
            if (k2 >= 0) this.workers.splice(k2, 1);
            const k3 = this.idle.indexOf(w);
            if (k3 >= 0) this.idle.splice(k3, 1);
          };
          this.workers.push(w);
          this.idle.push(w);
        }
      } catch {
        for (const w of this.workers) w.terminate();
        this.workers.length = this.idle.length = 0;
      }
    }
  }

  /** How many workers make the crust's squares (0: this thread makes them). */
  get hands(): number {
    return this.workers.length;
  }
  /** How many squares are asked of the workers and not yet taken up. */
  get waiting(): number {
    return this.flying.size + this.back.length;
  }

  private squares(level: Level): Map<string, Square> {
    return level === FINE ? this.fine : this.coarse;
  }
  /** Put a square's surface into the sea. */
  private set(level: Level, i: number, j: number, shape: Shape | null, ground: Ground): Square {
    const key = `${i},${j}`;
    let mesh: THREE.Mesh | null = null;
    if (shape) {
      mesh = new THREE.Mesh(geometryOf(shape), this.material);
      mesh.name = `crust:${level === FINE ? "fine" : "coarse"}:${key}`;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      mesh.visible = level === COARSE;
      this.group.add(mesh);
      this.made++;
    }
    const square: Square = { mesh, ground };
    this.squares(level).set(key, square);
    if (level === COARSE) {
      this.extra.delete(key);
      this.grounds.delete(key);
    }
    return square;
  }

  /** Make a square on this thread, now. */
  private make(level: Level, i: number, j: number): Square {
    const have = this.squares(level).get(`${i},${j}`);
    if (have) return have;
    const t0 = performance.now();
    const { shape, ground } = crustShape(this.terrain, this.seed, level, i, j, this.bounds);
    const square = this.set(level, i, j, shape, ground);
    const ms = performance.now() - t0;
    if (shape) this.slowest = Math.max(this.slowest, ms);
    this.spent += ms;
    return square;
  }

  /** Take up what the workers have sent back: at most `most` squares (all of them, if not said). */
  private take(most = 1e9): number {
    let n = 0;
    while (this.back.length && n < most) {
      const m = this.back.shift()!;
      const a = this.asked.get(m.id);
      if (!a) continue;
      this.asked.delete(m.id);
      this.flying.delete(nameOf(a.level, a.i, a.j));
      // (made here meanwhile, for a picture: the page's own is kept)
      if (this.squares(a.level).has(`${a.i},${a.j}`)) continue;
      const t0 = performance.now();
      this.set(a.level, a.i, a.j, m.shape, Ground.of(m.ground));
      this.taken += performance.now() - t0;
      this.workerMade++;
      this.workerMs += m.ms;
      if (m.shape) this.slowest = Math.max(this.slowest, m.ms);
      n++;
    }
    return n;
  }

  /**
   * Look over what is wanted round a place: ask for what is missing, the nearest first, take up what has come
   * back, and let go what is left behind. Returns true while more is wanted than is there.
   * (`now`: make what is missing on this thread, the nearest square of it, instead of asking a worker.)
   */
  update(x: number, z: number, now = false): boolean {
    this.at = { x, z };
    // (nothing missing, nothing come back and the diver within a metre of where this was last looked over: nothing to do)
    if (!now && !this.more && !this.back.length && Math.hypot(x - this.looked.x, z - this.looked.z) < 1) return false;
    this.looked = { x, z };
    const span = Math.ceil(this.reach.coarse / big);
    const cx = Math.floor(x / big);
    const cz = Math.floor(z / big);
    const wantFine = new Set<string>();
    const missing: Wanted[] = [];
    const far = (i: number, j: number, size: number): number => Math.hypot(Math.max(i * size - x, 0, x - (i + 1) * size), Math.max(j * size - z, 0, z - (j + 1) * size));
    if (!now) this.take(Crust.TAKE);
    for (let i = cx - span; i <= cx + span; i++)
      for (let j = cz - span; j <= cz + span; j++) {
        const d = far(i, j, big);
        if (d > this.reach.coarse) continue;
        const have = this.coarse.get(`${i},${j}`);
        if (!have) missing.push({ level: COARSE, i, j, d });
        // close by, the square is wanted as its four finer squares; it stands until all four are made
        if (d >= this.reach.fine) continue;
        let ready = have !== undefined;
        for (let a = 0; a < 2; a++)
          for (let b = 0; b < 2; b++) {
            const fi = i * 2 + a;
            const fj = j * 2 + b;
            const fk = `${fi},${fj}`;
            wantFine.add(fk);
            if (this.fine.has(fk)) continue;
            ready = false;
            // (the coarser square first: it is what stands while its four are made)
            missing.push({ level: FINE, i: fi, j: fj, d: far(fi, fj, small) + (have ? 0 : 1e3) });
          }
        if (have?.mesh) have.mesh.visible = !ready;
        for (let a = 0; a < 2; a++)
          for (let b = 0; b < 2; b++) {
            const sq = this.fine.get(`${i * 2 + a},${j * 2 + b}`);
            if (sq?.mesh) sq.mesh.visible = ready;
          }
      }
    // what a coral square waits on, beyond the crust's own reach (after everything nearer)
    for (const [key, e] of this.extra) {
      const d = far(e.i, e.j, big);
      if (d > this.reach.keep) this.extra.delete(key);
      else if (d > this.reach.coarse && !this.coarse.has(key)) missing.push({ level: COARSE, i: e.i, j: e.j, d });
    }
    // what is left behind is let go: the finer squares as soon as the diver is past them, the others far off
    for (const [key, sq] of this.fine) if (!wantFine.has(key)) this.drop(this.fine, key, sq);
    for (const [key, sq] of this.coarse) {
      const [i, j] = key.split(",").map(Number) as [number, number];
      const d = far(i, j, big);
      if (d > this.reach.keep) this.drop(this.coarse, key, sq);
      else if (d >= this.reach.fine && sq.mesh) sq.mesh.visible = true;
    }
    if (this.grounds.size > 96) this.grounds.clear();
    this.more = missing.length > 0;
    if (!missing.length) return false;
    missing.sort((a, b) => a.d - b.d);
    if (now || !this.workers.length) {
      const m = missing[0]!;
      this.make(m.level, m.i, m.j);
      return missing.length > 1;
    }
    for (const m of missing) {
      if (!this.idle.length) break;
      const name = nameOf(m.level, m.i, m.j);
      if (this.flying.has(name)) continue;
      const worker = this.idle.pop()!;
      const id = this.nextId++;
      const ask: CrustAsk = { kind: "make", id, level: m.level === FINE ? "fine" : "coarse", i: m.i, j: m.j };
      this.flying.set(name, id);
      this.asked.set(id, { level: m.level, i: m.i, j: m.j, worker });
      worker.postMessage(ask);
    }
    return true;
  }

  /** Make every square wanted round a place, now, on this thread (for a picture, or the first sight of the sea: not while swimming). */
  fill(x: number, z: number): void {
    this.take();
    for (let i = 0; i < 600 && this.update(x, z, true); i++);
    this.update(x, z, true);
  }
  /** The same as `fill`, the same squares in the same order, with a pause whenever a slice of the page's time is
   * spent: the page's thread is given back between them, so the loading screen can move (ui/boot.ts). */
  async fillGently(x: number, z: number, pause: () => Promise<void>, slice = 50): Promise<void> {
    this.take();
    let t0 = performance.now();
    for (let i = 0; i < 600 && this.update(x, z, true); i++) {
      if (performance.now() - t0 >= slice) {
        await pause();
        t0 = performance.now();
      }
    }
    this.update(x, z, true);
  }

  private drop(squares: Map<string, Square>, key: string, sq: Square): void {
    if (sq.mesh) {
      this.group.remove(sq.mesh);
      sq.mesh.geometry.dispose();
    }
    squares.delete(key);
  }

  /**
   * The ground as the crust reads it at a place: from the finer square if that is made, else the coarser, else read
   * here for this question alone (the ground is a small part of a square's cost, and its surface is not needed).
   */
  private groundAt(x: number, z: number, finer = true): Ground {
    if (finer) {
      const fine = this.fine.get(`${Math.floor(x / small)},${Math.floor(z / small)}`);
      if (fine) return fine.ground;
    }
    const i = Math.floor(x / big);
    const j = Math.floor(z / big);
    const key = `${i},${j}`;
    const have = this.coarse.get(key)?.ground ?? this.grounds.get(key);
    if (have) return have;
    // (as crust-field.ts reads it for the coarser square)
    const g = new Ground(this.terrain, i * big - COARSE.cell, j * big - COARSE.cell, big + COARSE.cell, COARSE.cell * 2, this.bounds);
    this.grounds.set(key, g);
    return g;
  }

  /** True where the rock stands as a body of its own over the ground: what would stand on the ground here stands on that instead. */
  covers(x: number, z: number): boolean {
    const g = this.groundAt(x, z, false);
    return g.any && g.read(g.rock, x, z) > 0.55;
  }

  /**
   * True when the rock of a rectangle of the map is made, so that `spots` can be asked of it without making any.
   * What is missing is asked for (it comes in a later frame); `spots` asked before then makes it on the spot.
   */
  ready(x0: number, z0: number, x1: number, z1: number): boolean {
    let all = true;
    for (let i = Math.floor(x0 / big); i <= Math.floor((x1 - 1e-6) / big); i++)
      for (let j = Math.floor(z0 / big); j <= Math.floor((z1 - 1e-6) / big); j++) {
        const key = `${i},${j}`;
        if (this.coarse.has(key)) continue;
        all = false;
        if (!this.extra.has(key)) this.more = true;
        this.extra.set(key, { i, j });
      }
    return all;
  }

  /**
   * The points of the rock's surface within a rectangle of the map, in an order that is the same every time: where
   * a colony can take hold of a wall, a rim or the top of a shelf. From the coarser squares, so that the same
   * footings are found whether or not the diver is near (a hand's breadth from the finer surface, no more).
   */
  spots(x0: number, z0: number, x1: number, z1: number): Spot[] {
    const out: Spot[] = [];
    for (let i = Math.floor(x0 / big); i <= Math.floor((x1 - 1e-6) / big); i++)
      for (let j = Math.floor(z0 / big); j <= Math.floor((z1 - 1e-6) / big); j++) {
        const sq = this.make(COARSE, i, j);
        if (!sq.mesh) continue;
        if (!sq.spots) {
          const p = sq.mesh.geometry.getAttribute("position");
          const n = sq.mesh.geometry.getAttribute("normal");
          const kept: number[] = [];
          for (let v = 0; v < p.count; v++) {
            const x = p.getX(v);
            const y = p.getY(v);
            const z = p.getZ(v);
            if (y < sq.ground.read(sq.ground.h, x, z) + 0.04) continue;
            kept.push(x, y, z, n.getX(v), n.getY(v), n.getZ(v));
          }
          sq.spots = Float32Array.from(kept);
        }
        const s = sq.spots;
        for (let k = 0; k < s.length; k += 6) {
          if (s[k]! < x0 || s[k]! >= x1 || s[k + 2]! < z0 || s[k + 2]! >= z1) continue;
          out.push({ x: s[k]!, y: s[k + 1]!, z: s[k + 2]!, nx: s[k + 3]!, ny: s[k + 4]!, nz: s[k + 5]! });
        }
      }
    return out;
  }

  /**
   * No lower than this may a diver go at a place: the top of the rock there, found by coming down on it from
   * above (so the lip of a shelf stops a diver as a wall does, and no one is let in beneath it).
   */
  floor(x: number, z: number): number {
    const h = this.terrain.height(x, z);
    if (Math.hypot(x - this.at.x, z - this.at.z) > this.reach.coarse) return h;
    const g = this.groundAt(x, z);
    if (!g.any) return h;
    const node = g.node(x, z);
    if (g.most[node]! <= 0) return h;
    const STEP = 0.12;
    let above = g.high[node]! + REACH;
    if (rockAt(g, this.seed, x, above, z) < 0) return above;
    for (let y = above - STEP; y > h - STEP; y -= STEP) {
      if (rockAt(g, this.seed, x, y, z) >= 0) {
        above = y;
        continue;
      }
      // (between the last water and the first rock: halved four times, to under a centimetre)
      let lo = y;
      let hi = above;
      for (let i = 0; i < 4; i++) {
        const mid = (lo + hi) / 2;
        if (rockAt(g, this.seed, x, mid, z) < 0) lo = mid;
        else hi = mid;
      }
      return Math.max(h, hi);
    }
    return h;
  }

  get triangles(): number {
    let n = 0;
    for (const sq of [...this.fine.values(), ...this.coarse.values()]) if (sq.mesh?.visible) n += (sq.mesh.geometry.index?.count ?? 0) / 3;
    return n;
  }

  info(): Record<string, unknown> {
    const shown = (m: Map<string, Square>): number => [...m.values()].filter((s) => s.mesh?.visible).length;
    return { fine: this.fine.size, coarse: this.coarse.size, fineShown: shown(this.fine), coarseShown: shown(this.coarse), triangles: this.triangles, made: this.made, slowestMs: Math.round(this.slowest), workers: this.workers.length, madeByWorkers: this.workerMade, workersMs: Math.round(this.workerMs), waiting: this.waiting, thisThreadMs: Math.round(this.spent), takingUpMs: Math.round(this.taken * 10) / 10 };
  }

  dispose(): void {
    for (const w of this.workers) w.terminate();
    this.workers.length = this.idle.length = 0;
    for (const [key, sq] of this.fine) this.drop(this.fine, key, sq);
    for (const [key, sq] of this.coarse) this.drop(this.coarse, key, sq);
    this.material.dispose();
  }
}
