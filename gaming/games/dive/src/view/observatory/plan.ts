// The plan of the Observatory of the Meridian, in plain numbers: where it stands, how its walls rise and fall, the
// line of its great arc, what of it is solid to a diver and where its records are met. Nothing here draws anything,
// so the page, the picture tools and the tests read the same numbers (observatory.ts builds from them).
//
// The observatory is the second historic place of the sea, added on 18 December 2026 at the founder's word: it stands
// on a shelf of the reef's wall some twenty-six metres down, deeper and dimmer than the court, and on the other side
// of the place where a visit begins from it, so that the radar shows the two in opposite directions.
//
// Its own frame: x is metres east of its middle, z metres south, y metres above its floor. It is not turned: its arc
// lies in the meridian, north to south, as the arc of an observatory must.
import type { Solid } from "../../ui/diver";
import { seeded } from "../reef/rocks";

/** the key of the landmark in data/signatures.json */
export const KEY = "meridian-observatory";

/** The dusk of the shelf: whole within `near` metres of the observatory's middle, gone beyond `far`. */
export const DUSK = { near: 20, far: 62 } as const;

/** The round wall (the drum): radii to its faces, and the height it stood to. */
export const DRUM = { out: 10.4, in: 9.5, full: 9.6, parts: 120 } as const;
/** The platform it stands on, and the step round it. */
export const PLINTH = { r: 12.1, step: 12.45, drop: 0.28 } as const;
/** The portal on the north side: half its width, its height, its depth, and the pointed opening through it. */
export const PORTAL = { half: 3.1, high: 10.6, front: -11.35, back: -9.25, open: { half: 1.5, spring: 4.6, apart: 0.55 } } as const;
/** bearings (radians from north) within which the drum gives way to the portal */
export const PORTAL_GAP = 0.31;
/** The two round towers that flank the portal: where, how wide, how high each still stands. */
export const TOWERS = [
  { x: 3.95, z: -10.45, r: 0.85, high: 11.4, whole: true },
  { x: -3.95, z: -10.45, r: 0.85, high: 5.4, whole: false },
] as const;

/**
 * The great arc: a sixth of a circle in the meridian, its foot just inside the portal and its head at the top of the
 * south wall. `r` is the circle's radius, (`z`, `y`) its middle; `half` is half the width of the masonry that
 * carries it, `rail` the nearer edge of each marble rail from the middle line and `railWide` its width.
 */
export const ARC = { r: 18, z: -6, y: 18.3, half: 1.75, rail: 0.4, railWide: 0.3, railHigh: 0.24, end: 9.5 } as const;
/** how far round the arc goes, radians from straight down */
export const ARC_SWEEP = Math.asin((ARC.end - ARC.z) / ARC.r);
/** A place on the arc's line, `phi` radians round from its foot: metres south and metres above the floor. */
export const arcAt = (phi: number): { z: number; y: number } => ({ z: ARC.z + ARC.r * Math.sin(phi), y: ARC.y - ARC.r * Math.cos(phi) });
/** The height of the arc's masonry at a place along it (metres south of the middle), or 0 beyond its ends. */
export function arcTop(z: number): number {
  if (z < ARC.z - 0.6 || z > ARC.end) return 0;
  if (z <= ARC.z) return ARC.y - ARC.r;
  return ARC.y - Math.sqrt(ARC.r * ARC.r - (z - ARC.z) ** 2);
}
/**
 * The trench: the lowest stretch of the arc lies in a channel cut down through the platform, as the arc at Samarqand
 * lay in a trench cut into the rock of its hill. `half` is half its width, `z0` and `z1` its ends, `deep` its depth.
 */
export const TRENCH = { half: ARC.half + 0.85, z0: -7.5, z1: 1.6, deep: 1.1 } as const;
/** Is a place of the floor over the trench (the arc's own masonry, which stands in it, is not)? */
export const inTrench = (x: number, z: number): boolean => Math.abs(x) < TRENCH.half && z > TRENCH.z0 && z < TRENCH.z1 && !(Math.abs(x) <= ARC.half && z >= ARC.z - 0.6);
/** The two ways under the arc that a diver can swim through: middle, half width, spring and how far apart the arch's two centres are. */
export const UNDER = [
  { z: 4.2, half: 0.8, spring: 1.3, apart: 0.35 },
  { z: 7.3, half: 1.0, spring: 2.9, apart: 0.45 },
] as const;
/** how high a pointed arch stands over its spring */
export const rise = (half: number, apart: number): number => Math.sqrt((half + apart) ** 2 - apart ** 2);

