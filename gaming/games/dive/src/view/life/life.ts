// The animals of the reef.
//
// Each species is one Herd (a mesh per level of detail, drawn in one call each, placed and bent by its own shader)
// and one Pool (the simulation's typed arrays). Communities are made where the reef says animals live: every coral
// head in reach gets its residents (a cloud of sea goldies, chromis over its branching coral, sergeants above it, a
// pair of butterflyfish, parrotfish grazing), seeded from the head's own place so the same head always has the same
// fish; the open water gets its own from a seeded lattice (fusilier schools over the fore-reef and the wall,
// surgeonfish on the crest, a humphead wrasse on its round, turtles, mantas and moon jellies: see wanderers.ts).
// Communities are made when the diver comes within reach of them, already in their places (each one's rules are
// run for some seconds first), and let go when the diver is far.
import * as THREE from "three/webgpu";
import { type Group, type Kind, behave, groupRandom, settle, turnHunters } from "./behave";
import { FAR, FINE, MID, buildFish } from "./fish";
import { Herd } from "./herd";
import { fishMaterial } from "./shader";
import { Pool, headingQuat } from "./sim";
import { paintSkin } from "./skin";
import { FISH, type FishSpecies } from "./species";
import type { Eye, Home, LifeContext, LifeLayer } from "./types";
import { UPSTREAM, mixKey, seeded, surge } from "./util";
import { Wanderers } from "./wanderers";

/** The humphead wrasse is not yet fit to be seen close (see where it is placed). */
const HUMPHEAD_READY: boolean = false;

/** How many of each species may be alive at once, by tier. */
// (Extreme draws the animals Ultra does: their number is the reef's, not the picture's)
const CAPS: Record<string, Record<string, number>> = {
  extreme: { anthias: 1800, chromis: 520, fusilier: 720, sergeant: 260, butterfly: 60, sohal: 32, parrot: 56, napoleon: 4, snapper: 420, angel: 10, trevally: 24, cleaner: 40, banner: 40, bigeye: 160, barracuda: 120, flashlight: 160, needle: 60 },
  ultra: { anthias: 1800, chromis: 520, fusilier: 720, sergeant: 260, butterfly: 60, sohal: 32, parrot: 56, napoleon: 4, snapper: 420, angel: 10, trevally: 24, cleaner: 40, banner: 40, bigeye: 160, barracuda: 120, flashlight: 160, needle: 60 },
  high: { anthias: 1400, chromis: 400, fusilier: 560, sergeant: 200, butterfly: 48, sohal: 26, parrot: 42, napoleon: 3, snapper: 320, angel: 8, trevally: 18, cleaner: 30, banner: 32, bigeye: 120, barracuda: 90, flashlight: 120, needle: 45 },
  balanced: { anthias: 600, chromis: 220, fusilier: 300, sergeant: 110, butterfly: 28, sohal: 14, parrot: 24, napoleon: 2, snapper: 160, angel: 5, trevally: 10, cleaner: 16, banner: 18, bigeye: 60, barracuda: 50, flashlight: 60, needle: 24 },
  low: { anthias: 280, chromis: 110, fusilier: 150, sergeant: 56, butterfly: 16, sohal: 8, parrot: 12, napoleon: 1, snapper: 80, angel: 3, trevally: 6, cleaner: 8, banner: 10, bigeye: 30, barracuda: 24, flashlight: 30, needle: 12 },
};
/** Instances per level of detail: finest, middle, far. */
const LEVELS: Record<string, [number, number, number]> = {
  anthias: [60, 300, 1800],
  chromis: [40, 160, 520],
  fusilier: [60, 260, 720],
  sergeant: [30, 100, 260],
  butterfly: [10, 30, 60],
  sohal: [8, 20, 32],
  parrot: [10, 28, 56],
  napoleon: [4, 4, 4],
  snapper: [40, 160, 420],
  angel: [4, 8, 10],
  trevally: [8, 16, 24],
  cleaner: [8, 20, 40],
  banner: [8, 20, 40],
  bigeye: [20, 60, 160],
  barracuda: [16, 50, 120],
  flashlight: [20, 60, 160],
  needle: [10, 30, 60],
};
/** Communities are made inside this distance and let go beyond the second. */
const MAKE = 72;
const DROP = 100;
/** Communities nearer than this are made at once when wanted; the others within this many milliseconds a frame. */
const NOW = 45;
const BUDGET_MS = 1.5;
/** A move longer than this between two frames is a jump; after one, only what is nearer than the second is made at once. */
const JUMP = 20;
const NOW_AFTER_JUMP = 10;
const DEG = Math.PI / 180;

