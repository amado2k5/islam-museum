// The green turtle, Chelonia mydas: its shell, its neck and head, its flippers and tail, and the stroke it flies with.
//
// Units are the straight carapace length (SCL = 1; an adult is about a metre).
//
// What is meant to follow the species' identification characters, as the builder recalls them from the standard
// keys (Wyneken, "The Anatomy of Sea Turtles", NOAA Technical Memorandum NMFS-SEFSC-470, 2001; Pritchard and
// Mortimer's key in "Research and Management Techniques for the Conservation of Sea Turtles", IUCN/SSC, 1999):
// a smooth oval carapace without keels, five vertebral scutes, four costals on each side with the first not
// touching the nuchal, the marginals round the rim; four inframarginals on each bridge; one pair of long prefrontal
// scales between the eyes and four scales behind each eye; a short rounded snout whose lower jaw is serrated; one
// claw on each flipper. These were written from memory on 9 December 2026 and not read against either document in
// that session: no page is cited, and each is to be checked before anything public rests on it.
//
// What is the builder's own estimate, measured from no specimen and no drawing: every proportion. The body is made
// 0.35 of its length deep (a dome 0.19 over the plane of the rim, a plastron 0.15 under it), the carapace 0.93
// long and 0.81 wide over its curve's plan, the head 0.14 wide and 0.19 long on a neck 0.13 long, the
// fore-flippers 0.67 long along their bend, the rear flippers 0.35. The shape of each part is drawn by rule;
// nothing here is a scan.
//
// How it is built. The shell is one closed surface: the carapace, laid out by its own surface length so that its
// plates are not stretched where it is steep, turns under at a blunt rim and runs in to the plastron, which is
// flat, narrower and shorter than the carapace; the bridges rise steeply at its sides, and before and behind it the
// surface is soft skin sloping up to the rim. Neck and head are one tube of drawn sections, wide where it leaves
// the body, with a brow, a socket and a ball for each eye and a lower jaw set in under the upper. Each flipper is
// swept along a bent line from a thick round arm to a thin blade. These parts pass through one another where they
// join; the skin is painted alike on both sides of a join, and a join is not modelled as a fold.
//
// The carapace's plates are painted as they grow: streaks radiating from each plate's growth centre in olive,
// brown and amber, faint growth lines, and a seam that lies a little lower than the plate. Head and limbs are
// covered in dark plates with pale seams. The colours are those of the living animal in sunlight, not darkened:
// the light of the sea does that.
//
// The fore-flippers beat in the turtle's "underwater flight": down and back, then up and forward, the blade
// feathered on the way up; the tip traces a loop. The arm turns little and the blade much, so the stroke bends the
// flipper near the shoulder and does not turn it like a board. The rear flippers trim and steer.
import * as THREE from "three/webgpu";
import { Fn, attribute, cos, float, length, mix, normalLocal, normalView, normalWorld, normalGeometry, normalize, positionGeometry, positionWorld, sin, smoothstep, step, texture, uv, vec3, vec4 } from "three/tsl";
import { type Medium, openWater } from "../optics";
import type { V3, V4 } from "../tsl";
import { Builder } from "./fish";
import { bumped, inst, rotateAxis, rotateQ } from "./shader";
import { hash1, mixc, pictureTexture, shade } from "./skin";
import { clamp, curve, fbm, lerp, noise2, smooth } from "./util";

/** part codes */
const SHELL = 0, HEAD = 1, FORE = 2, REAR = 3, TAIL = 4;

type P3 = [number, number, number];
type Rgb3 = [number, number, number];

/** The measures the shape is built to, in carapace lengths. */
export const TURTLE = {
  /** the carapace's height over the plane of its rim */
  high: 0.19,
  /** the plastron's depth under it */
  deep: 0.15,
  /** the plastron: half its width and half its length where it is flat, and how far its middle is behind the carapace's */
  plastron: { halfWide: 0.21, halfLong: 0.29, back: 0.02 },
} as const;

/** the carapace outline: distance from the centre in the direction u (0 ahead, π/2 to the left) */
export function rim(u: number): number {
  const a = 0.5, b = 0.405;
  const c = Math.cos(u), s = Math.sin(u);
  let r = 1 / Math.sqrt((c / a) ** 2 + (s / b) ** 2);
  // a little pointed behind, a little straight across the front where the head comes out
  r *= 1 - 0.1 * Math.max(0, -c) ** 3;
  r *= 1 - 0.04 * Math.max(0, c) ** 6;
  return r;
}
/** where the marginal scutes begin, as a share of the way out to the rim along the carapace's surface */
const MARGIN = 0.84;

// ---------------------------------------------------------------------------------------------------------------
// The shell's shape

/**
 * The carapace's height over its rim at a share `r` of the way out from the crown (in plan): nearly flat across
 * the vertebrals, falling away over the costals, and flaring out level at the marginals.
 */
export const dome = (r: number): number => TURTLE.high * Math.pow(Math.max(0, 1 - Math.pow(clamp(r, 0, 1), 2.5)), 1.1);
/** the rim is not level: it arches a little over the neck */
const rimY = (u: number): number => 0.016 * Math.max(0, Math.cos(u)) ** 3;

/** the length of the carapace's surface from the crown out to r, across the body (for laying the plates out unstretched) */
const ARC: number[] = (() => {
  const out = [0];
  for (let i = 1; i <= 240; i++) out.push(out[i - 1]! + Math.hypot(0.405 / 240, dome(i / 240) - dome((i - 1) / 240)));
  return out;
})();
/** The share of the way out in plan at a share `rho` of the way along the carapace's own surface. */
export function outAt(rho: number): number {
  const want = clamp(rho, 0, 1) * ARC[240]!;
  let lo = 0, hi = 240;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (ARC[mid]! < want) lo = mid; else hi = mid;
  }
  const span = ARC[hi]! - ARC[lo]!;
  return (lo + (span > 0 ? (want - ARC[lo]!) / span : 0)) / 240;
}
/** A point of the carapace: in the direction u, a share rho of the way along its surface from crown to rim. */
export function carapacePoint(u: number, rho: number): P3 {
  const r = outAt(rho);
  const R = rim(u) * r;
  // (the carapace is highest a third of the way back from its front, and falls away long and low behind)
  return [Math.sin(u) * R, rimY(u) * r * r + dome(r) + 0.06 * Math.cos(u) * R * 2 * (1 - r * r), Math.cos(u) * R];
}
/**
 * The height of the underside under (x, z): the plastron, flat in its middle; the bridges at its sides; the soft
 * skin before and behind it, rising to the underside of the rim.
 */
export function underY(x: number, z: number): number {
  const u = Math.atan2(x, z);
  const rr = Math.hypot(x, z) / rim(u);
  const P = TURTLE.plastron;
  const e = Math.hypot(x / (P.halfWide / 0.78), (z + P.back) / (P.halfLong / 0.78));
  return rimY(u) * rr * rr - 0.007 - 0.035 * (1 - smooth(0.6, 0.99, rr)) - (TURTLE.deep - 0.042) * (1 - smooth(0.62, 1.3, e));
}

// ---------------------------------------------------------------------------------------------------------------
// The plates of the carapace

const VERTEBRAL_Z = [0.285, 0.14, -0.005, -0.15, -0.29];
const COSTAL_X = 0.225;
const COSTAL_Z = [0.2, 0.055, -0.09, -0.235];
interface Seed {
  x: number;
  z: number;
}
const INNER: Seed[] = [...VERTEBRAL_Z.map((z) => ({ x: 0, z })), ...COSTAL_Z.flatMap((z) => [{ x: COSTAL_X, z }, { x: -COSTAL_X, z }])];

