// Many things of a few kinds, drawn by instancing, each at the level of detail its distance deserves.
//
// A kind is one shape in several finenesses (finest first) with one material. An item is one placing of a kind:
// a matrix, a size, a colour and four numbers of its own for the material to read. Items arrive in cells (squares
// of the map made when the diver nears them and dropped when the diver leaves); each time the diver has moved a few
// metres every item in reach is given the fineness its apparent size calls for, and the instance buffers are
// refilled. Nothing here knows what a rock or a coral is.
import * as THREE from "three/webgpu";
import type { Solid } from "../../ui/diver";

export interface Kind {
  name: string;
  /** finest first */
  lods: THREE.BufferGeometry[];
  material: THREE.Material;
  /** how many of each fineness may be drawn at once */
  capacity: number[];
  /** an item is drawn at fineness i while (distance / size) is under near[i]; beyond the last it is not drawn */
  near: number[];
  /** which finenesses throw a shadow */
  shadow?: boolean[];
}
/**
 * A kind's table for a level that fetched nothing finer than fineness `first`: the first shape it has is drawn
 * wherever a finer one would have been, and may be drawn as often as all of them together.
 */
export function coarsened<T extends Pick<Kind, "capacity" | "near" | "shadow">>(k: T, first: number): T {
  const f = Math.max(0, Math.min(first, k.near.length - 1));
  if (!f) return k;
  return { ...k, capacity: [k.capacity.slice(0, f + 1).reduce((a, b) => a + b, 0), ...k.capacity.slice(f + 1)], near: k.near.slice(f), shadow: k.shadow?.slice(f) };
}
export interface Item {
  kind: number;
  /** column-major, as THREE.Matrix4.elements */
  matrix: Float32Array;
  x: number;
  y: number;
  z: number;
  /** the size the eye judges it by, metres */
  size: number;
  /** multiplies whatever the material draws */
  colour?: readonly [number, number, number];
  aux?: readonly [number, number, number, number];
  /** a colour of its own for the material to use as it sees fit (the living tissue of a coral): attribute "tone" */
  tone?: readonly [number, number, number];
  /** the body a diver cannot swim through, if it has one (the scatter itself does not read it) */
  body?: Solid | null;
}

/** A square's worth of items with the ball that holds them all, so a whole square can be passed over at once. */
interface Cell {
  items: Item[];
  x: number;
  y: number;
  z: number;
  r: number;
}
interface Slot {
  mesh: THREE.InstancedMesh;
  aux: THREE.InstancedBufferAttribute;
  tone: THREE.InstancedBufferAttribute;
  count: number;
}

