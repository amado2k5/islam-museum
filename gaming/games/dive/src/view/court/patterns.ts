// The patterns of the court, constructed and not copied: each is drawn from its geometry at load, as a colour, a
// relief and a gloss, and made into the two textures a surface reads.
//
// The tilework is built by the method of polygons in contact (set out by E. H. Hankin in 1925): take a tiling of
// regular polygons, here octagons and squares; from the middle of every edge send two lines into each polygon at a
// chosen angle to the edge; where the lines from neighbouring edges meet, stop them. One tiling gives a family of
// patterns, one for each angle. At 67.5 degrees the octagons hold the eight-pointed star whose points are three
// corners apart, the squares a four-pointed star, and arrow-shaped pieces lie between: the dado of the court. Its
// floor border is the same tiling at a shallower angle.
//
// The carved plaster is drawn after two documents, each named where it is drawn: a diaper of pointed medallions
// (`diaper`) and the pierced work that stands over the arches (`piercedWork`). Nothing here is writing, and nothing
// imitates writing.
import * as THREE from "three/webgpu";
import type { Pair } from "../media";
import { mixKey, seeded } from "../reef/rocks";

export interface Drawing {
  size: number;
  colour: CanvasRenderingContext2D;
  /** white is proud, black is deep */
  height: CanvasRenderingContext2D;
  /** white is rough, black is glazed */
  rough: CanvasRenderingContext2D;
  /**
   * Which piece a point of the drawing belongs to, asked at `size` points a side; set by a drawing that has pieces.
   * The answer is the piece's number (1 to 255) and a point the whole piece is known by (a star's middle), in the
   * drawing's own measure: a piece that lies across the picture's edge is one piece in two repeats, and the point
   * says which repeat it is counted in.
   */
  ids?: { size: number; of(x: number, y: number): readonly [number, number, number] };
}
/** A pattern as a surface reads it: `c` is colour with the relief's height in alpha; `n` is normal (x, y) and roughness. */
export type Pattern = Pair & {
  /**
   * For a pattern made of pieces: which piece each point belongs to, as a number from 1 to 255 in red, read at the
   * nearest point and never blended (a blend of two pieces' numbers is a third piece's). The same piece has the
   * same number in every repeat of the picture: whoever reads it adds which repeat it is in, and green says which
   * repeat a piece that lies across the picture's edge is counted in (`REPEAT_CODE`).
   */
  id?: THREE.Texture;
};

function layer(size: number, fill: string): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = fill;
  c.fillRect(0, 0, size, size);
  return c;
}

/**
 * Draw a pattern and make its textures. `relief` is how steep the height is taken to be (the height of white above
 * black, in widths of the texture).
 */
