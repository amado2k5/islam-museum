// The reef as a living place: its rock, and on the rock its corals, fans and sponges, and on its sand the sea
// grass; made square by square as the diver nears and let go as the diver leaves.
//
// This layer needs the media pack (the scanned rocks, and for the scanned corals the specimens). Without the rocks
// the reef is its ground alone, which is the fallback and is reported as such.
import * as THREE from "three/webgpu";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import { shapeOf, type Media } from "../media";
import type { Medium } from "../optics";
import type { Pace } from "../pace";
import { Arch } from "./arch";
import { type CoralContext, coralSet, growCell, samplesOf } from "./corals";
import { type BoundsData, Crust, boundsOf } from "./crust";
import { ROCK_CELL, type RockContext, type RockPlacing, rockMaterial, rockSet, rocksOfCell } from "./rocks";
import { type Item, Scatter, coarsened } from "./scatter";
import { Thicket } from "./thicket";

const POSITION = new THREE.Vector3();
const SCALE = new THREE.Vector3();
const TURN = new THREE.Quaternion();
const EULER = new THREE.Euler();

export interface Clearing {
  x: number;
  z: number;
  r: number;
}
/** The scans the reef is built of, in the order the placing rules count them. */
export const REEF_ROCKS = ["boulder_01", "coast_rocks_05", "namaqualand_cliff_02", "namaqualand_boulder_02", "rock_09", "rock_moss_set_01", "rock_moss_set_02", "sand_rocks_small_01", "coast_land_rocks_03", "coast_land_rocks_04"] as const;
/** The photographed limestone every rock is made of (the same as the rocky ground: view/floor.ts). */
export const REEF_STONE = "coral_mud_01";

export interface ReefOptions {
  /** metres: how far rock is drawn, and how far what lives on it */
  rockReach: number;
  lifeReach: number;
  /** the finest shape fetched of the rock and of the coral (0 the finest there is): a light level fetches coarser ones only */
  shapes?: { rock: number; coral: number };
  clearings: readonly Clearing[];
  /** false leaves the rock bare (for telling what the corals add) */
  corals?: boolean;
  /** heads of reef set where they are told to stand (beside a ruin) */
  bommies?: RockContext["bommies"];
  /** rock set against a ruin, inside the ground the reef otherwise keeps clear */
  against?: RockContext["against"];
  /** a place on the fore-reef: a way under the reef is built over the groove nearest to it (view/reef/arch.ts) */
  arch?: { x: number; z: number };
  /** false leaves the rocky ground as the painted slope it was (for telling what the crust adds); else how far it is made, metres */
  crust?: false | { fine: number; coarse: number; keep: number };
  /** how many workers make the crust's squares off the page's thread (0 or left out: none, the page makes them) */
  workers?: number;
  /** milliseconds of a frame the reef may spend making rock and coral squares while the diver swims */
  budget?: number;
  /** how far rock and coral keep their finer shapes at this level, as a multiple of each kind's own distances (view/quality.ts) */
  detail?: number;
}

/** Metres past its reach at which a square of the reef is begun, so that it is whole before it is near enough to be drawn. */
const LEAD = 14;
interface Wanted {
  key: string;
  i: number;
  j: number;
  d: number;
}