export class Scatter {
  readonly group = new THREE.Group();
  private readonly slots: Slot[][] = [];
  private readonly cells = new Map<string, Cell>();
  private last = new THREE.Vector3(1e9, 1e9, 1e9);
  private dirty = true;
  /** how many items were drawn at each fineness at the last refill, for the page's own report */
  drawn: number[] = [];
  /**
   * `step`: metres the diver moves before the finenesses are dealt again. `reach`: beyond this nothing is drawn.
   * `hold`: an item is kept at its finer level until it is this much farther than where it would take it, so a
   * diver hovering at a boundary does not see it flicker.
   */
  /**
   * How far the finer shapes are kept, as a multiple of each kind's own distances (the coarsest shape's distance
   * is never shortened: a thing would vanish). Set by the level (view/quality.ts) and, while the diver swims, by the
   * visitor or the governor (view/govern.ts); the finenesses are dealt again at the next update.
   */
  private fine = 1;
  /** `room`: how many times the kinds' own numbers of each fineness there is room for (a level that keeps finer shapes farther needs more of them). */
  constructor(readonly kinds: readonly Kind[], private reach: number, private readonly step = 3, room = 1) {
    for (const k of kinds) {
      const row: Slot[] = [];
      k.lods.forEach((geometry, level) => {
        const capacity = Math.ceil((k.capacity[level] ?? k.capacity[k.capacity.length - 1] ?? 64) * Math.max(1, room));
        const mesh = new THREE.InstancedMesh(geometry, k.material, capacity);
        mesh.count = 0;
        mesh.frustumCulled = false;
        mesh.castShadow = k.shadow?.[level] ?? level < 2;
        mesh.receiveShadow = true;
        mesh.name = `${k.name}#${level}`;
        // None of these buffers is marked as changing often (DynamicDrawUsage), and that is deliberate: the renderer
        // sends such a buffer to the graphics chip again on every render, whether or not it changed, and these hold
        // every rock and colony within reach. They change only when the finenesses are dealt again (`deal`), which
        // marks them then. Sending them every frame was most of the page's work in a frame (tools/profile.ts).
        mesh.setColorAt(0, new THREE.Color(1, 1, 1));
        const aux = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
        // each fineness needs the attribute on its own geometry: a geometry shared between two meshes would share it
        const own = geometry.clone();
        own.setAttribute("aux", aux);
        const tone = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3).fill(1), 3);
        own.setAttribute("tone", tone);
        mesh.geometry = own;
        this.group.add(mesh);
        row.push({ mesh, aux, tone, count: 0 });
      });
      this.slots.push(row);
    }
  }

  /** each item's fineness at the last deal, in the order they were dealt (kept between deals, grown as needed) */
  private levels = new Int8Array(0);

  setDetail(detail: number): void {
    if (detail === this.fine) return;
    this.fine = detail;
    this.dirty = true;
  }
  get detail(): number {
    return this.fine;
  }
  setReach(reach: number): void {
    if (reach === this.reach) return;
    this.reach = reach;
    this.dirty = true;
  }
  has(cell: string): boolean {
    return this.cells.has(cell);
  }
  keys(): IterableIterator<string> {
    return this.cells.keys();
  }
  add(cell: string, items: Item[]): void {
    let x = 0;
    let y = 0;
    let z = 0;
    for (const i of items) {
      x += i.x;
      y += i.y;
      z += i.z;
    }
    const n = Math.max(1, items.length);
    x /= n;
    y /= n;
    z /= n;
    let r = 0;
    for (const i of items) r = Math.max(r, Math.hypot(i.x - x, i.y - y, i.z - z));
    this.cells.set(cell, { items, x, y, z, r });
    this.dirty = true;
  }
  remove(cell: string): void {
    if (this.cells.delete(cell)) this.dirty = true;
  }
  get items(): number {
    let n = 0;
    for (const c of this.cells.values()) n += c.items.length;
    return n;
  }

  /** Deal the finenesses again if the diver has moved or the cells have changed. Returns true when it did. */
  update(x: number, y: number, z: number, force = false): boolean {
    if (!force && !this.dirty && Math.hypot(x - this.last.x, y - this.last.y, z - this.last.z) < this.step) return false;
    this.last.set(x, y, z);
    this.dirty = false;
    for (const row of this.slots) for (const s of row) s.count = 0;
    const reach2 = this.reach * this.reach;
    // the squares nearest first (not the items one by one: there may be a hundred thousand), so that when a
    // fineness is full it is the far squares' items that are passed down
    const order: { cell: Cell; d: number }[] = [];
    for (const cell of this.cells.values()) {
      const d = Math.hypot(cell.x - x, cell.y - y, cell.z - z) - cell.r;
      if (d < this.reach) order.push({ cell, d });
    }
    order.sort((a, b) => a.d - b.d);
    // Put one item into a fineness, or the next coarser one that has room.
    const put = (item: Item, from: number): void => {
      const row = this.slots[item.kind]!;
      let level = Math.min(from, row.length - 1);
      // a full fineness passes the item to the next coarser one
      while (level < row.length && row[level]!.count >= row[level]!.mesh.instanceMatrix.count) level++;
      if (level >= row.length) return;
      const slot = row[level]!;
      const i = slot.count++;
      slot.mesh.instanceMatrix.array.set(item.matrix, i * 16);
      const c = item.colour;
      const colours = slot.mesh.instanceColor!.array as Float32Array;
      colours[i * 3] = c ? c[0] : 1;
      colours[i * 3 + 1] = c ? c[1] : 1;
      colours[i * 3 + 2] = c ? c[2] : 1;
      const a = item.aux;
      const aux = slot.aux.array as Float32Array;
      aux[i * 4] = a ? a[0] : 0;
      aux[i * 4 + 1] = a ? a[1] : 0;
      aux[i * 4 + 2] = a ? a[2] : 0;
      aux[i * 4 + 3] = a ? a[3] : 0;
      const t = item.tone;
      const tones = slot.tone.array as Float32Array;
      tones[i * 3] = t ? t[0] : 1;
      tones[i * 3 + 1] = t ? t[1] : 1;
      tones[i * 3 + 2] = t ? t[2] : 1;
    };
    // The fineness an item's distance and size call for (−1: not drawn), and how near it is for its size.
    let ratio = 0;
    const fine = this.fine;
    const levelOf = (item: Item): number => {
      const dx = item.x - x;
      const dy = item.y - y;
      const dz = item.z - z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > reach2) return -1;
      const kind = this.kinds[item.kind]!;
      ratio = Math.sqrt(d2) / Math.max(item.size, 0.05);
      let level = 0;
      const lastOne = kind.near.length - 1;
      while (level < kind.near.length && ratio > kind.near[level]! * (level < lastOne ? fine : 1)) level++;
      return level >= kind.near.length ? -1 : level;
    };
    // The two finest shapes are few and are for what the diver is closest to. A square is many metres across and
    // its items lie in the order they grew in, so in a thicket the first few of the square would take the fine
    // shapes and a colony at arm's length be left a coarse one. So those that call for a fine shape are dealt
    // first, the nearest (for its size) before all others; whatever a full fineness passes down still finds room
    // in the coarser ones, which are dealt after.
    // (each item's fineness is worked out once, in the first pass, and kept for the second: there may be a
    // hundred thousand items, and working it out twice was half the time of a deal)
    const close: { item: Item; level: number; ratio: number }[] = [];
    let seen = 0;
    for (const { cell } of order) seen += cell.items.length;
    if (this.levels.length < seen) this.levels = new Int8Array(Math.ceil(seen * 1.25));
    const levels = this.levels;
    let n = 0;
    for (const { cell } of order)
      for (const item of cell.items) {
        const level = levelOf(item);
        levels[n++] = level;
        if (level === 0 || level === 1) close.push({ item, level, ratio });
      }
    close.sort((a, b) => a.ratio - b.ratio);
    for (const c of close) put(c.item, c.level);
    n = 0;
    for (const { cell } of order)
      for (const item of cell.items) {
        const level = levels[n++]!;
        if (level >= 2) put(item, level);
      }
    this.drawn = [];
    for (const row of this.slots)
      row.forEach((s, level) => {
        s.mesh.count = s.count;
        // only what is in use is sent, and nothing at all for a fineness that holds nothing
        if (s.count > 0)
          for (const a of [s.mesh.instanceMatrix, s.mesh.instanceColor!, s.aux, s.tone]) {
            a.clearUpdateRanges();
            a.addUpdateRange(0, s.count * a.itemSize);
            a.needsUpdate = true;
          }
        this.drawn[level] = (this.drawn[level] ?? 0) + s.count;
      });
    return true;
  }

  dispose(): void {
    for (const row of this.slots) for (const s of row) { s.mesh.geometry.dispose(); s.mesh.dispose(); }
    this.cells.clear();
  }
}

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const P = new THREE.Vector3();
const S = new THREE.Vector3();
/** The matrix of a placing: a position, a rotation and three scales. */
export function placing(x: number, y: number, z: number, q: THREE.Quaternion, sx: number, sy: number, sz: number): Float32Array {
  M.compose(P.set(x, y, z), Q.copy(q), S.set(sx, sy, sz));
  return new Float32Array(M.elements);
}