/** The instrument: where its pedestal stands, how high the middle of the sphere is, and the sphere's radius. */
export const SPHERE = { x: 5.6, z: -1.2, y: 2.05, r: 0.86, pedestal: 0.95 } as const;
/** the latitude of Samarqand, degrees: the instrument's pole is raised by it */
export const LATITUDE = 39.67;
/** the tilt of the ecliptic that Ulugh Beg's observatory measured, degrees (23° 30′ 17″) */
export const OBLIQUITY = 23.505;
/** how many stars the catalogue of the Zij-i Sultani holds, and so how many brass stars are set in the floor */
export const STARS = 1018;

const TAU = Math.PI * 2;
/** the bearing of a place from the middle: 0 north, rising toward the east */
export const bearing = (x: number, z: number): number => Math.atan2(x, -z);

// How high the wall still stands, round from the south by the west to the south again: whole behind the head of
// the arc, breached on the west, where a diver can swim in over the fallen brick.
const STANDING: readonly (readonly [number, number])[] = [
  [-Math.PI, 9.2], [-2.75, 8.4], [-2.4, 5.6], [-2.1, 2.6], [-1.9, 0.9], [-1.62, 0.6], [-1.4, 1.6], [-1.15, 3.4], [-0.75, 5.6], [-0.32, 7.2],
  [0.32, 7.8], [0.8, 6.4], [1.2, 7.0], [1.6, 8.4], [2.2, 9.0], [2.75, 9.6], [Math.PI, 9.2],
];
/**
 * The height of each part of the drum, in order of bearing from the south round by the west. A part in the portal's
 * gap has none. The top is ragged by courses of brick, and level behind the head of the arc.
 */
export function wallHeights(seed: number): number[] {
  const rnd = seeded(seed ^ 0x6d657269);
  const out: number[] = [];
  for (let i = 0; i < DRUM.parts; i++) {
    const a = -Math.PI + ((i + 0.5) / DRUM.parts) * TAU;
    const jitter = rnd();
    if (Math.abs(a) < PORTAL_GAP) {
      out.push(0);
      continue;
    }
    if (Math.PI - Math.abs(a) < 0.2) {
      out.push(9.2);
      continue;
    }
    let k = 1;
    while (k < STANDING.length - 1 && STANDING[k]![0] < a) k++;
    const [a0, h0] = STANDING[k - 1]!;
    const [a1, h1] = STANDING[k]!;
    const h = h0 + ((h1 - h0) * (a - a0)) / (a1 - a0) + (jitter - 0.5) * 1.1;
    out.push(Math.max(0.3, Math.min(DRUM.full, Math.round(h / 0.3) * 0.3)));
  }
  return out;
}
/** Which part of the drum a bearing falls in. */
export const partAt = (a: number): number => Math.max(0, Math.min(DRUM.parts - 1, Math.floor(((a + Math.PI) / TAU) * DRUM.parts)));

/**
 * What a diver cannot pass, in the observatory's own frame: the drum in short lengths, the portal's two jambs and
 * what is over its opening, the towers, the arc's masonry in slices (open where the two ways lead under it), the
 * pedestal and the instrument.
 */