export interface Scute {
  /** vertebral, costal, marginal (the nuchal is marginal 0, the supracaudals ±12) */
  kind: "vertebral" | "costal" | "marginal";
  /** which one: vertebrals 1–5 from the front; costals 1–4 from the front, negative on the right; marginals −12..12 */
  index: number;
  /** distance to the nearest seam, SCL */
  seam: number;
  /** the growth centre the plate's streaks radiate from */
  cx: number;
  cz: number;
}

/**
 * Which plate of the carapace lies over (x, z), and how far it is to that plate's seams. (x, z) is a place on the
 * carapace laid out flat: its direction from the crown, and its distance along the surface as a share of the rim.
 */
export function scuteAt(x: number, z: number): Scute {
  const ang = Math.atan2(x, z);
  const r = Math.hypot(x, z);
  const R = rim(ang);
  const rr = r / R;
  if (rr > MARGIN) {
    // twenty-five marginals round the rim, the nuchal centred over the neck
    const k = (ang / (2 * Math.PI)) * 25;
    const index = Math.round(k);
    const across = (0.5 - Math.abs(k - index)) / 25 * 2 * Math.PI * r;
    const seam = Math.min(across, (rr - MARGIN) * R);
    const ka = (index / 25) * 2 * Math.PI;
    const rc = rim(ka) * 0.985;
    return { kind: "marginal", index, seam, cx: Math.sin(ka) * rc, cz: Math.cos(ka) * rc };
  }
  let best = 0, bd = Infinity;
  for (let i = 0; i < INNER.length; i++) {
    const d = (x - INNER[i]!.x) ** 2 + (z - INNER[i]!.z) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  const a = INNER[best]!;
  let seam = (MARGIN - rr) * R;
  for (let i = 0; i < INNER.length; i++) {
    if (i === best) continue;
    const b = INNER[i]!;
    const db = (x - b.x) ** 2 + (z - b.z) ** 2;
    seam = Math.min(seam, (db - bd) / (2 * Math.hypot(b.x - a.x, b.z - a.z)));
  }
  const vertebral = best < VERTEBRAL_Z.length;
  const index = vertebral ? best + 1 : (Math.floor((best - VERTEBRAL_Z.length) / 2) + 1) * (a.x > 0 ? 1 : -1);
  // the areola: toward the back of a plate, and for a costal toward the midline
  return { kind: vertebral ? "vertebral" : "costal", index, seam, cx: a.x * 0.8, cz: a.z - 0.035 };
}

// ---------------------------------------------------------------------------------------------------------------
// The neck and head: sections drawn along the body's axis, from inside the shell to the tip of the beak

const NECK0 = 0.33;
const BEAK = 0.703;
/**
 * The sections below are drawn with the neck at full stretch. A turtle that is swimming holds it partly drawn in:
 * everything before the shell's opening is set back by this much, and the neck inside the opening is shortened.
 */
const HEAD_BACK = 0.02;
const setBack = (z: number): number => z - HEAD_BACK * smooth(0.36, 0.46, z);
/** the height of the axis, and the half-width, the height over the axis and the depth under it, along z */
const hCy = curve([[0.33, -0.06], [0.44, -0.052], [0.5, -0.045], [0.535, -0.04], [0.585, -0.036], [0.63, -0.034], [0.662, -0.035], [0.688, -0.038], [0.705, -0.041]]);
const hW = curve([[0.33, 0.18], [0.44, 0.125], [0.5, 0.08], [0.532, 0.063], [0.585, 0.071], [0.63, 0.07], [0.662, 0.062], [0.688, 0.05], [0.703, 0.034]]);
const hUp = curve([[0.33, 0.05], [0.44, 0.056], [0.5, 0.055], [0.532, 0.055], [0.585, 0.066], [0.63, 0.066], [0.662, 0.06], [0.688, 0.047], [0.703, 0.03]]);
const hDown = curve([[0.33, 0.1], [0.44, 0.086], [0.5, 0.066], [0.532, 0.053], [0.585, 0.052], [0.63, 0.05], [0.662, 0.047], [0.688, 0.041], [0.703, 0.03]]);
/** The head's greatest width, its length from the back of the skull to the tip of the beak, and the neck's width. */
export const TURTLE_HEAD = { wide: 2 * 0.071, long: BEAK + 0.014 - 0.527, neck: 2 * 0.066 } as const;
/** the eye: where it is on the side of the head, and the radius of what shows of it */
const EYE = { z: 0.636, y: hCy(0.636) + 0.021, r: 0.0098 };
export const TURTLE_EYE = { z: setBack(EYE.z), y: EYE.y, r: EYE.r };
/** the eyeball: its radius, and how far its centre lies inside the skin */
const BALL = { r: 0.0115, in: 0.006 };
/** the line of the mouth along the side of the head: from the tip of the beak back to its corner under the eye */
const MOUTH = { z0: 0.612, z1: 0.706 };
const mouthY = (z: number): number => hCy(z) - 0.016 - 0.01 * clamp((MOUTH.z1 - z) / (MOUTH.z1 - MOUTH.z0), 0, 1);

/** how far a fold of the neck's skin stands out at z, as a share of the neck's radius */
const neckFold = (z: number): number => 0.034 * Math.sin(z * 185 + 1.3 * Math.sin(z * 61)) * smooth(0.4, 0.45, z) * (1 - smooth(0.5, 0.535, z));
/** A point of the neck or head: at z along the axis, at the angle a round it (0 on the left, π/2 on top). */
function headPoint(z: number, a: number): P3 {
  const pw = 2 / lerp(2, 2.5, smooth(0.52, 0.58, z));
  const c = Math.cos(a), s = Math.sin(a);
  const cy = hCy(z);
  // (the neck's skin lies in folds across it, deepest at its sides and underneath, gone at the skull and in the shell)
  const folds = 1 + neckFold(z) * (0.7 - 0.3 * s);
  let x = hW(z) * folds * Math.sign(c) * Math.abs(c) ** pw;
  const y = cy + (s > 0 ? hUp(z) : hDown(z)) * folds * Math.sign(s) * Math.abs(s) ** pw;
  const side = Math.sign(c);
  // the eye's place: the skull swells a little round the orbit, the brow stands over it, and the ball sits in a socket
  const d = Math.hypot(z - EYE.z, y - EYE.y);
  const flank = smooth(0.25, 0.6, Math.abs(c));
  x += side * flank * (0.003 * Math.exp(-((d / 0.022) ** 2)) - 0.0035 * Math.exp(-((d / 0.009) ** 2)));
  x += side * flank * 0.002 * Math.exp(-(((y - EYE.y - 0.014) / 0.005) ** 2)) * Math.exp(-(((z - EYE.z) / 0.018) ** 2));
  // the lower jaw is set in under the upper, whose edge stands a little proud of it
  if (z > MOUTH.z0) {
    const my = mouthY(z);
    const fore = smooth(MOUTH.z0, MOUTH.z0 + 0.03, z);
    x *= 1 - 0.07 * fore * smooth(0, 0.007, my - y) + 0.03 * fore * Math.exp(-(((y - my - 0.003) / 0.003) ** 2));
  }
  return [x, y, setBack(z)];
}
/** How far out from the midline the eye stands (for the eye's glint, and for whoever looks at it). */
export function turtleEyeOut(): number {
  // the angle at which the head's section passes the eye's height
  const z = EYE.z;
  const pw = 2 / lerp(2, 2.5, smooth(0.52, 0.58, z));
  const s = Math.pow((EYE.y - hCy(z)) / hUp(z), 1 / pw);
  return headPoint(z, Math.asin(clamp(s, 0, 1)))[0] + 0.0035 + BALL.r - BALL.in;
}
/** the centre of the left eyeball */
const ballCentre = (): P3 => [turtleEyeOut() - BALL.r, TURTLE_EYE.y, TURTLE_EYE.z];

// ---------------------------------------------------------------------------------------------------------------
// The flippers: each swept along a bent line, a round arm thinning to a blade

interface Limb {
  part: number;
  /** the shoulder or hip, the bend, and the tip (of the left one) */
  p0: P3;
  p1: P3;
  p2: P3;
  /** breadth and thickness along it (0 at the body, 1 at the tip) */
  chord: (s: number) => number;
  thick: (s: number) => number;
  /** where its skin is on the atlas's fourth tile, along u */
  u0: number;
  u1: number;
}
const FORE_LIMB: Limb = {
  part: FORE, p0: [0.16, -0.062, 0.33], p1: [0.39, -0.062, 0.4], p2: [0.74, -0.075, 0.05],
  chord: curve([[0, 0.105], [0.12, 0.1], [0.28, 0.135], [0.5, 0.185], [0.7, 0.165], [0.88, 0.1], [0.97, 0.045], [1, 0.014]]),
  thick: curve([[0, 0.075], [0.15, 0.066], [0.3, 0.048], [0.55, 0.03], [0.85, 0.016], [1, 0.007]]),
  u0: 0.02, u1: 0.6,
};
const REAR_LIMB: Limb = {
  part: REAR, p0: [0.125, -0.085, -0.3], p1: [0.2, -0.09, -0.4], p2: [0.25, -0.1, -0.62],
  chord: curve([[0, 0.09], [0.3, 0.12], [0.65, 0.16], [0.9, 0.11], [1, 0.022]]),
  thick: curve([[0, 0.06], [0.3, 0.04], [0.7, 0.022], [1, 0.007]]),
  u0: 0.63, u1: 0.87,
};
const bezier = (L: Limb, s: number): P3 => [0, 1, 2].map((k) => (1 - s) ** 2 * L.p0[k]! + 2 * (1 - s) * s * L.p1[k]! + s * s * L.p2[k]!) as P3;
/** The length of a flipper along its own line. */
export function limbLength(which: "fore" | "rear"): number {
  const L = which === "fore" ? FORE_LIMB : REAR_LIMB;
  let n = 0;
  for (let i = 1; i <= 64; i++) {
    const a = bezier(L, (i - 1) / 64), b = bezier(L, i / 64);
    n += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  }
  return n;
}
/** how far behind its line a flipper's middle lies, as a share of its breadth (the line runs nearer the leading edge) */
const SET_BACK = 0.15;

// ---------------------------------------------------------------------------------------------------------------
// The atlas: carapace (top left), underside (top right), neck and head (bottom left), flippers, tail and eye
// (bottom right)

const tileUV = (tile: number, u: number, v: number): [number, number] => [((tile % 2) + clamp(u, 0.004, 0.996)) * 0.5, (Math.floor(tile / 2) + clamp(v, 0.004, 0.996)) * 0.5];
const shellUV = (x: number, z: number, top: boolean): [number, number] => tileUV(top ? 0 : 1, x / 0.9 + 0.5, 0.5 - z / 1.1);
/** neck and head: along the axis, and round it from the top (0) to the underside (1), the same on both sides */
const HEAD_ZL = 0.385;
const headUV = (z: number, a: number): [number, number] => tileUV(2, (z - NECK0) / HEAD_ZL, Math.abs(a - Math.PI / 2) / Math.PI);
/** the eye's own patch of the fourth tile */
const EYE_UV = { u: 0.94, v: 0.9, r: 0.05 };
const TAIL_U: readonly [number, number] = [0.89, 0.99];

/** Turn the triangles from `first` on to face outward (they enclose a volume), then give them smooth normals. */
function close(b: Builder, first: number): void {
  let vol = 0;
  const p = b.pos;
  for (let i = first; i < b.idx.length; i += 3) {
    const a = b.idx[i]! * 3, c = b.idx[i + 1]! * 3, d = b.idx[i + 2]! * 3;
    vol += p[a]! * (p[c + 1]! * p[d + 2]! - p[c + 2]! * p[d + 1]!) + p[a + 1]! * (p[c + 2]! * p[d]! - p[c]! * p[d + 2]!) + p[a + 2]! * (p[c]! * p[d + 1]! - p[c + 1]! * p[d]!);
  }
  if (vol < 0)
    for (let i = first; i < b.idx.length; i += 3) {
      const t = b.idx[i + 1]!;
      b.idx[i + 1] = b.idx[i + 2]!;
      b.idx[i + 2] = t;
    }
  b.normals(first);
}
/** Two vertices that are one point of the surface painted from two tiles: give both the normal of the two together. */
function weld(b: Builder, pairs: readonly (readonly [number, number])[]): void {
  for (const [i, j] of pairs) {
    const n = [0, 1, 2].map((k) => b.nor[i * 3 + k]! + b.nor[j * 3 + k]!);
    const l = Math.hypot(n[0]!, n[1]!, n[2]!) || 1;
    for (let k = 0; k < 3; k++) {
      b.nor[i * 3 + k] = n[k]! / l;
      b.nor[j * 3 + k] = n[k]! / l;
    }
  }
}
/** Join ring `a` to ring `c`, each of `n` vertices, round and round (`wrap`) or as open strips of n vertices. */
function band(b: Builder, a: number, c: number, n: number, wrap: boolean): void {
  for (let j = 0; j < (wrap ? n : n - 1); j++) {
    const j1 = (j + 1) % n;
    b.tri(a + j, a + j1, c + j);
    b.tri(a + j1, c + j1, c + j);
  }
}

function shell(b: Builder, level: 0 | 1 | 2): void {
  const around = [144, 48, 16][level]!;
  const top = [36, 12, 5][level]!;
  const bottom = [26, 9, 3][level]!;
  const first = b.idx.length;
  const dir = (j: number): number => (j / around) * Math.PI * 2;
  // ---- the carapace, from its crown out to the rim
  const crown = b.vert(carapacePoint(0, 0), shellUV(0, 0, true), SHELL);
  const rings: number[] = [];
  for (let i = 1; i <= top; i++) {
    rings.push(b.count);
    const rho = i / top;
    for (let j = 0; j < around; j++) {
      const u = dir(j);
      b.vert(carapacePoint(u, rho), shellUV(Math.sin(u) * rim(u) * rho, Math.cos(u) * rim(u) * rho, true), SHELL);
    }
  }
  for (let j = 0; j < around; j++) b.tri(crown, rings[0]! + j, rings[0]! + ((j + 1) % around));
  for (let k = 0; k < rings.length - 1; k++) band(b, rings[k]!, rings[k + 1]!, around, true);
  // ---- the rim, again for the underside's painting, and the turn under it
  const under: number[] = [];
  const ringAt = (rr: number, y: (u: number, x: number, z: number) => number): void => {
    under.push(b.count);
    for (let j = 0; j < around; j++) {
      const u = dir(j);
      const x = Math.sin(u) * rim(u) * rr, z = Math.cos(u) * rim(u) * rr;
      b.vert([x, y(u, x, z), z], shellUV(x, z, false), SHELL);
    }
  };
  ringAt(1, (u) => rimY(u));
  ringAt(0.997, (u) => rimY(u) - 0.004);
  for (let i = bottom; i >= 1; i--) ringAt((0.985 * i) / bottom, (_u, x, z) => underY(x, z));
  const belly = b.vert([0, underY(0, 0), 0], shellUV(0, 0, false), SHELL);
  for (let k = 0; k < under.length - 1; k++) band(b, under[k]!, under[k + 1]!, around, true);
  const last = under[under.length - 1]!;
  for (let j = 0; j < around; j++) b.tri(last + j, last + ((j + 1) % around), belly);
  close(b, first);
  weld(b, Array.from({ length: around }, (_, j) => [rings[top - 1]! + j, under[0]! + j] as const));
}

function head(b: Builder, level: 0 | 1 | 2): void {
  const nu = [72, 24, 8][level]!;
  const nv = [64, 20, 6][level]!;
  const pivot = [0, -0.04, 0.47];
  const first = b.idx.length;
  const rows: number[] = [];
  // how much of the head's nod and look a point follows: none where the neck leaves the body, all of it at the skull
  const follows = (z: number): number => smooth(0.4, 0.53, z);
  for (let i = 0; i <= nv; i++) {
    rows.push(b.count);
    const z = NECK0 + (BEAK - NECK0) * (i / nv) ** 0.9;
    // (open strips from the top round the left side to the underside and back up the right, so the top is painted once)
    for (let j = 0; j <= nu; j++) {
      const a = Math.PI / 2 - (j / nu) * Math.PI * 2;
      b.vert(headPoint(z, a), headUV(z, a < -Math.PI / 2 ? a + 2 * Math.PI : a), HEAD, follows(z), 0, pivot, [1, 0, 0]);
    }
  }
  for (let i = 0; i < nv; i++) band(b, rows[i]!, rows[i + 1]!, nu + 1, false);
  // the blunt tip of the beak, and the end inside the shell
  const tip = b.vert([0, hCy(BEAK) - 0.001, setBack(BEAK) + 0.014], tileUV(2, 0.999, 0.5), HEAD, 1, 0, pivot, [1, 0, 0]);
  for (let j = 0; j < nu; j++) b.tri(rows[nv]! + j, rows[nv]! + j + 1, tip);
  const base = b.vert([0, hCy(NECK0), NECK0], tileUV(2, 0.001, 0.5), HEAD, 0, 0, pivot, [1, 0, 0]);
  for (let j = 0; j < nu; j++) b.tri(rows[0]! + j + 1, rows[0]! + j, base);
  close(b, first);
  weld(b, rows.map((r) => [r, r + nu] as const));
  // ---- the eyes: a ball in each socket, of which a cap shows
  if (level === 2) return;
  const ne = [20, 8][level]!;
  const nr = [10, 4][level]!;
  const c = ballCentre();
  for (const side of [1, -1]) {
    const pole = b.vert([side * (c[0] + BALL.r), c[1], c[2]], tileUV(3, EYE_UV.u, EYE_UV.v), HEAD, 1, side, pivot, [1, 0, 0]);
    const ring: number[] = [];
    const reach = (80 * Math.PI) / 180;
    for (let i = 1; i <= nr; i++) {
      ring.push(b.count);
      const th = (i / nr) * reach;
      for (let j = 0; j < ne; j++) {
        const ph = (j / ne) * Math.PI * 2;
        b.vert([side * (c[0] + BALL.r * Math.cos(th)), c[1] + BALL.r * Math.sin(th) * Math.sin(ph), c[2] + BALL.r * Math.sin(th) * Math.cos(ph)],
          tileUV(3, EYE_UV.u + (i / nr) * EYE_UV.r * Math.cos(ph), EYE_UV.v + (i / nr) * EYE_UV.r * Math.sin(ph)), HEAD, 1, side, pivot, [1, 0, 0]);
      }
    }
    // (wound to face out from the ball on either side of the head)
    const tri = (i0: number, i1: number, i2: number): void => (side > 0 ? b.tri(i0, i2, i1) : b.tri(i0, i1, i2));
    for (let j = 0; j < ne; j++) tri(pole, ring[0]! + j, ring[0]! + ((j + 1) % ne));
    for (let i = 0; i < nr - 1; i++)
      for (let j = 0; j < ne; j++) {
        const j1 = (j + 1) % ne;
        tri(ring[i]! + j, ring[i + 1]! + j, ring[i]! + j1);
        tri(ring[i]! + j1, ring[i + 1]! + j, ring[i + 1]! + j1);
      }
    // the ball is marked as the eye, and its normals stand straight out from its centre
    for (let k = pole; k < b.count; k++) {
      b.fin[k * 4 + 3] = 1;
      const n = [b.pos[k * 3]! - side * c[0], b.pos[k * 3 + 1]! - c[1], b.pos[k * 3 + 2]! - c[2]];
      const l = Math.hypot(n[0]!, n[1]!, n[2]!) || 1;
      for (let q = 0; q < 3; q++) b.nor[k * 3 + q] = n[q]! / l;
    }
  }
}

function limb(b: Builder, L: Limb, side: number, level: 0 | 1 | 2): void {
  const fore = L.part === FORE;
  const ns = (fore ? [48, 14, 5] : [28, 9, 4])[level]!;
  const nc = (fore ? [36, 12, 6] : [28, 10, 6])[level]!;
  const first = b.idx.length;
  const root: P3 = [side * L.p0[0], L.p0[1], L.p0[2]];
  const span = new THREE.Vector3(side * (L.p2[0] - L.p0[0]), L.p2[1] - L.p0[1], L.p2[2] - L.p0[2]).normalize();
  const hinge = [span.x, span.y, span.z];
  const Y = new THREE.Vector3(0, 1, 0);
  const rows: number[] = [];
  const mids: P3[] = [];
  for (let i = 0; i <= ns; i++) {
    const s = i / ns;
    rows.push(b.count);
    const at = bezier(L, s);
    const ahead = bezier(L, Math.min(1, s + 0.01)), behind = bezier(L, Math.max(0, s - 0.01));
    const T = new THREE.Vector3(ahead[0] - behind[0], ahead[1] - behind[1], ahead[2] - behind[2]).normalize();
    const trail = new THREE.Vector3().crossVectors(Y, T).normalize();
    const N = new THREE.Vector3().crossVectors(T, trail).normalize();
    const c = L.chord(s), t = L.thick(s);
    mids.push([side * (at[0] + trail.x * c * SET_BACK), at[1] + trail.y * c * SET_BACK, at[2] + trail.z * c * SET_BACK]);
    // (an open strip from the leading edge over the top to the trailing edge and back underneath)
    for (let k = 0; k <= nc; k++) {
      const ph = (k / nc) * Math.PI * 2;
      const xi = -Math.cos(ph), eta = Math.sin(ph);
      const along = xi * c * 0.5 + c * SET_BACK;
      const up = eta * t * 0.5 * (1 - 0.45 * xi);
      const p: P3 = [side * (at[0] + trail.x * along + N.x * up), at[1] + trail.y * along + N.y * up, at[2] + trail.z * along + N.z * up];
      const v = k <= nc / 2 ? 0.25 * (1 + xi) : 1 - 0.25 * (1 + xi);
      b.vert(p, tileUV(3, L.u0 + (L.u1 - L.u0) * s, v), L.part, s, side, root, hinge);
    }
  }
  for (let i = 0; i < ns; i++) band(b, rows[i]!, rows[i + 1]!, nc + 1, false);
  const tip = b.vert(mids[ns]!, tileUV(3, L.u1, 0.25), L.part, 1, side, root, hinge);
  for (let k = 0; k < nc; k++) b.tri(rows[ns]! + k, rows[ns]! + k + 1, tip);
  const base = b.vert(mids[0]!, tileUV(3, L.u0, 0.25), L.part, 0, side, root, hinge);
  for (let k = 0; k < nc; k++) b.tri(rows[0]! + k + 1, rows[0]! + k, base);
  close(b, first);
  weld(b, rows.map((r) => [r, r + nc] as const));
}

function tail(b: Builder, level: 0 | 1): void {
  const first = b.idx.length;
  const n = [16, 6][level]!;
  const rings = [8, 3][level]!;
  const z0 = -0.38, z1 = -0.56;
  const rows: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const s = i / rings;
    rows.push(b.count);
    const r = 0.04 * (1 - s) ** 0.8 + 0.004;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      b.vert([Math.cos(a) * r, -0.075 + Math.sin(a) * r * 0.75 - 0.015 * s, z0 + (z1 - z0) * s], tileUV(3, lerp(TAIL_U[0], TAIL_U[1], k / n), 0.02 + 0.76 * s), TAIL);
    }
  }
  for (let i = 0; i < rings; i++) band(b, rows[i]!, rows[i + 1]!, n, true);
  const end = b.vert([0, -0.09, z1 - 0.004], tileUV(3, 0.94, 0.79), TAIL);
  for (let k = 0; k < n; k++) b.tri(rows[rings]! + k, rows[rings]! + ((k + 1) % n), end);
  const start = b.vert([0, -0.075, z0], tileUV(3, 0.94, 0.01), TAIL);
  for (let k = 0; k < n; k++) b.tri(rows[0]! + ((k + 1) % n), rows[0]! + k, start);
  close(b, first);
}