export function pattern(size: number, relief: number, draw: (d: Drawing) => void, anisotropy = 8): Pattern {
  const d: Drawing = { size, colour: layer(size, "#808080"), height: layer(size, "#808080"), rough: layer(size, "#808080") };
  draw(d);
  const col = d.colour.getImageData(0, 0, size, size).data;
  const hgt = d.height.getImageData(0, 0, size, size).data;
  const rgh = d.rough.getImageData(0, 0, size, size).data;
  const c = new Uint8Array(size * size * 4);
  const n = new Uint8Array(size * size * 4);
  const H = (x: number, y: number): number => hgt[(((y + size) % size) * size + ((x + size) % size)) * 4]! / 255;
  const k = relief * size;
  for (let y = 0; y < size; y++) {
    // (rows are turned over: a texture's first row is its bottom, a canvas's its top)
    const row = size - 1 - y;
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const o = (row * size + x) * 4;
      c[o] = col[i]!;
      c[o + 1] = col[i + 1]!;
      c[o + 2] = col[i + 2]!;
      c[o + 3] = hgt[i]!;
      const dx = (H(x + 1, y) - H(x - 1, y)) * 0.5 * k;
      const dy = (H(x, y + 1) - H(x, y - 1)) * 0.5 * k;
      const inv = 1 / Math.hypot(dx, dy, 1);
      n[o] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
      n[o + 1] = Math.round((dy * inv * 0.5 + 0.5) * 255);
      n[o + 2] = rgh[i]!;
      n[o + 3] = 255;
    }
  }
  const make = (data: Uint8Array, srgb: boolean): THREE.DataTexture => {
    const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = anisotropy;
    t.needsUpdate = true;
    return t;
  };
  if (!d.ids) return { c: make(c, true), n: make(n, false) };
  const m = d.ids.size;
  const which = new Uint8Array(m * m * 2);
  for (let y = 0; y < m; y++)
    for (let x = 0; x < m; x++) {
      const [piece, cx, cy] = d.ids.of(((x + 0.5) / m) * size, ((y + 0.5) / m) * size);
      const o = ((m - 1 - y) * m + x) * 2;
      which[o] = piece;
      // (a canvas runs down and a texture up: the repeat above is the one the canvas calls the one before)
      which[o + 1] = repeatCode(Math.floor(cx / size), Math.floor(1 - cy / size));
    }
  const id = new THREE.DataTexture(which, m, m, THREE.RGFormat);
  id.colorSpace = THREE.NoColorSpace;
  id.wrapS = id.wrapT = THREE.RepeatWrapping;
  id.magFilter = id.minFilter = THREE.NearestFilter;
  id.generateMipmaps = false;
  id.needsUpdate = true;
  return { c: make(c, true), n: make(n, false), id };
}

type P2 = [number, number];
const css = (c: readonly [number, number, number]): string => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
const grey = (v: number): string => css([v, v, v]);
function trace(c: CanvasRenderingContext2D, pts: readonly P2[], close = true): void {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  if (close) c.closePath();
}

/**
 * The star that the method of polygons in contact draws inside one regular polygon: from the middle of each edge,
 * two lines at `theta` to the edge, each stopped where it meets its neighbour's. Returned as the star's outline:
 * edge middle, meeting point, edge middle, and so on round.
 */
export function contactStar(cx: number, cy: number, sides: number, radius: number, turn: number, theta: number): P2[] {
  const out: P2[] = [];
  const half = Math.PI / sides;
  const inR = radius * Math.cos(half);
  // along the edge from its middle toward its corner, the line meets the corner's own radius at this distance out
  const s = (inR * Math.tan(half)) / (Math.cos(theta) + Math.sin(theta) * Math.tan(half));
  const rho = Math.hypot(s * Math.cos(theta), inR - s * Math.sin(theta));
  for (let i = 0; i < sides; i++) {
    const mid = turn + half + i * 2 * half;
    const corner = turn + (i + 1) * 2 * half;
    out.push([cx + Math.cos(mid) * inR, cy + Math.sin(mid) * inR], [cx + Math.cos(corner) * rho, cy + Math.sin(corner) * rho]);
  }
  return out;
}

/**
 * How a pattern's picture says which repeat a piece is counted in: the repeat the point is in, or the next one
 * along or up, or the one before (−1, 0 or 1 each way), packed in one byte.
 */
export const REPEAT_CODE = 28;
export const repeatCode = (du: number, dv: number): number => ((du + 1) * 3 + (dv + 1)) * REPEAT_CODE;

