// The skin of a fish, painted in code: one picture per species, drawn as a naturalist draws the animal from the side.
//
// Layout of the 1024 × 1024 picture (rows from the top, the texture is not flipped):
//   rows 0–767     the body, one band per variant (a sea goldie has two: the orange female, the fuchsia male);
//                  across the band runs t (snout 0 .. tail base 1), down it the height on the flank;
//   rows 768–1023  the fins, one row per variant, five tiles in a row: dorsal, anal, caudal, pectoral, pelvic;
//                  across a tile runs the base of the fin, down it the distance out to the margin.
// The body's alpha carries how silvery the skin is there; a fin's alpha is the membrane itself (ragged margins and
// the notches between the spines are cut where it falls below a half).
//
// What every fish shares is drawn here: the scales (each a shade of its own, edged a little darker behind), the edge
// of the gill cover, the lips, and the eye (a dark pupil in a ring of coloured iris, a thin dark rim). What makes a
// species is given by its painter.
import * as THREE from "three/webgpu";
import { ATLAS, BODY_PX, FIN_PAD, FIN_PX, FIN_TILES, type FishShape, type Outline, gillAt, outline, rayOf } from "./fish";
import { noise2, smooth } from "./util";

export type Rgb = readonly [number, number, number];
export interface Painter {
  /** colour of the flank at (t, y) in SL units, and how silvery it is there (0..1) */
  body(t: number, y: number, variant: number, o: Outline): readonly [number, number, number, number];
  /** colour and membrane of a fin tile at (u along the base, v out to the margin) */
  fin(tile: number, u: number, v: number, variant: number): readonly [number, number, number, number];
  /** size of a scale, SL; how strongly scales show (0..1) */
  scale: number;
  scaleShow: number;
  iris: Rgb | ((variant: number) => Rgb);
  /** how opaque each fin's membrane is out toward its margin (dorsal, anal, caudal, pectoral, pelvic) */
  membrane?: readonly [number, number, number, number, number];
  /** the colour of the lips, and how thick they are painted (SL) */
  lips?: Rgb;
  lipWidth?: number;
}