export function turtleGeometry(level: 0 | 1 | 2): THREE.BufferGeometry {
  const b = new Builder();
  shell(b, level);
  head(b, level);
  for (const side of [1, -1]) {
    limb(b, FORE_LIMB, side, level);
    limb(b, REAR_LIMB, side, level);
  }
  if (level !== 2) tail(b, level);
  return b.geometry();
}

// ---------------------------------------------------------------------------------------------------------------
// The skin

export interface TurtleSkin {
  /** colour */
  map: THREE.Texture;
  /** relief: how high the surface stands (red), for the light to pick out seams and scales */
  relief: THREE.Texture;
}

/** A plate of the head, by its place on the unrolled skin: along the axis, and round it from the top in metres of skin. */
interface Plate {
  z: number;
  s: number;
  /** how far it reaches along the head for its reach round it (a long plate reaches further along) */
  long?: number;
}
/** how far round the head it is from the top to the underside, in the measure the plates are placed in */
const ROUND = 0.2;
/**
 * The plates of the head, on the left side (the right is its mirror): the frontal and frontoparietal on the
 * midline, ONE pair of long prefrontals before them (the green turtle's mark), a supraocular over each eye, the
 * parietals, FOUR scales behind each eye, the temporals behind those, and the scales of the cheek and lower jaw.
 */
