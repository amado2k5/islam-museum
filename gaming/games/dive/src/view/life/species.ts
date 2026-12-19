// The fishes of the reef: their measurements, their colours and how they swim, species by species.
//
// Proportions are in units of standard length (snout to the base of the tail) and follow the animals' published
// descriptions and photographs: body depth as a share of SL, the place and size of the eye, where each fin starts
// and ends, how many spines and soft rays it has, the shape of the tail. Colours are those of the living fish in
// daylight at a few metres (the water then takes its share).
import { type FishShape, type Outline } from "./fish";
import { type Painter, type Rgb, finMask, finRayLine, hash1, mixc, scaleCell as scaleCellOf, segDist, shade } from "./skin";
import { fbm, noise2, smooth } from "./util";

/** How a species swims: the shader's body wave and fin beat, the simulation's speeds. */
export interface Swim {
  /** body wave amplitude along the body: c0 + c1·s + c2·s² (s from the snout, SL), as a share of SL at full beat */
  env: readonly [number, number, number];
  /** body wavelength, SL */
  wave: number;
  /** tail beats per second when hovering, and the extra per body length per second of speed */
  beat0: number;
  beatPerSpeed: number;
  /** pectoral fins: amplitude (radians), beats per second hovering, extra per body length per second */
  pec: number;
  pecBeat0: number;
  pecPerSpeed: number;
  /** how much of the thrust comes from the body (1) rather than the fins (0): the body wave's share at speed */
  bodyShare: number;
}
export interface FishSpecies {
  key: string;
  name: string;
  /** standard length, metres (an individual is scaled about it) */
  length: number;
  shape: FishShape;
  paint: Painter;
  variants: number;
  swim: Swim;
  /** cruising and bursting speed, metres per second */
  cruise: number;
  burst: number;
  /** distance from the diver at which it shies away, metres */
  shy: number;
  /** turn rate, radians per second */
  turn: number;
  /** wet-skin roughness and the strength of the scale relief */
  rough: number;
  relief: number;
  shadow: boolean;
  /** an organ that gives its own light: where it is on the body (as the eye is given), its half length and half height, its colour and strength */
  glow?: { t: number; y: number; long: number; high: number; colour: [number, number, number]; strength: number };
}

const rag = noise2(77);
const barWobble = noise2(57);
const ragged = (x: number) => rag(x, 0.5);

