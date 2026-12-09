// The body of a fish, built from the measurements a naturalist would take of it.
//
// A fish is described in units of its standard length (snout to the base of the tail, SL = 1): its outline seen
// from the side (the dorsal and ventral profiles), how wide it is along its length, where the mouth and the eye are,
// and each fin as a thin surface of its own with its real shape and place: the dorsal (spiny and soft parts), the
// anal, the caudal (forked, lunate, lyre, truncate or rounded), the paired pectorals (which move) and the paired
// pelvics. The mesh is laid out so the swimming shader can bend it: local +Z is forward, the snout at z = NOSE_Z and
// the base of the tail at z = NOSE_Z − 1, so "distance from the snout" is NOSE_Z − z for every vertex of every part.
//
// Texture coordinates are a side view: a pixel of the skin painting at (t, y) lands at the same place on both
// flanks, so a pattern is painted once, as a naturalist would draw the fish. The fins have tiles of their own in
// the lower part of the same picture (see skin.ts for the layout).
import * as THREE from "three/webgpu";
import { type Knots, curve, smooth } from "./util";

export const NOSE_Z = 0.36;
/** the atlas: body paintings above (one band per variant), fin tiles below (one row per variant) */
export const ATLAS = 1024;
export const BODY_PX = 768;
export const FIN_PX = 256;
export const FIN_TILES = 5;
/** the margin left round each fin tile, as a share of the tile */
export const FIN_PAD = 0.035;
/** fin tiles, in the order they sit in a row */
export const TILE = { dorsal: 0, anal: 1, caudal: 2, pectoral: 3, pelvic: 4 } as const;
/** vertex part codes, read by the shader */
export const PART = { body: 0, dorsal: 1, anal: 2, caudal: 3, pectoral: 4, pelvic: 5, filament: 6 } as const;

export interface MedianFin {
  /** where its base starts and ends along the body (0 snout, 1 tail base) */
  t0: number;
  t1: number;
  /** its height over the base, u = 0 at the front of the base, 1 at the back, in SL */
  h: Knots;
  /** how far back the rays lean, per unit of height */
  rake: number;
  /** number of spines at the front (0: soft-rayed), and the share of the base they take */
  spines: number;
  spineEnd: number;
  /** soft rays after the spines */
  rays: number;
}
export interface Caudal {
  shape: "forked" | "lunate" | "lyre" | "truncate" | "rounded";
  /** length of the middle rays and of the outer lobes, SL */
  mid: number;
  lobe: number;
  /** how far the lobes splay, radians at the outermost ray */
  spread: number;
  rays: number;
}
export interface Paired {
  /** base: along the body, its height, its length */
  t: number;
  y: number;
  base: number;
  len: number;
  shape: "pointed" | "rounded" | "falcate";
  /** how far it stands out from the flank at rest, radians */
  rest: number;
  /** lean of the base (its top further back), and how far the rays fan */
  tilt: number;
  fan: number;
  rays: number;
}
export interface FishShape {
  /** dorsal profile above the axis and ventral profile below it, SL, along t (0 snout .. 1 tail base) */
  top: Knots;
  bottom: Knots;
  /** half-width along t */
  width: Knots;
  /** height of the mouth relative to the axis */
  mouthY: number;
  /** how long the rounding of the snout is */
  nose: number;
  /** exponent of the cross-section: < 1 boxier, > 1 sharper-edged */
  section: number;
  eye: { t: number; y: number; r: number };
  dorsal: MedianFin;
  anal: MedianFin;
  caudal: Caudal;
  pectoral: Paired;
  pelvic: Paired;
  /** a spine of the dorsal drawn out as a long filament (the male sea goldie's third spine) */
  filament?: { u: number; len: number };
  /** the gill cover's edge, t at mid-height, for the painter */
  gill: number;
  /** fleshy lips (the humphead wrasse's): how far back they run, how far they stand out, their thickness, SL */
  lips?: { t: number; out: number; thick: number };
}