/** A community that should be made: its key, how far it is, and how. */
interface Wish {
  key: number;
  d: number;
  make: () => Community | undefined;
}

interface Community {
  key: number;
  x: number;
  z: number;
  /** how far from its anchor its animals go */
  reach: number;
  groups: Group[];
}

/**
 * The depths the fishes keep to, metres (the height of the coral head or of the bottom they live over). The reef's
 * top has its own fishes and the slope below has others: the chromis and the sergeants are fishes of the shallow
 * top, the bluecheek butterflyfish of the upper slope; the bannerfish takes its place lower down; the bigeyes hang
 * about the deeper heads; and the barracuda stand off the deep slope.
 */
export const DEPTHS = { chromis: -20, sergeant: -18, butterfly: -24, banner: -14, bigeye: -20, barracuda: -26, flashlight: -44 } as const;
/** The needlefish keep to the top of the water, whatever is under them: metres below the still surface. */
export const SKIN = { least: 0.9, most: 1.9 } as const;

/** True where a point is on the reef slope (the south sector), between two distances from the summit. */
function inReef(x: number, z: number, r0: number, r1: number): boolean {
  const r = Math.hypot(x, z);
  if (r < r0 || r > r1) return false;
  const a = Math.atan2(z, x) / DEG;
  return a > 62 && a < 118;
}

export class Life implements LifeLayer {
  readonly group = new THREE.Group();
  private readonly herds = new Map<string, Herd>();
  private readonly pools = new Map<string, Pool>();
  private readonly communities = new Map<number, Community>();
  /** communities still to be made, nearest first; and lattice places found to hold nothing */
  private queue: Wish[] = [];
  private readonly barren = new Set<number>();
  /** what making communities has cost: how many, in all, and the most in one running frame */
  private made = 0;
  private makeMs = 0;
  private makePeak = 0;
  private makeOne = 0;
  private nearLast = 0;
  private readonly wanderers: Wanderers;
  private lastX = 1e9;
  private lastZ = 1e9;
  private cost = 0;
  private costPeak = 0;
  private frames = 0;
  private readonly sg = { x: 0, z: 0 };
  private readonly q = new Float32Array(4);
  private readonly ip = new Float32Array(4);
  private readonly ia = new Float32Array(4);
  private readonly il = new Float32Array(4);

  private constructor(readonly ctx: LifeContext, wanderers: Wanderers) {
    this.group.name = "life";
    this.wanderers = wanderers;
    this.group.add(wanderers.group);
  }

  /** `pause`, at the start: the page's thread is given back after each species is made (ui/boot.ts); nothing made changes. */
  static async create(ctx: LifeContext, pause?: () => Promise<void>): Promise<Life> {
    const wanderers = await Wanderers.create(ctx, pause);
    await pause?.();
    const life = new Life(ctx, wanderers);
    const caps = CAPS[ctx.quality.tier] ?? CAPS.high!;
    for (const sp of Object.values(FISH)) {
      const cap = caps[sp.key] ?? 0;
      if (!cap) continue;
      const atlas = paintSkin(sp.shape, sp.paint, sp.variants, mixKey(ctx.seed, sp.key.length, sp.key.charCodeAt(0)));
      const material = fishMaterial(sp, atlas, ctx.medium);
      const lv = LEVELS[sp.key]!;
      const shadows = sp.shadow && ctx.quality.shadow > 0;
      const herd = new Herd(sp.key, [
        { geometry: buildFish(sp.shape, FINE, sp.variants), capacity: Math.min(lv[0], cap), shadow: shadows },
        { geometry: buildFish(sp.shape, MID, sp.variants), capacity: Math.min(lv[1], cap), shadow: shadows },
        { geometry: buildFish(sp.shape, FAR, sp.variants), capacity: Math.min(lv[2], cap), shadow: false },
      ], material);
      life.herds.set(sp.key, herd);
      life.pools.set(sp.key, new Pool(sp, cap));
      life.group.add(herd.group);
      await pause?.();
    }
    return life;
  }

