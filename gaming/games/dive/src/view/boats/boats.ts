// DIVE: the sailing boats on the surface (19 December 2026, at the founder's word).
//
// Seen from below they are dark hulls against Snell's window, each with its keel and its rudder; a diver who comes
// up beside one sees it whole: a painted wooden hull with nobody in it, a mast, a boom and a gaff, and a coloured
// sail that carries the museum's mark (the door in its star) and its name. Along each side, on the top strake, is
// one of the museum's addresses and under it one of its calls. This writing is the founder's wish for the boats
// alone; the historic places of the sea carry none.
//
// The hull, the sail and the spars are built here; the mark and the words are drawn on canvases in the page (no
// picture is fetched: the mark is drawn from its own few shapes). Where the boats lie and how they ride is fleet.ts.
import * as THREE from "three/webgpu";
import { float, mix, mx_fractal_noise_float, positionLocal, smoothstep, texture, uv, vec3 } from "three/tsl";
import type { Solid } from "../../ui/diver";
import type { N } from "../observatory/observatory";
import { type Boat, HULL, NAME, fleet, halfBeam, keel, lie, ride, sheer } from "./fleet";

/** The museum's mark, as its own file draws it, on a field 120 wide: a sixteen-pointed star, a round field, the door, its lamp, and the open book. */
const STAR = "M60 2 L76.07 21.2 L101.01 18.99 L98.8 43.93 L118 60 L98.8 76.07 L101.01 101.01 L76.07 98.8 L60 118 L43.93 98.8 L18.99 101.01 L21.2 76.07 L2 60 L21.2 43.93 L18.99 18.99 L43.93 21.2 Z";
const DOOR = "M47 74 V58 Q47 42 60 42 Q73 42 73 58 V74";
const BOOK = "M38 80 Q49 75 60 80 Q71 75 82 80 V92 Q71 87 60 92 Q49 87 38 92 Z";

function mark(g: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  g.save();
  g.translate(x - size / 2, y - size / 2);
  g.scale(size / 120, size / 120);
  g.lineJoin = "round";
  g.fillStyle = "#C5A059";
  g.strokeStyle = "#9A7B38";
  g.lineWidth = 1.5;
  const star = new Path2D(STAR);
  g.fill(star);
  g.stroke(star);
  g.beginPath();
  g.arc(60, 60, 36, 0, Math.PI * 2);
  g.fillStyle = "#113F4E";
  g.fill();
  g.strokeStyle = "#E6D5B8";
  g.lineWidth = 1;
  g.stroke();
  g.lineWidth = 3.5;
  g.lineCap = "round";
  g.stroke(new Path2D(DOOR));
  g.beginPath();
  g.arc(60, 36, 2.2, 0, Math.PI * 2);
  g.fillStyle = "#C5A059";
  g.fill();
  g.fillStyle = "#E6D5B8";
  g.fill(new Path2D(BOOK));
  g.strokeStyle = "#113F4E";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(60, 80);
  g.lineTo(60, 92);
  g.stroke();
  g.restore();
}