/** The outline functions of a shape, for the geometry, the painter and the shader's eye. */
export interface Outline {
  /** axis height, height above it, depth below it, half-width, all at t */
  c(t: number): number;
  up(t: number): number;
  down(t: number): number;
  w(t: number): number;
  /** the greatest half-height, for the side-view mapping of the painting */
  H: number;
  section: number;
  /** the lips' swelling at (t, y), SL outward */
  lip(t: number, y: number): number;
}
export function outline(s: FishShape): Outline {
  const top = curve(s.top);
  const bottom = curve(s.bottom);
  const width = curve(s.width);
  const round = (t: number) => (t >= s.nose ? 1 : Math.sqrt(Math.max(0, 1 - (1 - t / s.nose) ** 2)));
  const c = (t: number) => s.mouthY * (1 - smooth(0, 0.3, t));
  const up = (t: number) => Math.max(0.0005, (top(t) - c(t)) * round(t));
  const down = (t: number) => Math.max(0.0005, (bottom(t) + c(t)) * round(t));
  const w = (t: number) => Math.max(0.0005, width(t) * round(t));
  let H = 0;
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    H = Math.max(H, c(t) + up(t), down(t) - c(t));
  }
  const L = s.lips;
  const lip = (t: number, y: number): number => (L ? L.out * Math.exp(-(((y - s.mouthY) / L.thick) ** 2)) * (1 - smooth(L.t * 0.4, L.t, t)) : 0);
  return { c, up, down, w, H: H * 1.04, section: s.section, lip };
}
const spow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;

/**
 * The free edge of the gill cover, as t at the height yr (−1 at the belly's line, 1 at the back's): furthest back
 * at mid-height, coming forward toward the nape and toward the throat, as an operculum's edge curves.
 */
export const GILL = { curve: 0.055, lean: 0.012 } as const;
export const gillAt = (gill: number, yr: number): number => gill - GILL.curve * yr * yr - GILL.lean * yr;
/**
 * Where u (along a median fin's base) falls among its rays: the spines share the front of the base evenly, the
 * soft rays the rest. A ray stands at the middle of each whole number.
 */
export function rayAt(fin: MedianFin, u: number): number {
  if (fin.spines <= 0) return u * fin.rays;
  return u < fin.spineEnd ? (u / fin.spineEnd) * fin.spines : fin.spines + ((u - fin.spineEnd) / (1 - fin.spineEnd)) * fin.rays;
}
/** The same for any fin, by its tile: the dorsal and the anal by their spines and rays, the others by their rays. */
export function rayOf(s: FishShape, tile: number, u: number): number {
  if (tile === TILE.dorsal) return rayAt(s.dorsal, u);
  if (tile === TILE.anal) return rayAt(s.anal, u);
  return u * (tile === TILE.caudal ? s.caudal.rays : tile === TILE.pectoral ? s.pectoral.rays : s.pelvic.rays);
}

/** The surface point of the body at (t, angle round the body), angle 0 on the left flank (+x), π/2 on the back. */
export function bodyPoint(o: Outline, t: number, a: number): [number, number, number] {
  const s = Math.sin(a);
  const co = Math.cos(a);
  const c = o.c(t);
  const y = c + (s > 0 ? o.up(t) : o.down(t)) * spow(s, o.section);
  const x = o.w(t) * spow(co, o.section);
  // thick lips swell outward round the mouth, and forward at the snout
  const l = o.lip(t, y);
  return [x + Math.sign(co) * l * Math.abs(co) ** 0.5, y, NOSE_Z - t + l * 0.6 * (1 - smooth(0, 0.04, t))];
}
/** How far out the flank stands at (t, y), for whatever sits on it (an eye, a fin base). */
export function flankX(o: Outline, t: number, y: number): number {
  const c = o.c(t);
  const h = y > c ? o.up(t) : o.down(t);
  const s = Math.max(-0.999, Math.min(0.999, (y - c) / h));
  // invert y = h·spow(sin a, e) and take x = w·spow(cos a, e)
  const sa = Math.sign(s) * Math.abs(s) ** (1 / o.section);
  const ca = Math.sqrt(Math.max(0, 1 - sa * sa));
  return o.w(t) * ca ** o.section;
}

/** The fineness of one level of detail. */
export interface Fineness {
  rings: number;
  around: number;
  /** columns and rows of a median fin, per unit of base */
  finCols: number;
  finRows: number;
  eye: number;
  pelvic: boolean;
}
export const FINE: Fineness = { rings: 46, around: 30, finCols: 34, finRows: 4, eye: 14, pelvic: true };
export const MID: Fineness = { rings: 20, around: 14, finCols: 12, finRows: 2, eye: 7, pelvic: true };
export const FAR: Fineness = { rings: 8, around: 6, finCols: 4, finRows: 1, eye: 0, pelvic: false };