  private floorAt = (x: number, z: number): number => this.ctx.terrain.height(x, z);

  // ---------------------------------------------------------------------------------------------------------------
  // making and letting go of communities

  private makeGroup(kind: Kind, species: string, key: number, x: number, y: number, z: number, r: number, n: number, extra: Partial<Group> = {}): Group | undefined {
    const pool = this.pools.get(species);
    if (!pool) return undefined;
    const members: number[] = [];
    const rnd = groupRandom(key);
    for (let k = 0; k < n; k++) {
      const i = pool.take();
      if (i < 0) break;
      const sp = pool.species;
      // sizes vary as they do in a population: most near the typical, a few large
      const u = rnd();
      pool.size[i] = sp.length * (0.78 + 0.42 * u * u);
      pool.variant[i] = 0;
      pool.tint[i] = 0.9 + 0.2 * rnd();
      members.push(i);
    }
    if (!members.length) return undefined;
    const floor = this.floorAt(x, z);
    const g: Group = { key, kind, pool, members, x, y, z, r, floor, obstacles: this.ctx.obstacles(x, z, r + 8), dir: 0, a: 0, b: 0, fear: 0, rnd, tick: 0, ...extra };
    if (species === "anthias") {
      // a harem: one male (fuchsia, long-spined, the largest) to every eight or so females
      members.forEach((i, k) => {
        if (k % 9 === 0) { pool.variant[i] = 1; pool.size[i] = pool.species.length * (1.25 + 0.2 * rnd()); }
      });
    }
    settle(g);
    return g;
  }

  private release(c: Community): void {
    for (const g of c.groups) for (const i of g.members) g.pool.give(i);
  }

  /** The residents of a coral head, the same every time for the same head. */
  private residents(h: Home, key: number): Group[] {
    const rnd = seeded(key);
    const out: Group[] = [];
    const add = (g: Group | undefined): void => { if (g) out.push(g); };
    const r = Math.max(1.2, Math.min(h.r, 6));
    if (rnd() < (h.kind === "wall" ? 0.9 : 0.85)) add(this.makeGroup("cloud", "anthias", key + 1, h.x, h.y, h.z, r, Math.round(Math.min(60, 6.5 * r * (0.6 + 0.8 * rnd()) + 10))));
    if (h.kind === "head" && rnd() < 0.7) {
      // a branching coral on the head's top, off its centre: a small cloud of chromis right over it
      // (on the shallow heads only; the draws are made all the same, so that the other residents stay as they were)
      const a = rnd() * Math.PI * 2;
      const cx = h.x + Math.cos(a) * r * 0.35;
      const cz = h.z + Math.sin(a) * r * 0.35;
      const [cr, cn] = [0.9 + rnd() * 0.5, Math.round(14 + 22 * rnd())];
      if (h.y > DEPTHS.chromis) add(this.makeGroup("cloud", "chromis", key + 2, cx, h.y - 0.2, cz, cr, cn));
    }
    if (h.kind !== "wall" && rnd() < 0.55) {
      const n = Math.round(5 + 10 * rnd());
      if (h.y > DEPTHS.sergeant) add(this.makeGroup("loose", "sergeant", key + 3, h.x, h.y, h.z, r, n));
    }
    // a pair of butterflyfish on the upper slope; lower down, a pair of bannerfish in their place
    if (h.kind !== "wall" && rnd() < 0.42) add(this.makeGroup("pair", h.y > DEPTHS.butterfly ? "butterfly" : "banner", key + 4, h.x, h.y, h.z, r, 2));
    if (rnd() < 0.35) add(this.makeGroup("graze", "parrot", key + 5, h.x, h.y, h.z, r * 1.1, 1 + Math.floor(rnd() * 2.4)));
    // a cleaning station: one wrasse or a pair, dancing off the head's flank
    if (h.kind === "head" && rnd() < 0.3) add(this.makeGroup("clean", "cleaner", key + 6, h.x, h.y, h.z, r, 1 + Math.floor(rnd() * 1.8)));
    // a resting shoal of snappers in the lee of a big head, low beside it
    if (h.kind === "head" && h.r >= 2.6 && rnd() < 0.3) {
      const lee = r + 0.9;
      const hx = h.x - UPSTREAM.x * lee, hz = h.z - UPSTREAM.z * lee;
      add(this.makeGroup("hang", "snapper", key + 7, hx, Math.min(-2, Math.max(this.floorAt(hx, hz) + 0.9, h.y - 0.8)), hz, 1.3 + 0.6 * rnd(), Math.round(18 + 30 * rnd()), { a: 0.9 }));
    }
    // (the fishes of the deeper slope draw after all the others, so that those stay as they were)
    // bannerfish also on the middle slope, beside the butterflyfish
    if (h.kind !== "wall" && h.y < DEPTHS.banner && h.y > DEPTHS.butterfly && rnd() < 0.22) add(this.makeGroup("pair", "banner", key + 8, h.x, h.y, h.z, r, 2));
    // bigeyes: a loose company hanging in the lee of a deep head, by day
    if (h.y < DEPTHS.bigeye && rnd() < 0.5) {
      const lee = r + 0.7;
      const hx = h.x - UPSTREAM.x * lee, hz = h.z - UPSTREAM.z * lee;
      add(this.makeGroup("hang", "bigeye", key + 9, hx, Math.max(this.floorAt(hx, hz) + 0.8, h.y - 0.6), hz, 1.1 + 0.5 * rnd(), Math.round(4 + 6 * rnd()), { a: 0.7 }));
    }
    return out;
  }