// ---------------------------------------------------------------------------------------------------------------
// Sea goldie (lyretail anthias), Pseudanthias squamipinnis. Females orange-gold with a violet line from the eye to the
// pectoral fin; males fuchsia, the third dorsal spine drawn out into a long filament, a red blotch on the pectoral.
const ANTHIAS_SHAPE: FishShape = {
  top: [[0, 0.03], [0.06, 0.075], [0.15, 0.13], [0.3, 0.172], [0.45, 0.178], [0.62, 0.152], [0.8, 0.1], [0.93, 0.068], [1, 0.062]],
  bottom: [[0, 0.02], [0.06, 0.06], [0.18, 0.12], [0.35, 0.162], [0.5, 0.162], [0.66, 0.128], [0.82, 0.08], [0.94, 0.06], [1, 0.058]],
  width: [[0, 0.02], [0.1, 0.055], [0.3, 0.074], [0.5, 0.068], [0.75, 0.04], [1, 0.018]],
  mouthY: 0.022,
  nose: 0.09,
  section: 1.0,
  eye: { t: 0.115, y: 0.036, r: 0.044 },
  dorsal: { t0: 0.3, t1: 0.86, h: [[0, 0.05], [0.06, 0.125], [0.2, 0.115], [0.45, 0.105], [0.56, 0.11], [0.75, 0.135], [0.92, 0.115], [1, 0.03]], rake: 0.35, spines: 10, spineEnd: 0.5, rays: 16 },
  anal: { t0: 0.62, t1: 0.86, h: [[0, 0.05], [0.2, 0.13], [0.7, 0.14], [1, 0.03]], rake: 0.45, spines: 3, spineEnd: 0.22, rays: 7 },
  caudal: { shape: "lyre", mid: 0.2, lobe: 0.56, spread: 0.55, rays: 15 },
  pectoral: { t: 0.29, y: -0.02, base: 0.06, len: 0.25, shape: "pointed", rest: 0.4, tilt: 0.25, fan: 0.7, rays: 16 },
  pelvic: { t: 0.31, y: 0, base: 0.03, len: 0.2, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  filament: { u: 0.125, len: 0.26 },
  gill: 0.25,
};
const ANTHIAS_PAINT: Painter = {
  scale: 0.034,
  scaleShow: 1,
  iris: (v) => (v ? [0.9, 0.25, 0.5] : [0.95, 0.45, 0.15]),
  lips: [0.95, 0.5, 0.45],
  body(t, y, variant, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    const back: Rgb = variant ? [0.78, 0.16, 0.5] : [1, 0.47, 0.1];
    const belly: Rgb = variant ? [0.92, 0.45, 0.7] : [1, 0.76, 0.58];
    let c = mixc(belly, back, smooth(-0.7, 0.6, rel));
    // each scale with a golden centre (the female) or a yellow fleck (the male)
    const sx = t / 0.034;
    const sy = y / 0.0245;
    const fleck = (1 - smooth(0.12, 0.3, Math.hypot(sx - Math.floor(sx) - 0.45, sy - Math.floor(sy) - 0.5))) * smooth(-0.6, 0.1, rel) * smooth(0.18, 0.3, t);
    c = mixc(c, variant ? [0.98, 0.55, 0.45] : [1, 0.82, 0.2], fleck * 0.45);
    // the violet line from the eye down to the pectoral base, edged with a darker line
    const dl = segDist(t, y, 0.15, 0.012, 0.29, -0.035);
    const line = 1 - smooth(0.006, 0.011, dl);
    c = mixc(c, variant ? [0.62, 0.48, 1] : [0.72, 0.5, 0.98], line * 0.95);
    // the snout and the top of the head a little paler
    c = mixc(c, variant ? [0.95, 0.55, 0.75] : [1, 0.7, 0.35], (1 - smooth(0.02, 0.1, t)) * 0.4);
    return [c[0], c[1], c[2], 0.12];
  },
  fin(tile, u, v, variant) {
    const male = variant === 1;
    let c: [number, number, number];
    let mask = 1;
    if (tile === 0) {
      c = male ? mixc([0.75, 0.12, 0.45], [0.95, 0.5, 0.7], v) : mixc([1, 0.5, 0.12], [1, 0.82, 0.3], v);
      mask = finMask(u, v, 10, 0.5, ragged, 0.3);
      // the filament spine of the male is orange-red
      if (male && Math.abs(u - 0.125) < 0.03) c = [0.95, 0.3, 0.2];
    } else if (tile === 1) {
      c = male ? mixc([0.8, 0.2, 0.55], [0.7, 0.6, 1], v * v) : mixc([1, 0.55, 0.3], [0.85, 0.55, 0.9], v * v);
      mask = finMask(u, v, 3, 0.22, ragged);
    } else if (tile === 2) {
      // the lobes are the colour of the body, the middle paler; the male's lobe tips are lilac
      const lobe = smooth(0.25, 0.45, Math.abs(u - 0.5));
      c = male ? mixc([0.8, 0.2, 0.55], [0.85, 0.55, 0.95], lobe * v) : mixc([1, 0.55, 0.15], [1, 0.4, 0.1], lobe);
      c = mixc(c, [1, 0.9, 0.6], (1 - lobe) * v * 0.5);
    } else if (tile === 3) {
      c = male ? mixc([0.85, 0.28, 0.55], [0.92, 0.45, 0.66], v) : mixc([1, 0.6, 0.25], [1, 0.72, 0.4], v);
      // the male's red-purple blotch, near the upper middle of the fin
      if (male) c = mixc(c, [0.85, 0.12, 0.2], 1 - smooth(0.12, 0.22, Math.hypot(u - 0.65, (v - 0.4) * 0.7)));
    } else {
      c = male ? [0.85, 0.3, 0.55] : [1, 0.7, 0.25];
    }
    const ray = finRayLine(ANTHIAS_SHAPE, tile, u);
    c = shade(c, 1 - 0.18 * ray);
    // the membrane near the margin thins and pales
    c = mixc(c, [1, 0.95, 0.85], smooth(0.75, 1, v) * 0.25);
    return [c[0], c[1], c[2], mask * (tile === 3 ? 0.95 : 1)];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Blue-green chromis, Chromis viridis: a small damselfish of pale apple-green and blue, glinting, that hovers in a
// cloud over a branching coral and drops into it.
const CHROMIS_SHAPE: FishShape = {
  top: [[0, 0.04], [0.06, 0.1], [0.15, 0.17], [0.3, 0.225], [0.45, 0.232], [0.62, 0.2], [0.8, 0.12], [0.93, 0.075], [1, 0.07]],
  bottom: [[0, 0.03], [0.08, 0.09], [0.2, 0.16], [0.38, 0.2], [0.55, 0.19], [0.7, 0.14], [0.85, 0.085], [1, 0.065]],
  width: [[0, 0.02], [0.1, 0.06], [0.3, 0.084], [0.5, 0.078], [0.75, 0.05], [1, 0.02]],
  mouthY: 0.03,
  nose: 0.08,
  section: 1.05,
  eye: { t: 0.13, y: 0.046, r: 0.056 },
  dorsal: { t0: 0.28, t1: 0.84, h: [[0, 0.06], [0.08, 0.14], [0.45, 0.13], [0.6, 0.15], [0.8, 0.18], [0.95, 0.12], [1, 0.03]], rake: 0.35, spines: 12, spineEnd: 0.55, rays: 11 },
  anal: { t0: 0.58, t1: 0.85, h: [[0, 0.06], [0.25, 0.15], [0.7, 0.17], [1, 0.03]], rake: 0.45, spines: 2, spineEnd: 0.15, rays: 10 },
  caudal: { shape: "forked", mid: 0.15, lobe: 0.42, spread: 0.5, rays: 15 },
  pectoral: { t: 0.3, y: -0.02, base: 0.08, len: 0.3, shape: "pointed", rest: 0.35, tilt: 0.2, fan: 0.9, rays: 17 },
  pelvic: { t: 0.33, y: 0, base: 0.03, len: 0.2, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  gill: 0.27,
};
const CHROMIS_PAINT: Painter = {
  scale: 0.045,
  scaleShow: 0.4,
  iris: [0.55, 0.75, 0.7],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    // apple green, a little bluer over the back, pale on the belly; the iridescence is a sheen, not a mirror
    let c = mixc([0.7, 0.9, 0.7], [0.36, 0.8, 0.5], smooth(-0.8, 0.1, rel));
    c = mixc(c, [0.26, 0.64, 0.58], smooth(0.25, 0.95, rel) * 0.6);
    c = mixc(c, [0.42, 0.78, 0.78], Math.exp(-(((rel - 0.15) / 0.3) ** 2)) * smooth(0.15, 0.4, t) * 0.25);
    return [c[0], c[1], c[2], 0.22 + 0.18 * smooth(0.2, -0.6, rel)];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = mixc([0.45, 0.8, 0.62], [0.68, 0.88, 0.8], v);
    let mask = 1;
    if (tile === 0) mask = finMask(u, v, 12, 0.55, ragged);
    if (tile === 1) mask = finMask(u, v, 2, 0.15, ragged);
    if (tile === 2) c = mixc(c, [0.45, 0.7, 0.85], smooth(0.3, 0.48, Math.abs(u - 0.5)) * 0.5);
    c = shade(c, 1 - 0.15 * finRayLine(CHROMIS_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Suez fusilier, Caesio suevica (Red Sea): a slender blue plankton-picker of the open water off the reef; the back
// deep blue, the belly white, the tips of the deeply forked tail black.
const FUSILIER_SHAPE: FishShape = {
  top: [[0, 0.03], [0.05, 0.068], [0.15, 0.115], [0.3, 0.145], [0.45, 0.15], [0.62, 0.128], [0.8, 0.085], [0.93, 0.05], [1, 0.045]],
  bottom: [[0, 0.02], [0.06, 0.06], [0.2, 0.115], [0.38, 0.145], [0.55, 0.135], [0.72, 0.098], [0.88, 0.055], [1, 0.043]],
  width: [[0, 0.025], [0.1, 0.064], [0.3, 0.088], [0.5, 0.083], [0.75, 0.05], [1, 0.02]],
  mouthY: 0.004,
  nose: 0.07,
  section: 0.95,
  eye: { t: 0.098, y: 0.026, r: 0.043 },
  dorsal: { t0: 0.3, t1: 0.82, h: [[0, 0.04], [0.1, 0.075], [0.5, 0.058], [0.7, 0.062], [0.95, 0.05], [1, 0.02]], rake: 0.5, spines: 10, spineEnd: 0.55, rays: 15 },
  anal: { t0: 0.62, t1: 0.84, h: [[0, 0.04], [0.3, 0.07], [1, 0.02]], rake: 0.55, spines: 3, spineEnd: 0.2, rays: 11 },
  caudal: { shape: "forked", mid: 0.11, lobe: 0.46, spread: 0.62, rays: 17 },
  pectoral: { t: 0.27, y: -0.015, base: 0.055, len: 0.22, shape: "pointed", rest: 0.25, tilt: 0.3, fan: 0.7, rays: 20 },
  pelvic: { t: 0.3, y: 0, base: 0.025, len: 0.13, shape: "pointed", rest: 0.4, tilt: 0, fan: 0.5, rays: 6 },
  gill: 0.23,
};
const FUSILIER_PAINT: Painter = {
  scale: 0.022,
  scaleShow: 0.6,
  iris: [0.75, 0.8, 0.85],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c = mixc([0.92, 0.94, 0.97], [0.3, 0.55, 0.92], smooth(-0.45, -0.05, rel));
    c = mixc(c, [0.12, 0.3, 0.75], smooth(0.2, 0.9, rel));
    // the dark spot in the pectoral's armpit
    c = mixc(c, [0.05, 0.06, 0.12], 1 - smooth(0.008, 0.016, Math.hypot(t - 0.277, (y + 0.005) * 1.2)));
    return [c[0], c[1], c[2], 0.25 + 0.6 * smooth(0.0, -0.6, rel)];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = mixc([0.45, 0.6, 0.85], [0.7, 0.8, 0.92], v);
    let mask = 1;
    if (tile === 0) mask = finMask(u, v, 10, 0.55, ragged, 0.2);
    if (tile === 1) { c = mixc([0.85, 0.88, 0.95], [0.9, 0.92, 0.97], v); mask = finMask(u, v, 3, 0.2, ragged, 0.2); }
    if (tile === 2) {
      const lobe = smooth(0.28, 0.42, Math.abs(u - 0.5));
      c = mixc([0.42, 0.58, 0.88], [0.05, 0.05, 0.08], lobe * smooth(0.55, 0.75, v));
    }
    if (tile === 3 || tile === 4) c = [0.85, 0.88, 0.95];
    c = shade(c, 1 - 0.12 * finRayLine(FUSILIER_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Indo-Pacific sergeant, Abudefduf vaigiensis: a deep, silvery damselfish with five black bars and a yellow back.
const SERGEANT_SHAPE: FishShape = {
  top: [[0, 0.05], [0.05, 0.11], [0.15, 0.2], [0.3, 0.275], [0.45, 0.29], [0.62, 0.258], [0.8, 0.15], [0.93, 0.085], [1, 0.08]],
  bottom: [[0, 0.03], [0.08, 0.11], [0.2, 0.2], [0.38, 0.248], [0.55, 0.238], [0.7, 0.178], [0.85, 0.1], [1, 0.075]],
  width: [[0, 0.025], [0.1, 0.06], [0.3, 0.09], [0.5, 0.084], [0.75, 0.05], [1, 0.02]],
  mouthY: 0.05,
  nose: 0.07,
  section: 1.05,
  eye: { t: 0.13, y: 0.076, r: 0.05 },
  dorsal: { t0: 0.3, t1: 0.86, h: [[0, 0.07], [0.08, 0.14], [0.5, 0.12], [0.62, 0.15], [0.82, 0.2], [0.95, 0.13], [1, 0.03]], rake: 0.3, spines: 13, spineEnd: 0.6, rays: 13 },
  anal: { t0: 0.6, t1: 0.86, h: [[0, 0.07], [0.25, 0.18], [0.7, 0.2], [1, 0.03]], rake: 0.4, spines: 2, spineEnd: 0.15, rays: 12 },
  caudal: { shape: "forked", mid: 0.17, lobe: 0.38, spread: 0.55, rays: 15 },
  pectoral: { t: 0.31, y: 0, base: 0.1, len: 0.3, shape: "pointed", rest: 0.35, tilt: 0.2, fan: 0.85, rays: 18 },
  pelvic: { t: 0.34, y: 0, base: 0.035, len: 0.22, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  gill: 0.27,
};
const SERGEANT_BARS = [0.31, 0.46, 0.61, 0.75, 0.9];
const sergeantBar = (t: number, y: number, o: Outline): number => {
  let k = 0;
  for (const b of SERGEANT_BARS) {
    // the bars lean forward a little at the top and narrow toward the belly
    const at = b - 0.02 * (y / o.H);
    const w = 0.032 * (0.75 + 0.25 * smooth(-o.H, o.H, y));
    k = Math.max(k, 1 - smooth(w * 0.75, w, Math.abs(t - at)));
  }
  return k * (1 - smooth(-0.55, -0.85, y / o.H) * 0) * smooth(-0.95, -0.6, y / o.H);
};
const SERGEANT_PAINT: Painter = {
  scale: 0.036,
  scaleShow: 0.8,
  iris: [0.75, 0.7, 0.45],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c = mixc([0.9, 0.92, 0.9], [0.75, 0.8, 0.78], smooth(-0.3, 0.3, rel));
    c = mixc(c, [1, 0.86, 0.3], smooth(0.25, 0.85, rel) * smooth(0.2, 0.45, t) * 0.85);
    c = mixc(c, [0.55, 0.6, 0.62], (1 - smooth(0.1, 0.25, t)) * 0.5);
    c = mixc(c, [0.06, 0.07, 0.1], sergeantBar(t, y, o) * 0.92);
    return [c[0], c[1], c[2], 0.5 * (1 - sergeantBar(t, y, o))];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = mixc([0.72, 0.74, 0.7], [0.88, 0.88, 0.82], v);
    let mask = 1;
    if (tile === 0) {
      mask = finMask(u, v, 13, 0.6, ragged);
      // the bars run up into the dorsal
      for (const [a, b] of [[0.0, 0.08], [0.26, 0.36], [0.55, 0.64]] as const) if (u > a && u < b) c = mixc(c, [0.15, 0.15, 0.18], 0.75 * (1 - v * 0.5));
      c = mixc(c, [0.95, 0.85, 0.35], smooth(0.5, 1, u) * 0.3);
    }
    if (tile === 1) { mask = finMask(u, v, 2, 0.15, ragged); c = mixc(c, [0.3, 0.32, 0.35], 0.4); }
    if (tile === 2) c = mixc([0.78, 0.78, 0.68], [0.9, 0.88, 0.75], v);
    if (tile === 3) c = [0.88, 0.88, 0.82];
    c = shade(c, 1 - 0.14 * finRayLine(SERGEANT_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Bluecheek butterflyfish, Chaetodon semilarvatus (Red Sea): a disc of bright yellow with fine orange vertical lines
// and a blue-grey patch over the cheek; always seen in pairs, picking at the reef.
const BUTTERFLY_SHAPE: FishShape = {
  top: [[0, 0.03], [0.04, 0.055], [0.1, 0.15], [0.2, 0.29], [0.32, 0.385], [0.45, 0.405], [0.6, 0.37], [0.75, 0.27], [0.88, 0.15], [0.96, 0.1], [1, 0.095]],
  bottom: [[0, 0.025], [0.06, 0.07], [0.15, 0.2], [0.3, 0.32], [0.45, 0.36], [0.6, 0.34], [0.75, 0.25], [0.88, 0.15], [1, 0.09]],
  width: [[0, 0.015], [0.1, 0.04], [0.3, 0.068], [0.5, 0.062], [0.75, 0.04], [1, 0.02]],
  mouthY: 0.02,
  nose: 0.1,
  section: 1.15,
  eye: { t: 0.17, y: 0.09, r: 0.046 },
  dorsal: { t0: 0.28, t1: 0.95, h: [[0, 0.04], [0.1, 0.1], [0.3, 0.13], [0.5, 0.15], [0.7, 0.2], [0.85, 0.18], [1, 0.04]], rake: 0.2, spines: 11, spineEnd: 0.55, rays: 24 },
  anal: { t0: 0.55, t1: 0.95, h: [[0, 0.05], [0.3, 0.17], [0.7, 0.2], [1, 0.04]], rake: 0.25, spines: 3, spineEnd: 0.2, rays: 19 },
  caudal: { shape: "truncate", mid: 0.22, lobe: 0.24, spread: 0.32, rays: 16 },
  pectoral: { t: 0.33, y: -0.05, base: 0.09, len: 0.25, shape: "rounded", rest: 0.3, tilt: 0.3, fan: 0.8, rays: 15 },
  pelvic: { t: 0.36, y: 0, base: 0.035, len: 0.2, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  gill: 0.27,
};
const BUTTERFLY_PAINT: Painter = {
  scale: 0.03,
  scaleShow: 0.7,
  iris: [0.3, 0.35, 0.5],
  lips: [0.45, 0.4, 0.4],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c = mixc([1, 0.88, 0.35], [1, 0.8, 0.08], smooth(-0.9, 0.3, rel));
    // thin orange-red lines, upright, bowed a little backward at the middle
    // (they are not ruled: each wanders a little, some are fainter or finer, and they fade out toward the belly)
    const tl = t + 0.025 * (1 - (y / o.H) ** 2) + (barWobble(t * 9, y * 14) - 0.5) * 0.012;
    const k = (tl - 0.3) / 0.058;
    if (k > -0.4 && t < 0.97) {
      const line = Math.round(k);
      const f = Math.abs(k - line);
      const width = 0.05 + 0.05 * hash1(line + 3.1);
      const strength = (0.55 + 0.4 * hash1(line + 7.7)) * (1 - smooth(-0.2, -0.85, y / o.H) * 0.7);
      c = mixc(c, [0.92, 0.45, 0.1], (1 - smooth(width, width + 0.06, f)) * strength * smooth(0.24, 0.32, tl));
    }
    // the blue-grey cheek patch: from the eye down across the gill cover to the throat
    const inPatch = t > 0.12 && t < 0.28 && y < 0.15 && y > -0.2;
    if (inPatch) {
      const edgeBack = 0.27 + 0.02 * (y / o.H);
      const top = 0.15 - (t - 0.12) * 0.25;
      const dIn = Math.min(edgeBack - t, top - y, t - 0.12 + Math.max(0, -y) * 0.3, y + 0.2);
      const a = smooth(0, 0.012, dIn);
      c = mixc(c, [0.4, 0.5, 0.66], a);
      c = mixc(c, [0.22, 0.28, 0.42], a * (1 - smooth(0.004, 0.016, dIn)) * 0.6);
    }
    // the snout pale
    c = mixc(c, [0.95, 0.88, 0.7], (1 - smooth(0.02, 0.1, t)) * 0.6);
    return [c[0], c[1], c[2], 0.05];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = [1, 0.8, 0.1];
    let mask = 1;
    if (tile === 0 || tile === 1) {
      mask = tile === 0 ? finMask(u, v, 11, 0.55, ragged, 0.25) : finMask(u, v, 3, 0.2, ragged, 0.25);
      // a fine dark line just inside a clear margin
      c = mixc(c, [0.25, 0.18, 0.08], (1 - smooth(0.015, 0.035, Math.abs(v - 0.86))) * 0.8);
      c = mixc(c, [0.95, 0.93, 0.85], smooth(0.9, 0.96, v));
    }
    if (tile === 2) {
      c = mixc([1, 0.8, 0.1], [0.95, 0.55, 0.1], smooth(0.55, 0.7, v));
      c = mixc(c, [0.92, 0.94, 0.9], smooth(0.85, 0.95, v));
    }
    if (tile === 3) c = [0.95, 0.88, 0.55];
    c = shade(c, 1 - 0.14 * finRayLine(BUTTERFLY_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Sohal surgeonfish, Acanthurus sohal (Red Sea and Arabian Gulf): pale grey, closely lined with dark stripes that
// run level along the upper body and the head, dark fins edged electric blue, an orange mark round the blade at the
// base of its lunate tail, whose lobes run out into points.
//
// Meant to follow the species as it is described, as the builder recalls it (J. E. Randall's account of the
// surgeonfishes of the Red Sea; FishBase's summary of the counts): nine dorsal spines and thirty or thirty-one soft
// rays, three anal spines and twenty-eight or twenty-nine soft rays; a deep, thin, oval body whose depth is about
// half its standard length; a steep convex forehead over a small mouth set low; a single fixed blade in a groove on
// each side of the tail's base. Written from memory on 9 December 2026: FishBase would not serve its page to this
// session (a check that the reader is not a robot stood in the way, and was left alone), so no count here was read
// against a source that day, and each is to be checked before anything public rests on it. The outline's own
// proportions are the builder's estimate, measured from no specimen.
const SOHAL_SHAPE: FishShape = {
  top: [[0, 0.0], [0.03, 0.075], [0.08, 0.155], [0.15, 0.218], [0.24, 0.256], [0.36, 0.27], [0.5, 0.258], [0.68, 0.2], [0.85, 0.1], [0.95, 0.06], [1, 0.055]],
  bottom: [[0, 0.06], [0.05, 0.088], [0.12, 0.135], [0.22, 0.198], [0.34, 0.232], [0.48, 0.238], [0.65, 0.2], [0.82, 0.11], [0.95, 0.06], [1, 0.05]],
  width: [[0, 0.018], [0.06, 0.04], [0.16, 0.062], [0.3, 0.07], [0.55, 0.062], [0.8, 0.036], [0.95, 0.02], [1, 0.018]],
  mouthY: -0.045,
  nose: 0.07,
  section: 1.12,
  eye: { t: 0.175, y: 0.108, r: 0.029 },
  dorsal: { t0: 0.22, t1: 0.92, h: [[0, 0.035], [0.1, 0.085], [0.5, 0.1], [0.85, 0.11], [0.96, 0.07], [1, 0.02]], rake: 0.25, spines: 9, spineEnd: 0.35, rays: 30 },
  anal: { t0: 0.42, t1: 0.9, h: [[0, 0.035], [0.15, 0.095], [0.8, 0.11], [0.95, 0.07], [1, 0.02]], rake: 0.3, spines: 3, spineEnd: 0.12, rays: 28 },
  caudal: { shape: "lunate", mid: 0.12, lobe: 0.32, spread: 0.72, rays: 16 },
  pectoral: { t: 0.285, y: -0.04, base: 0.08, len: 0.25, shape: "pointed", rest: 0.22, tilt: 0.45, fan: 0.8, rays: 16 },
  pelvic: { t: 0.3, y: 0, base: 0.03, len: 0.15, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  gill: 0.265,
  lips: { t: 0.04, out: 0.005, thick: 0.013 },
};
const SOHAL_PAINT: Painter = {
  scale: 0.012,
  scaleShow: 0.2,
  iris: [0.2, 0.25, 0.35],
  lips: [0.2, 0.22, 0.3],
  lipWidth: 0.005,
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    // pale grey, lighter below; the chest and the lower head are nearly white
    let c = mixc([0.87, 0.88, 0.88], [0.6, 0.63, 0.69], smooth(-0.5, 0.7, rel));
    // close dark stripes run level along the upper two-thirds of the body and over the head, a little wavy, each
    // of its own length; they fade at the belly and stop short of the tail's base
    const wave = 0.0016 * Math.sin(t * 21) + 0.0022 * Math.sin(t * 8 + 1.7);
    const ky = (y + wave) / 0.0195;
    const row = Math.round(ky);
    const f = Math.abs(ky - row);
    const ends = smooth(0.03 + 0.03 * hash1(row * 3.1), 0.09 + 0.03 * hash1(row * 3.1), t) * (1 - smooth(0.86 + 0.06 * hash1(row * 7.7), 0.95, t));
    const stripe = (1 - smooth(0.1, 0.2, f)) * smooth(-0.45, -0.2, rel) * ends;
    c = mixc(c, [0.14, 0.16, 0.23], stripe * 0.78);
    // the orange round the caudal spine, ringed dark, and the pale blade lying in it
    const sp = Math.hypot((t - 0.905) / 0.045, (y - 0.012) / 0.016);
    c = mixc(c, [0.08, 0.08, 0.12], 1 - smooth(1, 1.3, sp));
    c = mixc(c, [1, 0.55, 0.08], 1 - smooth(0.75, 1, sp));
    c = mixc(c, [0.93, 0.9, 0.8], 1 - smooth(0.6, 1, Math.hypot((t - 0.9) / 0.03, (y - 0.012) / 0.0035)));
    // orange under the pectoral base, and the darker crown of the head
    c = mixc(c, [1, 0.6, 0.15], 1 - smooth(0.012, 0.03, Math.hypot(t - 0.3, (y + 0.085) * 0.8)));
    c = mixc(c, [0.25, 0.28, 0.36], (1 - smooth(0.1, 0.2, t)) * smooth(-0.2, 0.5, rel) * 0.35);
    return [c[0], c[1], c[2], 0.03];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = [0.08, 0.09, 0.14];
    let mask = 1;
    const blue: Rgb = [0.15, 0.55, 1];
    if (tile === 0 || tile === 1) {
      mask = tile === 0 ? finMask(u, v, 9, 0.35, ragged, 0.2) : finMask(u, v, 3, 0.12, ragged, 0.2);
      c = mixc(c, blue, smooth(0.82, 0.9, v));
    }
    if (tile === 2) c = mixc(c, blue, smooth(0.85, 0.93, v) + (1 - smooth(0.04, 0.08, Math.abs(Math.abs(u - 0.5) - 0.47))) * 0.7);
    if (tile === 3) c = mixc([0.12, 0.13, 0.18], [0.95, 0.6, 0.2], (1 - smooth(0.1, 0.3, v)) * 0.6);
    if (tile === 4) c = mixc(c, blue, smooth(0.6, 0.85, v));
    c = shade(c, 1 + 0.25 * finRayLine(SOHAL_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Rusty parrotfish, Scarus ferrugineus, terminal male (Red Sea): green-blue, each large scale edged salmon, the beak
// fused into blue-green plates, the cheek washed orange, a crescent tail with longer outer rays.
const PARROT_SHAPE: FishShape = {
  top: [[0, 0.06], [0.04, 0.11], [0.12, 0.178], [0.25, 0.2], [0.4, 0.2], [0.6, 0.18], [0.8, 0.12], [0.93, 0.08], [1, 0.075]],
  bottom: [[0, 0.04], [0.06, 0.1], [0.18, 0.158], [0.35, 0.18], [0.55, 0.168], [0.75, 0.12], [0.9, 0.08], [1, 0.072]],
  width: [[0, 0.04], [0.1, 0.08], [0.3, 0.112], [0.55, 0.102], [0.8, 0.06], [1, 0.025]],
  mouthY: -0.012,
  nose: 0.06,
  section: 0.95,
  eye: { t: 0.12, y: 0.07, r: 0.032 },
  dorsal: { t0: 0.3, t1: 0.86, h: [[0, 0.05], [0.1, 0.08], [0.9, 0.085], [1, 0.03]], rake: 0.3, spines: 9, spineEnd: 0.45, rays: 10 },
  anal: { t0: 0.64, t1: 0.87, h: [[0, 0.05], [0.2, 0.085], [1, 0.03]], rake: 0.35, spines: 3, spineEnd: 0.2, rays: 9 },
  caudal: { shape: "lunate", mid: 0.2, lobe: 0.36, spread: 0.6, rays: 13 },
  pectoral: { t: 0.27, y: -0.01, base: 0.09, len: 0.21, shape: "pointed", rest: 0.5, tilt: 0.35, fan: 0.8, rays: 15 },
  pelvic: { t: 0.3, y: 0, base: 0.035, len: 0.14, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  gill: 0.25,
};
const PARROT_PAINT: Painter = {
  scale: 0.072,
  scaleShow: 0.6,
  iris: [0.85, 0.5, 0.3],
  lips: [0.35, 0.7, 0.65],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c = mixc([0.4, 0.74, 0.58], [0.12, 0.5, 0.42], smooth(-0.6, 0.6, rel));
    // the salmon edge of every scale (the scales are large: about two dozen along the side)
    const { sx, sy, row: ri } = scaleCellOf(t, y, 0.072);
    // the edge is a crescent along the free (rear) margin of each scale, not a ring
    const fx = sx - Math.floor(sx) - 0.42;
    const fy = (sy - ri - 0.5) * 1.1;
    const dd = Math.hypot(fx, fy);
    const edge = smooth(0.34, 0.42, dd) * (1 - smooth(0.5, 0.6, dd)) * smooth(-0.05, 0.2, fx);
    if (t > 0.25) c = mixc(c, [0.93, 0.56, 0.5], edge * 0.65 * smooth(0.25, 0.32, t));
    // the head: orange cheek with green bands from the mouth back toward the eye
    if (t < 0.3) {
      const head = 1 - smooth(0.22, 0.3, t);
      c = mixc(c, [0.95, 0.58, 0.42], head * smooth(0.3, -0.4, rel) * 0.8);
      const band1 = 1 - smooth(0.006, 0.012, segDist(t, y, 0.03, 0.0, 0.1, 0.05));
      const band2 = 1 - smooth(0.006, 0.012, segDist(t, y, 0.035, -0.03, 0.16, -0.06));
      c = mixc(c, [0.2, 0.65, 0.55], Math.max(band1, band2) * 0.9);
    }
    // the beak: two fused plates of teeth, pale blue-green, parted by the dark line of the mouth, each plate finely
    // scalloped where its teeth sit; the lips behind it turquoise
    const beak = 1 - smooth(0.03, 0.042, t + Math.abs(y - o.c(t)) * 0.25);
    c = mixc(c, [0.62, 0.86, 0.82], beak * 0.95);
    const gape = Math.abs(y - (-0.012 + t * 0.05));
    c = mixc(c, [0.05, 0.12, 0.12], beak * (1 - smooth(0.0025, 0.005, gape)));
    const teeth = Math.abs(Math.sin(t * 380)) * (1 - smooth(0.004, 0.012, gape));
    c = mixc(c, [0.4, 0.62, 0.6], beak * teeth * 0.5);
    c = mixc(c, [0.12, 0.62, 0.62], (smooth(0.03, 0.04, t) - smooth(0.05, 0.065, t)) * (1 - smooth(0.02, 0.05, Math.abs(y - o.c(t)))) * 0.8);
    return [c[0], c[1], c[2], 0.04];
  },
  fin(tile, u, v) {
    let c: [number, number, number];
    let mask = 1;
    if (tile === 0 || tile === 1) {
      c = mixc([0.95, 0.5, 0.52], [0.12, 0.7, 0.72], smooth(0.62, 0.8, v));
      c = mixc(c, [0.12, 0.7, 0.72], 1 - smooth(0.04, 0.12, v));
      mask = tile === 0 ? finMask(u, v, 9, 0.45, ragged, 0.15) : finMask(u, v, 3, 0.2, ragged, 0.15);
    } else if (tile === 2) {
      c = mixc([0.15, 0.55, 0.5], [0.92, 0.55, 0.4], (1 - smooth(0.05, 0.12, 0.5 - Math.abs(u - 0.5))) * smooth(0.2, 0.5, v));
      c = mixc(c, [0.92, 0.55, 0.4], smooth(0.12, 0.3, v) * (1 - smooth(0.35, 0.55, v)) * 0.6);
    } else if (tile === 3) c = mixc([0.2, 0.55, 0.55], [0.95, 0.6, 0.45], smooth(0.75, 0.95, u) * 0.8);
    else c = [0.4, 0.7, 0.65];
    c = shade(c, 1 - 0.14 * finRayLine(PARROT_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Humphead (Napoleon) wrasse, Cheilinus undulatus: the great wrasse of the reef, two metres at most, the forehead
// grown into a hump, thick lips, the head scribbled with fine wavy lines and two dark lines running back from the
// eye, every scale of the body marked with a dark upright bar. It rows with its pectorals and cruises slowly.
const NAPOLEON_SHAPE: FishShape = {
  // the forehead rises steeply from the lips into the hump, highest above and behind the eye, then the back runs
  // long and level to a deep tail stalk; the belly is full
  top: [[0, 0.045], [0.03, 0.09], [0.06, 0.16], [0.1, 0.245], [0.145, 0.3], [0.19, 0.318], [0.25, 0.305], [0.36, 0.272], [0.55, 0.232], [0.74, 0.17], [0.88, 0.112], [1, 0.096]],
  bottom: [[0, 0.03], [0.04, 0.075], [0.1, 0.14], [0.2, 0.19], [0.34, 0.218], [0.52, 0.212], [0.7, 0.162], [0.86, 0.108], [1, 0.09]],
  width: [[0, 0.05], [0.08, 0.085], [0.22, 0.118], [0.45, 0.118], [0.7, 0.085], [0.88, 0.055], [1, 0.035]],
  mouthY: -0.004,
  nose: 0.05,
  section: 0.9,
  eye: { t: 0.135, y: 0.112, r: 0.021 },
  dorsal: { t0: 0.3, t1: 0.88, h: [[0, 0.05], [0.1, 0.075], [0.55, 0.075], [0.8, 0.13], [0.93, 0.12], [1, 0.03]], rake: 0.3, spines: 9, spineEnd: 0.5, rays: 10 },
  anal: { t0: 0.66, t1: 0.89, h: [[0, 0.05], [0.3, 0.12], [0.8, 0.13], [1, 0.03]], rake: 0.35, spines: 3, spineEnd: 0.2, rays: 8 },
  caudal: { shape: "rounded", mid: 0.26, lobe: 0.24, spread: 0.7, rays: 14 },
  pectoral: { t: 0.3, y: -0.03, base: 0.11, len: 0.21, shape: "rounded", rest: 0.55, tilt: 0.3, fan: 0.95, rays: 13 },
  pelvic: { t: 0.33, y: 0, base: 0.035, len: 0.13, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  gill: 0.27,
  lips: { t: 0.085, out: 0.034, thick: 0.03 },
};
const wavy = noise2(91);
const maze = fbm(93);
const NAPOLEON_PAINT: Painter = {
  scale: 0.048,
  scaleShow: 0.9,
  iris: [0.9, 0.62, 0.22],
  lips: [0.72, 0.7, 0.48],
  lipWidth: 0.02,
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    // olive-green over the back, blue-green on the flank, paler below
    let c = mixc([0.68, 0.78, 0.62], [0.42, 0.6, 0.48], smooth(-0.7, 0.75, rel));
    c = mixc(c, [0.36, 0.56, 0.54], smooth(-0.2, 0.3, rel) * (1 - smooth(0.4, 0.9, rel)) * 0.35);
    // each scale of the body marked with a dark upright bar, the bars lining up into faint vertical rows
    const { sx, sy, row } = scaleCellOf(t, y, 0.048);
    const fx = sx - Math.floor(sx);
    const fy = sy - row - 0.5;
    const bar = (1 - smooth(0.04, 0.09, Math.abs(fx - 0.6))) * (1 - smooth(0.3, 0.46, Math.abs(fy)));
    if (t > 0.26) c = mixc(c, [0.12, 0.24, 0.2], bar * 0.6 * smooth(0.26, 0.34, t));
    // the head: a maze of fine wavy orange-yellow lines on green-blue, and two dark lines back from the eye
    const head = 1 - smooth(0.25, 0.33, t);
    if (head > 0) {
      c = mixc(c, [0.25, 0.5, 0.52], head * 0.55);
      const w = maze(t * 22, y * 22, 4) * 7;
      const line = 1 - smooth(0.07, 0.17, Math.abs(w - Math.round(w)));
      c = mixc(c, [0.9, 0.66, 0.3], line * head * 0.75);
      const l1 = 1 - smooth(0.003, 0.007, segDist(t, y, 0.15, 0.115, 0.27, 0.13));
      const l2 = 1 - smooth(0.003, 0.007, segDist(t, y, 0.15, 0.1, 0.26, 0.072));
      c = mixc(c, [0.06, 0.08, 0.08], Math.max(l1, l2) * 0.85);
    }
    return [c[0], c[1], c[2], 0.04];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = mixc([0.22, 0.4, 0.33], [0.38, 0.54, 0.46], v);
    let mask = 1;
    if (tile === 0 || tile === 1) {
      mask = tile === 0 ? finMask(u, v, 9, 0.5, ragged, 0.15) : finMask(u, v, 3, 0.2, ragged, 0.15);
      const w = maze(u * 14, v * 4, 3) * 6;
      c = mixc(c, [0.85, 0.62, 0.3], (1 - smooth(0.08, 0.18, Math.abs(w - Math.round(w)))) * 0.55);
    }
    if (tile === 2) {
      const w = maze(u * 10, v * 4 + 9, 3) * 6;
      c = mixc(c, [0.85, 0.62, 0.3], (1 - smooth(0.08, 0.18, Math.abs(w - Math.round(w)))) * 0.45);
      c = mixc(c, [0.75, 0.72, 0.45], smooth(0.85, 0.95, v) * 0.6);
    }
    if (tile === 3) c = mixc([0.32, 0.48, 0.4], [0.72, 0.68, 0.38], smooth(0.6, 1, v) * 0.6);
    c = shade(c, 1 - 0.2 * finRayLine(NAPOLEON_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Bluestripe snapper, Lutjanus kasmira: bright yellow with four pale blue stripes edged dark, the belly white. By
// day it does not feed: it hangs in a close shoal in the shelter of a coral head or an overhang, hardly moving.
const SNAPPER_SHAPE: FishShape = {
  top: [[0, 0.03], [0.05, 0.085], [0.15, 0.15], [0.3, 0.195], [0.45, 0.2], [0.62, 0.17], [0.8, 0.105], [0.93, 0.06], [1, 0.055]],
  bottom: [[0, 0.02], [0.06, 0.065], [0.2, 0.13], [0.38, 0.165], [0.55, 0.155], [0.72, 0.11], [0.88, 0.062], [1, 0.052]],
  width: [[0, 0.025], [0.1, 0.065], [0.3, 0.09], [0.5, 0.085], [0.75, 0.05], [1, 0.02]],
  mouthY: 0.0,
  nose: 0.08,
  section: 1.0,
  eye: { t: 0.13, y: 0.06, r: 0.05 },
  dorsal: { t0: 0.3, t1: 0.84, h: [[0, 0.05], [0.08, 0.12], [0.3, 0.125], [0.5, 0.1], [0.62, 0.105], [0.85, 0.11], [1, 0.03]], rake: 0.4, spines: 10, spineEnd: 0.55, rays: 14 },
  anal: { t0: 0.62, t1: 0.84, h: [[0, 0.05], [0.25, 0.12], [0.7, 0.11], [1, 0.03]], rake: 0.5, spines: 3, spineEnd: 0.22, rays: 8 },
  caudal: { shape: "forked", mid: 0.16, lobe: 0.34, spread: 0.5, rays: 17 },
  pectoral: { t: 0.3, y: -0.03, base: 0.07, len: 0.3, shape: "pointed", rest: 0.3, tilt: 0.3, fan: 0.7, rays: 16 },
  pelvic: { t: 0.34, y: 0, base: 0.03, len: 0.2, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  gill: 0.27,
};
/** the four stripes: where each lies on the flank at the gill cover (as a share of the half-height), rising aft */
const SNAPPER_STRIPES = [0.72, 0.4, 0.08, -0.24];
const SNAPPER_PAINT: Painter = {
  scale: 0.028,
  scaleShow: 0.5,
  iris: [0.85, 0.75, 0.4],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c = mixc([0.97, 0.95, 0.9], [1, 0.84, 0.12], smooth(-0.62, -0.3, rel));
    c = mixc(c, [0.9, 0.7, 0.1], smooth(0.5, 1, rel) * 0.5);
    let stripe = 0;
    for (const s of SNAPPER_STRIPES) {
      const at = s + 0.22 * (t - 0.27) + (barWobble(t * 6, s * 9) - 0.5) * 0.03;
      const d = Math.abs(rel - at);
      // pale blue, with a fine dark edge on each side
      c = mixc(c, [0.28, 0.24, 0.3], (1 - smooth(0.05, 0.075, d)) * 0.7 * smooth(0.03, 0.1, t) * (1 - smooth(0.9, 0.99, t)));
      const k = (1 - smooth(0.03, 0.05, d)) * smooth(0.03, 0.1, t) * (1 - smooth(0.9, 0.99, t));
      c = mixc(c, [0.62, 0.82, 0.98], k);
      stripe = Math.max(stripe, k);
    }
    // faint grey lines along the white belly
    c = mixc(c, [0.8, 0.8, 0.78], (1 - smooth(0.02, 0.05, Math.abs(((rel + 1) * 6) % 1 - 0.5))) * smooth(-0.55, -0.7, rel) * 0.35);
    return [c[0], c[1], c[2], 0.35 * (1 - stripe) + 0.4 * smooth(-0.5, -0.8, rel)];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = mixc([1, 0.82, 0.1], [1, 0.9, 0.35], v);
    let mask = 1;
    if (tile === 0) mask = finMask(u, v, 10, 0.55, ragged);
    if (tile === 1) mask = finMask(u, v, 3, 0.22, ragged);
    if (tile === 2) c = mixc(c, [0.25, 0.2, 0.1], smooth(0.88, 0.97, v) * 0.6);
    if (tile === 4) c = [0.98, 0.94, 0.8];
    c = shade(c, 1 - 0.13 * finRayLine(SNAPPER_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Arabian angelfish, Pomacanthus maculosus (Red Sea and the Gulf): a tall disc of deep blue, every scale edged
// darker, with one yellow blotch like a crescent on the middle of each flank; the dorsal and the anal drawn out
// behind into long points. It keeps a range to itself, and it is curious: it comes to look at a diver.
const ANGEL_SHAPE: FishShape = {
  top: [[0, 0.035], [0.04, 0.07], [0.1, 0.17], [0.2, 0.28], [0.32, 0.35], [0.45, 0.365], [0.6, 0.335], [0.75, 0.25], [0.88, 0.14], [0.96, 0.1], [1, 0.095]],
  bottom: [[0, 0.03], [0.06, 0.08], [0.15, 0.2], [0.3, 0.31], [0.45, 0.34], [0.6, 0.32], [0.75, 0.24], [0.88, 0.14], [1, 0.09]],
  width: [[0, 0.02], [0.1, 0.05], [0.3, 0.08], [0.5, 0.074], [0.75, 0.045], [1, 0.02]],
  mouthY: 0.0,
  nose: 0.1,
  section: 1.1,
  eye: { t: 0.16, y: 0.085, r: 0.04 },
  dorsal: { t0: 0.26, t1: 0.95, h: [[0, 0.04], [0.1, 0.09], [0.4, 0.12], [0.62, 0.2], [0.8, 0.34], [0.9, 0.2], [1, 0.04]], rake: 0.75, spines: 12, spineEnd: 0.5, rays: 21 },
  anal: { t0: 0.52, t1: 0.95, h: [[0, 0.05], [0.25, 0.14], [0.6, 0.3], [0.8, 0.2], [1, 0.04]], rake: 0.75, spines: 3, spineEnd: 0.15, rays: 20 },
  caudal: { shape: "truncate", mid: 0.24, lobe: 0.26, spread: 0.34, rays: 17 },
  pectoral: { t: 0.33, y: -0.05, base: 0.09, len: 0.24, shape: "rounded", rest: 0.3, tilt: 0.3, fan: 0.8, rays: 19 },
  pelvic: { t: 0.36, y: 0, base: 0.035, len: 0.22, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  gill: 0.27,
};
const angelBlotch = noise2(91);
const ANGEL_PAINT: Painter = {
  scale: 0.034,
  scaleShow: 1,
  iris: [0.75, 0.6, 0.25],
  lips: [0.5, 0.55, 0.75],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c = mixc([0.2, 0.3, 0.66], [0.13, 0.19, 0.5], smooth(-0.6, 0.8, rel));
    c = mixc(c, [0.3, 0.42, 0.72], (1 - smooth(0.05, 0.22, t)) * 0.6);
    // the blotch: a crescent standing on the flank behind its middle, bowed backward, its edge broken
    const bow = 0.6 + 0.07 * (1 - (rel - 0.1) ** 2 * 2.2);
    const half = 0.055 * Math.max(0, 1 - ((rel - 0.12) / 0.78) ** 2) ** 0.6 + (angelBlotch(t * 30, y * 30) - 0.5) * 0.018;
    const k = 1 - smooth(half - 0.012, half + 0.006, Math.abs(t - bow));
    c = mixc(c, [1, 0.86, 0.22], k * (rel > -0.7 && rel < 0.9 ? 1 : 0));
    // dark dots on the nape and the forehead
    const dot = hash1(Math.floor(t * 46) * 7.1 + Math.floor(y * 46) * 3.3);
    if (t < 0.34 && rel > 0.25 && dot > 0.8) c = shade(c, 0.55);
    return [c[0], c[1], c[2], 0.06];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = mixc([0.15, 0.22, 0.52], [0.24, 0.36, 0.7], v);
    let mask = 1;
    if (tile === 0) mask = finMask(u, v, 12, 0.5, ragged, 0.2);
    if (tile === 1) mask = finMask(u, v, 3, 0.15, ragged, 0.2);
    if (tile === 0 || tile === 1) c = mixc(c, [0.55, 0.7, 0.95], smooth(0.9, 0.97, v) * 0.8);
    // the tail is pale: a clear yellow-grey, finely dotted blue
    if (tile === 2) c = mixc([0.8, 0.82, 0.6], [0.9, 0.9, 0.75], v);
    if (tile === 3) c = [0.3, 0.4, 0.7];
    c = shade(c, 1 - 0.14 * finRayLine(ANGEL_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Bluefin trevally, Caranx melampygus: a hunter of the reef's edge, brassy silver freckled with blue-black, its fins
// electric blue. It goes about in a small pack, cruising and then running, and the small fish take cover from it.
const TREVALLY_SHAPE: FishShape = {
  top: [[0, 0.03], [0.05, 0.095], [0.15, 0.165], [0.3, 0.195], [0.45, 0.19], [0.62, 0.15], [0.8, 0.08], [0.93, 0.036], [1, 0.03]],
  bottom: [[0, 0.02], [0.06, 0.06], [0.2, 0.125], [0.38, 0.155], [0.55, 0.145], [0.72, 0.1], [0.88, 0.046], [1, 0.03]],
  width: [[0, 0.025], [0.1, 0.06], [0.3, 0.08], [0.5, 0.075], [0.75, 0.045], [1, 0.016]],
  mouthY: -0.01,
  nose: 0.07,
  section: 1.0,
  eye: { t: 0.12, y: 0.05, r: 0.04 },
  dorsal: { t0: 0.32, t1: 0.9, h: [[0, 0.03], [0.06, 0.085], [0.25, 0.05], [0.34, 0.045], [0.42, 0.17], [0.55, 0.07], [1, 0.03]], rake: 0.6, spines: 8, spineEnd: 0.32, rays: 22 },
  anal: { t0: 0.56, t1: 0.9, h: [[0, 0.04], [0.12, 0.15], [0.35, 0.06], [1, 0.03]], rake: 0.6, spines: 3, spineEnd: 0.1, rays: 18 },
  caudal: { shape: "forked", mid: 0.08, lobe: 0.4, spread: 0.72, rays: 17 },
  pectoral: { t: 0.29, y: -0.02, base: 0.06, len: 0.36, shape: "falcate", rest: 0.25, tilt: 0.35, fan: 0.5, rays: 20 },
  pelvic: { t: 0.33, y: 0, base: 0.025, len: 0.14, shape: "pointed", rest: 0.4, tilt: 0, fan: 0.5, rays: 6 },
  gill: 0.25,
};
const TREVALLY_PAINT: Painter = {
  scale: 0.012,
  scaleShow: 0.25,
  iris: [0.8, 0.78, 0.6],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c = mixc([0.9, 0.92, 0.93], [0.62, 0.7, 0.66], smooth(-0.4, 0.4, rel));
    c = mixc(c, [0.34, 0.46, 0.52], smooth(0.35, 1, rel));
    // blue-black freckles over the back and the upper flank
    const cell = hash1(Math.floor(t * 70) * 5.3 + Math.floor(y * 70) * 9.7);
    if (rel > -0.1 && cell > 0.86 && t > 0.2) c = mixc(c, [0.08, 0.14, 0.3], 0.75 * smooth(-0.1, 0.3, rel));
    // the scutes: a line of keeled plates along the straight part of the lateral line
    c = mixc(c, [0.55, 0.6, 0.6], (1 - smooth(0.006, 0.014, Math.abs(y - o.c(t)))) * smooth(0.6, 0.7, t) * 0.7);
    return [c[0], c[1], c[2], 0.75 - 0.35 * smooth(0.3, 1, rel)];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = mixc([0.1, 0.36, 0.85], [0.2, 0.55, 0.98], v);
    let mask = 1;
    if (tile === 0) mask = finMask(u, v, 8, 0.32, ragged, 0.3);
    if (tile === 1) mask = finMask(u, v, 3, 0.1, ragged, 0.2);
    if (tile === 3) c = [0.7, 0.78, 0.8];
    if (tile === 4) c = [0.85, 0.88, 0.9];
    c = shade(c, 1 - 0.12 * finRayLine(TREVALLY_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Bluestreak cleaner wrasse, Labroides dimidiatus: a finger of a fish, pale blue and white, with a black stripe that
// starts at the snout and widens to take the whole tail. It keeps a station on the reef and dances there, bobbing
// tail-up, to say what it is; other fishes come to it to be cleaned.
const CLEANER_SHAPE: FishShape = {
  top: [[0, 0.02], [0.06, 0.055], [0.15, 0.09], [0.3, 0.11], [0.5, 0.112], [0.7, 0.095], [0.88, 0.07], [1, 0.062]],
  bottom: [[0, 0.015], [0.06, 0.05], [0.2, 0.09], [0.4, 0.108], [0.6, 0.1], [0.8, 0.078], [1, 0.06]],
  width: [[0, 0.018], [0.1, 0.045], [0.3, 0.06], [0.5, 0.056], [0.75, 0.036], [1, 0.016]],
  mouthY: 0.0,
  nose: 0.07,
  section: 1.0,
  eye: { t: 0.12, y: 0.03, r: 0.034 },
  dorsal: { t0: 0.25, t1: 0.88, h: [[0, 0.04], [0.1, 0.07], [0.9, 0.075], [1, 0.03]], rake: 0.4, spines: 9, spineEnd: 0.4, rays: 11 },
  anal: { t0: 0.55, t1: 0.88, h: [[0, 0.03], [0.15, 0.065], [0.85, 0.065], [1, 0.03]], rake: 0.4, spines: 3, spineEnd: 0.15, rays: 10 },
  caudal: { shape: "truncate", mid: 0.2, lobe: 0.21, spread: 0.3, rays: 13 },
  pectoral: { t: 0.27, y: -0.01, base: 0.05, len: 0.2, shape: "rounded", rest: 0.4, tilt: 0.2, fan: 0.8, rays: 13 },
  pelvic: { t: 0.3, y: 0, base: 0.02, len: 0.12, shape: "pointed", rest: 0.4, tilt: 0, fan: 0.5, rays: 6 },
  gill: 0.24,
};
/** how much of the flank's half-height the black stripe takes at t: a line at the snout, the whole depth at the tail */
const cleanerStripe = (t: number): number => 0.16 + 0.8 * smooth(0.3, 1, t) ** 1.3;
const CLEANER_PAINT: Painter = {
  scale: 0.02,
  scaleShow: 0.2,
  iris: [0.85, 0.6, 0.3],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c = mixc([0.96, 0.97, 0.98], [0.55, 0.78, 0.98], smooth(-0.2, 0.7, rel) * (0.5 + 0.5 * smooth(0.25, 0.7, t)));
    c = mixc(c, [0.98, 0.95, 0.75], (1 - smooth(0.1, 0.3, t)) * smooth(0.1, 0.6, rel) * 0.5);
    const w = cleanerStripe(t);
    const k = 1 - smooth(w * 0.8, w, Math.abs(rel - 0.12));
    c = mixc(c, [0.03, 0.04, 0.07], k);
    return [c[0], c[1], c[2], 0.2 * (1 - k)];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = mixc([0.6, 0.8, 0.97], [0.8, 0.9, 0.98], v);
    let mask = 1;
    if (tile === 0) { mask = finMask(u, v, 9, 0.4, ragged, 0.15); c = mixc(c, [0.05, 0.06, 0.1], (1 - smooth(0.2, 0.45, v)) * smooth(0.3, 0.8, u)); }
    if (tile === 1) mask = finMask(u, v, 3, 0.15, ragged, 0.15);
    // the tail: black down its middle, clear blue above and below
    if (tile === 2) c = mixc([0.03, 0.04, 0.07], [0.6, 0.82, 0.98], smooth(0.3, 0.46, Math.abs(u - 0.5)));
    c = shade(c, 1 - 0.1 * finRayLine(CLEANER_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Fishes of the deeper slope (19 December 2026): the reef's top has its own fishes and the slope below has others.
// Each of these keeps to its depth (life.ts places them by the depth of the bottom).
//
// Red Sea bannerfish, Heniochus intermedius (Red Sea and the Gulf of Aden): a tall white and yellow disc with two
// broad black bands, the fourth spine of the back drawn out into a long white banner. In pairs, lower on the reef
// than the bluecheek butterflyfish, about coral heads from some fifteen metres down.
// Meant to follow the species as it is described, as the builder recalls it; no drawing or photograph is copied.
const BANNER_SHAPE: FishShape = {
  top: [[0, 0.025], [0.05, 0.06], [0.1, 0.13], [0.2, 0.3], [0.32, 0.4], [0.45, 0.42], [0.6, 0.37], [0.75, 0.26], [0.88, 0.14], [0.96, 0.095], [1, 0.09]],
  bottom: [[0, 0.02], [0.07, 0.07], [0.16, 0.2], [0.3, 0.33], [0.45, 0.37], [0.6, 0.34], [0.75, 0.24], [0.88, 0.14], [1, 0.085]],
  width: [[0, 0.015], [0.1, 0.04], [0.3, 0.07], [0.5, 0.064], [0.75, 0.04], [1, 0.02]],
  mouthY: 0.0,
  nose: 0.12,
  section: 1.15,
  eye: { t: 0.18, y: 0.085, r: 0.05 },
  dorsal: { t0: 0.26, t1: 0.95, h: [[0, 0.05], [0.08, 0.2], [0.16, 0.16], [0.4, 0.13], [0.65, 0.19], [0.85, 0.17], [1, 0.04]], rake: 0.25, spines: 11, spineEnd: 0.5, rays: 25 },
  anal: { t0: 0.55, t1: 0.95, h: [[0, 0.05], [0.3, 0.19], [0.7, 0.2], [1, 0.04]], rake: 0.25, spines: 3, spineEnd: 0.2, rays: 18 },
  caudal: { shape: "truncate", mid: 0.21, lobe: 0.24, spread: 0.34, rays: 16 },
  pectoral: { t: 0.33, y: -0.05, base: 0.09, len: 0.26, shape: "rounded", rest: 0.3, tilt: 0.3, fan: 0.8, rays: 16 },
  pelvic: { t: 0.36, y: 0, base: 0.04, len: 0.24, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  filament: { u: 0.085, len: 0.5 },
  gill: 0.27,
};
/** how far inside one of the bannerfish's two black bands a place is (1 well inside, 0 outside) */
function bannerBand(t: number, y: number, H: number): number {
  const lean = y / H;
  const first = 1 - smooth(0.085, 0.105, Math.abs(t - (0.27 + 0.02 * lean)));
  const second = 1 - smooth(0.075, 0.095, Math.abs(t - (0.65 - 0.13 * lean)));
  return Math.max(first, second);
}
const BANNER_PAINT: Painter = {
  scale: 0.03,
  scaleShow: 0.6,
  iris: [0.2, 0.18, 0.16],
  lips: [0.75, 0.72, 0.6],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    // white before, yellow behind and below
    let c = mixc([0.96, 0.96, 0.92], [1, 0.84, 0.16], Math.max(smooth(0.42, 0.85, t), smooth(0.1, -0.9, rel) * smooth(0.3, 0.6, t) * 0.7));
    c = mixc(c, [0.04, 0.04, 0.05], bannerBand(t, y, o.H));
    // the snout grey, and a pale bar between the eyes
    c = mixc(c, [0.72, 0.72, 0.7], (1 - smooth(0.03, 0.12, t)) * 0.8);
    return [c[0], c[1], c[2], 0.08];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = [1, 0.84, 0.16];
    let mask = 1;
    if (tile === 0) {
      mask = finMask(u, v, 11, 0.5, ragged, 0.2);
      // white at the banner's foot, black where the second band runs up into the fin, yellow behind
      c = mixc([0.97, 0.97, 0.94], [1, 0.84, 0.16], smooth(0.3, 0.5, u));
      c = mixc(c, [0.04, 0.04, 0.05], (1 - smooth(0.1, 0.16, Math.abs(u - 0.34))) * (1 - smooth(0.5, 0.9, v)));
    } else if (tile === 1) {
      mask = finMask(u, v, 3, 0.2, ragged, 0.2);
      c = mixc([0.04, 0.04, 0.05], [1, 0.84, 0.16], smooth(0.35, 0.6, u));
    } else if (tile === 4) c = [0.05, 0.05, 0.06];
    else if (tile === 3) c = [0.95, 0.9, 0.6];
    c = shade(c, 1 - 0.13 * finRayLine(BANNER_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Crescent-tail bigeye, Priacanthus hamrur: red all over, the eye very large, the mouth turned up, the tail a
// crescent. Red is the colour of the deeper reef: red light is the first the water takes, so at depth a red fish
// is a dark one. By day it hangs in a loose company in the lee of a coral head, some twenty metres down and below.
// Meant to follow the species as it is described, as the builder recalls it; no drawing or photograph is copied.
const BIGEYE_SHAPE: FishShape = {
  top: [[0, 0.035], [0.05, 0.1], [0.14, 0.16], [0.3, 0.19], [0.5, 0.185], [0.68, 0.15], [0.84, 0.09], [0.94, 0.06], [1, 0.058]],
  bottom: [[0, 0.03], [0.06, 0.09], [0.18, 0.15], [0.35, 0.175], [0.55, 0.165], [0.72, 0.12], [0.86, 0.075], [1, 0.055]],
  width: [[0, 0.022], [0.1, 0.055], [0.3, 0.072], [0.5, 0.066], [0.75, 0.04], [1, 0.018]],
  mouthY: 0.035,
  nose: 0.07,
  section: 1.05,
  eye: { t: 0.14, y: 0.05, r: 0.072 },
  dorsal: { t0: 0.27, t1: 0.88, h: [[0, 0.05], [0.1, 0.1], [0.5, 0.11], [0.75, 0.13], [0.92, 0.11], [1, 0.03]], rake: 0.4, spines: 10, spineEnd: 0.5, rays: 14 },
  anal: { t0: 0.5, t1: 0.88, h: [[0, 0.05], [0.2, 0.11], [0.75, 0.12], [1, 0.03]], rake: 0.4, spines: 3, spineEnd: 0.18, rays: 14 },
  caudal: { shape: "lunate", mid: 0.15, lobe: 0.32, spread: 0.5, rays: 16 },
  pectoral: { t: 0.29, y: -0.02, base: 0.05, len: 0.17, shape: "rounded", rest: 0.4, tilt: 0.25, fan: 0.7, rays: 18 },
  pelvic: { t: 0.3, y: 0, base: 0.04, len: 0.25, shape: "pointed", rest: 0.5, tilt: 0, fan: 0.7, rays: 6 },
  gill: 0.26,
};
const bigeyeCloud = fbm(91);
const BIGEYE_PAINT: Painter = {
  scale: 0.016,
  scaleShow: 0.5,
  iris: [0.8, 0.2, 0.14],
  lips: [0.7, 0.2, 0.16],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c = mixc([0.92, 0.36, 0.3], [0.74, 0.1, 0.09], smooth(-0.8, 0.5, rel));
    // silvery pink blotches down the flank, as the fish shows when it rests
    c = mixc(c, [0.95, 0.72, 0.68], smooth(0.52, 0.72, bigeyeCloud(t * 5.5, y * 7)) * 0.5 * smooth(0.22, 0.35, t));
    // a row of small dark spots along the lateral line
    const along = t / 0.05;
    const dot = Math.hypot((along - Math.floor(along) - 0.5) * 0.05, y - (o.c(t) + 0.045 * (1 - t)));
    c = mixc(c, [0.3, 0.04, 0.05], (1 - smooth(0.006, 0.012, dot)) * smooth(0.3, 0.36, t) * (1 - smooth(0.9, 0.95, t)) * 0.8);
    return [c[0], c[1], c[2], 0.35];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = mixc([0.8, 0.14, 0.12], [0.9, 0.36, 0.3], v);
    let mask = 1;
    if (tile === 0) mask = finMask(u, v, 10, 0.5, ragged, 0.2);
    if (tile === 1) mask = finMask(u, v, 3, 0.18, ragged, 0.2);
    // dusky margins to the soft fins and the tail; the pelvic fins dark toward their tips
    if (tile <= 2) c = mixc(c, [0.25, 0.05, 0.06], smooth(0.8, 0.97, v) * 0.8);
    if (tile === 4) c = mixc(c, [0.2, 0.04, 0.05], smooth(0.4, 0.95, v));
    c = shade(c, 1 - 0.13 * finRayLine(BIGEYE_SHAPE, tile, u));
    return [c[0], c[1], c[2], mask];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Blackfin barracuda, Sphyraena qenie: a long silver pike of a fish, the lower jaw longer than the upper, some
// twenty dark chevrons down the flank, the tail black. By day it stands in a slow turning school in open water off
// the deep slope.
// Meant to follow the species as it is described, as the builder recalls it; no drawing or photograph is copied.
const BARRACUDA_SHAPE: FishShape = {
  top: [[0, 0.008], [0.06, 0.026], [0.16, 0.046], [0.3, 0.058], [0.5, 0.06], [0.7, 0.05], [0.86, 0.034], [0.95, 0.026], [1, 0.026]],
  bottom: [[0, 0.012], [0.06, 0.03], [0.18, 0.05], [0.35, 0.058], [0.55, 0.056], [0.72, 0.046], [0.88, 0.03], [1, 0.025]],
  width: [[0, 0.008], [0.1, 0.03], [0.3, 0.044], [0.6, 0.042], [0.85, 0.024], [1, 0.011]],
  mouthY: -0.006,
  nose: 0.16,
  section: 0.95,
  eye: { t: 0.115, y: 0.012, r: 0.02 },
  // (two short fins on the back, far apart: drawn as one fin whose middle has no height)
  dorsal: { t0: 0.4, t1: 0.86, h: [[0, 0.0], [0.03, 0.07], [0.14, 0.02], [0.2, 0.0], [0.62, 0.0], [0.67, 0.078], [0.82, 0.02], [1, 0.006]], rake: 0.7, spines: 5, spineEnd: 0.2, rays: 10 },
  anal: { t0: 0.69, t1: 0.86, h: [[0, 0.0], [0.12, 0.075], [0.6, 0.02], [1, 0.006]], rake: 0.7, spines: 2, spineEnd: 0.1, rays: 9 },
  caudal: { shape: "forked", mid: 0.07, lobe: 0.2, spread: 0.6, rays: 17 },
  pectoral: { t: 0.27, y: -0.012, base: 0.022, len: 0.1, shape: "pointed", rest: 0.25, tilt: 0.3, fan: 0.5, rays: 14 },
  pelvic: { t: 0.4, y: 0, base: 0.014, len: 0.07, shape: "pointed", rest: 0.3, tilt: 0, fan: 0.5, rays: 6 },
  gill: 0.22,
};
const BARRACUDA_PAINT: Painter = {
  scale: 0.006,
  scaleShow: 0.15,
  iris: [0.85, 0.85, 0.8],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c = mixc([0.93, 0.94, 0.95], [0.6, 0.67, 0.72], smooth(-0.3, 0.45, rel));
    c = mixc(c, [0.2, 0.28, 0.36], smooth(0.5, 1, rel));
    // the chevrons: dark bars that point forward along the lateral line and fade toward the belly
    const k = (t - 0.2 + 0.035 * Math.abs(rel)) / 0.036;
    const bar = 1 - smooth(0.2, 0.34, Math.abs(k - Math.round(k)));
    c = mixc(c, [0.1, 0.14, 0.2], bar * 0.7 * smooth(-0.35, 0.25, rel) * smooth(0.2, 0.26, t) * (1 - smooth(0.93, 0.97, t)));
    return [c[0], c[1], c[2], 0.8 - 0.4 * smooth(0.3, 1, rel)];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = tile === 2 ? [0.05, 0.06, 0.08] : mixc([0.2, 0.24, 0.3], [0.45, 0.5, 0.55], v);
    if (tile === 3 || tile === 4) c = [0.75, 0.78, 0.8];
    c = shade(c, 1 - 0.1 * finRayLine(BARRACUDA_SHAPE, tile, u));
    return [c[0], c[1], c[2], 1];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Fishes for the two ends of the water (19 December 2026): one for the pitch dark of the deepest slope, one for the
// bright skin of the sea under the boats.
//
// Red Sea flashlight fish, Photoblepharon steinitzi (Red Sea and western Indian Ocean): a small, deep-bodied,
// charcoal-black fish with a pale line along the flank, and under each eye a bean-shaped organ that gives a
// blue-green light of its own. It keeps to caves by day and comes out in the dark; here it is out where the sea is
// dark as night (life.ts). The light is drawn by the shader (`glow`).
// Meant to follow the species as it is described, as the builder recalls it; no drawing or photograph is copied.
const FLASHLIGHT_SHAPE: FishShape = {
  top: [[0, 0.03], [0.06, 0.08], [0.16, 0.14], [0.3, 0.175], [0.46, 0.178], [0.62, 0.15], [0.8, 0.095], [0.93, 0.062], [1, 0.058]],
  bottom: [[0, 0.025], [0.07, 0.075], [0.18, 0.13], [0.34, 0.165], [0.5, 0.16], [0.66, 0.125], [0.82, 0.078], [0.94, 0.056], [1, 0.054]],
  width: [[0, 0.02], [0.1, 0.06], [0.3, 0.08], [0.5, 0.072], [0.75, 0.042], [1, 0.018]],
  mouthY: 0.0,
  nose: 0.1,
  section: 1.05,
  eye: { t: 0.15, y: 0.05, r: 0.058 },
  dorsal: { t0: 0.34, t1: 0.86, h: [[0, 0.03], [0.08, 0.1], [0.3, 0.06], [0.42, 0.03], [0.52, 0.12], [0.8, 0.09], [1, 0.02]], rake: 0.4, spines: 4, spineEnd: 0.35, rays: 16 },
  anal: { t0: 0.62, t1: 0.86, h: [[0, 0.04], [0.25, 0.11], [0.7, 0.09], [1, 0.02]], rake: 0.45, spines: 2, spineEnd: 0.15, rays: 10 },
  caudal: { shape: "forked", mid: 0.13, lobe: 0.36, spread: 0.6, rays: 17 },
  pectoral: { t: 0.3, y: -0.02, base: 0.06, len: 0.2, shape: "pointed", rest: 0.4, tilt: 0.25, fan: 0.7, rays: 15 },
  pelvic: { t: 0.33, y: 0, base: 0.03, len: 0.14, shape: "pointed", rest: 0.45, tilt: 0, fan: 0.6, rays: 6 },
  gill: 0.27,
};
const FLASHLIGHT_PAINT: Painter = {
  scale: 0.02,
  scaleShow: 0.35,
  iris: [0.08, 0.08, 0.1],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    let c: [number, number, number] = mixc([0.07, 0.07, 0.09], [0.13, 0.13, 0.16], smooth(0.2, -0.8, rel));
    // the pale line of pored scales along the flank, and a pale spot at the top of the gill cover
    c = mixc(c, [0.62, 0.66, 0.7], (1 - smooth(0.03, 0.07, Math.abs(rel - 0.18 + 0.25 * (t - 0.3)))) * smooth(0.26, 0.32, t) * (1 - smooth(0.9, 0.96, t)) * 0.8);
    return [c[0], c[1], c[2], 0.25];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = mixc([0.06, 0.06, 0.08], [0.16, 0.17, 0.2], v);
    if (tile === 0 || tile === 1) c = mixc(c, [0.5, 0.55, 0.6], smooth(0.9, 1, v) * 0.6);
    c = shade(c, 1 - 0.12 * finRayLine(FLASHLIGHT_SHAPE, tile, u));
    return [c[0], c[1], c[2], 1];
  },
};

// Red Sea houndfish, Tylosurus choram (Red Sea and the Gulf of Oman): a needlefish, very long and thin, green on
// the back and silver below, both jaws drawn out into a long beak, the back and anal fins set far back by the
// forked tail. It lives in small companies in the top metre of the sea, just under the waves.
// Meant to follow the species as it is described, as the builder recalls it; no drawing or photograph is copied.
const NEEDLE_SHAPE: FishShape = {
  top: [[0, 0.003], [0.12, 0.006], [0.24, 0.018], [0.32, 0.028], [0.5, 0.031], [0.7, 0.029], [0.86, 0.02], [0.95, 0.014], [1, 0.014]],
  bottom: [[0, 0.003], [0.12, 0.006], [0.24, 0.02], [0.34, 0.03], [0.55, 0.031], [0.72, 0.027], [0.88, 0.018], [1, 0.013]],
  width: [[0, 0.003], [0.2, 0.01], [0.32, 0.024], [0.6, 0.026], [0.85, 0.016], [1, 0.007]],
  mouthY: 0.0,
  nose: 0.27,
  section: 0.95,
  eye: { t: 0.275, y: 0.006, r: 0.013 },
  dorsal: { t0: 0.72, t1: 0.9, h: [[0, 0.0], [0.15, 0.055], [0.5, 0.025], [1, 0.012]], rake: 0.7, spines: 2, spineEnd: 0.1, rays: 20 },
  anal: { t0: 0.72, t1: 0.9, h: [[0, 0.0], [0.15, 0.055], [0.5, 0.025], [1, 0.012]], rake: 0.7, spines: 2, spineEnd: 0.1, rays: 19 },
  caudal: { shape: "forked", mid: 0.05, lobe: 0.12, spread: 0.55, rays: 15 },
  pectoral: { t: 0.36, y: 0.004, base: 0.014, len: 0.06, shape: "pointed", rest: 0.25, tilt: 0.3, fan: 0.5, rays: 13 },
  pelvic: { t: 0.6, y: 0, base: 0.01, len: 0.04, shape: "pointed", rest: 0.3, tilt: 0, fan: 0.5, rays: 6 },
  gill: 0.33,
};
const NEEDLE_PAINT: Painter = {
  scale: 0.004,
  scaleShow: 0.1,
  iris: [0.9, 0.88, 0.7],
  body(t, y, _v, o) {
    const rel = (y - o.c(t)) / (y > o.c(t) ? o.up(t) : o.down(t));
    // silver below, a blue line along the flank, blue-green on the back
    let c = mixc([0.95, 0.96, 0.97], [0.55, 0.72, 0.8], smooth(-0.1, 0.4, rel));
    c = mixc(c, [0.12, 0.42, 0.4], smooth(0.4, 0.95, rel));
    c = mixc(c, [0.16, 0.3, 0.5], (1 - smooth(0.05, 0.14, Math.abs(rel - 0.22))) * 0.6 * smooth(0.3, 0.36, t));
    return [c[0], c[1], c[2], 0.85 - 0.4 * smooth(0.3, 1, rel)];
  },
  fin(tile, u, v) {
    let c: [number, number, number] = tile === 2 ? [0.16, 0.26, 0.3] : mixc([0.3, 0.4, 0.42], [0.6, 0.68, 0.7], v);
    c = shade(c, 1 - 0.1 * finRayLine(NEEDLE_SHAPE, tile, u));
    return [c[0], c[1], c[2], 1];
  },
};

// ---------------------------------------------------------------------------------------------------------------
const CARANGIFORM: Swim = { env: [0.02, -0.06, 0.16], wave: 1.05, beat0: 2.2, beatPerSpeed: 1.35, pec: 0.25, pecBeat0: 2.2, pecPerSpeed: 0.6, bodyShare: 1 };

export const FISH: Record<string, FishSpecies> = {
  anthias: { key: "anthias", name: "sea goldie (Pseudanthias squamipinnis)", length: 0.078, shape: ANTHIAS_SHAPE, paint: ANTHIAS_PAINT, variants: 2, swim: { ...CARANGIFORM, beat0: 3.2, pec: 0.45, pecBeat0: 4.2 }, cruise: 0.18, burst: 0.9, shy: 1.3, turn: 6, rough: 0.42, relief: 0.6, shadow: false },
  chromis: { key: "chromis", name: "blue-green chromis (Chromis viridis)", length: 0.065, shape: CHROMIS_SHAPE, paint: CHROMIS_PAINT, variants: 1, swim: { ...CARANGIFORM, beat0: 3.6, pec: 0.5, pecBeat0: 4.6, env: [0.015, -0.05, 0.13] }, cruise: 0.15, burst: 0.8, shy: 1.1, turn: 7, rough: 0.38, relief: 0.3, shadow: false },
  fusilier: { key: "fusilier", name: "Suez fusilier (Caesio suevica)", length: 0.27, shape: FUSILIER_SHAPE, paint: FUSILIER_PAINT, variants: 1, swim: { ...CARANGIFORM, beat0: 2.4, beatPerSpeed: 1.25 }, cruise: 0.55, burst: 2.4, shy: 3, turn: 2.6, rough: 0.36, relief: 0.4, shadow: false },
  sergeant: { key: "sergeant", name: "Indo-Pacific sergeant (Abudefduf vaigiensis)", length: 0.15, shape: SERGEANT_SHAPE, paint: SERGEANT_PAINT, variants: 1, swim: { ...CARANGIFORM, env: [0.015, -0.05, 0.13], pec: 0.4, pecBeat0: 3 }, cruise: 0.3, burst: 1.3, shy: 2, turn: 3.5, rough: 0.4, relief: 0.5, shadow: false },
  butterfly: { key: "butterfly", name: "bluecheek butterflyfish (Chaetodon semilarvatus)", length: 0.17, shape: BUTTERFLY_SHAPE, paint: BUTTERFLY_PAINT, variants: 1, swim: { env: [0.006, -0.01, 0.06], wave: 1.2, beat0: 1.6, beatPerSpeed: 1.2, pec: 0.65, pecBeat0: 3.2, pecPerSpeed: 1.2, bodyShare: 0.4 }, cruise: 0.22, burst: 1, shy: 2.2, turn: 3.2, rough: 0.42, relief: 0.4, shadow: false },
  sohal: { key: "sohal", name: "sohal surgeonfish (Acanthurus sohal)", length: 0.3, shape: SOHAL_SHAPE, paint: SOHAL_PAINT, variants: 1, swim: { env: [0.006, -0.012, 0.07], wave: 1.2, beat0: 1.4, beatPerSpeed: 1.1, pec: 0.75, pecBeat0: 2.4, pecPerSpeed: 1, bodyShare: 0.5 }, cruise: 0.45, burst: 1.8, shy: 2.5, turn: 3, rough: 0.4, relief: 0.35, shadow: false },
  parrot: { key: "parrot", name: "rusty parrotfish (Scarus ferrugineus), terminal male", length: 0.36, shape: PARROT_SHAPE, paint: PARROT_PAINT, variants: 1, swim: { env: [0.006, -0.012, 0.075], wave: 1.2, beat0: 1.2, beatPerSpeed: 1.0, pec: 0.85, pecBeat0: 1.8, pecPerSpeed: 1.2, bodyShare: 0.35 }, cruise: 0.4, burst: 1.6, shy: 2.6, turn: 2.4, rough: 0.4, relief: 0.45, shadow: true },
  snapper: { key: "snapper", name: "bluestripe snapper (Lutjanus kasmira)", length: 0.22, shape: SNAPPER_SHAPE, paint: SNAPPER_PAINT, variants: 1, swim: { ...CARANGIFORM, beat0: 1.5, pec: 0.4, pecBeat0: 1.8 }, cruise: 0.3, burst: 1.6, shy: 2.2, turn: 3, rough: 0.38, relief: 0.4, shadow: false },
  angel: { key: "angel", name: "Arabian angelfish (Pomacanthus maculosus)", length: 0.3, shape: ANGEL_SHAPE, paint: ANGEL_PAINT, variants: 1, swim: { env: [0.006, -0.01, 0.06], wave: 1.2, beat0: 1.1, beatPerSpeed: 1.1, pec: 0.7, pecBeat0: 2.2, pecPerSpeed: 1.1, bodyShare: 0.4 }, cruise: 0.32, burst: 1.3, shy: 1.1, turn: 2.6, rough: 0.42, relief: 0.5, shadow: true },
  trevally: { key: "trevally", name: "bluefin trevally (Caranx melampygus)", length: 0.5, shape: TREVALLY_SHAPE, paint: TREVALLY_PAINT, variants: 1, swim: { ...CARANGIFORM, beat0: 1.6, beatPerSpeed: 1.2, pec: 0.15 }, cruise: 0.9, burst: 3.6, shy: 3, turn: 2.2, rough: 0.3, relief: 0.2, shadow: true },
  cleaner: { key: "cleaner", name: "bluestreak cleaner wrasse (Labroides dimidiatus)", length: 0.085, shape: CLEANER_SHAPE, paint: CLEANER_PAINT, variants: 1, swim: { env: [0.01, -0.03, 0.1], wave: 1.1, beat0: 2.4, beatPerSpeed: 1.2, pec: 0.8, pecBeat0: 5, pecPerSpeed: 1.2, bodyShare: 0.3 }, cruise: 0.25, burst: 1, shy: 0.45, turn: 7, rough: 0.36, relief: 0.2, shadow: false },
  banner: { key: "banner", name: "Red Sea bannerfish (Heniochus intermedius)", length: 0.18, shape: BANNER_SHAPE, paint: BANNER_PAINT, variants: 1, swim: { env: [0.006, -0.01, 0.06], wave: 1.2, beat0: 1.6, beatPerSpeed: 1.2, pec: 0.65, pecBeat0: 3.2, pecPerSpeed: 1.2, bodyShare: 0.4 }, cruise: 0.22, burst: 1, shy: 2.2, turn: 3.2, rough: 0.42, relief: 0.4, shadow: false },
  bigeye: { key: "bigeye", name: "crescent-tail bigeye (Priacanthus hamrur)", length: 0.28, shape: BIGEYE_SHAPE, paint: BIGEYE_PAINT, variants: 1, swim: { ...CARANGIFORM, beat0: 1.4, pec: 0.4, pecBeat0: 1.6 }, cruise: 0.25, burst: 1.5, shy: 1.8, turn: 3, rough: 0.4, relief: 0.4, shadow: false },
  barracuda: { key: "barracuda", name: "blackfin barracuda (Sphyraena qenie)", length: 0.85, shape: BARRACUDA_SHAPE, paint: BARRACUDA_PAINT, variants: 1, swim: { ...CARANGIFORM, env: [0.012, -0.04, 0.11], beat0: 1.1, beatPerSpeed: 1.1, pec: 0.1 }, cruise: 0.5, burst: 3.5, shy: 3.5, turn: 1.6, rough: 0.28, relief: 0.15, shadow: true },
  flashlight: { key: "flashlight", name: "Red Sea flashlight fish (Photoblepharon steinitzi)", length: 0.1, shape: FLASHLIGHT_SHAPE, paint: FLASHLIGHT_PAINT, variants: 1, swim: { ...CARANGIFORM, beat0: 2.6, pec: 0.45 }, cruise: 0.25, burst: 1.6, shy: 1.6, turn: 3.2, rough: 0.5, relief: 0.3, shadow: false, glow: { t: 0.165, y: -0.035, long: 0.06, high: 0.022, colour: [0.55, 1, 0.9], strength: 1.4 } },
  needle: { key: "needle", name: "Red Sea houndfish (Tylosurus choram)", length: 0.7, shape: NEEDLE_SHAPE, paint: NEEDLE_PAINT, variants: 1, swim: { ...CARANGIFORM, env: [0.01, -0.03, 0.09], beat0: 1.6, beatPerSpeed: 1.2, pec: 0.1 }, cruise: 0.6, burst: 4, shy: 3, turn: 1.8, rough: 0.26, relief: 0.1, shadow: true },
  napoleon: { key: "napoleon", name: "humphead wrasse (Cheilinus undulatus)", length: 1.2, shape: NAPOLEON_SHAPE, paint: NAPOLEON_PAINT, variants: 1, swim: { env: [0.005, -0.01, 0.07], wave: 1.25, beat0: 0.55, beatPerSpeed: 0.9, pec: 0.8, pecBeat0: 0.9, pecPerSpeed: 1.1, bodyShare: 0.35 }, cruise: 0.45, burst: 1.6, shy: 3.5, turn: 0.9, rough: 0.45, relief: 1, shadow: true },
};