/** A growing mesh with the attributes the swimming shader reads. */
export class Builder {
  pos: number[] = [];
  nor: number[] = [];
  uv: number[] = [];
  /** part, distance out along a fin (0 base .. 1 margin), side (±1), 0 */
  fin: number[] = [];
  /** for a paired fin: the point its base turns about, and the axis it turns on */
  pivot: number[] = [];
  hinge: number[] = [];
  idx: number[] = [];
  get count(): number {
    return this.pos.length / 3;
  }
  vert(p: readonly number[], uv: readonly number[], part: number, out = 0, side = 0, pivot: readonly number[] = [0, 0, 0], hinge: readonly number[] = [0, 1, 0]): number {
    this.pos.push(p[0]!, p[1]!, p[2]!);
    this.nor.push(0, 0, 0);
    this.uv.push(uv[0]!, uv[1]!);
    this.fin.push(part, out, side, 0);
    this.pivot.push(pivot[0]!, pivot[1]!, pivot[2]!);
    this.hinge.push(hinge[0]!, hinge[1]!, hinge[2]!);
    return this.count - 1;
  }
  tri(a: number, b: number, c: number): void {
    this.idx.push(a, b, c);
  }
  /** smooth normals for the triangles from `from` on, over their own vertices only */
  normals(fromIndex: number, fixed?: readonly number[]): void {
    const p = this.pos;
    const n = this.nor;
    for (let i = fromIndex; i < this.idx.length; i += 3) {
      const a = this.idx[i]! * 3;
      const b = this.idx[i + 1]! * 3;
      const c = this.idx[i + 2]! * 3;
      const ux = p[b]! - p[a]!, uy = p[b + 1]! - p[a + 1]!, uz = p[b + 2]! - p[a + 2]!;
      const vx = p[c]! - p[a]!, vy = p[c + 1]! - p[a + 1]!, vz = p[c + 2]! - p[a + 2]!;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const k of [a, b, c]) {
        n[k] = n[k]! + nx;
        n[k + 1] = n[k + 1]! + ny;
        n[k + 2] = n[k + 2]! + nz;
      }
    }
    if (fixed) for (let k = 0; k < n.length; k += 3) if (n[k] === 0 && n[k + 1] === 0 && n[k + 2] === 0) { n[k] = fixed[0]!; n[k + 1] = fixed[1]!; n[k + 2] = fixed[2]!; }
    for (let k = 0; k < n.length; k += 3) {
      const l = Math.hypot(n[k]!, n[k + 1]!, n[k + 2]!) || 1;
      n[k] = n[k]! / l;
      n[k + 1] = n[k + 1]! / l;
      n[k + 2] = n[k + 2]! / l;
    }
  }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    // the fin data share one buffer: a GPU pipeline may read only eight
    const n = this.count;
    const extra = new Float32Array(n * 10);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 4; k++) extra[i * 10 + k] = this.fin[i * 4 + k]!;
      for (let k = 0; k < 3; k++) extra[i * 10 + 4 + k] = this.pivot[i * 3 + k]!;
      for (let k = 0; k < 3; k++) extra[i * 10 + 7 + k] = this.hinge[i * 3 + k]!;
    }
    const buf = new THREE.InterleavedBuffer(extra, 10);
    g.setAttribute("fin", new THREE.InterleavedBufferAttribute(buf, 4, 0));
    g.setAttribute("pivot", new THREE.InterleavedBufferAttribute(buf, 3, 4));
    g.setAttribute("hinge", new THREE.InterleavedBufferAttribute(buf, 3, 7));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    return g;
  }
}