const HEAD_PLATES: Plate[] = [
  { z: 0.63, s: 0 }, { z: 0.596, s: 0 }, { z: 0.664, s: 0.016, long: 1.7 }, { z: 0.637, s: 0.044 }, { z: 0.563, s: 0.026 }, { z: 0.604, s: 0.034 },
  { z: 0.607, s: 0.058 }, { z: 0.606, s: 0.079 }, { z: 0.606, s: 0.1 }, { z: 0.607, s: 0.121 },
  { z: 0.578, s: 0.044 }, { z: 0.572, s: 0.068 }, { z: 0.577, s: 0.091 }, { z: 0.571, s: 0.113 }, { z: 0.576, s: 0.136 }, { z: 0.572, s: 0.158 },
  { z: 0.637, s: 0.121 }, { z: 0.662, s: 0.112 }, { z: 0.665, s: 0.064 }, { z: 0.686, s: 0.036 }, { z: 0.69, s: 0.075 },
  { z: 0.603, s: 0.145 }, { z: 0.634, s: 0.15 }, { z: 0.662, s: 0.152 }, { z: 0.618, s: 0.176 }, { z: 0.648, s: 0.18 }, { z: 0.588, s: 0.172 }, { z: 0.672, s: 0.2 }, { z: 0.628, s: 0.2 }, { z: 0.588, s: 0.2 }, { z: 0.553, s: 0 },
];