  /**
   * What should be living about the eye: each community not yet made, with how far it is and how to make it. Cheap:
   * nothing is made here.
   */
  private wanted(eye: Eye): Wish[] {
    const { ctx } = this;
    const out: Wish[] = [];
    // ---- the heads: the largest of any that stand together is the home
    const homes = ctx.homes(eye.x, eye.z, DROP).sort((a, b) => b.r - a.r || a.x - b.x || a.z - b.z);
    const kept: Home[] = [];
    for (const h of homes) {
      if (kept.some((k) => Math.hypot(k.x - h.x, k.z - h.z) < Math.max(k.r, h.r) * 0.9 + 1.5)) continue;
      kept.push(h);
    }
    for (const h of kept) {
      const key = mixKey(Math.round(h.x * 4), Math.round(h.z * 4), ctx.seed);
      const d = Math.hypot(h.x - eye.x, h.z - eye.z);
      if (this.communities.has(key) || d > MAKE) continue;
      out.push({ key, d, make: () => ({ key, x: h.x, z: h.z, reach: h.r + 6, groups: this.residents(h, key) }) });
    }
    // ---- the sheltered water of the old stones: a resting shoal in each
    (ctx.shelters ?? []).forEach((sh, n) => {
      const key = mixKey(n + 1, 0x5e17, ctx.seed);
      const d = Math.hypot(sh.x - eye.x, sh.z - eye.z);
      if (this.communities.has(key) || d > MAKE) return;
      out.push({ key, d, make: () => {
        const g = this.makeGroup("hang", "snapper", key, sh.x, sh.y, sh.z, sh.r, sh.count, { a: sh.deep });
        return g ? { key, x: sh.x, z: sh.z, reach: sh.r + 4, groups: [g] } : undefined;
      } });
    });
    // ---- the open water, from a lattice of its own
    const lattice = (cell: number, salt: number, fn: (x: number, z: number, rnd: () => number, key: number) => Group[] | undefined, reach: number) => {
      const span = Math.ceil((MAKE + reach) / cell);
      const ci = Math.floor(eye.x / cell);
      const cj = Math.floor(eye.z / cell);
      for (let i = ci - span; i <= ci + span; i++)
        for (let j = cj - span; j <= cj + span; j++) {
          const key = mixKey(i, j, ctx.seed ^ salt);
          if (this.communities.has(key)) continue;
          const at = seeded(key);
          const x = (i + 0.15 + 0.7 * at()) * cell;
          const z = (j + 0.15 + 0.7 * at()) * cell;
          const d = Math.hypot(x - eye.x, z - eye.z);
          if (d > MAKE + reach) continue;
          out.push({
            key,
            d: Math.max(0, d - reach),
            make: () => {
              // the same draws as above, then the community's own
              const rnd = seeded(key);
              rnd();
              rnd();
              const groups = fn(x, z, rnd, key);
              return groups ? { key, x, z, reach, groups } : undefined;
            },
          });
        }
    };
    // fusiliers: streaming schools over the fore-reef and along the wall
    lattice(70, 0x51f0, (x, z, rnd, key) => {
      if (!inReef(x, z, 395, 640) || rnd() > 0.75) return undefined;
      const floor = this.floorAt(x, z);
      const y = Math.max(-16, Math.min(-4, floor + 5 + 3 * rnd()));
      const radial = Math.atan2(z, x);
      const g = this.makeGroup("school", "fusilier", key, x, y, z, 6, Math.round(70 + 110 * rnd()), { dir: radial + Math.PI / 2 + (rnd() - 0.5) * 0.7, a: 16 + 12 * rnd(), b: 6 + 6 * rnd() });
      return g ? [g] : undefined;
    }, 30);
    // surgeonfish: each its stretch of the crest
    lattice(26, 0x7a11, (x, z, rnd, key) => {
      const r = Math.hypot(x, z);
      if (!inReef(x, z, 405, 450) || rnd() > 0.6) return undefined;
      const k = 430 / r;
      const cx = x * k, cz = z * k;
      const floor = this.floorAt(cx, cz);
      const g = this.makeGroup("patrol", "sohal", key, cx, floor + 1, cz, 6, 1, { dir: Math.atan2(cz, cx) + Math.PI / 2, a: 5 + 4 * rnd() });
      return g ? [g] : undefined;
    }, 12);
    // angelfish: one to a range, now and then a pair
    lattice(38, 0x4a9e, (x, z, rnd, key) => {
      if (!inReef(x, z, 395, 610) || rnd() > 0.55) return undefined;
      const g = this.makeGroup("roam", "angel", key, x, this.floorAt(x, z), z, 13, rnd() < 0.25 ? 2 : 1);
      return g ? [g] : undefined;
    }, 16);
    // trevally: a pack to a long stretch of the reef's edge
    lattice(95, 0x7e4a, (x, z, rnd, key) => {
      if (!inReef(x, z, 400, 620) || rnd() > 0.7) return undefined;
      const floor = this.floorAt(x, z);
      const y = Math.max(-30, Math.min(-4, floor + 2.5 + 2 * rnd()));
      const radial = Math.atan2(z, x);
      const g = this.makeGroup("hunt", "trevally", key, x, y, z, 6, 3 + Math.floor(rnd() * 4), { dir: radial + Math.PI / 2 + (rnd() - 0.5) * 0.5, a: 26 + 14 * rnd(), b: 7 + 5 * rnd() });
      return g ? [g] : undefined;
    }, 42);
    // barracuda: a slow school standing in open water off the deep slope
    lattice(100, 0x6ba2, (x, z, rnd, key) => {
      if (!inReef(x, z, 480, 660) || rnd() > 0.7) return undefined;
      const floor = this.floorAt(x, z);
      if (floor > DEPTHS.barracuda) return undefined;
      const y = Math.max(floor + 3, Math.min(-16, floor + 7 + 4 * rnd()));
      const radial = Math.atan2(z, x);
      const g = this.makeGroup("school", "barracuda", key, x, y, z, 7, Math.round(22 + 22 * rnd()), { dir: radial + Math.PI / 2 + (rnd() - 0.5) * 0.6, a: 14 + 8 * rnd(), b: 5 + 4 * rnd() });
      return g ? [g] : undefined;
    }, 34);
    // flashlight fish: companies out over the deepest ground, where the sea is dark as night
    lattice(46, 0x51a7, (x, z, rnd, key) => {
      if (!inReef(x, z, 520, 820) || rnd() > 0.75) return undefined;
      const floor = this.floorAt(x, z);
      if (floor > DEPTHS.flashlight) return undefined;
      const g = this.makeGroup("hang", "flashlight", key, x, floor + 1 + 1.5 * rnd(), z, 1.6 + rnd(), Math.round(8 + 10 * rnd()), { a: 0.7 });
      return g ? [g] : undefined;
    }, 46);
    // needlefish: small companies in the top of the water, under the waves and the boats
    lattice(120, 0x2e3d, (x, z, rnd, key) => {
      if (!inReef(x, z, 300, 700) || rnd() > 0.8) return undefined;
      const radial = Math.atan2(z, x);
      const g = this.makeGroup("school", "needle", key, x, -(SKIN.least + (SKIN.most - SKIN.least) * rnd()), z, 4, Math.round(5 + 6 * rnd()), { dir: radial + Math.PI / 2 + (rnd() - 0.5) * 0.8, a: 16 + 10 * rnd(), b: 5 + 4 * rnd() });
      return g ? [g] : undefined;
    }, 50);
    // the humphead wrasse: a few over the whole reef, each with a wide round
    lattice(110, 0x3c3c, (x, z, rnd, key) => {
      // (held back from the sea: seen at a metre its body is still a box with scales in rows, and a great fish
      // that swims up to the diver must stand that look. Its shape and paint stay in species.ts to be finished.)
      if (!HUMPHEAD_READY) return undefined;
      if (!inReef(x, z, 270, 545) || rnd() > 0.6) return undefined;
      const g = this.makeGroup("cruise", "napoleon", key, x, this.floorAt(x, z), z, 22, 1);
      return g ? [g] : undefined;
    }, 26);
    // nearest first, so that if a species runs short it is the far ones that go without
    return out.sort((a, b) => a.d - b.d || a.key - b.key);
  }