/** Whether a point lies inside an outline (even-odd). */
function within(pts: readonly P2[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]!;
    const [xj, yj] = pts[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * Which piece of a wall of cut tile a point falls in, for the wall `tilework` draws (octagons and squares `L`
 * across, `periods` of them to a repeat, stars at the contact angle `theta`): a number from 1 to 255 that is the
 * same all over one piece and repeats with the picture, with the point the piece is known by (a star's middle, or
 * the tiling's corner). A piece is a star, or one of the pieces between the stars;
 * each of those lies about one corner of the tiling, where two octagons and a square meet, so it is known by the
 * corner nearest the point. (The white bands run along the stars' outlines: half a band's breadth goes with the
 * piece on either side of it.)
 */
export function pieceFinder(L: number, periods: number, theta: number): (x: number, y: number) => readonly [number, number, number] {
  const octR = L / 2 / Math.cos(Math.PI / 8);
  const sqR = L / (1 + Math.SQRT2) / Math.SQRT2;
  const big = contactStar(0, 0, 8, octR, -Math.PI / 8, theta);
  const small = contactStar(0, 0, 4, sqR, -Math.PI / 2, theta);
  const corners: P2[] = Array.from({ length: 8 }, (_, k): P2 => [Math.cos(Math.PI / 8 + (k * Math.PI) / 4) * octR, Math.sin(Math.PI / 8 + (k * Math.PI) / 4) * octR]);
  const wrap = (v: number, m: number): number => ((v % m) + m) % m;
  const key = (a: number, b: number, c: number): number => 1 + (mixKey(a, b, c) % 255);
  return (x, y) => {
    const i0 = Math.round(x / L);
    const j0 = Math.round(y / L);
    if (within(big, x - i0 * L, y - j0 * L)) return [key(wrap(i0, periods), wrap(j0, periods), 11), i0 * L, j0 * L];
    const i1 = Math.floor(x / L);
    const j1 = Math.floor(y / L);
    if (within(small, x - (i1 + 0.5) * L, y - (j1 + 0.5) * L)) return [key(wrap(i1, periods), wrap(j1, periods), 23), (i1 + 0.5) * L, (j1 + 0.5) * L];
    let best = Infinity;
    let bx = 0;
    let by = 0;
    for (let i = i1; i <= i1 + 1; i++)
      for (let j = j1; j <= j1 + 1; j++)
        for (const [cx, cy] of corners) {
          const dd = (i * L + cx - x) ** 2 + (j * L + cy - y) ** 2;
          if (dd < best) {
            best = dd;
            bx = i * L + cx;
            by = j * L + cy;
          }
        }
    const n = 64 * periods;
    return [key(wrap(Math.round((bx / L) * 64), n), wrap(Math.round((by / L) * 64), n), 37), bx, by];
  };
}

/** The colours of the glazes: tin white, manganese black, copper green, iron honey, cobalt blue. */
export const GLAZE = {
  white: [0.84, 0.82, 0.72],
  black: [0.075, 0.06, 0.07],
  green: [0.09, 0.33, 0.2],
  honey: [0.7, 0.44, 0.11],
  blue: [0.09, 0.2, 0.47],
  turquoise: [0.12, 0.46, 0.46],
} as const satisfies Record<string, readonly [number, number, number]>;
const MORTAR: readonly [number, number, number] = [0.56, 0.5, 0.41];

/**
 * A wall of cut tile on the tiling of octagons and squares, `periods` octagons across, at one contact angle.
 * `lost` is the share of pieces that have fallen and left their bed of mortar. With `pieces` the pattern also says
 * which piece each point belongs to, for a wall that loses more of them with the years.
 */
export function tilework(size: number, periods: number, theta: number, seed: number, lost = 0.05, pieces = false): Pattern {
  return pattern(size, 0.012, (d) => {
    const rnd = seeded(seed);
    const L = size / periods;
    const edge = L / (1 + Math.SQRT2);
    const band = L * 0.05;
    const octR = L / 2 / Math.cos(Math.PI / 8);
    const sqR = edge / Math.SQRT2;
    // the pieces between the stars first, as the ground: one colour in broad drifts, as a tiler's batches fall
    d.colour.fillStyle = css(GLAZE.green);
    d.colour.fillRect(0, 0, size, size);
    d.height.fillStyle = grey(0.6);
    d.height.fillRect(0, 0, size, size);
    d.rough.fillStyle = grey(0.16);
    d.rough.fillRect(0, 0, size, size);
    const stars: { pts: P2[]; glaze: readonly [number, number, number] }[] = [];
    for (let i = -1; i <= periods; i++)
      for (let j = -1; j <= periods; j++) {
        const even = (((i + j) % 2) + 2) % 2 === 0;
        stars.push({ pts: contactStar(i * L, j * L, 8, octR, -Math.PI / 8, theta), glaze: even ? GLAZE.black : GLAZE.honey });
        stars.push({ pts: contactStar((i + 0.5) * L, (j + 0.5) * L, 4, sqR, -Math.PI / 2, theta), glaze: even ? GLAZE.blue : GLAZE.turquoise });
      }
    for (const s of stars) {
      const gone = rnd() < lost;
      const shade = 0.86 + 0.28 * rnd();
      trace(d.colour, s.pts);
      d.colour.fillStyle = gone ? css(MORTAR) : css([s.glaze[0] * shade, s.glaze[1] * shade, s.glaze[2] * shade]);
      d.colour.fill();
      trace(d.height, s.pts);
      d.height.fillStyle = grey(gone ? 0.22 : 0.56 + 0.1 * rnd());
      d.height.fill();
      trace(d.rough, s.pts);
      d.rough.fillStyle = grey(gone ? 0.92 : 0.1 + 0.12 * rnd());
      d.rough.fill();
    }
    // the white bands that run through the whole wall, each star's outline one stretch of them
    for (const [ctx, edgeStyle, bandStyle, w] of [
      [d.colour, css([0.2, 0.17, 0.13]), css(GLAZE.white), band],
      [d.height, grey(0.18), grey(0.7), band],
      [d.rough, grey(0.9), grey(0.2), band],
    ] as const) {
      ctx.lineJoin = "miter";
      for (const s of stars) {
        trace(ctx, s.pts);
        ctx.strokeStyle = edgeStyle;
        ctx.lineWidth = w + Math.max(2, size / 512);
        ctx.stroke();
      }
      for (const s of stars) {
        trace(ctx, s.pts);
        ctx.strokeStyle = bandStyle;
        ctx.lineWidth = w;
        ctx.stroke();
      }
    }
    // which piece is which, for whoever lets pieces fall
    if (pieces) d.ids = { size, of: pieceFinder(L, periods, theta) };
    // five centuries: fine crazing of the glaze, and here and there a chip
    for (let k = 0; k < periods * periods * 14; k++) {
      const x = rnd() * size;
      const y = rnd() * size;
      const r = (0.006 + 0.016 * rnd()) * L;
      for (const [ctx, style] of [[d.colour, css(MORTAR)], [d.height, grey(0.3)], [d.rough, grey(0.9)]] as const) {
        ctx.fillStyle = style;
        ctx.beginPath();
        ctx.ellipse(x, y, r * (1 + rnd()), r, rnd() * 3.14, 0, 6.283);
        ctx.fill();
      }
    }
  });
}

/** The row of stepped battlements that ends a tile dado: black and green by turns on white. Tiles across: `count`. */
export function merlons(size: number, count: number, seed: number): Pattern {
  return pattern(size, 0.01, (d) => {
    const rnd = seeded(seed);
    const w = size / count;
    d.colour.fillStyle = css(GLAZE.white);
    d.colour.fillRect(0, 0, size, size);
    d.height.fillStyle = grey(0.6);
    d.height.fillRect(0, 0, size, size);
    d.rough.fillStyle = grey(0.2);
    d.rough.fillRect(0, 0, size, size);
    for (let i = -1; i <= count; i++) {
      const cx = (i + 0.5) * w;
      const steps = 4;
      const rise = (size * 0.92) / steps;
      const left: P2[] = [];
      for (let s = 0; s < steps; s++) {
        const half = (w / 2) * (1 - s / steps) * 0.96;
        left.push([cx - half, size - s * rise], [cx - half, size - (s + 1) * rise]);
      }
      const pts: P2[] = [...left, ...left.map(([x, y]) => [2 * cx - x, y] as P2).reverse()];
      const glaze = i % 2 === 0 ? GLAZE.black : GLAZE.green;
      const shade = 0.85 + 0.3 * rnd();
      for (const [ctx, style, line] of [[d.colour, css([glaze[0] * shade, glaze[1] * shade, glaze[2] * shade]), css([0.2, 0.17, 0.13])], [d.height, grey(0.58), grey(0.2)], [d.rough, grey(0.14), grey(0.9)]] as const) {
        trace(ctx, pts);
        ctx.fillStyle = style;
        ctx.fill();
        ctx.strokeStyle = line;
        ctx.lineWidth = Math.max(2, size / 400);
        ctx.stroke();
      }
    }
  });
}

const stucco = (v: number): string => css([0.83 * v, 0.79 * v, 0.69 * v]);
/** Draw one thing on the three layers of a pattern: `level` is how proud it stands, from 0 (the deep ground) to 1. */
function raise(d: Drawing, level: number, draw: (c: CanvasRenderingContext2D) => void): void {
  for (const [ctx, style] of [[d.height, grey(level)], [d.colour, stucco(0.62 + 0.38 * level)], [d.rough, grey(0.86 - 0.1 * level)]] as const) {
    ctx.fillStyle = style;
    ctx.strokeStyle = style;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    draw(ctx);
  }
}
/** The plaster's ground, and what is left of its paint in the deep of the carving: blue in one cell, red in the next. */
function ground(d: Drawing, across: number, tiers: number, rnd: () => number): void {
  const { size } = d;
  const p = size / across;
  const h = size / tiers;
  d.colour.fillStyle = css([0.7, 0.66, 0.57]);
  d.colour.fillRect(0, 0, size, size);
  d.height.fillStyle = grey(0.06);
  d.height.fillRect(0, 0, size, size);
  d.rough.fillStyle = grey(0.86);
  d.rough.fillRect(0, 0, size, size);
  for (let j = -1; j <= tiers; j++)
    for (let i = -1; i <= across; i++) {
      if (rnd() < 0.45) continue;
      const cx = (i + (j % 2 === 0 ? 0.5 : 0)) * p;
      const cy = j * h;
      const g = d.colour.createRadialGradient(cx, cy, 0, cx, cy, p * 0.5);
      const pigment = (i + j) % 2 === 0 ? "62,92,150" : "156,64,44";
      g.addColorStop(0, `rgba(${pigment},${0.35 + 0.45 * rnd()})`);
      g.addColorStop(1, `rgba(${pigment},0)`);
      d.colour.fillStyle = g;
      d.colour.fillRect(cx - p, cy - h, 2 * p, 2 * h);
    }
}
const oval = (c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, turn = 0): void => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  c.fill();
};
/** A flower of six petals round a boss. */
function flower(d: Drawing, x: number, y: number, r: number): void {
  raise(d, 0.86, (c) => {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
      oval(c, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.42, r * 0.26, a);
    }
  });
  raise(d, 1, (c) => oval(c, x, y, r * 0.24, r * 0.24));
}
/** A cone: an oval whose face is cut by a net of crossed lines. */
function cone(d: Drawing, x: number, y: number, rx: number, ry: number): void {
  raise(d, 0.92, (c) => oval(c, x, y, rx, ry));
  raise(d, 0.42, (c) => {
    c.save();
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.clip();
    c.lineWidth = Math.max(1.5, rx * 0.09);
    const step = rx * 0.5;
    for (let k = -8; k <= 8; k++)
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(x + k * step - s * ry, y - ry);
        c.lineTo(x + k * step + s * ry, y + ry);
        c.stroke();
      }
    c.restore();
  });
}
/** A ribbed scroll: a band wound in on itself, `side` the way it winds. */
function scroll(d: Drawing, x: number, y: number, r: number, side: number, from = 0.4): void {
  const wind = (c: CanvasRenderingContext2D): void => {
    c.beginPath();
    for (let i = 0; i <= 70; i++) {
      const q = i / 70;
      const rr = r * Math.pow(1 - q, 0.8) + r * 0.1;
      const a = from + q * 1.7 * Math.PI * 2;
      const px = x + side * rr * Math.cos(a);
      const py = y + rr * Math.sin(a);
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.stroke();
  };
  raise(d, 0.88, (c) => {
    c.lineWidth = r * 0.34;
    wind(c);
  });
  raise(d, 0.6, (c) => {
    c.lineWidth = r * 0.07;
    wind(c);
  });
}

/**
 * Carved plaster in a diaper of pointed medallions, `across` medallions wide and `tiers` (an even number) of
 * half-medallions tall, so that it repeats both ways.
 *
 * The document is Owen Jones, "The Alhambra Court in the Crystal Palace" (London, 1854), page 61, "Diaper over the
 * entrance to the Court of the Lions". What it shows, and what is drawn here: medallions that come to a point above
 * and below, each row standing between the medallions of the row under it; a plain band round each, ending in a
 * curl to either side where the points meet; the ground of one medallion cut deep and of the next cut in fine
 * lines; and in each medallion a flower of six petals at the top, a hatched cone in a scalloped frame, a flower to
 * either side, a bud in a cup over two parted leaves, and a ribbed scroll at each lower corner. The drawing of
 * each part is DIVE's own, after his; nothing in it is writing or imitates writing.
 */
export function diaper(size: number, across: number, tiers: number, seed: number): Pattern {
  return pattern(size, 0.03, (d) => {
    const rnd = seeded(seed);
    const p = size / across;
    const h = size / tiers;
    ground(d, across, tiers, rnd);
    // the side of a medallion: full width at its middle, a point at each end, and the same line as its neighbour's
    const wide = (s: number): number => (p / 4) * (1 + Math.cos(Math.PI * Math.min(1, Math.abs(s))));
    const outline = (cx: number, cy: number): P2[] => {
      const pts: P2[] = [];
      for (let k = -32; k <= 32; k++) pts.push([cx + wide(k / 32), cy + (k / 32) * h]);
      for (let k = 32; k >= -32; k--) pts.push([cx - wide(k / 32), cy + (k / 32) * h]);
      return pts;
    };
    const cells: [number, number, number][] = [];
    for (let j = -1; j <= tiers + 1; j++) for (let i = -1; i <= across; i++) cells.push([(i + (j % 2 === 0 ? 0 : 0.5)) * p, j * h, ((j % 2) + 2) % 2]);
    // the ground of every other row: cut in fine lines
    for (const [cx, cy, odd] of cells) {
      if (!odd) continue;
      raise(d, 0.3, (c) => {
        c.save();
        trace(c, outline(cx, cy));
        c.clip();
        c.lineWidth = Math.max(1, p * 0.006);
        for (let y = cy - h; y < cy + h; y += p * 0.022) {
          c.beginPath();
          c.moveTo(cx - p / 2, y);
          c.lineTo(cx + p / 2, y);
          c.stroke();
        }
        c.restore();
      });
    }
    // the band round each
    for (const [level, width] of [[0.74, 0.07], [1, 0.045]] as const)
      for (const [cx, cy] of cells)
        raise(d, level, (c) => {
          c.lineWidth = p * width;
          trace(c, outline(cx, cy));
          c.stroke();
        });
    for (const [cx, cy] of cells) {
      // where the points meet: a curl to either side, and three small leaves between
      for (const s of [-1, 1]) scroll(d, cx + s * p * 0.075, cy - h * 0.9, p * 0.05, s, Math.PI * 0.5);
      flower(d, cx, cy - h * 0.6, p * 0.072);
      // the cone in its scalloped frame
      raise(d, 0.8, (c) => {
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          oval(c, cx + Math.cos(a) * p * 0.125, cy - h * 0.2 + Math.sin(a) * h * 0.25, p * 0.026, p * 0.026);
        }
      });
      cone(d, cx, cy - h * 0.2, p * 0.078, h * 0.19);
      for (const s of [-1, 1]) {
        flower(d, cx + s * p * 0.3, cy - h * 0.02, p * 0.068);
        scroll(d, cx + s * p * 0.2, cy + h * 0.33, p * 0.075, s);
      }
      // the bud: a pointed leaf with a slit, held in a cup, over two leaves that part at its foot
      const by = cy + h * 0.36;
      raise(d, 0.9, (c) => {
        c.beginPath();
        c.moveTo(cx, by - h * 0.2);
        c.bezierCurveTo(cx + p * 0.085, by - h * 0.08, cx + p * 0.06, by + h * 0.02, cx, by + h * 0.03);
        c.bezierCurveTo(cx - p * 0.06, by + h * 0.02, cx - p * 0.085, by - h * 0.08, cx, by - h * 0.2);
        c.fill();
      });
      raise(d, 0.8, (c) => {
        // the cup: a crescent close under the bud, thick in the middle
        c.beginPath();
        c.moveTo(cx - p * 0.085, by - h * 0.035);
        c.quadraticCurveTo(cx, by + h * 0.13, cx + p * 0.085, by - h * 0.035);
        c.quadraticCurveTo(cx, by + h * 0.25, cx - p * 0.085, by - h * 0.035);
        c.fill();
        // the two leaves at its foot, lying outward
        for (const s of [-1, 1]) oval(c, cx + s * p * 0.05, by + h * 0.24, p * 0.05, p * 0.022, s * 0.45);
        oval(c, cx, by + h * 0.2, p * 0.02, p * 0.02);
      });
      raise(d, 0.35, (c) => {
        c.lineWidth = p * 0.012;
        c.beginPath();
        c.moveTo(cx, by - h * 0.15);
        c.lineTo(cx, by - h * 0.01);
        c.stroke();
      });
    }
  });
}

