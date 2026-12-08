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
// The plaster lattice is a sebka: tiers of lobed arches, each tier springing from the crowns of the one below, so
// that the wall becomes a net of lozenges. Nothing here is writing, and nothing imitates writing.
import * as THREE from "three/webgpu";
import type { Pair } from "../media";
import { seeded } from "../reef/rocks";

export interface Drawing {
  size: number;
  colour: CanvasRenderingContext2D;
  /** white is proud, black is deep */
  height: CanvasRenderingContext2D;
  /** white is rough, black is glazed */
  rough: CanvasRenderingContext2D;
}
/** A pattern as a surface reads it: `c` is colour with the relief's height in alpha; `n` is normal (x, y) and roughness. */
export type Pattern = Pair;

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
  return { c: make(c, true), n: make(n, false) };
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
 * `lost` is the share of pieces that have fallen and left their bed of mortar.
 */
export function tilework(size: number, periods: number, theta: number, seed: number, lost = 0.05): Pattern {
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

/**
 * Carved plaster in a net of lozenges (sebka), `across` lozenges wide and `tiers` (an even number) of half-lozenges
 * tall, so that it repeats both ways. The height is what a material cuts by when the plaster is pierced: the net,
 * its stems and its leaves stand; the ground between them is deep.
 */
export function sebka(size: number, across: number, tiers: number, seed: number): Pattern {
  return pattern(size, 0.03, (d) => {
    const rnd = seeded(seed);
    const p = size / across;
    const h = size / tiers;
    // (the ground of the carving is the same plaster as its net: only deeper, and holding what is left of its paint)
    d.colour.fillStyle = css([0.7, 0.66, 0.57]);
    d.colour.fillRect(0, 0, size, size);
    d.height.fillStyle = grey(0.06);
    d.height.fillRect(0, 0, size, size);
    d.rough.fillStyle = grey(0.86);
    d.rough.fillRect(0, 0, size, size);
    // what is left of the painted ground in the deep of the carving: blue in one lozenge, red in the next, in patches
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
    const stucco = (v: number): string => css([0.83 * v, 0.79 * v, 0.69 * v]);
    for (let j = -1; j <= tiers; j++) {
      const line = tierLine(j);
      for (const [ctx, style, w] of [
        [d.height, grey(0.72), p * 0.15], [d.height, grey(1), p * 0.1], [d.height, grey(0.8), p * 0.028],
        [d.colour, stucco(0.8), p * 0.15], [d.colour, stucco(1), p * 0.1], [d.colour, stucco(0.9), p * 0.028],
        [d.rough, grey(0.78), p * 0.15],
      ] as const) {
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        trace(ctx, line, false);
        ctx.strokeStyle = style;
        ctx.lineWidth = w;
        ctx.stroke();
      }
    }
    // in every lozenge a stem with a pair of split leaves and a bud: the plant that fills Nasrid plaster
    const leaf = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, side: number, style: string): void => {
      ctx.fillStyle = style;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + side * s * 0.9, y - s * 0.1, x + side * s * 1.1, y - s * 1.0, x + side * s * 0.25, y - s * 1.25);
      ctx.bezierCurveTo(x + side * s * 0.55, y - s * 0.75, x + side * s * 0.3, y - s * 0.35, x, y - s * 0.22);
      ctx.closePath();
      ctx.fill();
    };
    for (let j = -1; j <= tiers; j++)
      for (let i = -1; i <= across; i++) {
        const cx = (i + (j % 2 === 0 ? 0.5 : 0)) * p;
        const cy = size - (j * h + h * 0.1);
        const s = p * 0.2;
        for (const [ctx, style, thin] of [[d.height, grey(0.82), grey(0.66)], [d.colour, stucco(0.97), stucco(0.86)], [d.rough, grey(0.76), grey(0.8)]] as const) {
          ctx.strokeStyle = thin;
          ctx.lineWidth = p * 0.045;
          ctx.beginPath();
          ctx.moveTo(cx, cy + h * 0.3);
          ctx.lineTo(cx, cy - h * 1.55);
          ctx.stroke();
          leaf(ctx, cx, cy - h * 0.25, s, 1, style);
          leaf(ctx, cx, cy - h * 0.25, s, -1, style);
          leaf(ctx, cx, cy - h * 0.85, s * 0.72, 1, style);
          leaf(ctx, cx, cy - h * 0.85, s * 0.72, -1, style);
          ctx.fillStyle = style;
          ctx.beginPath();
          ctx.ellipse(cx, cy - h * 1.5, s * 0.2, s * 0.34, 0, 0, 6.283);
          ctx.fill();
        }
      }
  });
}