  /** Make one community and run its rules for a while first, so it is found in its place and in motion. */
  private make(w: Wish, eye: Eye, time: number): void {
    if (this.communities.has(w.key)) return;
    const t0 = performance.now();
    const c = w.make();
    if (!c) {
      this.barren.add(w.key);
      return;
    }
    this.communities.set(c.key, c);
    // (a big school is run for less time: its rules cost the square of its numbers, and a school settles fast)
    const most = Math.max(0, ...c.groups.map((g) => g.members.length));
    const steps = most > 60 ? 30 : 75;
    const dt = 1 / 12;
    for (let s = 0; s < steps; s++) {
      const t = time - (steps - s) * dt;
      surge(t, this.sg);
      for (const g of c.groups) behave(g, dt, t, eye, this.sg.x, this.sg.z, this.floorAt);
    }
    this.made++;
    const spent = performance.now() - t0;
    this.makeMs += spent;
    if (spent > this.makeOne) this.makeOne = spent;
  }

  /**
   * Let go of what is far; list what should be made. What is near (inside NOW metres) is made at once, so nothing
   * appears in plain view; the rest waits in a queue and is made a few at a time, nearest first, within a budget of
   * milliseconds per frame (see update). A still picture (dt = 0) is made whole at once.
   */
  private populate(eye: Eye, time: number, whole: boolean, now: number): void {
    for (const [key, c] of this.communities) {
      if (Math.hypot(c.x - eye.x, c.z - eye.z) > DROP + c.reach) {
        this.release(c);
        this.communities.delete(key);
      }
    }
    const wishes = this.wanted(eye).filter((w) => !this.barren.has(w.key));
    this.queue = [];
    this.nearLast = wishes.filter((w) => w.d < now).length;
    for (const w of wishes) {
      if (whole || w.d < now) this.make(w, eye, time);
      else this.queue.push(w);
    }
  }

