// DIVE: the sailing boats on the surface (19 December 2026, at the founder's word).
//
// Seen from below they are dark hulls against Snell's window, each with its keel and its rudder; a diver who comes
// up beside one sees it whole: a painted wooden hull with nobody in it, a mast, a boom and a gaff, and a coloured
// sail that carries the museum's mark (the door in its star) and its name. Along each side, painted on the planking
// under the rail, is one of the museum's addresses and under it one of its calls. This writing is the founder's wish for the boats
// alone; the historic places of the sea carry none.
//
// The hull, the sail and the spars are built here; the mark and the words are drawn on canvases in the page (no
// picture is fetched: the mark is drawn from its own few shapes). Where the boats lie and how they ride is fleet.ts.
import * as THREE from "three/webgpu";
import { float, mix, mx_fractal_noise_float, positionLocal, positionWorld, smoothstep, texture, uv, vec3 } from "three/tsl";
import type { Medium } from "../optics";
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
  // the cloth is sewn of panels: a seam between each, a darker fold beside it, and a row of reef points across
  for (let i = 1; i < 9; i++) {
    const y = (i / 9) * S;
    g.fillStyle = "rgba(0,0,0,0.13)";
    g.fillRect(0, y, S, 3);
    g.fillStyle = "rgba(0,0,0,0.05)";
    g.fillRect(0, y + 3, S, 14);
    g.fillStyle = "rgba(255,255,255,0.12)";
    g.fillRect(0, y - 6, S, 6);
  }
  g.fillStyle = "rgba(0,0,0,0.3)";
  for (let x = 40; x < S; x += 84) g.fillRect(x, S * 0.975, 4, 22);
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

/**
 * The writing along the hull's side: the address in large letters and the call under it, painted on the planking
 * itself (the picture is clear but for its letters, so the planks, their seams and the paint show between them).
 * The letters are pale with a dark edge, which reads on any of the hulls' paints.
 */
function boardPicture(b: Boat, call: string, font: string, rtl: boolean): THREE.CanvasTexture {
  const [W, H] = [2048, 320];
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d")!;
  g.clearRect(0, 0, W, H);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  const write = (text: string, y: number, wide: number, most: number, weight: number): void => {
    // (measured once, then edged and filled at the size that fits)
    g.fillStyle = "rgba(0,0,0,0)";
    const size = fit(g, text, W / 2, y, wide, most, font, weight);
    g.strokeStyle = "#0b2a33";
    g.lineWidth = Math.max(6, size * 0.14);
    g.strokeText(text, W / 2, y);
    g.fillStyle = "#f6f1e7";
    g.fillText(text, W / 2, y);
  };
  write(b.url, H * 0.36, W * 0.9, 170, 900);
  g.direction = rtl ? "rtl" : "ltr";
  write(call, H * 0.78, W * 0.92, 84, 700);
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
  // (wet where the waves wash it, a hand above the water)
  c = mix(c, c.mul(0.62), smoothstep(-0.03, 0.02, pl.y).mul(float(1).sub(smoothstep(0.1, 0.2, pl.y))));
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
/** Something that shows a picture: a sail. */
function shown(map: THREE.Texture): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const c = texture(map, uv()).rgb as N;
  material.colorNode = c;
  material.roughnessNode = float(0.85);
  material.metalnessNode = float(0);
  return material;
}
/** Paint laid on the planking in letters: only the letters are there; between them the hull is seen. */
function painted(map: THREE.Texture): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const t = texture(map, uv());
  // (the seams of the planks run through the letters, as they do through any paint on a planked side)
  const seam = smoothstep(0.46, 0.5, (positionLocal as N).y.div(0.16).fract().sub(0.5).abs());
  material.colorNode = (t.rgb as N).mul(mix(float(1), float(0.6), seam));
  material.opacityNode = t.a;
  material.roughnessNode = float(0.6);
  material.metalnessNode = float(0);
  return material;
}