/** Where on the atlas a fin tile's (u along the base, v out to the margin) lands, for variant 0. */
export function finUV(tile: number, u: number, v: number, variants: number): [number, number] {
  const pad = FIN_PAD;
  const uu = (tile + pad + Math.max(0, Math.min(1, u)) * (1 - 2 * pad)) / FIN_TILES;
  const rowPx = FIN_PX / variants;
  const vv = (BODY_PX + (pad + Math.max(0, Math.min(1, v)) * (1 - 2 * pad)) * rowPx) / ATLAS;
  return [uu, vv];
}
/** Where on the atlas the body painting's (t, y) lands, for variant 0. */
export function bodyUV(o: Outline, t: number, y: number, variants: number): [number, number] {
  const band = BODY_PX / variants;
  const v = Math.max(0, Math.min(1, 0.5 - y / (2 * o.H)));
  return [Math.max(0, Math.min(1, t)) * 0.996 + 0.002, (v * band) / ATLAS];
}

/** Build one level of detail of a fish. */
export function buildFish(s: FishShape, f: Fineness, variants: number): THREE.BufferGeometry {
  const o = outline(s);
  const b = new Builder();
  const vars = variants;
  // ---- the body: rings from snout to tail base, the snout a single point, the tail base closed
  const N = f.rings;
  const M = f.around;
  const ts: number[] = [];
  for (let i = 1; i < N; i++) {
    const u = i / (N - 1);
    // close together at the snout and at the narrow of the tail, where the outline turns fastest
    ts.push(0.5 - 0.5 * Math.cos(Math.PI * u) * 0.985);
  }
  ts[ts.length - 1] = 1;
  let first = b.idx.length;
  const tip = b.vert([0, o.c(0), NOSE_Z], bodyUV(o, 0, o.c(0), vars), PART.body);
  const ring = (t: number): number => {
    const start = b.count;
    for (let j = 0; j < M; j++) {
      const a = (j / M) * Math.PI * 2;
      const p = bodyPoint(o, t, a);
      b.vert(p, bodyUV(o, t, p[1], vars), PART.body);
    }
    return start;
  };
  let prev = ring(ts[0]!);
  for (let j = 0; j < M; j++) b.tri(tip, prev + j, prev + ((j + 1) % M));
  for (let i = 1; i < ts.length; i++) {
    const cur = ring(ts[i]!);
    for (let j = 0; j < M; j++) {
      const j1 = (j + 1) % M;
      b.tri(prev + j, cur + j, prev + j1);
      b.tri(prev + j1, cur + j, cur + j1);
    }
    prev = cur;
  }
  const end = b.vert([0, o.c(1), NOSE_Z - 1.004], bodyUV(o, 1, o.c(1), vars), PART.body);
  for (let j = 0; j < M; j++) b.tri(prev + j, end, prev + ((j + 1) % M));
  b.normals(first, [0, 0, 1]);

  // ---- the eyes: a shallow dome standing out of each flank, painted by the same side view
  if (f.eye > 0) {
    const { t: te, y: ye, r: re } = s.eye;
    const xs = flankX(o, te, ye);
    const R = re * 1.12;
    for (const side of [1, -1]) {
      first = b.idx.length;
      const xc = xs - R * 0.8;
      const amax = Math.acos(Math.max(-1, Math.min(1, (xs - re * 0.12 - xc) / R)));
      const rows = Math.max(3, Math.round(f.eye * 0.45));
      const cols = f.eye;
      const at = (i: number, j: number) => {
        const a = (i / rows) * amax;
        const bt = (j / cols) * Math.PI * 2;
        const x = xc + R * Math.cos(a);
        const y = ye + R * Math.sin(a) * Math.sin(bt);
        const z = NOSE_Z - te + R * Math.sin(a) * Math.cos(bt);
        return [x * side, y, z];
      };
      const pole = b.vert(at(0, 0), bodyUV(o, te, ye, vars), PART.body);
      const rowStart: number[] = [];
      for (let i = 1; i <= rows; i++) {
        rowStart.push(b.count);
        for (let j = 0; j < cols; j++) {
          const p = at(i, j);
          b.vert(p, bodyUV(o, NOSE_Z - p[2]!, p[1]!, vars), PART.body);
        }
      }
      for (let j = 0; j < cols; j++) {
        const j1 = (j + 1) % cols;
        if (side > 0) b.tri(pole, rowStart[0]! + j1, rowStart[0]! + j);
        else b.tri(pole, rowStart[0]! + j, rowStart[0]! + j1);
      }
      for (let i = 0; i < rows - 1; i++)
        for (let j = 0; j < cols; j++) {
          const j1 = (j + 1) % cols;
          const a0 = rowStart[i]! + j, a1 = rowStart[i]! + j1, c0 = rowStart[i + 1]! + j, c1 = rowStart[i + 1]! + j1;
          if (side > 0) { b.tri(a0, a1, c0); b.tri(a1, c1, c0); } else { b.tri(a0, c0, a1); b.tri(a1, c0, c1); }
        }
      b.normals(first);
    }
  }

  // ---- the median fins, in the body's middle plane
  const median = (fin: MedianFin, upward: boolean, tile: number, part: number) => {
    const cols = Math.max(2, Math.round(f.finCols * (fin.t1 - fin.t0) * 1.6));
    const rows = f.finRows;
    const h = curve(fin.h);
    first = b.idx.length;
    const start = b.count;
    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      const t = fin.t0 + u * (fin.t1 - fin.t0);
      const yb = upward ? o.c(t) + o.up(t) * 0.94 : o.c(t) - o.down(t) * 0.94;
      const hh = h(u);
      for (let k = 0; k <= rows; k++) {
        const v = k / rows;
        // the rays curve a little: they leave the body upright and lean back toward the margin
        const lean = fin.rake * hh * v * (0.6 + 0.4 * v);
        const p = [0, yb + (upward ? 1 : -1) * hh * v, NOSE_Z - t - lean];
        b.vert(p, finUV(tile, u, v, vars), part, v);
      }
    }
    for (let i = 0; i < cols; i++)
      for (let k = 0; k < rows; k++) {
        const a = start + i * (rows + 1) + k;
        const c = a + rows + 1;
        if (upward) { b.tri(a, c, a + 1); b.tri(a + 1, c, c + 1); } else { b.tri(a, a + 1, c); b.tri(a + 1, c + 1, c); }
      }
    b.normals(first);
  };
  median(s.dorsal, true, TILE.dorsal, PART.dorsal);
  median(s.anal, false, TILE.anal, PART.anal);
  if (s.filament && f.finRows > 1) {
    // a thin streamer from the tip of one spine, curving back
    const fin = s.dorsal;
    const t = fin.t0 + s.filament.u * (fin.t1 - fin.t0);
    const hh = curve(fin.h)(s.filament.u);
    const y0 = o.c(t) + o.up(t) * 0.94;
    const z0 = NOSE_Z - t;
    first = b.idx.length;
    const start = b.count;
    const n = 8;
    for (let i = 0; i <= n; i++) {
      const v = i / n;
      const len = hh + s.filament.len * v;
      const wdt = 0.012 * (1 - v * 0.8);
      const back = fin.rake * len * (0.5 + 0.9 * v);
      for (const side of [-1, 1]) b.vert([0, y0 + len, z0 - back + side * wdt], finUV(TILE.dorsal, s.filament.u + side * 0.01, Math.min(1, v * 0.3 + 0.7), vars), PART.filament, v, 0, [0, y0 + hh, z0 - fin.rake * hh * 0.5]);
    }
    for (let i = 0; i < n; i++) {
      const a = start + i * 2;
      b.tri(a, a + 1, a + 2);
      b.tri(a + 1, a + 3, a + 2);
    }
    b.normals(first);
  }

  // ---- the caudal fin: rays fanning back from the narrow of the tail
  {
    const cf = s.caudal;
    const tb = 0.985;
    const yc = o.c(tb);
    const hp = (o.up(tb) + o.down(tb)) * 0.5;
    const cols = Math.max(2, Math.round(f.finCols * 0.62));
    const rows = f.finRows + 1;
    const length = (v: number): number => {
      const a = Math.abs(v);
      switch (cf.shape) {
        case "forked": return cf.mid + (cf.lobe - cf.mid) * a ** 1.4;
        case "lunate": return cf.mid + (cf.lobe - cf.mid) * a ** 0.75 - (cf.lobe - cf.mid) * 0.12 * a ** 8;
        case "lyre": return cf.mid + (cf.lobe - cf.mid) * a ** 2.2;
        case "truncate": return cf.mid * (1 - 0.06 * a * a) + (cf.lobe - cf.mid) * a ** 6;
        default: return cf.mid * (1 - 0.32 * a * a);
      }
    };
    first = b.idx.length;
    const start = b.count;
    for (let i = 0; i <= cols; i++) {
      const v = (i / cols) * 2 - 1;
      const L = length(v);
      const ang = v * cf.spread;
      const by = yc + v * hp * 0.9;
      for (let k = 0; k <= rows; k++) {
        const r = k / rows;
        // a lobe's outer ray is stiff and straight; the middle of the fin is thin and bows a little
        const p = [0, by + Math.sin(ang) * L * r, NOSE_Z - tb - Math.cos(ang) * L * r];
        b.vert(p, finUV(TILE.caudal, (v + 1) / 2, r, vars), PART.caudal, r);
      }
    }
    for (let i = 0; i < cols; i++)
      for (let k = 0; k < rows; k++) {
        const a = start + i * (rows + 1) + k;
        const c = a + rows + 1;
        b.tri(a, a + 1, c);
        b.tri(a + 1, c + 1, c);
      }
    b.normals(first);
  }

  // ---- the paired fins: they turn on their bases
  const paired = (pf: Paired, tile: number, part: number, low: boolean) => {
    const cols = Math.max(2, Math.round(f.finCols * 0.26));
    const rows = Math.max(1, f.finRows - 1);
    for (const side of [1, -1]) {
      first = b.idx.length;
      const start = b.count;
      // the base: a short line on the flank (or under the belly), leaning back at its top
      const t0 = pf.t;
      const yb = low ? o.c(t0) - o.down(t0) * 0.82 : pf.y;
      const xs = (low ? o.w(t0) * 0.42 : flankX(o, t0, yb)) * 0.92;
      const axis = new THREE.Vector3(0, Math.cos(pf.tilt), -Math.sin(pf.tilt)).normalize();
      if (low) axis.set(1, 0, -0.25).normalize();
      const centre = new THREE.Vector3(xs * side, yb, NOSE_Z - t0);
      // rest direction of the rays: back along the flank, turned out from it by `rest`
      const back = low ? new THREE.Vector3(Math.sin(pf.rest) * side * 0.6, -Math.sin(pf.rest), -Math.cos(pf.rest)).normalize() : new THREE.Vector3(Math.sin(pf.rest) * side, 0, -Math.cos(pf.rest)).normalize();
      const ax = low ? new THREE.Vector3(side, 0, 0) : axis.clone();
      const hingeAxis = low ? new THREE.Vector3(side, 0, -0.2).normalize() : axis.clone();
      for (let i = 0; i <= cols; i++) {
        const v = (i / cols) * 2 - 1;
        const base = centre.clone().addScaledVector(ax, v * pf.base * 0.5);
        const dir = back.clone().addScaledVector(ax, v * pf.fan).normalize();
        let L: number;
        if (pf.shape === "pointed") L = pf.len * (0.42 + 0.58 * Math.exp(-(((v - 0.45) / 0.55) ** 2)));
        else if (pf.shape === "falcate") L = pf.len * (0.3 + 0.7 * Math.exp(-(((v - 0.7) / 0.45) ** 2)));
        else L = pf.len * (1 - 0.3 * v * v);
        for (let k = 0; k <= rows; k++) {
          const r = k / rows;
          // a little cup to the fin, as its membrane takes the water
          const cup = Math.sin(r * Math.PI) * 0.06 * L * side;
          const p = base.clone().addScaledVector(dir, L * r);
          p.x += cup * (low ? 0 : 1);
          b.vert([p.x, p.y, p.z], finUV(tile, (v + 1) / 2, r, vars), part, r, side, [centre.x, centre.y, centre.z], [hingeAxis.x, hingeAxis.y, hingeAxis.z]);
        }
      }
      for (let i = 0; i < cols; i++)
        for (let k = 0; k < rows; k++) {
          const a = start + i * (rows + 1) + k;
          const c = a + rows + 1;
          if (side > 0) { b.tri(a, a + 1, c); b.tri(a + 1, c + 1, c); } else { b.tri(a, c, a + 1); b.tri(a + 1, c, c + 1); }
        }
      b.normals(first);
    }
  };
  paired(s.pectoral, TILE.pectoral, PART.pectoral, false);
  if (f.pelvic) paired(s.pelvic, TILE.pelvic, PART.pelvic, true);
  return b.geometry();
}