  // ---------------------------------------------------------------------------------------------------------------

  update(dt: number, time: number, eye: Eye): void {
    const t0 = performance.now();
    const moved = Math.hypot(eye.x - this.lastX, eye.z - this.lastZ);
    if (moved > 4) {
      this.lastX = eye.x;
      this.lastZ = eye.z;
      // a jump (the camera put somewhere else, not swum there) is a cut: only what is right beside the eye is made at
      // once, the rest over the next frames, nearest first
      this.populate(eye, time, dt === 0 || this.frames === 0, moved > JUMP ? NOW_AFTER_JUMP : NOW);
    } else if (dt === 0 && this.queue.length) {
      // a still picture is taken whole
      for (const w of this.queue) this.make(w, eye, time);
      this.queue = [];
    }
    // the rest of what is wanted, a little at a time: nearest first, until this frame's budget is spent
    while (this.queue.length && performance.now() - t0 < BUDGET_MS) {
      const w = this.queue.shift()!;
      // (the eye may have moved on since it was listed)
      if (w.d < MAKE + 40) this.make(w, eye, time);
    }
    if (dt > 0 && this.frames > 30) this.makePeak = Math.max(this.makePeak, performance.now() - t0);
    if (dt > 0) {
      // a long frame is taken in steps, so the rules stay steady
      const n = Math.min(4, Math.ceil(dt / (1 / 30)));
      const h = dt / n;
      for (let s = 0; s < n; s++) {
        const t = time - dt + (s + 1) * h;
        surge(t, this.sg);
        turnHunters();
        for (const c of this.communities.values()) for (const g of c.groups) behave(g, h, t, eye, this.sg.x, this.sg.z, this.floorAt);
      }
    }
    this.draw(eye);
    this.wanderers.update(dt, time, eye);
    const spent = performance.now() - t0;
    this.frames++;
    this.cost += (spent - this.cost) * 0.05;
    if (this.frames > 30) this.costPeak = Math.max(this.costPeak * 0.995, spent);
  }