const SKIN = { along: 28, round: 14 } as const;
/** how much wider than its lines the hull is at the rail, as a share */
export const FLARE = 0.09;
/** A point of the hull's skin: `t` along it, `s` from the keel (0) to the rail (1), on the side `side`. */
function skin(t: number, s: number, side: number, out = 0): [number, number, number] {
  const [d, g] = [keel(t), sheer(t)];
  // (the side flares out toward the rail, as a boat's does to throw the sea off: `FLARE` of its half breadth more at the rail)
  return [(t - 0.5) * HULL.long, -d + (g + d) * s ** 1.5, side * (halfBeam(t) * (s ** 0.5 + FLARE * s ** 4) + out)];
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

/** The strip of the hull's side the writing is painted on, a hair off the planking, with its picture the right way round for whoever reads it from outside. */
function boardGeometry(side: number): THREE.BufferGeometry {
  const [t0, t1, s0, s1, n] = [0.2, 0.8, 0.58, 0.9, 28];
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const t = t0 + (t1 - t0) * f;
    pos.push(...skin(t, s0, side, 0.006), ...skin(t, s1, side, 0.006));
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
const SAIL = { tack: [0.15, 1.0], clew: [3.5, 1.1], throat: [0.15, 5.5], peak: [2.5, 6.5], belly: 0.48, square: { u: 0.2, y: 1.55, side: 3.0 } } as const;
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

/** Where the still water meets the hull at a place along it: the half breadth there. */
function waterline(t: number): number {
  const [d, g] = [keel(t), sheer(t)];
  return halfBeam(t) * Math.max(0, d / (g + d)) ** (1 / 3);
}
/** The wash about the hull: a band of water lying against it all round, on which the foam is drawn. `uv.y` is 0 at the hull and 1 at its outer edge. */
function washGeometry(): THREE.BufferGeometry {
  const n = 30;
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const ring: [number, number][] = [];
  for (let i = 0; i <= n; i++) ring.push([(i / n - 0.5) * HULL.long, waterline(i / n)]);
  for (let i = n; i >= 0; i--) ring.push([(i / n - 0.5) * HULL.long, -waterline(i / n)]);
  const m = ring.length;
  for (let i = 0; i < m; i++) {
    const [x, z] = ring[i]!;
    const r = Math.hypot(x * 0.35, z) || 1;
    const out = 0.42;
    pos.push(x, 0.035, z, x + ((x * 0.35) / r) * out, 0.035, z + (z / r) * out);
    uvs.push(i / m, 0, i / m, 1);
    const [a, b] = [i * 2, ((i + 1) % m) * 2];
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** Foam where the waves work against a hull: white, broken, thickest at the planking and gone a hand's breadth out, and never still. */
function washMaterial(m: Medium): THREE.MeshBasicNodeMaterial {
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const pw = positionWorld as N;
  const broken = mx_fractal_noise_float(vec3(pw.x.mul(2.6), m.time.mul(0.35), pw.z.mul(2.6)), 3, 2.1, 0.55).mul(0.5).add(0.5);
  const across = (uv() as N).y;
  material.colorNode = vec3(0.93, 0.96, 0.97);
  material.opacityNode = smoothstep(0.38, 0.62, broken.add(float(1).sub(across).mul(0.35))).mul(float(1).sub(smoothstep(0.35, 1, across))).mul(0.85);
  return material;
}
/** Tarred rope: the stays that hold the mast. */
function ropeMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  material.colorNode = vec3(0.12, 0.09, 0.07);
  material.roughnessNode = float(0.9);
  material.metalnessNode = float(0);
  return material;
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
  constructor(m: Medium, seed: number, arrival: { x: number; z: number }, calls: Record<string, string>, font: string, rtl: boolean) {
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
    // what is of bare wood: the rail and the rubbing strake on each side, three thwarts, and the tiller
    const timber: THREE.BufferGeometry[] = [];
    for (const side of [1, -1]) {
      const line = Array.from({ length: 25 }, (_, i) => new THREE.Vector3(...skin(i / 24, 1, side)));
      timber.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 48, 0.065, 8));
      // (a rubbing strake below the rail, standing proud of the planking)
      const strake = Array.from({ length: 25 }, (_, i) => new THREE.Vector3(...skin(0.02 + (i / 24) * 0.96, 0.93, side, 0.012)));
      timber.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strake), 48, 0.032, 6));
    }
    for (const t of [0.22, 0.42, 0.74]) {
      const w = halfBeam(t) * 0.92;
      timber.push(new THREE.BoxGeometry(0.32, 0.05, w * 2).translate((t - 0.5) * HULL.long, sheer(t) - 0.2, 0));
    }
    // (the keel and the rudder are of the bottom, and painted with it: a long fin, deepest aft, running out to
    // nothing under the bow, thick along its middle and fined away to its edges as a blade is; and the rudder's
    // blade hung behind it)
    const fin = new THREE.Shape([new THREE.Vector2(-HULL.long * 0.455, -0.3), new THREE.Vector2(HULL.long * 0.28, -0.3), new THREE.Vector2(HULL.long * 0.17, -HULL.draft - 0.12), new THREE.Vector2(-HULL.long * 0.455, -HULL.draft - 0.26)]);
    const blade = { depth: 0.02, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.085, bevelSegments: 4, curveSegments: 4 } as const;
    const bottom: THREE.BufferGeometry[] = [new THREE.ExtrudeGeometry(fin, blade).translate(0, 0, -0.01)];
    const helm = new THREE.Shape([new THREE.Vector2(-0.4, 0.3), new THREE.Vector2(0, 0.34), new THREE.Vector2(0, -0.66), new THREE.Vector2(-0.3, -0.7), new THREE.Vector2(-0.44, -0.3)]);
    bottom.push(new THREE.ExtrudeGeometry(helm, { ...blade, bevelThickness: 0.025, bevelSize: 0.05 }).translate(-HULL.long / 2 - 0.06, 0, -0.01));
    timber.push(spar([-HULL.long / 2 - 0.1, sheer(0) + 0.05, 0], [-HULL.long / 2 + 1.2, sheer(0) + 0.22, 0.1], 0.03));
    const sticks: THREE.BufferGeometry[] = [spar([0, foot, 0], [0, 7.3, 0], 0.085), spar([0.1, SAIL.tack[1] - 0.06, 0], [-SAIL.clew[0] - 0.25, SAIL.clew[1] - 0.06, 0], 0.05), spar([0.1, SAIL.throat[1] + 0.05, 0], [-SAIL.peak[0] - 0.2, SAIL.peak[1] + 0.06, 0], 0.045)];
    // the standing rigging: a stay to the stem, one to the stern, and a shroud to the rail on each side
    const head: [number, number, number] = [mastX, 7.15, 0];
    const ropes: THREE.BufferGeometry[] = [spar(head, [HULL.long * 0.49, sheer(1), 0], 0.014), spar(head, [-HULL.long * 0.5, sheer(0), 0], 0.014), spar(head, skin(0.56, 1, 1), 0.014), spar(head, skin(0.56, 1, -1), 0.014)];
    const rope = ropeMaterial();
    const wash = washGeometry();
    const foam = washMaterial(m);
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
      const paint = hullMaterial(b);
      add(hull, paint);
      for (const g of bottom) add(g, paint);
      add(deck, wood);
      for (const g of timber) add(g, wood);
      for (const g of ropes) add(g, rope);
      const collar = add(wash, foam);
      collar.castShadow = collar.receiveShadow = false;
      collar.renderOrder = 4;
      const board = painted(boardPicture(b, call, font, rtl));
      for (const g of boards) {
        const written = add(g, board);
        written.castShadow = false;
        written.renderOrder = 3;
      }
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