export class Reef {
  readonly group = new THREE.Group();
  private rocks?: Scatter;
  private corals?: Scatter;
  private ctx?: RockContext;
  private coralCtx?: CoralContext;
  private readonly placed = new Map<string, RockPlacing[]>();
  private readonly hard = new WeakMap<RockPlacing, Solid | null>();
  /** the bodies of the coral colonies, by the square they grew in */
  private readonly thicket = new Thicket();
  /** every colony, by the square it grew in, and the names of the kinds (for whoever photographs one) */
  private readonly grown = new Map<string, Item[]>();
  private kindNames: string[] = [];
  /** the models that lie on the ground and are swum over, not round */
  private readonly loose = new Set<number>();
  private at = new THREE.Vector2(1e9, 1e9);
  private species: string[] = [];
  /** the squares wanted and not yet made, nearest first: rock, then what lives on it */
  private rockQueue: Wanted[] = [];
  private coralQueue: Wanted[] = [];
  private alive = new Set<string>();
  /** the coral square now being grown, a little each frame (corals.ts, `growCell`) */
  private growing?: { key: string; turn: Generator<void, Item[], void>; ms: number };
  /** milliseconds of a frame given to making squares while the diver swims */
  budget: number;
  private levers = { detail: 1, density: 1 };
  /** of the times the wanted squares were looked over (each five metres of a swim): how often a square inside the drawing reach was still to be made, and by how many metres at the most */
  readonly late = { plans: 0, coral: 0, coralMetres: 0, rock: 0, rockMetres: 0 };
  /** how many squares were made, and the most a frame spent on them, ms */
  madeSquares = 0;
  worstSlice = 0;
  arch?: Arch;
  /** the rock of the reef as a body over its ground (crust.ts) */
  crust?: Crust;
  /** the page's account of its frames, when it keeps one: the reef says there what its making cost */
  pace?: Pace;

  private constructor(private readonly options: ReefOptions) {
    this.group.name = "reef";
    this.budget = options.budget ?? 3;
  }