/** The painted skin of the turtle, `size` texels square (four tiles of half that). */
export function turtleSkin(seed: number, size = 2048): TurtleSkin {
  const paint = paintTurtleSkin(seed, size);
  for (;;) {
    const r = paint.next();
    if (r.done) return r.value;
  }
}

/** The same skin, with the page's thread given back whenever `slice` milliseconds of painting are spent (the start:
 * ui/boot.ts). The skin is painted a row at a time either way, so the two are the same to the byte; at 2,048 pixels it
 * held the thread for about three seconds in one piece (fifth outside review, D5-12). */
export async function turtleSkinGently(seed: number, size: number, pause: () => Promise<void>, slice = 12): Promise<TurtleSkin> {
  const paint = paintTurtleSkin(seed, size);
  let t0 = performance.now();
  for (;;) {
    const r = paint.next();
    if (r.done) return r.value;
    if (performance.now() - t0 >= slice) {
      await pause();
      t0 = performance.now();
    }
  }
}

function* paintTurtleSkin(seed: number, size: number): Generator<void, TurtleSkin> {
  const N = size;
  const H = N / 2;
  const d = new Uint8Array(N * N * 4);
  const hgt = new Uint8Array(N * N * 4);
  const streak = noise2(seed + 3);
  const mottle = fbm(seed + 5);
  const cell = noise2(seed + 9);
  const film = fbm(seed + 13);
  // a Voronoi of jittered cells, for scales: the distance to the nearest edge (in cells), and the cell's own number
  const voronoi = (x: number, y: number): [number, number] => {
    const ix = Math.floor(x), iy = Math.floor(y);
    let d1 = 9, d2 = 9, id = 0;
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const cx = ix + i + cell(ix + i, iy + j) * 0.8 + 0.1;
        const cy = iy + j + cell(iy + j + 71, ix + i - 13) * 0.8 + 0.1;
        const dd = Math.hypot(x - cx, y - cy);
        if (dd < d1) { d2 = d1; d1 = dd; id = cell(ix + i + 5, iy + j + 9); } else if (dd < d2) d2 = dd;
      }
    return [d2 - d1, id];
  };
  // ---- the head's plates: the named ones of the skull, and small scales scattered over the neck and throat
  const plates: Required<Plate>[] = [];
  for (const p of HEAD_PLATES) {
    plates.push({ z: p.z, s: p.s, long: p.long ?? 1 });
    if (p.s > 0 && p.s < ROUND) {
      plates.push({ z: p.z, s: -p.s, long: p.long ?? 1 });
      plates.push({ z: p.z, s: 2 * ROUND - p.s, long: p.long ?? 1 });
    }
  }
  for (let i = 0; i < 18; i++)
    for (let j = -1; j <= 16; j++) {
      const z = NECK0 + (i + 0.15 + 0.7 * cell(i * 3 + 1, j * 5 + 2)) * 0.0118;
      if (z > 0.545) continue;
      plates.push({ z, s: (j + 0.15 + 0.7 * cell(i * 7 + 3, j * 11 + 4)) * 0.0128, long: 1 });
    }
  // (found through a coarse grid, so a texel asks only the plates near it)
  const G = 0.03;
  const grid = new Map<number, number[]>();
  const keyOf = (i: number, j: number): number => i * 1000 + j;
  plates.forEach((p, k) => {
    const key = keyOf(Math.floor(p.z / G), Math.floor((p.s + 1) / G));
    const list = grid.get(key);
    if (list) list.push(k); else grid.set(key, [k]);
  });
  /** the plate of the head over (z, s): how far to its edge, and a number of its own */
  const plateAt = (z: number, s: number): [number, number] => {
    const gi = Math.floor(z / G), gj = Math.floor((s + 1) / G);
    let d1 = 9, d2 = 9, k1 = 0, k2 = 0;
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        for (const k of grid.get(keyOf(gi + i, gj + j)) ?? []) {
          const p = plates[k]!;
          const dd = Math.hypot((z - p.z) / p.long, s - p.s);
          if (dd < d1) { d2 = d1; k2 = k1; d1 = dd; k1 = k; } else if (dd < d2) { d2 = dd; k2 = k; }
        }
    const a = plates[k1]!, c = plates[k2]!;
    const own = Math.abs(a.s > ROUND ? 2 * ROUND - a.s : a.s);
    return [(d2 * d2 - d1 * d1) / (2 * Math.max(0.004, Math.hypot((c.z - a.z) / a.long, c.s - a.s))), hash1(a.z * 91.7 + own * 57.3)];
  };
  for (let py = 0; py < N; py++) {
    for (let px = 0; px < N; px++) {
      const tile = (py < H ? 0 : 2) + (px < H ? 0 : 1);
      const u = (px % H) / H;
      const v = (py % H) / H;
      let c: Rgb3;
      let h = 0.5;
      if (tile === 0) {
        // ---- the carapace, laid out flat
        const x = (u - 0.5) * 0.9;
        const z = (0.5 - v) * 1.1;
        const sc = scuteAt(x, z);
        const key = (sc.kind === "vertebral" ? 10 : sc.kind === "costal" ? 30 : 60) + sc.index;
        // each plate its own olive-brown
        const own = hash1(key + seed * 0.001);
        let base: Rgb3 = mixc([0.38, 0.35, 0.21], [0.42, 0.31, 0.18], own);
        base = shade(base, 0.9 + 0.2 * hash1(key * 3.7));
        // streaks radiating from the plate's growth centre: dark brown and amber, wavering, of uneven width
        const dx = x - sc.cx, dz = z - sc.cz;
        const dist = Math.hypot(dx, dz);
        // (broad, few and irregular: a fan of flames toward the front of the plate, not a star)
        const warp = (mottle(x * 9 + 3, z * 9 - 2, 3) - 0.5) * 0.8;
        const th = Math.atan2(dx, dz) + warp;
        const ct = Math.cos(th), st = Math.sin(th);
        const ray = streak(ct * 2.3 + key * 1.3 + dist * 5, st * 2.3 - dist * 5 + key);
        const fine = streak(ct * 6.5 + key * 0.7 + 4 + dist * 12, st * 6.5 - dist * 12);
        const rays = ray * 0.6 + fine * 0.4;
        const reach = smooth(0.0, 0.03, dist);
        c = mixc(base, [0.19, 0.13, 0.075], smooth(0.5, 0.66, rays) * 0.8 * reach);
        c = mixc(c, [0.6, 0.45, 0.22], smooth(0.43, 0.28, rays) * 0.5 * reach);
        // a little yellow-olive at the areola, and faint growth lines round it
        c = mixc(c, [0.52, 0.48, 0.28], (1 - smooth(0.0, 0.035, dist)) * 0.4);
        const growth = Math.sin(sc.seam * 260) * 0.5 + 0.5;
        c = shade(c, 1 - 0.07 * growth * smooth(0.004, 0.02, sc.seam));
        // mottling, and a thin film of algae in patches, greener and duller
        c = shade(c, 0.88 + 0.24 * mottle(x * 24, z * 24, 3));
        const algae = smooth(0.52, 0.7, film(x * 5 + 9, z * 5 - 4, 4));
        c = mixc(c, [0.27, 0.31, 0.17], algae * 0.45);
        // fine pitting, and a few scratches worn pale
        const pit = mottle(x * 160, z * 160, 2);
        c = shade(c, 0.94 + 0.12 * pit);
        const along = x * 0.82 + z * 0.57 + 0.05 * (mottle(x * 3, z * 3) - 0.5);
        const scratch = (1 - smooth(0.0, 0.0011, Math.abs(((along * 9 + 100) % 1) - 0.5) / 9)) * smooth(0.6, 0.75, film(x * 4 - 2, z * 4 + 7 + Math.floor(along * 9) * 3.1));
        c = mixc(c, [0.6, 0.55, 0.4], scratch * 0.3);
        // the seam: a hair of a pale line in a narrow dark groove. (Narrow and shallow: a groove a centimetre and
        // a half wide, lit on one wall, read in the sea as a raised bar round every plate, like a window's frame.)
        const groove = 1 - smooth(0.0008, 0.0032, sc.seam);
        c = mixc(c, [0.16, 0.12, 0.075], groove * 0.75);
        c = mixc(c, [0.46, 0.41, 0.27], (1 - smooth(0.0003, 0.0009, sc.seam)) * 0.3);
        // each plate is a low dome: it falls a little toward its seams over two centimetres, and the seam itself
        // is a fine cut
        h = 0.5 + 0.2 * smooth(0.0, 0.02, sc.seam) + 0.18 * smooth(0.0, 0.0035, sc.seam) + 0.04 * growth + 0.04 * pit - 0.1 * scratch;
        if (Math.hypot(x, z) > rim(Math.atan2(x, z)) * 1.003) c = [0.5, 0.45, 0.3];
      } else if (tile === 1) {
        // ---- the underside, seen from below: the plastron's plates, the bridges, the soft skin round them
        const x = (u - 0.5) * 0.9;
        const z = (0.5 - v) * 1.1;
        const P = TURTLE.plastron;
        const e = Math.hypot(x / (P.halfWide / 0.78), (z + P.back) / (P.halfLong / 0.78));
        const ang = Math.atan2(x, z);
        const rr = Math.hypot(x, z) / rim(ang);
        // the plastron: yellowish white, six pairs of plates meeting on the midline, their seams a shade darker
        let plast: Rgb3 = [0.88, 0.83, 0.64];
        const zs = [-0.25, -0.14, -0.03, 0.08, 0.18];
        const seamX = 1 - smooth(0.0015, 0.006, Math.abs(x + 0.004 * Math.sin(z * 60)));
        const seamZ = Math.max(...zs.map((s0) => 1 - smooth(0.0015, 0.006, Math.abs(z - s0 + 0.035 * (Math.abs(x) / 0.2) ** 1.5))));
        // the inframarginals: four plates along each bridge
        const bridge = smooth(0.82, 0.95, e) * (1 - smooth(1.18, 1.3, e)) * smooth(0.14, 0.2, Math.abs(x));
        const row = (((z + 0.21) / 0.105) % 1 + 1) % 1;
        const seamB = Math.max(1 - smooth(0.0015, 0.006, Math.abs(row - 0.5) * 0.105), 1 - smooth(0.002, 0.008, Math.abs(e - 0.9) * 0.2)) * bridge;
        const seam = Math.max(Math.max(seamX, seamZ) * (1 - smooth(0.86, 0.92, e)), seamB);
        plast = shade(plast, 1 - 0.22 * seam);
        plast = mixc(plast, [0.78, 0.7, 0.48], mottle(x * 8, z * 8) * 0.4);
        plast = shade(plast, 0.93 + 0.1 * mottle(x * 90, z * 90, 2));
        // the soft skin before and behind the plastron: cream, in small scales
        const [edge, id] = voronoi(x * 70, z * 70);
        let skin: Rgb3 = mixc([0.74, 0.69, 0.53], [0.82, 0.77, 0.6], id);
        skin = mixc([0.55, 0.5, 0.38], skin, smooth(0.03, 0.14, edge));
        // the underside of the marginals: pale horn, smudged dark toward the edge, a seam between each two
        let under: Rgb3 = mixc([0.7, 0.64, 0.46], [0.36, 0.31, 0.2], smooth(0.86, 1.0, rr) * (0.45 + 0.55 * mottle(ang * 6, rr * 9)));
        const between = Math.abs(((((ang / (2 * Math.PI)) * 25 + 0.5) % 1) + 1) % 1 - 0.5) * 0.1;
        under = shade(under, 1 - 0.3 * (1 - smooth(0.0, 0.006, between)));
        const soft = smooth(1.2, 1.32, e);
        const margin = smooth(0.8, 0.9, rr);
        c = mixc(plast, mixc(skin, under, margin), soft);
        h = lerp(0.6 - 0.3 * seam, lerp(0.35 + 0.5 * smooth(0.02, 0.16, edge), 0.55, margin), soft);
      } else if (tile === 2) {
        // ---- the neck and head, unrolled: along the axis, and round it from the top to the underside
        const z = NECK0 + u * HEAD_ZL;
        const a = Math.PI / 2 - v * Math.PI;
        const p = headPoint(z, a);
        const y = p[1];
        const s = v * ROUND;
        const [edge, id] = plateAt(z, s);
        const skull = smooth(0.532, 0.562, z + 0.022 * (mottle(z * 45 + 3, s * 45) - 0.5));
        // dark plates with pale seams on the skull; on the neck small scales, grey-brown above and cream below
        const below = smooth(0.52, 0.72, v);
        // (the neck's skin is soft: its scales are only a shade apart from the lines between them)
        const plate: Rgb3 = mixc(mixc([0.37, 0.34, 0.26], [0.44, 0.4, 0.3], id), mixc([0.2, 0.165, 0.1], [0.31, 0.245, 0.14], id), skull);
        const seamC: Rgb3 = mixc([0.3, 0.27, 0.2], [0.78, 0.71, 0.48], skull);
        const wide = 0.0013;
        c = mixc(seamC, plate, lerp(0.6 + 0.4 * smooth(wide * 0.5, wide * 4, edge), smooth(wide * 0.5, wide * 1.6, edge), skull));
        // a plate is a little lighter and warmer toward its middle
        c = mixc(c, [0.4, 0.31, 0.17], smooth(0.004, 0.012, edge) * 0.25 * skull);
        h = lerp(0.5 + 0.06 * smooth(0.0, wide * 6, edge), 0.3 + 0.6 * smooth(0.0, wide * 3, edge), skull);
        // the throat and the underside of the neck: cream, the scales only faintly marked
        const cream: Rgb3 = mixc([0.72, 0.67, 0.5], [0.86, 0.81, 0.62], smooth(wide * 0.5, wide * 2.5, edge));
        c = mixc(c, cream, below * lerp(0.92, 0.8, skull));
        // the neck's skin lies in folds across it
        const fold = Math.pow(Math.sin(z * 260 + 7 * mottle(z * 14, s * 14)) * 0.5 + 0.5, 2);
        c = shade(c, 1 - 0.2 * (1 - skull) * fold);
        h -= 0.3 * (1 - skull) * fold;
        // (and the hollows of the big folds are darker)
        c = shade(c, 1 + 4 * Math.min(0, neckFold(z)));
        c = shade(c, 0.92 + 0.14 * mottle(z * 120, s * 120, 2));
        // the beak: horn, yellow-grey, streaked; it sheathes the snout above the mouth and the chin below it
        const my = mouthY(z);
        const horn = clamp(smooth(0.668, 0.68, z + 0.5 * Math.abs(y - my)) * smooth(0.02, 0.0, Math.abs(y - my) - 0.004 - 0.6 * (z - 0.668)), 0, 1);
        const hornC: Rgb3 = shade([0.66, 0.6, 0.4], 0.86 + 0.2 * streak(z * 260, y * 60));
        c = mixc(c, hornC, horn * 0.92);
        h = lerp(h, 0.62, horn);
        // the mouth: a dark line from the tip back to its corner under the eye, the lower edge finely serrated
        if (z > MOUTH.z0 - 0.004 && v > 0.3 && v < 0.85) {
          const tooth = 0.0007 * Math.sin(z * 2600) * smooth(MOUTH.z0 + 0.01, MOUTH.z0 + 0.03, z);
          const line = (1 - smooth(0.0008, 0.0024, Math.abs(y - my - tooth))) * smooth(MOUTH.z0 - 0.004, MOUTH.z0 + 0.004, z);
          c = mixc(c, [0.07, 0.055, 0.04], line * 0.95);
          h -= 0.45 * line;
        }
        // the nostrils: two small pits at the front of the snout, above the beak's edge
        const nose = Math.hypot(z - 0.701, (v - 0.22) * ROUND * 0.5);
        if (nose < 0.004) {
          c = mixc([0.05, 0.04, 0.03], c, smooth(0.0016, 0.0034, nose));
          h -= 0.4 * (1 - smooth(0.0016, 0.0034, nose));
        }
        // the lids: dark wrinkled skin round the ball, and a pale edge where the scales stop
        const de = Math.hypot(z - EYE.z, y - EYE.y) / EYE.r;
        if (de < 2.1 && v < 0.75) {
          const lid: Rgb3 = shade([0.2, 0.16, 0.11], 0.8 + 0.4 * (Math.sin(Math.atan2(y - EYE.y, z - EYE.z) * 22) * 0.5 + 0.5));
          c = mixc(lid, c, smooth(1.25, 1.75, de));
          if (de < 1.6) h = lerp(0.5 + 0.25 * smooth(0.9, 1.3, de), h, smooth(1.25, 1.6, de));
          if (de < 0.95) c = [0.03, 0.025, 0.02];
        }
      } else {
        // ---- the flippers (upper side in the first half of v, underside in the second), the tail and the eye
        const eye = Math.hypot(u - EYE_UV.u, v - EYE_UV.v) / EYE_UV.r;
        const which = u < 0.615 ? FORE_LIMB : u < 0.88 ? REAR_LIMB : undefined;
        if (eye < 1.25 && v > 0.8) {
          // the eye: a wide black pupil in a dark brown iris, darker again at its rim
          const fibre = Math.sin(Math.atan2(v - EYE_UV.v, u - EYE_UV.u) * 46) * 0.5 + 0.5;
          if (eye < 0.42) c = [0.012, 0.012, 0.014];
          else if (eye < 0.84) c = shade(mixc([0.15, 0.1, 0.05], [0.27, 0.18, 0.08], (eye - 0.42) / 0.42), 0.8 + 0.4 * fibre);
          else c = mixc([0.05, 0.04, 0.03], [0.02, 0.018, 0.015], smooth(0.84, 1.0, eye));
          h = 0.5;
        } else if (which) {
          const top = v < 0.5;
          const vv = top ? v * 2 : (1 - v) * 2; // 0 leading edge .. 1 trailing edge
          const s = clamp((u - which.u0) / (which.u1 - which.u0), 0, 1);
          const long = which === FORE_LIMB ? 0.64 : 0.33;
          const wide = which.chord(s);
          // the scales: large along both edges, smaller over the middle of the blade, small and soft on the arm
          const arm = smooth(0.26, 0.1, s);
          const rimmed = Math.max(smooth(0.24, 0.04, vv), smooth(0.7, 0.95, vv));
          const scale = lerp(lerp(0.017, 0.03, rimmed), 0.011, arm);
          const [edge, id] = voronoi((s * long) / scale + 40, (vv * wide) / scale + 7 + (top ? 0 : 60));
          const upper: Rgb3 = mixc(mixc([0.2, 0.17, 0.11], [0.31, 0.25, 0.15], id), mixc([0.34, 0.3, 0.21], [0.42, 0.37, 0.27], id), arm * 0.8);
          const lower: Rgb3 = mixc(mixc([0.76, 0.71, 0.54], [0.86, 0.81, 0.62], id), mixc([0.42, 0.38, 0.28], [0.56, 0.51, 0.38], id), smooth(0.45, 0.95, s) * 0.7);
          const seamC: Rgb3 = top ? [0.8, 0.74, 0.52] : [0.6, 0.55, 0.4];
          const seamW = lerp(0.07, 0.11, arm);
          c = mixc(seamC, top ? upper : lower, smooth(seamW * 0.5, seamW * 1.6, edge));
          h = 0.3 + 0.62 * smooth(0.0, seamW * 2.4, edge);
          // the arm's skin lies in folds; the blade's trailing margin is thin and pale
          const fold = Math.sin(s * long * 300 + 4 * mottle(s * 30, vv * 6)) * 0.5 + 0.5;
          c = shade(c, 1 - 0.12 * arm * fold);
          h -= 0.2 * arm * fold;
          c = mixc(c, [0.84, 0.79, 0.6], smooth(0.9, 0.99, vv) * (top ? 0.55 : 0.3));
          c = shade(c, 0.92 + 0.14 * mottle(s * 140, vv * 40, 2));
          // the claw: one, on the leading edge where the arm ends
          if (which === FORE_LIMB && top) {
            const claw = Math.hypot((s - 0.4) * long, vv * wide * 0.5 - 0.004);
            if (claw < 0.012) c = mixc([0.16, 0.13, 0.09], c, smooth(0.006, 0.012, claw));
          }
        } else if (v < 0.8) {
          // the tail: the skin of the body's underside, darker above
          const [edge, id] = voronoi(u * 420, v * 60);
          const roundIt = ((u - TAIL_U[0]) / (TAIL_U[1] - TAIL_U[0])) * Math.PI * 2;
          c = mixc(mixc([0.7, 0.65, 0.49], [0.82, 0.77, 0.6], id), [0.33, 0.29, 0.2], smooth(-0.1, 0.6, Math.sin(roundIt)) * 0.8);
          c = mixc([0.5, 0.45, 0.33], c, smooth(0.03, 0.14, edge));
          h = 0.35 + 0.5 * smooth(0.02, 0.16, edge);
        } else {
          c = [0.3, 0.26, 0.18];
        }
      }
      const i = (py * N + px) * 4;
      d[i] = clamp(c[0], 0, 1) * 255;
      d[i + 1] = clamp(c[1], 0, 1) * 255;
      d[i + 2] = clamp(c[2], 0, 1) * 255;
      d[i + 3] = 255;
      hgt[i] = clamp(h, 0, 1) * 255;
      hgt[i + 1] = hgt[i]!;
      hgt[i + 2] = hgt[i]!;
      hgt[i + 3] = 255;
    }
    // (a row painted: where the painting may pause)
    yield;
  }
  const relief = pictureTexture(hgt, N, 4);
  relief.colorSpace = THREE.NoColorSpace;
  return { map: pictureTexture(d, N, 8), relief };
}