export const mixc = (a: Rgb, b: Rgb, t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const shade = (a: Rgb, k: number): [number, number, number] => [a[0] * k, a[1] * k, a[2] * k];

/** Distance from (px, py) to the segment a–b. */
export function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

/** Fin rays: 1 on a ray, 0 between them, for `n` rays across the base. */
export function rayLine(u: number, n: number, width = 0.12): number {
  const f = u * n - Math.floor(u * n) - 0.5;
  return 1 - smooth(width * 0.5, width, Math.abs(f));
}
/** The rays of a species' own fin, counted as the species has them: 1 on a ray, 0 between two. */
export function finRayLine(shape: FishShape, tile: number, u: number, width = 0.12): number {
  const k = rayOf(shape, tile, u);
  return 1 - smooth(width * 0.5, width, Math.abs(k - Math.floor(k) - 0.5));
}
/**
 * The margin of a fin, as a membrane mask: the spines stand to the margin and the membrane between them is cut
 * back (incised), the soft part has a slightly ragged edge.
 */
export function finMask(u: number, v: number, spines: number, spineEnd: number, rag: (x: number) => number, notch = 0.34): number {
  let edge = 0.97 - 0.06 * rag(u * 23);
  if (spines > 0 && u < spineEnd) {
    const k = (u / spineEnd) * spines;
    const d = Math.abs(k - Math.floor(k) - 0.5);
    const spine = 1 - smooth(0.06, 0.12, d);
    edge = Math.max(1 - notch * smooth(0.05, 0.45, d) - 0.05 * rag(u * 31), spine * 0.995);
    // the spine is thin near its tip
    if (spine > 0.5 && v > 0.9) return d < 0.08 * (1 - (v - 0.9) * 8) ? 1 : 0;
  }
  // round the corners where the margin meets the body
  return v < edge ? 1 : 0;
}

const DEFAULT_MEMBRANE = [0.8, 0.8, 0.85, 0.55, 0.7] as const;

/**
 * Where (t, y) falls among the scales: rows that run a little obliquely (up and back, as a fish's scale rows do),
 * each row shifted by half a scale and by a jitter of its own, and gently waved, so the scales never form a grid.
 * The shader repeats this rule exactly (shader.ts), so the painted scales and their relief lie on each other.
 */
export const SCALE_TILT = 0.3;
export const hash1 = (x: number): number => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
export function scaleCell(t: number, y: number, sz: number): { sx: number; sy: number; row: number } {
  const sy = (y - SCALE_TILT * t * sz * 2) / (sz * 0.72);
  const row = Math.floor(sy);
  const sx = t / sz + (row / 2 - Math.floor(row / 2)) + hash1(row) * 0.3 + 0.12 * Math.sin(sy * 0.9 + t * 7);
  return { sx, sy, row };
}

/**
 * A painted picture as a texture, straight from its bytes. (Not through a canvas: a canvas keeps its pixels
 * premultiplied by their alpha, and a skin whose alpha carries something else, how silvery it is or how thick a fin's
 * membrane is, would lose most of its colour where that alpha is low.)
 */
export function pictureTexture(d: Uint8Array, n: number, anisotropy = 4): THREE.DataTexture {
  const tex = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Paint the atlas of a species. */
export function paintSkin(shape: FishShape, p: Painter, variants: number, seed: number): THREE.Texture {
  const o = outline(shape);
  const d = new Uint8Array(ATLAS * ATLAS * 4);
  const n1 = noise2(seed + 11);
  const n2 = noise2(seed + 29);
  const band = BODY_PX / variants;
  const { t: te, y: ye, r: re } = shape.eye;
  for (let variant = 0; variant < variants; variant++) {
    const iris = typeof p.iris === "function" ? p.iris(variant) : p.iris;
    for (let row = 0; row < band; row++) {
      const y = (0.5 - (row + 0.5) / band) * 2 * o.H;
      for (let col = 0; col < ATLAS; col++) {
        const t = ((col + 0.5) / ATLAS - 0.002) / 0.996;
        const [r0, g0, b0, silver] = p.body(t, y, variant, o);
        let r = r0;
        let g = g0;
        let b = b0;
        // scales: offset rows of rounded scales, each a shade of its own, the edge behind it a little darker
        const { sx, sy, row: rowI } = scaleCell(t, y, p.scale);
        const cx = sx - Math.floor(sx);
        const cy = sy - rowI - 0.5;
        const rim = smooth(0.32, 0.5, Math.hypot(cx - 0.42, cy * 1.1));
        const own = n1(Math.floor(sx) * 3.1, rowI * 2.7) - 0.5;
        const k = 1 + p.scaleShow * (own * 0.1 - rim * 0.07) + (n2(t * 18, y * 18) - 0.5) * 0.06;
        r *= k;
        g *= k;
        b *= k;
        // the gill cover: a fine dark edge in a curve from the nape to the throat, a little shade behind it
        const gx = gillAt(shape.gill, y / o.H);
        const dg = t - gx;
        const inside = Math.abs(y - o.c(t)) < 0.92 * (y > o.c(t) ? o.up(t) : o.down(t));
        if (inside) {
          const line = 1 - smooth(0.002, 0.006, Math.abs(dg));
          const after = dg > 0 ? Math.exp(-dg / 0.02) * 0.12 : 0;
          const kk = 1 - line * 0.2 - after * 0.7;
          r *= kk;
          g *= kk;
          b *= kk;
        }
        // the lips
        const lip = segDist(t, y, 0, shape.mouthY, 0.045, shape.mouthY - 0.012);
        const lw = p.lipWidth ?? 0.006;
        if (lip < lw) {
          const l = 1 - smooth(lw * 0.5, lw, lip);
          const lc = p.lips ?? shade([r, g, b], 0.5);
          r += (lc[0] - r) * l;
          g += (lc[1] - g) * l;
          b += (lc[2] - b) * l;
        }
        if (p.lipWidth && lip < 0.003) {
          const m = 1 - smooth(0.0012, 0.003, Math.abs(y - (shape.mouthY - (t / 0.045) * 0.012)));
          r *= 1 - 0.75 * m * (t < 0.05 ? 1 : 0);
          g *= 1 - 0.75 * m * (t < 0.05 ? 1 : 0);
          b *= 1 - 0.75 * m * (t < 0.05 ? 1 : 0);
        }
        // the eye
        const de = Math.hypot(t - te, y - ye) / re;
        let gloss = silver;
        if (de < 1.15) {
          let c: [number, number, number];
          if (de < 0.46) c = [0.02, 0.025, 0.04];
          else if (de < 0.92) {
            const ring = (de - 0.46) / 0.46;
            const fleck = n1(Math.atan2(y - ye, t - te) * 9, de * 4) * 0.35 + 0.8;
            c = shade(iris, fleck * (0.7 + 0.5 * ring));
          } else if (de < 1.0) c = [0.05, 0.05, 0.06];
          else c = shade([r, g, b], 0.85);
          const a = de < 1 ? 1 : 1 - smooth(1, 1.15, de);
          r += (c[0] - r) * a;
          g += (c[1] - g) * a;
          b += (c[2] - b) * a;
          gloss = Math.max(gloss, de < 1 ? 0.2 : 0);
        }
        const i = ((variant * band + row) * ATLAS + col) * 4;
        d[i] = Math.max(0, Math.min(255, r * 255));
        d[i + 1] = Math.max(0, Math.min(255, g * 255));
        d[i + 2] = Math.max(0, Math.min(255, b * 255));
        d[i + 3] = Math.max(0, Math.min(255, gloss * 255));
      }
    }
  }
  // the fins
  const rowPx = FIN_PX / variants;
  const tileW = ATLAS / FIN_TILES;
  const pad = FIN_PAD;
  for (let variant = 0; variant < variants; variant++)
    for (let tile = 0; tile < FIN_TILES; tile++)
      for (let row = 0; row < rowPx; row++) {
        const v = Math.max(0, Math.min(1, ((row + 0.5) / rowPx - pad) / (1 - 2 * pad)));
        for (let cx = 0; cx < tileW; cx++) {
          const col = Math.floor(tile * tileW) + cx;
          if (col >= ATLAS) continue;
          const u = Math.max(0, Math.min(1, ((cx + 0.5) / tileW - pad) / (1 - 2 * pad)));
          const [r, g, b, a0] = p.fin(tile, u, v, variant);
          // the membrane is thick at the fin's root and thins toward the margin
          const thin = (p.membrane ?? DEFAULT_MEMBRANE)[tile]!;
          const a = a0 * (thin + (1 - thin) * (1 - smooth(0.08, 0.55, v)));
          const i = ((BODY_PX + variant * rowPx + row) * ATLAS + col) * 4;
          d[i] = Math.max(0, Math.min(255, r * 255));
          d[i + 1] = Math.max(0, Math.min(255, g * 255));
          d[i + 2] = Math.max(0, Math.min(255, b * 255));
          d[i + 3] = Math.max(0, Math.min(255, a * 255));
        }
      }
  return pictureTexture(d, ATLAS, 4);
}