/**
 * Pierced plaster in a net of lozenges, `across` lozenges wide and `tiers` (an even number) of half-lozenges tall,
 * so that it repeats both ways. The height is what a material cuts by: the net and its leafwork stand, and the
 * ground between them is cut through.
 *
 * The document is Owen Jones, "The Alhambra Court in the Crystal Palace" (London, 1854), page 71, "Pierced Work of
 * the Arches" (of the Court of the Lions), and page 63, which says where it stands: over the arches, against tiles
 * set on the diagonal through the wall. What it shows, and what is drawn here: a net of a band of two lines, each
 * mesh a pointed arch of lobes standing on the crowns of two below; and in each lozenge a hatched cone in a pointed
 * frame on a calyx of three lobes, a ribbed half-leaf curling outward to either side, a small lozenge between them,
 * a four-leaved flower under it and two leaves in a V at the foot. The drawing of each part is DIVE's own, after
 * his; nothing in it is writing or imitates writing.
 */
export function piercedWork(size: number, across: number, tiers: number, seed: number): Pattern {
  return pattern(size, 0.03, (d) => {
    const rnd = seeded(seed);
    const p = size / across;
    const h = size / tiers;
    ground(d, across, tiers, rnd);
    // one tier: a chain of lobed, pointed arches; the next tier stands on its crowns
    const arch = (u: number): number => {
      const t = 1 - Math.abs(2 * u - 1);
      // five lobes to each side of the arch, cut into its rise
      return t + 0.085 * Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - 0.4 * t);
    };
    const tierLine = (j: number): P2[] => {
      const pts: P2[] = [];
      const shift = j % 2 === 0 ? 0 : 0.5;
      for (let x = -p; x <= size + p; x += Math.max(1, size / 1024)) {
        const u = (((x / p + shift) % 1) + 1) % 1;
        pts.push([x, size - (j * h + arch(u) * h)]);
      }
      return pts;
    };
    // the band: two lines with a groove between
    for (const [level, width] of [[0.78, 0.15], [1, 0.12], [0.5, 0.032]] as const)
      for (let j = -1; j <= tiers; j++)
        raise(d, level, (c) => {
          c.lineWidth = p * width;
          trace(c, tierLine(j), false);
          c.stroke();
        });
    const leaf = (c: CanvasRenderingContext2D, x: number, y: number, s: number, side: number): void => {
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + side * s * 0.9, y - s * 0.1, x + side * s * 1.1, y - s * 1.0, x + side * s * 0.25, y - s * 1.25);
      c.bezierCurveTo(x + side * s * 0.55, y - s * 0.75, x + side * s * 0.3, y - s * 0.35, x, y - s * 0.22);
      c.closePath();
      c.fill();
    };
    for (let j = -1; j <= tiers + 1; j++)
      for (let i = -1; i <= across; i++) {
        const cx = (i + (j % 2 === 0 ? 0.5 : 0)) * p;
        const cy = size - j * h;
        // the stem that everything in the lozenge hangs on
        raise(d, 0.7, (c) => {
          c.lineWidth = p * 0.04;
          c.beginPath();
          c.moveTo(cx, cy + h * 0.86);
          c.lineTo(cx, cy - h * 0.2);
          c.stroke();
        });
        // two leaves in a V at the foot, and the four-leaved flower over them
        raise(d, 0.85, (c) => {
          leaf(c, cx, cy + h * 0.72, p * 0.12, 1);
          leaf(c, cx, cy + h * 0.72, p * 0.12, -1);
          for (let k = 0; k < 4; k++) {
            const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
            oval(c, cx + Math.cos(a) * p * 0.045, cy + h * 0.36 + Math.sin(a) * p * 0.045, p * 0.04, p * 0.026, a);
          }
        });
        // the two half-leaves, ribbed: each rises beside the stem and turns outward, a notch in its back
        for (const s of [-1, 1]) {
          const X = (f: number): number => cx + s * p * f;
          const Yy = (f: number): number => cy + h * f;
          raise(d, 0.9, (c) => {
            c.beginPath();
            c.moveTo(X(0.05), Yy(0.27));
            c.bezierCurveTo(X(0.16), Yy(0.27), X(0.2), Yy(0.2), X(0.2), Yy(0.12));
            c.lineTo(X(0.23), Yy(0.15));
            c.bezierCurveTo(X(0.33), Yy(0.06), X(0.33), Yy(-0.2), X(0.24), Yy(-0.33));
            c.bezierCurveTo(X(0.25), Yy(-0.16), X(0.2), Yy(0.0), X(0.05), Yy(0.08));
            c.closePath();
            c.fill();
          });
          raise(d, 0.55, (c) => {
            c.lineWidth = p * 0.012;
            for (const [x0, y0, x1, y1] of [[0.09, 0.25, 0.1, 0.07], [0.15, 0.22, 0.16, 0.03], [0.25, 0.1, 0.22, -0.05], [0.29, -0.04, 0.245, -0.16]] as const) {
              c.beginPath();
              c.moveTo(X(x0), Yy(y0));
              c.lineTo(X(x1), Yy(y1));
              c.stroke();
            }
          });
        }
        raise(d, 1, (c) => {
          trace(c, [[cx, cy + h * 0.2], [cx + p * 0.035, cy + h * 0.12], [cx, cy + h * 0.04], [cx - p * 0.035, cy + h * 0.12]]);
          c.fill();
        });
        // the calyx of three lobes, the pointed frame, and the cone in it
        raise(d, 0.85, (c) => {
          for (const s of [-1, 0, 1]) oval(c, cx + s * p * 0.05, cy - h * 0.14, p * 0.026, h * 0.07, s * 0.5);
          c.lineWidth = p * 0.03;
          c.beginPath();
          c.moveTo(cx, cy - h * 0.72);
          c.bezierCurveTo(cx + p * 0.16, cy - h * 0.5, cx + p * 0.13, cy - h * 0.26, cx, cy - h * 0.2);
          c.bezierCurveTo(cx - p * 0.13, cy - h * 0.26, cx - p * 0.16, cy - h * 0.5, cx, cy - h * 0.72);
          c.stroke();
        });
        cone(d, cx, cy - h * 0.42, p * 0.06, h * 0.15);
      }
  });
}