  private draw(eye: Eye): void {
    const { q, ip, ia, il } = this;
    for (const [key, herd] of this.herds) {
      const pool = this.pools.get(key)!;
      herd.begin();
      for (let i = 0; i < pool.cap; i++) {
        if (!pool.alive[i]) continue;
        const dx = pool.px[i]! - eye.x, dy = pool.py[i]! - eye.y, dz = pool.pz[i]! - eye.z;
        const d = Math.hypot(dx, dy, dz);
        const size = pool.size[i]!;
        // behind the diver, or well out of the picture: not drawn
        if (d > 3 && (dx * eye.fx + dy * eye.fy + dz * eye.fz) / d < 0.42) continue;
        if (d > 110) continue;
        const level = d < size * 8 ? 0 : d < size * 38 ? 1 : 2;
        headingQuat(pool.hx[i]!, pool.hy[i]!, pool.hz[i]!, pool.bank[i]!, q);
        ip[0] = pool.px[i]!; ip[1] = pool.py[i]!; ip[2] = pool.pz[i]!; ip[3] = size;
        ia[0] = pool.wave[i]!; ia[1] = pool.amp[i]!; ia[2] = pool.bend[i]!; ia[3] = pool.pec[i]!;
        il[0] = pool.variant[i]!; il[1] = pool.tint[i]!; il[2] = pool.pecAmp[i]!; il[3] = 0;
        herd.push(level, ip, q, ia, il);
      }
      herd.end();
    }
  }

  info(): Record<string, unknown> {
    const species: Record<string, unknown> = {};
    let animals = 0;
    let triangles = 0;
    let draws = 0;
    for (const [key, herd] of this.herds) {
      const pool = this.pools.get(key)!;
      const st = herd.stats();
      animals += pool.used;
      triangles += st.triangles;
      draws += st.draws;
      // a few of them, to aim a camera at
      const at: number[][] = [];
      const order: number[] = [];
      for (let i = 0; i < pool.cap; i++) if (pool.alive[i]) order.push(i);
      order.sort((a, b) => Math.hypot(pool.px[a]! - this.lastX, pool.pz[a]! - this.lastZ) - Math.hypot(pool.px[b]! - this.lastX, pool.pz[b]! - this.lastZ));
      for (const i of order.slice(0, 24)) at.push([+pool.px[i]!.toFixed(2), +pool.py[i]!.toFixed(2), +pool.pz[i]!.toFixed(2), +(Math.atan2(pool.hx[i]!, -pool.hz[i]!) / DEG).toFixed(0), +(pool.py[i]! - this.floorAt(pool.px[i]!, pool.pz[i]!)).toFixed(1)]);
      species[key] = { alive: pool.used, drawn: st.drawn, triangles: st.triangles, finest: herd.finest(), at };
    }
    const w = this.wanderers.info();
    const places = [...this.communities.values()].sort((a, b) => Math.hypot(a.x - this.lastX, a.z - this.lastZ) - Math.hypot(b.x - this.lastX, b.z - this.lastZ)).slice(0, 14).map((c) => `${c.x.toFixed(0)},${c.z.toFixed(0)}:${c.groups.map((g) => `${g.pool.species.key}${g.members.length}@${g.y.toFixed(1)}r${g.r.toFixed(1)}`).join("+")}`);
    return { animals: animals + (w.animals as number), triangles: triangles + (w.triangles as number), draws: draws + (w.draws as number), communities: this.communities.size, queued: this.queue.length, made: this.made, makeMsEach: +(this.makeMs / Math.max(1, this.made)).toFixed(3), makePeakMs: +this.makePeak.toFixed(2), makeOneMaxMs: +this.makeOne.toFixed(2), nearAtLastMove: this.nearLast, places, updateMs: +this.cost.toFixed(3), updatePeakMs: +this.costPeak.toFixed(3), species, wanderers: w };
  }
}
export type { FishSpecies };
