/**
 * What grows on the reef, as far as a diver's body is concerned.
 *
 * A scanned coral is a thin shell of limestone: seen from inside it is shards hanging in the water, and a reef the
 * eye can swim into falls apart as a picture. So each colony big enough to stop a diver has a body, and the diver
 * is kept out of it like out of a rock. The body is the colony's core, not its reach: the diver's own half-width
 * (`BODY`) is what keeps the mask clear of the branch tips. Unlike a rock, a colony is swum over: a diver who
 * presses into its side is carried up and over it (`over`), since a reef top that stopped a swimmer at every
 * coral would be a maze.
 *
 * Rules only: no renderer here.
 */
import type { Solid } from "../../ui/diver";

/** metres: a colony the eye judges smaller than this is brushed past */
export const SOLID_FROM = 0.3;
/** metres: no body is wider than this from its middle (a query reaches this much further than it was asked) */
export const WIDEST = 0.75;
/** metres: the side of a bucket */
const BUCKET = 4;

/**
 * The body of one colony. It stands at (x, y, z), already sunk into its rock, and grows the way of (ux, uy, uz);
 * `size` is its height as it stands, `foot` the ground it takes as a multiple of that, `eye` the size the eye
 * judges it by.
 */
export function colonyBody(x: number, y: number, z: number, ux: number, uy: number, uz: number, size: number, foot: number, eye: number): Solid | null {
  if (eye < SOLID_FROM) return null;
  const rise = size * 0.46;
  const out = Math.min(Math.max(size * foot * 0.3, 0.08), WIDEST);
  // a colony growing out of a face reaches sideways what an upright one reaches upward
  const lean = 1 - Math.min(1, Math.abs(uy));
  const wide = Math.min(out + (Math.max(out, rise) - out) * lean, WIDEST);
  const tall = rise + (out - rise) * lean;
  return { x: x + ux * rise, y: y + uy * rise, z: z + uz * rise, rx: wide, ry: tall, rz: wide, over: true };
}

/** The bodies of everything that grows, kept by the square of reef they were grown with, found by place. */
export class Thicket {
  private readonly cells = new Map<string, Map<number, Solid[]>>();
  private held = 0;

  private static bucket(x: number, z: number): number {
    return Math.floor(x / BUCKET) * 65536 + Math.floor(z / BUCKET);
  }

  /** the bodies of one square (replacing what it held) */
  add(key: string, bodies: readonly Solid[]): void {
    this.remove(key);
    const cell = new Map<number, Solid[]>();
    for (const b of bodies) {
      const k = Thicket.bucket(b.x, b.z);
      const list = cell.get(k);
      if (list) list.push(b);
      else cell.set(k, [b]);
    }
    this.cells.set(key, cell);
    this.held += bodies.length;
  }

  remove(key: string): void {
    const cell = this.cells.get(key);
    if (!cell) return;
    for (const list of cell.values()) this.held -= list.length;
    this.cells.delete(key);
  }

  get size(): number {
    return this.held;
  }

  /** every body that reaches within `r` of a point */
  near(x: number, y: number, z: number, r: number, out: Solid[]): void {
    const reach = r + WIDEST;
    const i0 = Math.floor((x - reach) / BUCKET);
    const i1 = Math.floor((x + reach) / BUCKET);
    const j0 = Math.floor((z - reach) / BUCKET);
    const j1 = Math.floor((z + reach) / BUCKET);
    for (const cell of this.cells.values())
      for (let i = i0; i <= i1; i++)
        for (let j = j0; j <= j1; j++) {
          const list = cell.get(i * 65536 + j);
          if (!list) continue;
          for (const b of list) if (Math.abs(b.x - x) < r + b.rx && Math.abs(b.y - y) < r + b.ry && Math.abs(b.z - z) < r + b.rz) out.push(b);
        }
  }
}