export function solidsOf(heights: readonly number[]): Solid[] {
  const out: Solid[] = [];
  const mid = (DRUM.out + DRUM.in) / 2;
  const thick = (DRUM.out - DRUM.in) / 2;
  // the drum, two parts at a time
  for (let i = 0; i < DRUM.parts; i += 2) {
    const h = Math.max(heights[i]!, heights[i + 1] ?? 0);
    if (h <= 0) continue;
    const a = -Math.PI + ((i + 1) / DRUM.parts) * TAU;
    out.push({ x: mid * Math.sin(a), y: h / 2, z: -mid * Math.cos(a), rx: (mid * TAU) / DRUM.parts + 0.05, ry: h / 2, rz: thick, box: true, yaw: -a });
  }
  // the portal
  const zc = (PORTAL.front + PORTAL.back) / 2;
  const deep = (PORTAL.back - PORTAL.front) / 2;
  const jamb = (PORTAL.half - PORTAL.open.half) / 2;
  out.push({ x: PORTAL.open.half + jamb, y: PORTAL.high / 2, z: zc, rx: jamb, ry: PORTAL.high / 2, rz: deep, box: true });
  out.push({ x: -PORTAL.open.half - jamb, y: 3.8, z: zc, rx: jamb, ry: 3.8, rz: deep, box: true });
  const apex = PORTAL.open.spring + rise(PORTAL.open.half, PORTAL.open.apart);
  out.push({ x: 0.3, y: (apex + 0.25 + PORTAL.high) / 2 - 0.5, z: zc, rx: PORTAL.open.half + 0.3, ry: (PORTAL.high - apex - 1.25) / 2, rz: deep, box: true });
  for (const t of TOWERS) out.push({ x: t.x, y: t.high / 2, z: t.z, rx: t.r * 0.9, ry: t.high / 2, rz: t.r * 0.9, box: true });
  // the arc's masonry, a metre at a time
  for (let z = ARC.z - 0.5; z < ARC.end; z += 1) {
    const top = Math.min(arcTop(z + 0.5), arcTop(z + 1) || arcTop(z + 0.5));
    if (top <= 0.2) continue;
    let foot = 0;
    for (const u of UNDER) if (z + 1 > u.z - u.half && z < u.z + u.half) foot = u.spring + rise(u.half, u.apart) + 0.05;
    if (top - foot < 0.2) continue;
    out.push({ x: 0, y: (top + foot) / 2, z: z + 0.5, rx: ARC.half, ry: (top - foot) / 2, rz: 0.5, box: true });
  }
  // (and its footing, down in the trench)
  out.push({ x: 0, y: -TRENCH.deep / 2, z: (ARC.z - 0.6 + TRENCH.z1) / 2, rx: ARC.half, ry: TRENCH.deep / 2, rz: (TRENCH.z1 - ARC.z + 0.6) / 2, box: true });
  // the pedestal, and the instrument on it
  out.push({ x: SPHERE.x, y: SPHERE.pedestal / 2, z: SPHERE.z, rx: 0.7, ry: SPHERE.pedestal / 2, rz: 0.7, box: true });
  out.push({ x: SPHERE.x, y: SPHERE.y, z: SPHERE.z, rx: SPHERE.r * 0.95, ry: SPHERE.r * 0.95, rz: SPHERE.r * 0.95 });
  return out;
}

/** The height of what the observatory gives a diver to swim over, from its floor: its platform, the trench the arc lies in, and the step round it; nothing outside. */
export function floorOf(x: number, z: number): number | null {
  const r = Math.hypot(x, z);
  if (inTrench(x, z)) return -TRENCH.deep;
  if (r <= PLINTH.r) return 0;
  if (r <= PLINTH.step) return -PLINTH.drop;
  return null;
}

/** Where the museum's records are met, in the observatory's own frame. */
export const PLAQUES = [
  // before the portal: the observatory itself
  { id: "invention/samarqand-observatory", x: 0, y: 2.4, z: PORTAL.front - 2.2, r: 4.2, note: "own_observatory", also: ["person/ulugh-beg", "place/samarqand", "building/maragha-observatory"] },
  // at the foot of the arc: the great meridian instrument
  { id: "invention/fakhri-sextant-rayy", x: 0, y: 1.7, z: ARC.z + 1.4, r: 3.3, note: "own_arc", also: ["invention/samarqand-observatory", "invention/sine-quadrant"] },
  // at the instrument: the star tables that such instruments were made for
  { id: "invention/ulugh-beg-zij", x: SPHERE.x, y: SPHERE.y, z: SPHERE.z, r: 3.0, note: "own_sphere", also: ["person/ulugh-beg", "person/ali-qushji", "person/al-kashi", "invention/spherical-astrolabe"] },
] as const;