/** Writes a line as large as fits a width, up to a size; returns the size used. */
function fit(g: CanvasRenderingContext2D, text: string, x: number, y: number, wide: number, most: number, font: string, weight = 800): number {
  let size = most;
  g.font = `${weight} ${size}px ${font}`;
  const w = g.measureText(text).width;
  if (w > wide) size = Math.floor((size * wide) / w);
  g.font = `${weight} ${size}px ${font}`;
  g.fillText(text, x, y);
  return size;
}
/** Breaks a line in two near its middle, at a space. */
function halves(text: string): [string, string] {
  const words = text.split(" ");
  if (words.length < 4) return [text, ""];
  let best = 1, gap = 1e9;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (d < gap) [best, gap] = [i, d];
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

const picture = (canvas: HTMLCanvasElement): THREE.CanvasTexture => {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  return t;
};

/** The sail's picture: its colour, the mark, the name, and the call in two lines. */
function sailPicture(b: Boat, call: string, font: string, rtl: boolean): THREE.CanvasTexture {
  const S = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const g = canvas.getContext("2d")!;
  g.fillStyle = b.paint.sail;
  g.fillRect(0, 0, S, S);
  mark(g, S / 2, S * 0.36, S * 0.56);
  g.fillStyle = b.paint.ink;
  g.textAlign = "center";
  g.textBaseline = "middle";
  fit(g, NAME, S / 2, S * 0.71, S * 0.8, 110, font, 900);
  g.direction = rtl ? "rtl" : "ltr";
  const [one, two] = halves(call);
  fit(g, one, S / 2, S * 0.83, S * 0.86, 62, font, 700);
  if (two) fit(g, two, S / 2, S * 0.915, S * 0.86, 62, font, 700);
  return picture(canvas);
}

/** The board along the hull's side: the address in large letters, and the call under it. */
function boardPicture(b: Boat, call: string, font: string, rtl: boolean): THREE.CanvasTexture {
  const [W, H] = [2048, 320];
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d")!;
  g.fillStyle = b.paint.trim;
  g.fillRect(0, 0, W, H);
  g.fillStyle = b.paint.trim === "#113f4e" ? "#f6f1e7" : "#113f4e";
  g.textAlign = "center";
  g.textBaseline = "middle";
  fit(g, b.url, W / 2, H * 0.36, W * 0.9, 170, font, 900);
  g.direction = rtl ? "rtl" : "ltr";
  fit(g, call, W / 2, H * 0.78, W * 0.92, 84, font, 700);
  return picture(canvas);
}

const colour = (hex: string): N => {
  const c = new THREE.Color(hex);
  return vec3(c.r, c.g, c.b) as N;
};

/** Painted planking: the paint above the water, a dark red bottom below it, a line of trim under the rail, and the seams between the planks. */
function hullMaterial(b: Boat): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  const pl = positionLocal as N;
  const seam = smoothstep(0.46, 0.5, pl.y.div(0.16).fract().sub(0.5).abs());
  const worn = mx_fractal_noise_float(pl.mul(vec3(1.2, 6, 6)), 3, 2, 0.5).mul(0.5).add(0.5);
  let c: N = mix(colour(b.paint.hull), colour(b.paint.hull).mul(0.72), worn.mul(0.5));
  c = mix(c, vec3(0.3, 0.07, 0.06).mul(mix(float(0.7), float(1.1), worn)), float(1).sub(smoothstep(-0.02, 0.03, pl.y)));
  // (weed on the bottom, as on any hull that lies long in warm water)
  c = mix(c, vec3(0.12, 0.2, 0.1), float(1).sub(smoothstep(-0.25, -0.02, pl.y)).mul(smoothstep(0.45, 0.7, worn)).mul(0.6));
  material.colorNode = mix(c, c.mul(0.45), seam.mul(0.8));
  material.roughnessNode = float(0.62);
  material.metalnessNode = float(0);
  return material;
}
/** Bare wood: the deck, the thwarts, the spars. */
function woodMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  const pl = positionLocal as N;
  const grain = mx_fractal_noise_float(vec3(pl.x.mul(1.5), pl.y.mul(14), pl.z.mul(14)), 3, 2.2, 0.55).mul(0.5).add(0.5);
  const plank = smoothstep(0.45, 0.5, pl.z.div(0.2).fract().sub(0.5).abs());
  material.colorNode = mix(mix(vec3(0.62, 0.44, 0.26), vec3(0.42, 0.28, 0.16), grain), vec3(0.16, 0.1, 0.06), plank.mul(0.7));
  material.roughnessNode = float(0.8);
  material.metalnessNode = float(0);
  return material;
}
/** Something that shows a picture: a sail, a board. A little of its own colour is given back as light, as cloth and paint in full sun give it. */
function shown(map: THREE.Texture): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const c = texture(map, uv()).rgb as N;
  material.colorNode = c;
  material.roughnessNode = float(0.85);
  material.metalnessNode = float(0);
  return material;
}

const SKIN = { along: 28, round: 10 } as const;
/** A point of the hull's skin: `t` along it, `s` from the keel (0) to the rail (1), on the side `side`. */
function skin(t: number, s: number, side: number, out = 0): [number, number, number] {
  const [d, g] = [keel(t), sheer(t)];
  return [(t - 0.5) * HULL.long, -d + (g + d) * s ** 1.5, side * (halfBeam(t) * s ** 0.5 + out)];
}

function hullGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= SKIN.along; i++) for (let j = 0; j <= SKIN.round; j++) pos.push(...skin(i / SKIN.along, j / SKIN.round, side));
    for (let i = 0; i < SKIN.along; i++)
      for (let j = 0; j < SKIN.round; j++) {
        const a = base + i * (SKIN.round + 1) + j;
        const b = a + SKIN.round + 1;
        if (side > 0) idx.push(a, b, a + 1, b, b + 1, a + 1);
        else idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
  }
  // the stern board
  const centre = pos.length / 3;
  pos.push(-HULL.long / 2, sheer(0) * 0.3, 0);
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    for (let j = 0; j <= SKIN.round; j++) pos.push(...skin(0, j / SKIN.round, side));
    for (let j = 0; j < SKIN.round; j++) idx.push(centre, base + j, base + j + 1);
  }
  const top = pos.length / 3;
  pos.push(...skin(0, 1, 1), ...skin(0, 1, -1));
  idx.push(centre, top, top + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** The deck inside the hull, a little under the rail. */
function deckGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const t = 0.015 + (i / n) * 0.93;
    const y = sheer(t) - 0.42;
    const s = Math.max(0, Math.min(1, ((y + keel(t)) / (sheer(t) + keel(t))) ** (1 / 1.5)));
    const w = halfBeam(t) * s ** 0.5 * 0.985;
    pos.push((t - 0.5) * HULL.long, y, w, (t - 0.5) * HULL.long, y, -w);
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A board along one side of the hull, standing a finger off the planking, with its picture the right way round for whoever reads it from outside. */
function boardGeometry(side: number): THREE.BufferGeometry {
  const [t0, t1, s0, s1, n] = [0.2, 0.8, 0.6, 0.93, 20];
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const t = t0 + (t1 - t0) * f;
    pos.push(...skin(t, s0, side, 0.025), ...skin(t, s1, side, 0.025));
    const u = side > 0 ? f : 1 - f;
    uvs.push(u, 0, u, 1);
    if (i < n) {
      const a = i * 2;
      if (side > 0) idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1);
      else idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** The sail: a four-cornered sail on a boom and a gaff, with its belly to one side. The picture lies on a square of it, the right way round on the side asked for. */
const SAIL = { tack: [0.15, 1.0], clew: [3.5, 1.1], throat: [0.15, 5.5], peak: [2.5, 6.5], belly: 0.3, square: { u: 0.2, y: 1.55, side: 3.0 } } as const;
function sailGeometry(side: number): THREE.BufferGeometry {
  const n = 14;
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) {
      const [a, b] = [i / n, j / n];
      const lowU = SAIL.tack[0] + (SAIL.clew[0] - SAIL.tack[0]) * a, lowY = SAIL.tack[1] + (SAIL.clew[1] - SAIL.tack[1]) * a;
      const highU = SAIL.throat[0] + (SAIL.peak[0] - SAIL.throat[0]) * a, highY = SAIL.throat[1] + (SAIL.peak[1] - SAIL.throat[1]) * a;
      const [u, y] = [lowU + (highU - lowU) * b, lowY + (highY - lowY) * b];
      // (toward the stern is −x; the belly is to starboard, and each face stands a hair off the other)
      pos.push(-u, y, SAIL.belly * Math.sin(Math.PI * a) * Math.sin(Math.PI * b) + side * 0.004);
      const su = (u - SAIL.square.u) / SAIL.square.side;
      uvs.push(side > 0 ? 1 - su : su, (y - SAIL.square.y) / SAIL.square.side);
      if (i < n && j < n) {
        const p = i * (n + 1) + j;
        const q = p + n + 1;
        if (side > 0) idx.push(p, p + 1, q, q, p + 1, q + 1);
        else idx.push(p, q, p + 1, q, q + 1, p + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const spar = (from: [number, number, number], to: [number, number, number], r: number): THREE.BufferGeometry => {
  const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const g = new THREE.CylinderGeometry(r * 0.8, r, a.distanceTo(b), 10);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
};

export class Boats {
  readonly group = new THREE.Group();
  readonly boats: Boat[];
  private readonly hulls: THREE.Group[] = [];
  private readonly rigs: THREE.Group[] = [];
  private readonly blocks: Solid[] = [];
  private triangles = 0;

  /**
   * `calls` are the calls in the visitor's language, by key; `font` the page's own; `rtl` whether that language is
   * written from the right.
   */
  constructor(seed: number, arrival: { x: number; z: number }, calls: Record<string, string>, font: string, rtl: boolean) {
    this.group.name = "boats";
    this.boats = fleet(seed, arrival);
    const hull = hullGeometry();
    const deck = deckGeometry();
    const wood = woodMaterial();
    const boards = [boardGeometry(1), boardGeometry(-1)];
    const sails = [sailGeometry(1), sailGeometry(-1)];
    const mastT = 0.6;
    const mastX = (mastT - 0.5) * HULL.long;
    const foot = sheer(mastT) - 0.42;
    // what is of bare wood, as one piece: the rail on each side, three thwarts, the keel, the rudder and its tiller
    const timber: THREE.BufferGeometry[] = [];
    for (const side of [1, -1]) {
      const line = Array.from({ length: 25 }, (_, i) => new THREE.Vector3(...skin(i / 24, 1, side)));
      timber.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 48, 0.05, 6));
    }
    for (const t of [0.22, 0.42, 0.74]) {
      const w = halfBeam(t) * 0.92;
      timber.push(new THREE.BoxGeometry(0.32, 0.05, w * 2).translate((t - 0.5) * HULL.long, sheer(t) - 0.2, 0));
    }
    timber.push(new THREE.BoxGeometry(HULL.long * 0.78, 0.26, 0.08).translate(-HULL.long * 0.06, -HULL.draft - 0.1, 0));
    timber.push(new THREE.BoxGeometry(0.5, 1.15, 0.05).translate(-HULL.long / 2 - 0.22, -0.2, 0));
    timber.push(spar([-HULL.long / 2 - 0.1, sheer(0) + 0.05, 0], [-HULL.long / 2 + 1.2, sheer(0) + 0.22, 0.1], 0.03));
    const sticks: THREE.BufferGeometry[] = [spar([0, foot, 0], [0, 7.3, 0], 0.085), spar([0.1, SAIL.tack[1] - 0.06, 0], [-SAIL.clew[0] - 0.25, SAIL.clew[1] - 0.06, 0], 0.05), spar([0.1, SAIL.throat[1] + 0.05, 0], [-SAIL.peak[0] - 0.2, SAIL.peak[1] + 0.06, 0], 0.045)];
    const count = (g: THREE.BufferGeometry): number => (g.getIndex()?.count ?? g.getAttribute("position").count) / 3;
    this.boats.forEach((b, k) => {
      const boat = new THREE.Group();
      boat.name = `boat-${k}`;
      boat.rotation.order = "YZX";
      const call = calls[b.call] ?? "";
      const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Group = boat): THREE.Mesh => {
        const mesh = new THREE.Mesh(g, m);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        // (a boat is small beside the sea and is always about; its bounds are not worth working out each frame)
        mesh.frustumCulled = false;
        this.triangles += count(g);
        to.add(mesh);
        return mesh;
      };
      add(hull, hullMaterial(b));
      add(deck, wood);
      for (const g of timber) add(g, wood);
      const board = shown(boardPicture(b, call, font, rtl));
      for (const g of boards) add(g, board);
      // the rig: the mast, the boom and the gaff, and the sail, swung a little off the boat's middle line
      const rig = new THREE.Group();
      rig.position.set(mastX, 0, 0);
      rig.rotation.y = (k % 2 ? -1 : 1) * 0.3;
      for (const g of sticks) add(g, wood, rig);
      const cloth = shown(sailPicture(b, call, font, rtl));
      for (const g of sails) add(g, cloth, rig);
      boat.add(rig);
      this.rigs.push(rig);
      this.hulls.push(boat);
      this.group.add(boat);
      this.blocks.push({ x: b.x, y: 0.2, z: b.z, rx: HULL.long * 0.47, ry: 0.8, rz: HULL.beam * 0.5, yaw: -b.heading });
    });
  }

  /** Each frame: every boat is set where it lies now, on the water as it is now. `height` is the sea's height at a place. */
  update(time: number, height: (x: number, z: number) => number): void {
    this.boats.forEach((b, k) => {
      const at = lie(b, time);
      const r = ride(height, at.x, at.z, at.heading);
      const boat = this.hulls[k]!;
      boat.position.set(at.x, r.y, at.z);
      boat.rotation.set(-r.roll * 0.8, -at.heading, r.pitch * 0.8);
      // (the sail works a little in the air)
      this.rigs[k]!.rotation.y = (k % 2 ? -1 : 1) * (0.3 + 0.05 * Math.sin(time * 0.5 + k * 1.7));
      const block = this.blocks[k]!;
      block.x = at.x;
      block.z = at.z;
      block.y = r.y + 0.1;
      block.yaw = -at.heading;
    });
  }

  /** What a diver cannot swim through: each hull, as a long round body that moves and turns with it. */
  solids(): Solid[] {
    return this.blocks;
  }

  info(): Record<string, unknown> {
    return { boats: this.boats.length, triangles: Math.round(this.triangles), at: this.hulls.map((h) => [Number(h.position.x.toFixed(1)), Number(h.position.y.toFixed(2)), Number(h.position.z.toFixed(1))]), urls: this.boats.map((b) => b.url) };
  }
}
