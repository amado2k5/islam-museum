// The reef as a living place: its rock, and on the rock its corals, fans and sponges, and on its sand the sea
// grass; made square by square as the diver nears and let go as the diver leaves.
//
// This layer needs the media pack (the scanned rocks, and for the scanned corals the specimens). Without the rocks
// the reef is its ground alone, which is the fallback and is reported as such.
import * as THREE from "three/webgpu";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import type { Media } from "../media";
import type { Medium } from "../optics";
import { Arch } from "./arch";
import { type CoralContext, coralSet, coralsOfCell, samplesOf } from "./corals";
import { Crust } from "./crust";
import { ROCK_CELL, type RockContext, type RockPlacing, rockMaterial, rockSet, rocksOfCell } from "./rocks";
import { type Item, Scatter } from "./scatter";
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
  arch?: Arch;
  /** the rock of the reef as a body over its ground (crust.ts) */
  crust?: Crust;

  private constructor(private readonly options: ReefOptions) {
    this.group.name = "reef";
  }

  static async create(terrain: Terrain, seed: number, media: Media | undefined, medium: Medium, options: ReefOptions): Promise<Reef> {
    const reef = new Reef(options);
    const stone = media?.pair(REEF_STONE);
    if (!media || !stone) return reef;
    const ids = REEF_ROCKS.filter((id) => media.info("rock", id));
    // the scans' own maps at the lesser size: what a diver sees from close is the limestone laid over them
    await Promise.all([media.loadModels("rock", ids, "1k"), options.corals === false ? Promise.resolve() : media.loadModels("coral", media.ids("coral"), "2k")]);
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
      reef.crust = new Crust(terrain, seed, stone, { clear: (x, z) => cleared(x, z, 0.6), calm: (x, z) => arch?.inWay(x, z, 1.2) ?? false }, options.crust ?? { fine: 22, coarse: 76, keep: 150 });
      reef.group.add(reef.crust.group);
    }
    for (const i of [...set.by.stones, ...set.by.apron]) reef.loose.add(i);
    reef.rocks = new Scatter(
      models.map((m) => ({ name: `rock:${m.id}`, lods: m.lods, material: rockMaterial(m, stone), capacity: [8, 40, 240], near: [2.1, 7.5, 42], shadow: [true, true, true] })),
      options.rockReach,
      2.5,
    );
    reef.group.add(reef.rocks.group);
    if (options.corals !== false) {
      const corals = coralSet(media.loaded("coral"), medium, seed);
      reef.species = corals.species.map((s) => s.name);
      reef.coralCtx = { terrain, seed, rocks: set, samples: models.map((m, i) => samplesOf(m.lods[1] ?? m.lods[0]!, 2600, seed + i * 101)), set: corals, keepClear, footings: arch?.footings(), crust: reef.crust };
      reef.corals = new Scatter(corals.kinds, options.lifeReach, 1.5);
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

  update(x: number, y: number, z: number): void {
    const { rocks, ctx, corals, coralCtx } = this;
    if (!rocks || !ctx) return;
    if (Math.hypot(x - this.at.x, z - this.at.y) > 5) {
      this.at.set(x, z);
      const { rockReach, lifeReach } = this.options;
      const span = Math.ceil(rockReach / ROCK_CELL);
      const cx = Math.floor(x / ROCK_CELL);
      const cz = Math.floor(z / ROCK_CELL);
      const want = new Set<string>();
      const alive = new Set<string>();
      for (let i = cx - span; i <= cx + span; i++)
        for (let j = cz - span; j <= cz + span; j++) {
          // the distance from the diver to the nearest point of the square
          const dx = Math.max(i * ROCK_CELL - x, 0, x - (i + 1) * ROCK_CELL);
          const dz = Math.max(j * ROCK_CELL - z, 0, z - (j + 1) * ROCK_CELL);
          const d = Math.hypot(dx, dz);
          if (d > rockReach) continue;
          const key = `${i},${j}`;
          want.add(key);
          if (!rocks.has(key)) {
            const made = rocksOfCell(ctx, i, j);
            this.placed.set(key, made);
            rocks.add(key, made.map((p) => p.item));
          }
          if (corals && coralCtx && d <= lifeReach) {
            alive.add(key);
            if (!corals.has(key)) {
              const grown = coralsOfCell(coralCtx, i, j, ROCK_CELL, this.placed.get(key) ?? []);
              corals.add(key, grown);
              this.grown.set(key, grown);
              const bodies: Solid[] = [];
              for (const g of grown) if (g.body) bodies.push(g.body);
              this.thicket.add(key, bodies);
            }
          }
        }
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
    }
    rocks.update(x, y, z);
    corals?.update(x, y, z);
    this.crust?.update(x, z);
  }

  /** Make all the rock wanted round a place at once (for a picture, or the first sight of the sea). */
  fill(x: number, z: number): void {
    this.crust?.fill(x, z);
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
      grass, built: this.built, rocks: this.rocks?.items ?? 0, rocksDrawn: this.rocks?.drawn ?? [], species: this.species, colonies: this.corals?.items ?? 0, bodies: this.thicket.size, coloniesDrawn: this.corals?.drawn ?? [] };
  }
}