  static async create(terrain: Terrain, seed: number, media: Media | undefined, medium: Medium, options: ReefOptions): Promise<Reef> {
    const reef = new Reef(options);
    const stone = media?.pair(REEF_STONE);
    if (!media || !stone) return reef;
    const ids = REEF_ROCKS.filter((id) => media.info("rock", id));
    // the scans' own maps at the lesser size: what a diver sees from close is the limestone laid over them
    await Promise.all([media.loadModels("rock", ids, "1k", options.shapes?.rock ?? 0), options.corals === false ? Promise.resolve() : media.loadModels("coral", media.ids("coral"), "2k", options.shapes?.coral ?? 0)]);
    const models = ids.map((id) => media.model("rock", id)).filter((m): m is NonNullable<typeof m> => !!m);
    if (!models.length) return reef;
    const set = rockSet(models);
    const arch = options.arch ? Arch.create(terrain, stone, seed, options.arch) : undefined;
    if (arch) {
      reef.arch = arch;
      reef.group.add(arch.group);
    }
    const cleared = (x: number, z: number, r: number) => options.clearings.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + r);
    const keepClear = (x: number, z: number, r: number) => cleared(x, z, r) || (arch?.inWay(x, z, r) ?? false);
    reef.ctx = { terrain, seed, set, keepClear, bommies: options.bommies, against: options.against };
    if (options.crust !== false) {
      // (in the passage the walls keep their rock and lose their shelves: the way through stays as wide as it was made)
      // (the same bounds as plain numbers, so that the crust's workers ask them as the page does: crust-field.ts)
      const bounds: BoundsData = { clear: options.clearings.map((c) => ({ x: c.x, z: c.z, r: c.r + 0.6 })), way: arch ? { x: arch.at.x, z: arch.at.z, ax: arch.along.x, az: arch.along.z, half: 9 + 1.2, wide: 2.4 + 1.2 } : undefined };
      reef.crust = new Crust(terrain, seed, stone, boundsOf(bounds), options.crust ?? { fine: 22, coarse: 76, keep: 150 }, { workers: options.workers ?? 0, bounds });
      reef.group.add(reef.crust.group);
    }
    for (const i of [...set.by.stones, ...set.by.apron]) reef.loose.add(i);
    // a level that keeps the finer shapes farther, or reaches farther, needs room for more of them
    const fineness = options.detail ?? 1;
    const room = Math.max(1, fineness * fineness, (options.rockReach / 130) ** 2, (options.lifeReach / 70) ** 2);
    reef.rocks = new Scatter(
      models.map((m) => coarsened({ name: `rock:${m.id}`, lods: m.lods, material: rockMaterial(m, stone), capacity: [8, 40, 240], near: [2.1, 7.5, 42], shadow: [true, true, true] }, m.first)),
      options.rockReach,
      2.5,
      room,
    );
    reef.rocks.setDetail(fineness);
    reef.group.add(reef.rocks.group);
    if (options.corals !== false) {
      const corals = coralSet(media.loaded("coral"), medium, seed);
      reef.species = corals.species.map((s) => s.name);
      reef.coralCtx = { terrain, seed, rocks: set, samples: models.map((m, i) => samplesOf(shapeOf(m, 1), 2600, seed + i * 101)), set: corals, keepClear, footings: arch?.footings(), crust: reef.crust };
      reef.corals = new Scatter(corals.kinds, options.lifeReach, 1.5, room);
      reef.corals.setDetail(fineness);
      reef.kindNames = corals.kinds.map((k) => k.name);
      reef.group.add(reef.corals.group);
    }
    return reef;
  }

  /** Give the reef footings that are not its own rock (a ruin's wall tops); before the squares round them are made. */
  settle(footings: NonNullable<CoralContext["footings"]>): void {
    if (this.coralCtx) this.coralCtx.footings = [...(this.coralCtx.footings ?? []), ...footings];
  }

  /** True when the reef has its rock: the intended picture and not the fallback. */
  get built(): boolean {
    return !!this.rocks;
  }

  /**
   * What a diver cannot swim through near a place: each standing rock as the rounded body that fills its scan,
   * turned as the rock is turned, the spans of the passage, and the body of every coral colony big enough to stop
   * a diver (thicket.ts). (Loose stones and the aprons of rubble are ground.)
   */
  solids(x: number, y: number, z: number, r: number, out: Solid[]): void {
    const set = this.ctx?.set;
    if (set) {
      for (const cell of this.placed.values())
        for (const p of cell) {
          if (Math.hypot(p.item.x - x, p.item.z - z) > r + p.wide * 0.75) continue;
          let solid = this.hard.get(p);
          if (solid === undefined) {
            solid = null;
            if (!this.loose.has(p.model)) {
              const shape = set.shapes[p.model]!;
              p.matrix.decompose(POSITION, TURN, SCALE);
              const tall = shape.size.y * SCALE.y;
              const yaw = EULER.setFromQuaternion(TURN, "YXZ").y;
              if (tall > 0.5) solid = { x: p.item.x, y: p.top - tall / 2, z: p.item.z, rx: (shape.size.x * SCALE.x) / 2, ry: tall / 2, rz: (shape.size.z * SCALE.z) / 2, yaw };
            }
            this.hard.set(p, solid);
          }
          if (solid) out.push(solid);
        }
    }
    if (this.arch) for (const s of this.arch.solids()) if (Math.abs(s.x - x) < r + s.rx && Math.abs(s.y - y) < r + s.ry && Math.abs(s.z - z) < r + s.rz) out.push(s);
    this.thicket.near(x, y, z, r, out);
  }

  /** Every rock standing within a distance of a point, for whoever must not swim through them or lives on them. */
  near(x: number, z: number, r: number): RockPlacing[] {
    const out: RockPlacing[] = [];
    for (const cell of this.placed.values()) for (const p of cell) if (Math.hypot(p.item.x - x, p.item.z - z) < r + p.wide * 0.5) out.push(p);
    return out;
  }

  /**
   * The colonies of one kind now standing ("coral:fan", "coral:whips", a specimen's "coral:<id>"), nearest first,
   * each with its foot and its size as the eye judges it. So that a picture of a kind of coral is taken by going to
   * a colony of it, and the same colony can be found again after its shape has been changed.
   */
  colonies(kind: string, x: number, y: number, z: number, least = 0): { x: number; y: number; z: number; size: number }[] {
    const k = this.kindNames.indexOf(kind);
    if (k < 0) return [];
    const out: { x: number; y: number; z: number; size: number }[] = [];
    for (const cell of this.grown.values())
      for (const item of cell) {
        if (item.kind !== k || item.size < least) continue;
        out.push({ x: item.x, y: item.y, z: item.z, size: item.size });
      }
    return out.sort((a, b) => Math.hypot(a.x - x, a.y - y, a.z - z) - Math.hypot(b.x - x, b.y - y, b.z - z));
  }

  /**
   * What stands within a distance of a point, as counts and a sum over where each thing stands and how large it
   * is: the sum changes if one rock or colony stands elsewhere, is another size or another kind. So that two
   * graphics levels can be shown to hold the same reef in the same places (the tool `levels.ts` compares them).
   */
  planted(x: number, z: number, r: number): { rocks: number; colonies: number; sum: string } {
    let rocks = 0;
    let colonies = 0;
    let sum = 0;
    const take = (kind: number, px: number, py: number, pz: number, size: number): void => {
      // (a hash of the thing, added up: the order the squares were made in does not matter)
      let h = 2166136261 ^ kind;
      for (const v of [Math.round(px * 100), Math.round(py * 100), Math.round(pz * 100), Math.round(size * 1000)]) h = Math.imul(h ^ (v | 0), 16777619);
      sum = (sum + (h >>> 0)) % 4294967296;
    };
    for (const cell of this.placed.values())
      for (const p of cell) {
        if (Math.hypot(p.item.x - x, p.item.z - z) >= r) continue;
        rocks++;
        take(1000 + p.item.kind, p.item.x, p.item.y, p.item.z, p.item.size);
      }
    for (const cell of this.grown.values())
      for (const item of cell) {
        if (Math.hypot(item.x - x, item.z - z) >= r) continue;
        colonies++;
        take(item.kind, item.x, item.y, item.z, item.size);
      }
    return { rocks, colonies, sum: sum.toString(16).padStart(8, "0") };
  }

  /** Which squares are wanted round a place, and which of them are still to be made (nearest first); what is left behind is let go. */
  private plan(x: number, z: number): void {
    const { rocks, corals } = this;
    if (!rocks) return;
    this.at.set(x, z);
    const { rockReach, lifeReach } = this.options;
    const span = Math.ceil((rockReach + LEAD) / ROCK_CELL);
    const cx = Math.floor(x / ROCK_CELL);
    const cz = Math.floor(z / ROCK_CELL);
    const want = new Set<string>();
    const alive = new Set<string>();
    this.rockQueue = [];
    this.coralQueue = [];
    for (let i = cx - span; i <= cx + span; i++)
      for (let j = cz - span; j <= cz + span; j++) {
        // the distance from the diver to the nearest point of the square
        const dx = Math.max(i * ROCK_CELL - x, 0, x - (i + 1) * ROCK_CELL);
        const dz = Math.max(j * ROCK_CELL - z, 0, z - (j + 1) * ROCK_CELL);
        const d = Math.hypot(dx, dz);
        if (d > rockReach + LEAD) continue;
        const key = `${i},${j}`;
        want.add(key);
        if (!rocks.has(key)) this.rockQueue.push({ key, i, j, d });
        if (corals && d <= lifeReach + LEAD) {
          alive.add(key);
          if (!corals.has(key)) this.coralQueue.push({ key, i, j, d });
        }
      }
    this.rockQueue.sort((a, b) => a.d - b.d);
    this.coralQueue.sort((a, b) => a.d - b.d);
    // (a square that should already be drawn and is not yet whole: counted, so that a swim can say whether the
    // reef ever arrived late. `fill` makes everything at once and is never late.)
    const late = this.coralQueue.find((w) => w.d < lifeReach);
    const lateRock = this.rockQueue.find((w) => w.d < rockReach);
    if (late) { this.late.coral++; this.late.coralMetres = Math.max(this.late.coralMetres, Math.round(lifeReach - late.d)); }
    if (lateRock) { this.late.rock++; this.late.rockMetres = Math.max(this.late.rockMetres, Math.round(rockReach - lateRock.d)); }
    this.late.plans++;
    this.alive = alive;
    for (const key of [...rocks.keys()])
      if (!want.has(key)) {
        rocks.remove(key);
        this.placed.delete(key);
      }
    if (corals)
      for (const key of [...corals.keys()])
        if (!alive.has(key)) {
          corals.remove(key);
          this.grown.delete(key);
          this.thicket.remove(key);
        }
    if (this.growing && !alive.has(this.growing.key)) this.growing = undefined;
  }

  /**
   * Make what is wanted and missing, for at most `budget` milliseconds (a square of coral is some thousands of
   * colonies: it is grown a little in each frame and put into the sea when it is whole). Returns true while
   * anything is still to be made.
   */
  /** `whole`: as the start makes the reef, every square whether or not its crust is made yet (else a square waits for its crust). */
  private work(budget: number, whole = budget >= 1e8): boolean {
    const { rocks, ctx, corals, coralCtx } = this;
    if (!rocks || !ctx) return false;
    const t0 = performance.now();
    const spent = (): number => performance.now() - t0;
    // rock first: what lives on a square needs its rock
    while (this.rockQueue.length) {
      const w = this.rockQueue.shift()!;
      if (rocks.has(w.key)) continue;
      const t1 = performance.now();
      const made = rocksOfCell(ctx, w.i, w.j);
      this.placed.set(w.key, made);
      rocks.add(w.key, made.map((p) => p.item));
      this.madeSquares++;
      this.pace?.add("reef: rock placed", performance.now() - t1);
      this.pace?.note(`rock ${w.key}`);
      if (spent() >= budget) return true;
    }
    if (!corals || !coralCtx) return false;
    for (;;) {
      if (!this.growing) {
        // the nearest square whose rock stands and whose crust is made (a missing crust is asked for, and the next is tried)
        let next = -1;
        for (let k = 0; k < this.coralQueue.length; k++) {
          const w = this.coralQueue[k]!;
          if (corals.has(w.key) || !this.alive.has(w.key)) { this.coralQueue.splice(k--, 1); continue; }
          if (!rocks.has(w.key)) continue;
          if (!whole && this.crust && !this.crust.ready(w.i * ROCK_CELL, w.j * ROCK_CELL, (w.i + 1) * ROCK_CELL, (w.j + 1) * ROCK_CELL)) continue;
          next = k;
          break;
        }
        if (next < 0) return this.coralQueue.length > 0;
        const w = this.coralQueue.splice(next, 1)[0]!;
        this.growing = { key: w.key, turn: growCell(coralCtx, w.i, w.j, ROCK_CELL, this.placed.get(w.key) ?? []), ms: 0 };
      }
      const g = this.growing;
      const t1 = performance.now();
      let done: Item[] | undefined;
      for (;;) {
        const step = g.turn.next();
        if (step.done) { done = step.value; break; }
        if (spent() >= budget) break;
      }
      const ms = performance.now() - t1;
      g.ms += ms;
      this.pace?.add("reef: coral grown", ms);
      if (!done) return true;
      this.growing = undefined;
      corals.add(g.key, done);
      this.grown.set(g.key, done);
      const bodies: Solid[] = [];
      for (const item of done) if (item.body) bodies.push(item.body);
      this.thicket.add(g.key, bodies);
      this.madeSquares++;
      this.pace?.note(`coral ${g.key} whole (${done.length} colonies, ${Math.round(g.ms)} ms over its frames)`);
      if (spent() >= budget) return true;
    }
  }

  update(x: number, y: number, z: number): void {
    const { rocks, ctx, corals } = this;
    if (!rocks || !ctx) return;
    if (Math.hypot(x - this.at.x, z - this.at.y) > 5) this.plan(x, z);
    let t0 = performance.now();
    this.work(this.budget);
    this.worstSlice = Math.max(this.worstSlice, performance.now() - t0);
    // (the levels of detail of the rock and of what lives on it are not dealt in the same frame: each is some
    // milliseconds, and one frame need not carry both)
    t0 = performance.now();
    const dealtRock = rocks.update(x, y, z);
    const dealtCoral = !dealtRock && (corals?.update(x, y, z) ?? false);
    if (dealtRock || dealtCoral) this.pace?.add("reef: detail dealt", performance.now() - t0);
    t0 = performance.now();
    const before = this.crust?.spent ?? 0;
    this.crust?.update(x, z);
    const here = (this.crust?.spent ?? 0) - before;
    if (here > 0) { this.pace?.add("reef: crust made", here); this.pace?.note("crust square made on the page's thread"); }
    this.pace?.add("reef: crust looked over", performance.now() - t0 - here);
  }

  /** Make all the reef wanted round a place at once, on this thread (for a picture, or the first sight of the sea). */
  fill(x: number, z: number): void {
    this.crust?.fill(x, z);
    if (!this.rocks) return;
    const late = { ...this.late };
    this.plan(x, z);
    Object.assign(this.late, late);
    this.work(1e9);
  }
  /** The same as `fill`, square for square, in slices of the page's time with a pause between them: a start that
   * made the whole reef at once held the page's thread for about six seconds at High (graphics-levels.md section 10).
   * (A single square can take longer than a slice: the slice is checked after each piece, not within it.) */
  async fillGently(x: number, z: number, pause: () => Promise<void>, slice = 12): Promise<void> {
    if (this.crust) await this.crust.fillGently(x, z, pause, slice);
    if (!this.rocks) return;
    const late = { ...this.late };
    this.plan(x, z);
    Object.assign(this.late, late);
    // (a slice that ends before its time is spent has nothing left it can do now: what remains waits on what is not made)
    for (;;) {
      const t0 = performance.now();
      if (!this.work(slice, true) || performance.now() - t0 < slice) break;
      await pause();
    }
  }

  /**
   * The two levers that are moved while the diver swims (by the visitor, or by the governor: view/govern.ts): the
   * share of the level's fineness of rock and coral, and the share of the reach in which coral and sea grass are
   * drawn. Nothing is made or unmade by them: the same reef stands, drawn more coarsely or less far.
   */
  setLevers(detail: number, density: number): void {
    const fineness = (this.options.detail ?? 1) * detail;
    this.rocks?.setDetail(fineness);
    this.corals?.setDetail(fineness);
    this.corals?.setReach(this.options.lifeReach * density);
    this.levers = { detail, density };
  }

  /** True while squares of the reef are wanted and not yet whole. */
  get making(): boolean {
    return this.rockQueue.length > 0 || this.coralQueue.length > 0 || !!this.growing || (this.crust?.waiting ?? 0) > 0;
  }

  /** No lower than this may a diver go over the reef's rock: the top of its crust, where it has one. */
  floorAt(x: number, z: number): number {
    return this.crust ? this.crust.floor(x, z) : -1e9;
  }

  info(): Record<string, unknown> {
    // the four nearest crowns, so that whoever photographs the reef can go and stand by one
    const heads = this.near(this.at.x, this.at.y, 60)
      .filter((p) => p.cover >= 1 && p.wide > 4)
      .sort((a, b) => Math.hypot(a.item.x - this.at.x, a.item.z - this.at.y) - Math.hypot(b.item.x - this.at.x, b.item.z - this.at.y))
      .slice(0, 4)
      .map((p) => [Number(p.item.x.toFixed(1)), Number(p.top.toFixed(1)), Number(p.item.z.toFixed(1)), Number(p.wide.toFixed(1))]);
    const grass = this.corals?.group.children.filter((c) => c.name.startsWith("grass")).reduce((n, c) => n + (c as THREE.InstancedMesh).count, 0) ?? 0;
    return {
      arch: this.arch?.info() ?? null,
      crust: this.crust?.info() ?? null,
      heads,
      levers: this.levers,
      late: this.late,
      queue: { rock: this.rockQueue.length, coral: this.coralQueue.length, growing: this.growing?.key ?? null, squaresMade: this.madeSquares, mostMsOfAFrame: Math.round(this.worstSlice * 10) / 10, budgetMs: this.budget },
      grass, built: this.built, rocks: this.rocks?.items ?? 0, rocksDrawn: this.rocks?.drawn ?? [], species: this.species, colonies: this.corals?.items ?? 0, bodies: this.thicket.size, coloniesDrawn: this.corals?.drawn ?? [] };
  }
}