export function turtleMaterial(skin: TurtleSkin, m: Medium): THREE.MeshStandardNodeMaterial {
  const mat = new THREE.MeshStandardNodeMaterial();
  const { ip, iq, ia } = inst();
  const fin = attribute("fin", "vec4") as unknown as V4;
  const pivot = attribute("pivot", "vec3") as unknown as V3;
  const hinge = attribute("hinge", "vec3") as unknown as V3;
  mat.positionNode = Fn(() => {
    const part = fin.x;
    const s = fin.y;
    const side = fin.z;
    const ph = ia.x;
    const A = ia.y;
    const p = vec3(positionGeometry).toVar();
    const n = vec3(normalGeometry).toVar();
    const isFore = step(1.5, part).mul(step(part, 2.5));
    const isRear = step(2.5, part).mul(step(part, 3.5));
    const isHead = step(0.5, part).mul(step(part, 1.5));
    // the limb turns at the shoulder and bends through the arm: nothing of the stroke where it leaves the body, all
    // of it from the elbow out
    const joint = smoothstep(0.0, 0.26, s);
    // the fore stroke: feather about the blade, lift about the body's long axis, sweep fore and aft
    const twist = isFore.mul(A).mul(cos(ph).mul(0.55)).mul(s.mul(0.6).add(0.4)).mul(side).add(isRear.mul(sin(ph.add(1)).mul(0.2))).mul(joint);
    // (a hard stroke is a faster one, not a taller one: the sea asks for up to 1.7 of the stroke when a turtle
    // makes off, which stood the blade straight up over its back like a sail; the tip now rises to about 65 degrees)
    const reach = A.min(1.2);
    const lift = isFore.mul(reach).mul(sin(ph).mul(0.72).add(0.12)).add(isRear.mul(A).mul(sin(ph.mul(1).add(2.2)).mul(0.12)));
    const sweep = isFore.mul(A).mul(sin(ph).mul(-0.32).add(sin(ph.mul(2)).mul(0.12)).add(0.05)).add(isRear.mul(sin(ph.mul(0.5)).mul(0.15))).mul(joint);
    // the blade bends a little along its length: more lift at the tip than the root
    const bendLift = lift.mul(s.mul(0.35).add(0.8)).mul(joint);
    const rel = p.sub(pivot);
    const r1 = rotateAxis(rel, hinge, twist);
    const n1 = rotateAxis(n, hinge, twist);
    const zAxis = vec3(0, 0, 1);
    const r2 = rotateAxis(r1, zAxis, bendLift.mul(side));
    const n2 = rotateAxis(n1, zAxis, bendLift.mul(side));
    const yAxis = vec3(0, 1, 0);
    const r3 = rotateAxis(r2, yAxis, sweep.mul(side));
    const n3 = rotateAxis(n2, yAxis, sweep.mul(side));
    const limbPart = isFore.add(isRear);
    // the head nods a little with the stroke and looks about slowly; the neck bends, the skull follows whole
    const nod = isHead.mul(sin(ph).mul(0.05)).mul(s);
    const look = isHead.mul(sin(ph.mul(0.13).add(ia.w)).mul(0.18)).mul(s);
    const rh = rotateAxis(rotateAxis(rel, vec3(1, 0, 0), nod), yAxis, look);
    const nh = rotateAxis(rotateAxis(n, vec3(1, 0, 0), nod), yAxis, look);
    const pl = mix(mix(p, pivot.add(r3), limbPart), pivot.add(rh), isHead);
    const nl = mix(mix(n, n3, limbPart), nh, isHead);
    normalLocal.assign(rotateQ(iq, nl));
    return rotateQ(iq, pl.mul(ip.w)).add(ip.xyz);
  })();
  const t = texture(skin.map);
  mat.colorNode = vec4(t.rgb, float(1));
  const partF = attribute("fin", "vec4").x;
  const inEye = attribute("fin", "vec4").w;
  const shellPart = step(partF, 0.5);
  // the relief: seams and scales stand out in the light, a few millimetres deep on a metre of turtle; the eye is smooth
  const rel = texture(skin.relief, uv()).r;
  const size = attribute("ip", "vec4").w;
  mat.normalNode = bumped(rel.mul(mix(float(0.0035), float(0.004), shellPart)).mul(size).mul(float(1).sub(inEye)), normalView);
  // the eye: wet and glossy, holding a small bright image of the window overhead
  const g = positionGeometry;
  const c = ballCentre();
  const glintAt = length(vec3(g.x.abs().sub(c[0] + BALL.r * 0.86), g.y.sub(c[1] + BALL.r * 0.4), g.z.sub(c[2] + BALL.r * 0.3)));
  const glint = float(1).sub(smoothstep(BALL.r * 0.06, BALL.r * 0.17, glintAt)).mul(inEye);
  const depth = positionWorld.y.negate().max(0);
  mat.emissiveNode = openWater(m, depth, vec3(0, 1, 0)).mul(glint).mul(1.5);
  mat.roughnessNode = mix(mix(float(0.62), float(0.46), shellPart), float(0.1), inEye);
  mat.metalnessNode = float(0);
  // the body shades itself: the plastron, the underside of the head and of the flippers see less of the light
  // scattered from above than the carapace does
  mat.aoNode = mix(float(0.4), float(1), smoothstep(-0.85, 0.7, normalize(normalWorld).y));
  return mat;
}
