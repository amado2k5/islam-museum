// The astrolabe of the court: one instrument that exists, rebuilt by rule and enlarged to a metre across so that a
// diver can swim round it and between its parts.
//
// It is the astrolabe of the museum's record `object/astrolabe-umar-ibn-yusuf`: the Metropolitan Museum of Art's
// 91.1.535a–h, which the Met dates to 690 of the Hijra (1291) and gives to the Rasulid prince ʿUmar ibn Yusuf of
// Yemen. The Met publishes the object's record and its photographs as public domain under its Open Access policy
// (object 444408, read on 9 December 2026). The photographs were studied in a browser; none was copied, and no
// photograph is used here as a surface. This is a reconstruction and not a cast, and it says of each part where
// that part comes from.
//
// From the Met's measures: the case is 15.6 cm across and 0.6 cm thick, and stands 19.4 cm with its bracket; the
// rete and the plates are 12.7 cm across. Every length here is in radii of the case, so the rete's radius is
// 12.7/15.6 and half the case's thickness 0.6/15.6.
//
// Counted in the Met's photographs, each ring straightened into a strip and its cells counted:
//   - the limb of the face: seventy-two cells of five degrees, and inside them a scale of single degrees;
//   - the back: the same two rings, round its upper half only; then a register of sixty cells of six degrees, a
//     narrow one of twelve cells of thirty, and two of thirty-six cells of ten, round a plain middle crossed by
//     two diameters. The breadths of the registers were measured on the strip, to a few hundredths of the radius;
//   - the rete: a broad outer band, open at the top where the ring of the ecliptic touches it, hooked at its left
//     end and drawn out to a long point at its right; the whole ring of the ecliptic; one straight bar through the
//     hub; a strut from the hub down to the ring; an arc under the ring, tied to the band at both its ends, with
//     the knob that turns the rete at its right end; and a short strut on the right from the ring to the band.
//     The band carries a table in two rows: thirty cells from that short strut round the bottom to the bar's left
//     end (the Met says the twenty-eight lunar mansions are named on the band; two more cells name stars whose
//     pointers stand on it), and cells of the same breadth on up the left arm, which were not counted one by one;
//   - the plate that the Met photographs (91.1.535d, one side): its circles of altitude stand six degrees apart
//     and its arcs of bearing ten; the hours are drawn under the horizon between the two tropics; it has a notch
//     at its foot. The builder reads the latitude cut on it as twenty-one degrees and its longest day as thirteen
//     hours and a third. By the rule the longest day at twenty-one degrees is thirteen hours and seventeen
//     minutes, so the two readings agree to three minutes, and both agree with where the plate's zenith stands.
//     That reading is the builder's, from the photograph: it is not a published one.
//
// By rule, as on every astrolabe (nothing on the plate or among the pointers is placed by eye): the face is the
// stereographic projection of the sky from the south celestial pole on to the plane of the equator.
//   - a point of declination d falls at a distance R·tan((90° − d)/2) from the pole, R being the equator's radius;
//   - the plate is cut at the tropic of Capricorn, and carries the equator and the tropic of Cancer as circles;
//   - for its latitude every circle of equal altitude is a circle on the plate, and every line of equal bearing an
//     arc through the zenith; under the horizon the arcs of the unequal hours divide the night into twelve;
//   - each pointer's tip stands at its star's place for the year 1291: the place of the year 2000 carried back by
//     the precession of the equinoxes (some 9.9° along the ecliptic). A star's own drift across the sky is left
//     out; Arcturus, the worst of these, is under half a degree out for it.
//
// DIVE's own, and to be taken as that:
//   - which stars are pointed to. Six names were read on the rete in the photograph, each on a pointer that stands
//     where this rule puts that star: Rigel, Sirius, Procyon, Regulus, Spica and Alphecca. The other thirteen are
//     DIVE's choice among stars common on astrolabes. The original's pointers were not counted;
//   - the shapes of the pointers (a stepped foot where the name is cut on the original, and a curved blade from
//     it), which follow the manner of the original's daggers and claws and trace none of them;
//   - the pierced work of the bracket: its outline, its two scrolls and its height are from the photographs, its
//     piercing is in the manner seen and is not a tracing;
//   - the ring of the ecliptic divides each sign into five parts of six degrees, as the back and the plate divide
//     by sixes; its own scale could not be counted in the photograph;
//   - the wear and the colour of the brass, the marks of the lathe and the file in it, and the sea's pitting.
//     The Met's record names an inlay of silver; none is shown.
//
// Left out, and the card beside the instrument says so:
//   - every letter, numeral and sign. The original names its stars, its signs, its mansions and its maker, and
//     numbers its scales; here every cell stands empty. DIVE cuts no writing that it has not from a published
//     reading, letter for letter, and has none for this instrument's cells;
//   - round the lower half of the back's rim, the maker's inscription (on the left) and a short scale with its
//     words (on the right) that could not be made out: the band is left plain there;
//   - two lines on the plate that are labelled for the afternoon prayer, whose rule was not established;
//   - the other plates, and a second hole in the back above the middle.
//
// As a diver comes close the instrument opens: the plate, the rete and the rule lift off the case along the pin,
// and the alidade stands off the back, so that each can be seen by itself. The rete turns all the while, once round
// in three minutes, as the sky turns once in a day.
import * as THREE from "three/webgpu";
import { float, length, max, mix, mx_fractal_noise_float, mx_noise_float, normalLocal, normalWorld, normalize, positionLocal, positionWorld, reflectVector, smoothstep, texture, transformNormalToView, vec2, vec3 } from "three/tsl";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { type Medium, daylight, seaAround } from "../optics";
import type { F, V3 } from "../tsl";
import { type Drawing, type Pattern, pattern } from "./patterns";

const DEG = Math.PI / 180;
/** the latitude the plate is cut for: the one read on the photographed side of the instrument's own plate */
export const LATITUDE = 21;
/** the year the instrument is dated to, for which its pointers are set */
export const YEAR = 1291;
/** the tilt of the sun's road to the equator in that year, by the modern rule (23°26′21″ in 2000, and 47″ more for each century before) */
export const OBLIQUITY = 23.531;
// (lengths in radii of the case)
/** the plates and the rete: 12.7 cm across in a case of 15.6 */
export const PLATE = 12.7 / 15.6;
/** half the case's thickness: 0.6 cm in a case of 15.6 across */
export const THICK = 0.6 / 15.6;
const R_EQ = PLATE / Math.tan((45 + OBLIQUITY / 2) * DEG);
const R_CAN = R_EQ * Math.tan((45 - OBLIQUITY / 2) * DEG);
/** the wall of the hollow that the plates lie in */
const LIMB = PLATE + 0.012;
/** the rete at rest: the first point of Capricorn at the top, under the bracket */
const RETE0 = -180 * DEG;
/** how far apart the plate's circles of altitude stand, and its arcs of bearing (degrees) */
export const ALTITUDES = 6;
export const BEARINGS = 10;

/** The limb of the face, from the photograph: a band of cells, and inside it the scale of single degrees. */
export const FACE = { cells: 72, band: [0.865, 0.993], degrees: [0.83, 0.865] } as const;
/**
 * The back, from the photograph, from the rim inward: the cells and the degrees of the altitude scale (round the
 * upper half only), a fillet, and four registers of cells round a plain middle. `under` is a fine line that parts
 * a small mark from the sign over it in each cell of the first register.
 */
export const BACK = {
  rim: [0.906, 0.994],
  degrees: [0.862, 0.906],
  fillet: 0.848,
  registers: [
    { from: 0.675, to: 0.848, cells: 60, under: 0.705 },
    { from: 0.583, to: 0.675, cells: 12, under: 0 },
    { from: 0.474, to: 0.583, cells: 36, under: 0 },
    { from: 0.352, to: 0.474, cells: 36, under: 0 },
  ],
} as const;
/**
 * The rete's frame, from the photograph. Angles are in degrees from the right-hand end of the level bar, counted
 * anticlockwise, with the rete at rest (Capricorn at the top, 90).
 */
export const RETE = {
  /** the outer band's breadth, and the ecliptic ring's */
  band: 0.14 * PLATE,
  ring: 0.11 * PLATE,
  /** the band: from its hooked end on the left, round by the bottom, to where its right arm begins to narrow; and that arm's point */
  from: 135,
  to: 392,
  tip: 415.5,
  /** the band's table: where its first cell begins on the right, how many cells run clockwise from there to the bar's left end, how many in all, and a cell's breadth */
  first: 13.4,
  table: 30,
  cells: 37,
  cell: 193.4 / 30,
  /** the arc under the ring: its ends, and its breadth inward from the equator's circle */
  arc: { from: 204, to: 327, breadth: 0.072 * PLATE },
  /** the short strut on the right */
  strut: 25.5,
  /** the hub: its hole and its rim */
  hub: [0.05 * PLATE, 0.125 * PLATE],
  /** half the level bar's breadth */
  bar: 0.031 * PLATE,
} as const;

/**
 * The stars of the rete: right ascension in hours and declination in degrees for the year 2000. The last mark is
 * set on the six whose names were read on the original in the Met's photograph; the rest are DIVE's choice.
 */
export const STARS: readonly (readonly [name: string, ra: number, dec: number, read?: boolean])[] = [
  ["Alpheratz", 0.14, 29.09],
  ["Algol", 3.136, 40.96],
  ["Aldebaran", 4.599, 16.51],
  ["Rigel", 5.242, -8.2, true],
  ["Capella", 5.278, 46.0],
  ["Betelgeuse", 5.919, 7.41],
  ["Sirius", 6.752, -16.72, true],
  ["Procyon", 7.655, 5.22, true],
  ["Alphard", 9.46, -8.66],
  ["Regulus", 10.139, 11.97, true],
  ["Denebola", 11.818, 14.57],
  ["Spica", 13.42, -11.16, true],
  ["Arcturus", 14.261, 19.18],
  ["Alphecca", 15.578, 26.71, true],
  ["Rasalhague", 17.582, 12.56],
  ["Vega", 18.616, 38.78],
  ["Altair", 19.846, 8.87],
  ["Deneb", 20.69, 45.28],
  ["Markab", 23.079, 15.21],
];

type P2 = [number, number];
const polar = (r: number, degrees: number): P2 => [r * Math.cos(degrees * DEG), r * Math.sin(degrees * DEG)];
/**
 * A star's place carried from the year 2000 to another year by the precession of the equinoxes (the angles of
 * the International Astronomical Union's 1976 rule). Right ascension in hours, declination in degrees. The star's
 * own drift across the sky is not carried.
 */
export function precess(raHours: number, dec: number, year: number): [number, number] {
  const t = (year - 2000) / 100;
  const sec = DEG / 3600;
  const zeta = (2306.2181 * t + 0.30188 * t * t + 0.017998 * t * t * t) * sec;
  const z = (2306.2181 * t + 1.09468 * t * t + 0.018203 * t * t * t) * sec;
  const theta = (2004.3109 * t - 0.42665 * t * t - 0.041833 * t * t * t) * sec;
  const a = raHours * 15 * DEG + zeta;
  const d = dec * DEG;
  const A = Math.cos(d) * Math.sin(a);
  const B = Math.cos(theta) * Math.cos(d) * Math.cos(a) - Math.sin(theta) * Math.sin(d);
  const C = Math.sin(theta) * Math.cos(d) * Math.cos(a) + Math.cos(theta) * Math.sin(d);
  const ra = (((Math.atan2(A, B) + z) / DEG) % 360 + 360) % 360;
  return [ra / 15, Math.asin(Math.max(-1, Math.min(1, C))) / DEG];
}
/** distance from the pole of a point of the given declination */
export const poleDistance = (dec: number): number => R_EQ * Math.tan(((90 - dec) / 2) * DEG);
/** where on the rete a point of the sky falls */
export function onRete(raHours: number, dec: number): P2 {
  const a = raHours * 15 * DEG + RETE0;
  const r = poleDistance(dec);
  return [r * Math.cos(a), r * Math.sin(a)];
}
/** where on the rete the tip of a star's pointer stands: the star's place in the year the instrument was made */
export const pointed = (star: number): P2 => onRete(...precess(STARS[star]![1], STARS[star]![2], YEAR));
/** the point of the ecliptic at a longitude (degrees), on the rete */
export function onEcliptic(longitude: number): P2 {
  const l = longitude * DEG;
  const e = OBLIQUITY * DEG;
  const ra = Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l));
  const dec = Math.asin(Math.sin(e) * Math.sin(l));
  return onRete(((ra / DEG + 360) % 360) / 15, dec / DEG);
}
/** the circle of equal altitude on the plate: its centre's height on the meridian line, and its radius */
export function almucantar(altitude: number, latitude = LATITUDE): { y: number; r: number } {
  const k = Math.sin(latitude * DEG) + Math.sin(altitude * DEG);
  return { y: (R_EQ * Math.cos(latitude * DEG)) / k, r: (R_EQ * Math.cos(altitude * DEG)) / k };
}
/** the circle of equal bearing (degrees from the meridian) on the plate */
export function azimuth(bearing: number, latitude = LATITUDE): { x: number; y: number; r: number } {
  const c = Math.cos(latitude * DEG);
  return { x: R_EQ / (c * Math.tan(bearing * DEG)), y: -R_EQ * Math.tan(latitude * DEG), r: R_EQ / (c * Math.abs(Math.sin(bearing * DEG))) };
}
/** the ring of the ecliptic on the rete: its centre (toward Capricorn) and the radius of its outer edge, which is the ecliptic itself */
const CAPRICORN = 270 * DEG + RETE0;
export const ECLIPTIC = { x: Math.cos(CAPRICORN) * ((PLATE - R_CAN) / 2), y: Math.sin(CAPRICORN) * ((PLATE - R_CAN) / 2), r: (PLATE + R_CAN) / 2 };

// ---------------------------------------------------------------------------------------------------------------
// What is cut into the brass: drawn as lines, and read by the surface as colour, depth and gloss

const GROUND = ["rgb(196,150,66)", "#ffffff", "rgb(96,96,96)"] as const;
const CUT = ["rgb(58,44,22)", "#000000", "rgb(215,215,215)"] as const;

type Path = (c: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number, S: number) => void;
interface Pen {
  /** a line of a width in thousandths of the instrument's radius; the path is given in the instrument's own lengths */
  line(width: number, path: Path, dash?: number[]): void;
  /** every line until `done` is kept inside the given circles (each as centre and radius) */
  within(circles: readonly (readonly [number, number, number])[], draw: () => void): void;
}
function pen(d: Drawing): Pen {
  const S = d.size / 2;
  const X = (x: number): number => S + x * S;
  const Y = (y: number): number => S - y * S;
  const layers = [d.colour, d.height, d.rough];
  layers.forEach((c, k) => {
    c.fillStyle = GROUND[k]!;
    c.fillRect(0, 0, d.size, d.size);
    c.lineCap = "butt";
    c.lineJoin = "round";
  });
  return {
    line(width, path, dash) {
      layers.forEach((c, k) => {
        c.strokeStyle = CUT[k]!;
        c.lineWidth = Math.max(1.2, (width / 1000) * S);
        c.setLineDash(dash ? dash.map((v) => v * S) : []);
        c.beginPath();
        path(c, X, Y, S);
        c.stroke();
      });
    },
    within(circles, draw) {
      for (const c of layers) {
        c.save();
        for (const [x, y, r] of circles) {
          c.beginPath();
          c.arc(X(x), Y(y), r * S, 0, Math.PI * 2);
          c.clip();
        }
      }
      draw();
      for (const c of layers) c.restore();
    },
  };
}
const circle = (x: number, y: number, r: number): Path => (c, X, Y, S) => {
  c.moveTo(X(x) + r * S, Y(y));
  c.arc(X(x), Y(y), r * S, 0, Math.PI * 2);
};
const segment = (a: P2, b: P2): Path => (c, X, Y) => {
  c.moveTo(X(a[0]), Y(a[1]));
  c.lineTo(X(b[0]), Y(b[1]));
};
const along = (pts: readonly P2[]): Path => (c, X, Y) => {
  pts.forEach((p, i) => (i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))));
};
/** part of a circle round the middle, from one angle to another (degrees) */
const arc = (r: number, from: number, to: number): Path => {
  const pts: P2[] = [];
  const n = Math.max(8, Math.ceil(Math.abs(to - from) / 1.5));
  for (let i = 0; i <= n; i++) pts.push(polar(r, from + ((to - from) * i) / n));
  return along(pts);
};
/** divisions round a circle: one every `step` degrees from r0 out to r1 */
const divisions = (step: number, r0: number, r1: number, from = 0, to = 360): Path => (c, X, Y) => {
  const n = Math.round((to - from) / step);
  for (let i = 0; i <= n; i++) {
    const a = from + i * step;
    if (to - from >= 360 && i === n) break;
    const cs = Math.cos(a * DEG);
    const sn = Math.sin(a * DEG);
    c.moveTo(X(cs * r0), Y(sn * r0));
    c.lineTo(X(cs * r1), Y(sn * r1));
  }
};
/** the arc of the circle through three points, from the first to the last by way of the second */
function through(a: P2, b: P2, c: P2, steps = 28): P2[] {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  if (Math.abs(d) < 1e-9) return [a, b, c];
  const a2 = a[0] * a[0] + a[1] * a[1];
  const b2 = b[0] * b[0] + b[1] * b[1];
  const c2 = c[0] * c[0] + c[1] * c[1];
  const ox = (a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d;
  const oy = (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d;
  const r = Math.hypot(a[0] - ox, a[1] - oy);
  const t0 = Math.atan2(a[1] - oy, a[0] - ox);
  const turn = (t: number): number => ((t - t0 + Math.PI * 4) % (Math.PI * 2));
  const t1 = turn(Math.atan2(b[1] - oy, b[0] - ox));
  const t2 = turn(Math.atan2(c[1] - oy, c[0] - ox));
  // (if the middle point is not met on the way round to the last, the way is the other one)
  const sweep = t1 < t2 ? t2 : t2 - Math.PI * 2;
  const out: P2[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = t0 + (sweep * i) / steps;
    out.push([ox + Math.cos(t) * r, oy + Math.sin(t) * r]);
  }
  return out;
}

/** The points where the arcs of the unequal hours cross one of the plate's three circles, under the horizon. */
export function hourPoints(radius: number, latitude = LATITUDE): P2[] {
  const h = almucantar(0, latitude);
  const t0 = Math.asin(Math.max(-1, Math.min(1, (radius * radius + h.y * h.y - h.r * h.r) / (2 * radius * h.y))));
  const span = Math.PI + 2 * t0;
  const out: P2[] = [];
  for (let i = 1; i < 12; i++) {
    const t = Math.PI - t0 + (span * i) / 12;
    out.push([radius * Math.cos(t), radius * Math.sin(t)]);
  }
  return out;
}

/** The face: the limb's cells and its degrees, and inside them the plate for the latitude. */
function faceOf(size: number): Pattern {
  return pattern(size, 0.0007, (d) => {
    const p = pen(d);
    // ---- the limb: seventy-two cells of five degrees, each empty, and the single degrees inside them
    for (const r of [FACE.band[1], FACE.band[0], FACE.degrees[0]]) p.line(2.6, circle(0, 0, r));
    p.line(2.8, divisions(360 / FACE.cells, FACE.band[0], FACE.band[1]));
    p.line(1.5, divisions(1, FACE.degrees[0], FACE.degrees[1]));
    // ---- the plate
    const plate: readonly [number, number, number] = [0, 0, PLATE];
    p.line(3, circle(0, 0, PLATE - 0.004));
    p.within([plate], () => {
      p.line(2.6, circle(0, 0, R_EQ));
      p.line(2.6, circle(0, 0, R_CAN));
      p.line(2.2, segment([0, -PLATE], [0, PLATE]));
      p.line(2.2, segment([-PLATE, 0], [PLATE, 0]));
      // the horizon, and the circles of altitude above it, six degrees apart, closing on the zenith
      const horizon = almucantar(0);
      p.line(4.2, circle(0, horizon.y, horizon.r));
      for (let a = ALTITUDES; a < 90; a += ALTITUDES) {
        const k = almucantar(a);
        p.line(a % 30 === 0 ? 2.6 : 1.7, circle(0, k.y, k.r));
      }
      // the unequal hours of the night, from the one tropic to the other
      const cancer = hourPoints(R_CAN);
      const equator = hourPoints(R_EQ);
      const capricorn = hourPoints(PLATE);
      for (let i = 0; i < 11; i++) p.line(i === 5 ? 2.4 : 1.8, along(through(cancer[i]!, equator[i]!, capricorn[i]!)));
      // the bearings, over the horizon only
      p.within([[0, horizon.y, horizon.r]], () => {
        for (let b = BEARINGS; b < 180; b += BEARINGS) {
          const k = azimuth(b);
          p.line(b === 90 ? 2.6 : 1.5, circle(k.x, k.y, k.r));
        }
      });
    });
    p.line(3, circle(0, 0, 0.05));
  });
}

/** The back: the altitude scale round the upper half of the rim, and the four registers of empty cells. */
function backOf(size: number): Pattern {
  return pattern(size, 0.0007, (d) => {
    const p = pen(d);
    const B = BACK;
    p.line(2.6, circle(0, 0, B.rim[1]));
    p.line(2.6, circle(0, 0, B.fillet));
    // the upper half: cells of five degrees and the single degrees inside them. The lower half of the band is
    // left plain: the original carries its maker's inscription there, and a short scale that was not made out.
    p.line(2.4, arc(B.rim[0], 0, 180));
    p.line(2.2, arc(B.degrees[0], 0, 180));
    p.line(2.8, divisions(5, B.rim[0], B.rim[1], 0, 180));
    p.line(1.5, divisions(1, B.degrees[0], B.degrees[1], 0, 180));
    p.line(2.8, divisions(180, B.fillet, B.rim[1], 0, 180));
    // the registers: each its own count of cells, and the twelve signs' lines through them all
    for (const g of B.registers) {
      p.line(2.6, circle(0, 0, g.from));
      p.line(g.cells === 12 ? 3 : 2.1, divisions(360 / g.cells, g.from, g.to));
      if (g.under) p.line(1.3, circle(0, 0, g.under));
    }
    p.line(3.2, divisions(30, B.registers[3].from, B.registers[0].to));
    // the plain middle, crossed by the level line and the upright
    const m = B.registers[3].from;
    p.line(2.2, segment([-m, 0], [m, 0]));
    p.line(2.2, segment([0, -m], [0, m]));
    p.line(3, circle(0, 0, 0.05));
  });
}

/** What is cut on the rete: the ecliptic's divisions, the band's empty table, and a line chased along each member. */
function reteOf(size: number): Pattern {
  return pattern(size, 0.0007, (d) => {
    const p = pen(d);
    const E = ECLIPTIC;
    // ---- the ring of the ecliptic: its twelve signs, and each sign in five parts of six degrees. The divisions
    // run toward the pole, as they do on the instrument, and not toward the ring's own middle.
    p.line(1.8, circle(E.x, E.y, E.r - 0.005));
    p.line(1.8, circle(E.x, E.y, E.r - RETE.ring + 0.005));
    p.line(1.5, circle(E.x, E.y, E.r - RETE.ring * 0.34));
    const toward = (step: number, share: number, skip: number): Path => (c, X, Y) => {
      for (let l = 0; l < 360; l += step) {
        if (skip && l % skip === 0) continue;
        const [x, y] = onEcliptic(l);
        const r = Math.hypot(x, y);
        // (how far along the line to the pole it is across this share of the ring)
        const cos = ((x - E.x) * x + (y - E.y) * y) / (E.r * r);
        const k = (RETE.ring * share) / Math.max(0.5, cos) / r;
        c.moveTo(X(x * (1 - 0.004 / r)), Y(y * (1 - 0.004 / r)));
        c.lineTo(X(x * (1 - k)), Y(y * (1 - k)));
      }
    };
    p.line(1.5, toward(6, 0.34, 30));
    p.line(3, toward(30, 0.96, 0));
    // ---- the outer band: a line along each edge, one between its two rows, and the cells of its table
    const inner = PLATE - RETE.band;
    p.line(1.8, arc(PLATE - 0.005, RETE.from - 4, RETE.tip - 2));
    p.line(1.8, arc(inner + 0.005, RETE.from + 3, RETE.to));
    p.line(1.6, arc(inner + RETE.band * 0.46, RETE.first - RETE.cells * RETE.cell, RETE.first));
    p.line(2.2, (c, X, Y) => {
      for (let i = 0; i <= RETE.cells; i++) {
        const a = RETE.first - i * RETE.cell;
        const [x0, y0] = polar(inner + 0.005, a);
        const [x1, y1] = polar(PLATE - 0.005, a);
        c.moveTo(X(x0), Y(y0));
        c.lineTo(X(x1), Y(y1));
      }
    });
    // ---- the bar, the arc under the ring, and the hub
    for (const side of [-1, 1]) {
      p.line(1.5, segment([-inner, side * (RETE.bar - 0.006)], [-RETE.hub[1], side * (RETE.bar - 0.006)]));
      p.line(1.5, segment([RETE.hub[1], side * (RETE.bar - 0.006)], [inner, side * (RETE.bar - 0.006)]));
    }
    p.line(1.5, arc(R_EQ - 0.005, RETE.arc.from, RETE.arc.to));
    p.line(1.5, arc(R_EQ - RETE.arc.breadth + 0.005, RETE.arc.from, RETE.arc.to));
    p.line(1.8, circle(0, 0, RETE.hub[1] - 0.006));
    p.line(1.8, circle(0, 0, RETE.hub[0] + 0.006));
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Brass that has been under the sea

/**
 * The light that polished metal gives back: the window of sky overhead, the dark blue of the water round, the sand
 * in the sun below (`seaAround`). It is given at its true strength: metal under water is a dark mirror with a
 * bright top and a warm foot, and it is by that contrast, not by being pale, that it reads as metal.
 */
export function surroundings(m: Medium, rough?: F): V3 {
  const depth = max(positionWorld.y.negate(), 0) as unknown as F;
  // (a rough mirror smears what it shows by about the square of its roughness)
  return seaAround(m, reflectVector as unknown as V3, depth, 1.2, rough ? (rough.mul(rough).mul(0.9) as unknown as F) : float(0));
}

/**
 * Brass, cut and aged. `face` is what is cut into the side that looks forward (toward +z of the part), `back` into
 * the other; either may be absent. `outside` keeps what is cut on the face to the part of it farther than that
 * from the middle (the case's limb, and not the floor of its hollow). The sea has greened the cuts and crept out
 * from them in patches, and left the proud metal rubbed and still bright.
 */
export function brass(m: Medium, face?: Pattern, back?: Pattern, worn = 0.5, outside = 0): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const pl = positionLocal as unknown as V3;
  const nl = normalLocal as unknown as V3;
  const pw = positionWorld as unknown as V3;
  let colour: V3 = vec3(0.74, 0.54, 0.22);
  let proud: F = float(1);
  let normal: V3 = nl;
  let rough: F = float(0.4);
  const read = (k: Pattern, mirror: number, share: F): void => {
    const uv = vec2(pl.x.mul(0.5 * mirror).add(0.5), pl.y.mul(0.5).add(0.5));
    const c = texture(k.c, uv);
    const d = texture(k.n, uv);
    colour = mix(colour, c.rgb, share);
    proud = mix(proud, c.a, share);
    rough = mix(rough, d.z, share);
    normal = normalize(normal.add(vec3(d.x.mul(2).sub(1).mul(mirror), d.y.mul(2).sub(1), 0).mul(share).mul(1.2)));
  };
  // (the floor of the case's hollow, where the plates lie: it was never rubbed by a hand, and it is dull all over)
  let hollow: F = float(0);
  if (face) {
    const forward = smoothstep(0.5, 0.9, nl.z) as unknown as F;
    const beyond = smoothstep(outside - 0.003, outside + 0.003, length(vec2(pl.x, pl.y))) as unknown as F;
    if (outside > 0) hollow = forward.mul(float(1).sub(beyond)) as unknown as F;
    read(face, 1, outside > 0 ? (forward.mul(beyond) as unknown as F) : forward);
  }
  if (back) read(back, -1, smoothstep(0.5, 0.9, nl.z.negate()));
  // the metal itself is never one colour: redder where the zinc has gone, paler where it is rubbed
  const tone = mx_fractal_noise_float(pw.mul(5.5), 3, 2, 0.5);
  colour = colour.mul(mix(vec3(1.08, 0.94, 0.8), vec3(0.96, 1.02, 1.08), tone.mul(0.5).add(0.5))) as unknown as V3;
  const fine = mx_noise_float(pw.mul(70)).mul(0.5).add(0.5);
  // The tool's marks, which stay with the part: a disc is turned, so the scratches left in it run round its
  // middle; and across them the shorter strokes of the file and the burnisher. They are in the gloss more than
  // in the colour: it is by them that a flat of metal stops looking like a flat of paint.
  const round = length(vec2(pl.x, pl.y));
  const turned = mx_noise_float(vec3(round.mul(380), pl.z.mul(40), 3.7)).mul(0.65).add(mx_noise_float(vec3(round.mul(1150), pl.z.mul(40), 9.1)).mul(0.35));
  const filed = mx_noise_float(vec3(pl.x.mul(46).add(pl.y.mul(31)), pl.y.mul(520).sub(pl.x.mul(350)), pl.z.mul(60)));
  const marks = turned.mul(0.7).add(filed.mul(0.3)) as unknown as F;
  rough = rough.add(marks.mul(0.09)).clamp(0.12, 1) as unknown as F;
  colour = colour.mul(marks.mul(0.05).add(1)) as unknown as V3;
  // and the sea's: pits where the metal has been eaten, each a dark point with no shine in it
  const pits = smoothstep(0.62, 0.74, mx_noise_float(pw.mul(210)).mul(0.6).add(mx_noise_float(pw.mul(33).add(vec3(1.7, 5.2, 8.8))).mul(0.4))) as unknown as F;
  // Brass that has lain in the sea is not bright all over. Most of it has gone to a brown-black tarnish that
  // hardly shines; the bright metal is left where it stands proud and is rubbed, along the rims and the raised
  // lines. That, and not one gold colour, is what makes it read as old metal.
  // (the tarnish ends in a ragged edge, not in a soft cloud: read as a cloud it lay on the metal as flat patches
  // of brown paint. It creeps in tongues a few millimetres long, and within it the film is thick and thin.)
  const tongues = mx_noise_float(pw.mul(26).add(vec3(7.7, 2.2, 5.1))).mul(0.2).add(mx_noise_float(pw.mul(88).add(vec3(1.4, 6.6, 3.2))).mul(0.1));
  const film = smoothstep(-0.16, 0.12, mx_fractal_noise_float(pw.mul(2.6).add(vec3(4.2, 1.1, 7.7)), 3, 2, 0.55).add(fine.sub(0.5).mul(0.3)).add(tongues));
  const thick = mx_fractal_noise_float(pw.mul(11).add(vec3(2.9, 8.3, 0.7)), 3, 2.1, 0.55).mul(0.5).add(0.5);
  const tarnish = mix(film.mul(float(1).sub(smoothstep(0.72, 0.98, proud).mul(0.35))).mul(0.55 + worn * 0.4).clamp(0, 1), film.mul(0.25).add(0.75), hollow) as unknown as F;
  colour = mix(colour, mix(mix(vec3(0.15, 0.09, 0.04), vec3(0.3, 0.2, 0.08), fine), vec3(0.24, 0.17, 0.1), thick.mul(0.5)), tarnish.mul(thick.mul(0.3).add(0.62))) as unknown as V3;
  // (verdigris comes in small blooms with hard edges, thickest where water lies still, not in soft clouds)
  const bloom = mx_fractal_noise_float(pw.mul(17).add(vec3(3.3, 9.1, 5.7)), 4, 2.1, 0.6);
  const patch = smoothstep(0.46, 0.56, bloom.add(mx_noise_float(pw.mul(3.1)).mul(0.22)));
  const cut = float(1).sub(proud);
  const green = cut.mul(0.95).add(patch.mul(worn).mul(fine.mul(0.35).add(0.65))).clamp(0, 1);
  // (in the cuts it is dark and old; out on the face it is the pale bloom)
  // (a bloom on the face is matt, so the sun lights it fully while the metal beside it only mirrors the dim sea:
  // at the colour it has in the hand it shows as a pale chip of paint. It is given at about half that.)
  // (and the cuts themselves are darker than the metal they are cut in: a line of old green-black, not a line of
  // light. Pale lines on a bright ground read as ink on glass.)
  const verdigris = mix(mix(vec3(0.02, 0.055, 0.045), vec3(0.04, 0.09, 0.07), fine), mix(vec3(0.022, 0.085, 0.07), vec3(0.04, 0.125, 0.1), fine), patch.mul(float(1).sub(cut)));
  // (a chalk of lime on what faces up, as on everything that lies long under the sea)
  const lime = smoothstep(0.55, 0.95, (normalWorld as unknown as V3).y).mul(smoothstep(0.3, 0.7, mx_noise_float(pw.mul(19)))).mul(0.6);
  let c: V3 = mix(colour, verdigris, green);
  c = mix(c, vec3(0.07, 0.05, 0.03), pits.mul(0.7 * worn + 0.25));
  c = mix(c, vec3(0.36, 0.35, 0.3), lime);
  material.colorNode = c;
  material.metalnessNode = float(0.82).sub(tarnish.mul(thick.mul(0.2).add(0.36))).mul(float(1).sub(green)).mul(float(1).sub(pits.mul(0.8))).mul(float(1).sub(lime));
  const roughness = mix(mix(mix(rough.add(tarnish.mul(thick.mul(0.16).add(0.18))).min(0.95), float(0.92), green), float(0.9), pits), float(0.95), lime) as unknown as F;
  material.roughnessNode = roughness;
  material.normalNode = transformNormalToView(normal);
  material.envNode = surroundings(m, roughness);
  return material;
}

// ---------------------------------------------------------------------------------------------------------------
// The parts

const cutOut = { bevelEnabled: true, bevelSize: 0.0035, bevelThickness: 0.0035, bevelSegments: 1, curveSegments: 40 } as const;
function plain(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const out = g.index ? g.toNonIndexed() : g;
  for (const name of Object.keys(out.attributes)) if (name !== "position" && name !== "normal") out.deleteAttribute(name);
  return out;
}
const weld = (parts: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(parts.map(plain), false)!;
function ringOf(cx: number, cy: number, r0: number, r1: number, depth: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.absarc(cx, cy, r1, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(cx, cy, r0, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return new THREE.ExtrudeGeometry(s, { ...cutOut, depth, curveSegments: 72 });
}
function outline(pts: readonly P2[], depth: number, holes: readonly (readonly P2[])[] = []): THREE.BufferGeometry {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  return new THREE.ExtrudeGeometry(s, { ...cutOut, depth });
}
function strut(a: P2, b: P2, width: number, depth: number): THREE.BufferGeometry {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const nx = (-dy / l) * width * 0.5;
  const ny = (dx / l) * width * 0.5;
  return outline([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], depth);
}
/** A leaf: a curved shape that is a point at both its ends, `wide` at its fullest. */
function leaf(a: P2, b: P2, bend: number, wide: number, steps = 9): P2[] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const mid: P2 = [a[0] + dx * 0.5 - (dy / l) * l * bend, a[1] + dy * 0.5 + (dx / l) * l * bend];
  const left: P2[] = [];
  const right: P2[] = [];
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mid[0] + t * t * b[0];
    const y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * mid[1] + t * t * b[1];
    let tx = 2 * (1 - t) * (mid[0] - a[0]) + 2 * t * (b[0] - mid[0]);
    let ty = 2 * (1 - t) * (mid[1] - a[1]) + 2 * t * (b[1] - mid[1]);
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    // (full near its head, drawn out toward its tail)
    const w = wide * 0.5 * Math.sin(Math.PI * Math.pow(t, 0.72));
    left.push([x - ty * w, y + tx * w]);
    right.push([x + ty * w, y - tx * w]);
  }
  return [a, ...left, b, ...right.reverse()];
}
/**
 * A star's pointer, in one piece: a stepped foot against the frame (where the original carries the star's name),
 * shouldered in to a blade that swings out to one side and comes back to its point, the point at the star. `at`
 * places a point given across the edge and out from it.
 */
function pointerShape(far: number, side: number, at: (u: number, v: number) => P2, depth: number): THREE.BufferGeometry {
  const foot = Math.min(0.03, far * 0.3);
  const half = 0.02 + Math.min(0.016, far * 0.08);
  const swing = side * (far > 0.12 ? 0.14 : 0.24) * far;
  const p0: P2 = [side * half * 0.3, foot];
  const p1: P2 = [side * half * 0.3 + swing * 2, foot + (far - foot) * 0.5];
  const p2: P2 = [0, far];
  const w0 = 0.011 + 0.05 * far;
  const left: P2[] = [];
  const right: P2[] = [];
  const N = 12;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const u = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
    const v = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
    let tu = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    let tv = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    const tl = Math.hypot(tu, tv) || 1;
    tu /= tl;
    tv /= tl;
    // (a blade: it swells a little past its root, then runs to the point)
    const w = w0 * (0.5 + 0.9 * t) * Math.pow(1 - t, 0.85) + 0.0015;
    left.push(at(u - tv * w, v + tu * w));
    right.push(at(u + tv * w, v - tu * w));
  }
  const step = half * 0.78;
  return outline([at(-half, -0.006), at(-half, foot * 0.6), at(-step, foot * 0.6), at(-step, foot), ...left, ...right.reverse(), at(step, foot), at(step, foot * 0.6), at(half, foot * 0.6), at(half, -0.006)], depth);
}

/** Where a pointer springs from: a point on an edge of the frame, the way that edge faces, and how far off it the star stands. */
export interface Root {
  at: P2;
  away: P2;
  far: number;
  /** the star stands at the edge itself, or under the metal: it is marked by a tooth on the edge, not by a blade */
  tooth: boolean;
}
/**
 * The edge of the frame that a star's pointer springs from: the nearest one it stands clear of. A star that falls
 * on a member, or within a finger's breadth of its edge, has a tooth on that edge (as Sirius has on the original's
 * band, and Procyon on its arc).
 */
export function rootOf(tip: P2): Root {
  const r = Math.hypot(tip[0], tip[1]);
  const degrees = ((Math.atan2(tip[1], tip[0]) / DEG) % 360 + 360) % 360;
  const out: P2 = [tip[0] / r, tip[1] / r];
  const inn: P2 = [-out[0], -out[1]];
  const inner = PLATE - RETE.band;
  const banded = !(degrees > RETE.to - 360 && degrees < RETE.from);
  // (`slow` is how much farther off an edge must be before another is taken in its place: on the original nothing
  // springs from the outside of the ecliptic's ring, whose edge is the scale; the stars near the pole spring from
  // the hub, and Spica from the bar)
  const edges: { at: P2; away: P2; slow: number }[] = [];
  if (banded) edges.push({ at: polar(inner, degrees), away: inn, slow: 0 });
  const E = ECLIPTIC;
  const ex = tip[0] - E.x;
  const ey = tip[1] - E.y;
  const er = Math.hypot(ex, ey);
  const u: P2 = [ex / er, ey / er];
  if (er >= E.r - RETE.ring / 2) edges.push({ at: [E.x + u[0] * E.r, E.y + u[1] * E.r], away: u, slow: 0.1 });
  else edges.push({ at: [E.x + u[0] * (E.r - RETE.ring), E.y + u[1] * (E.r - RETE.ring)], away: [-u[0], -u[1]], slow: 0 });
  if (Math.abs(tip[0]) > RETE.hub[1] && Math.abs(tip[0]) < inner) edges.push({ at: [tip[0], Math.sign(tip[1] || 1) * RETE.bar], away: [0, Math.sign(tip[1] || 1)], slow: -0.015 });
  if (degrees > RETE.arc.from + 2 && degrees < RETE.arc.to - 2) {
    if (r >= R_EQ - RETE.arc.breadth / 2) edges.push({ at: polar(R_EQ, degrees), away: out, slow: 0 });
    else edges.push({ at: polar(R_EQ - RETE.arc.breadth, degrees), away: inn, slow: 0 });
  }
  edges.push({ at: polar(RETE.hub[1], degrees), away: out, slow: -0.02 });
  let best: Root | undefined;
  let least = Infinity;
  for (const e of edges) {
    const far = (tip[0] - e.at[0]) * e.away[0] + (tip[1] - e.at[1]) * e.away[1];
    const d = Math.max(0, far) + e.slow;
    if (d < least) {
      least = d;
      best = { at: e.at, away: e.away, far, tooth: far < 0.04 };
    }
  }
  return best!;
}

/** The rete: its frame, and a pointer to every star from the nearest part of the frame. */
export function reteShape(depth: number): THREE.BufferGeometry {
  const E = ECLIPTIC;
  const inner = PLATE - RETE.band;
  // ---- the outer band: hooked at its left end, drawn out to a point at its right
  const band: P2[] = [];
  const steps = Math.ceil((RETE.tip - (RETE.from - 4)) / 1.5);
  for (let i = 0; i <= steps; i++) band.push(polar(PLATE, RETE.from - 4 + ((RETE.tip - (RETE.from - 4)) * i) / steps));
  const arm = Math.ceil((RETE.tip - RETE.to) / 1.5);
  for (let i = 1; i <= arm; i++) {
    const s = i / arm;
    band.push(polar(PLATE - RETE.band * Math.pow(s, 1.25), RETE.tip - (RETE.tip - RETE.to) * s));
  }
  const round = Math.ceil((RETE.to - (RETE.from + 3)) / 1.5);
  for (let i = 1; i <= round; i++) band.push(polar(inner, RETE.to - ((RETE.to - (RETE.from + 3)) * i) / round));
  // (the hook: cut in under, and out to a beak that looks along the band)
  band.push(polar(PLATE - RETE.band * 0.5, RETE.from + 0.5), polar(PLATE - RETE.band * 0.2, RETE.from - 8));
  const arcPts: P2[] = [];
  const an = Math.ceil((RETE.arc.to - RETE.arc.from) / 1.5);
  for (let i = 0; i <= an; i++) arcPts.push(polar(R_EQ, RETE.arc.from + ((RETE.arc.to - RETE.arc.from) * i) / an));
  for (let i = an; i >= 0; i--) arcPts.push(polar(R_EQ - RETE.arc.breadth, RETE.arc.from + ((RETE.arc.to - RETE.arc.from) * i) / an));
  const bar = RETE.bar * 2;
  const parts: THREE.BufferGeometry[] = [
    outline(band, depth),
    ringOf(E.x, E.y, E.r - RETE.ring, E.r, depth),
    ringOf(0, 0, RETE.hub[0], RETE.hub[1], depth),
    // the level bar, through the hub from the band to the band
    strut([-(inner + 0.006), 0], [-(RETE.hub[1] - 0.008), 0], bar, depth),
    strut([RETE.hub[1] - 0.008, 0], [inner + 0.006, 0], bar, depth),
    // the strut from the hub down to the ring
    strut([0, -(RETE.hub[1] - 0.008)], [0, -(R_CAN - RETE.ring + 0.008)], bar * 0.62, depth),
    // the arc under the ring, and the two pieces that tie it to the band
    outline(arcPts, depth),
    strut(polar(R_EQ - 0.02, RETE.arc.from + 1.5), polar(inner + 0.006, RETE.arc.from + 6), bar * 0.8, depth),
    strut(polar(R_EQ - 0.02, RETE.arc.to - 1.5), polar(inner + 0.006, RETE.arc.to), bar * 0.9, depth),
    // the short strut on the right, from the ring to the band
    strut(polar(inner - 0.085, RETE.strut), polar(inner + 0.006, RETE.strut), bar * 0.7, depth),
    // the index at the top, where the ecliptic touches the edge
    outline([[-0.02, PLATE - 0.014], [0.02, PLATE - 0.014], [0, PLATE + 0.003]], depth),
    // the knob that turns it, standing off its face by the arc's right-hand tie
    new THREE.CylinderGeometry(0.02, 0.024, 0.05, 14).rotateX(Math.PI / 2).translate(...polar(inner - 0.03, RETE.arc.to), depth + 0.025),
    new THREE.SphereGeometry(0.026, 14, 8).translate(...polar(inner - 0.03, RETE.arc.to), depth + 0.052),
  ];
  STARS.forEach((_, i) => {
    const tip = pointed(i);
    const root = rootOf(tip);
    const across: P2 = [-root.away[1], root.away[0]];
    const at = (u: number, v: number): P2 => [root.at[0] + across[0] * u + root.away[0] * v, root.at[1] + across[1] * u + root.away[1] * v];
    if (root.tooth) {
      // a tooth: two shoulders and a hooked point, standing off the edge at the star (or, for a star under the metal, a little proud of the edge)
      const high = Math.max(0.026, root.far);
      const hook = (i % 2 ? 1 : -1) * 0.008;
      parts.push(outline([at(-0.03, -0.006), at(-0.03, high * 0.3), at(-0.019, high * 0.36), at(hook - 0.006, high * 0.8), at(hook, high), at(hook + 0.007, high * 0.72), at(0.019, high * 0.36), at(0.03, high * 0.3), at(0.03, -0.006)], depth));
      return;
    }
    parts.push(pointerShape(root.far, i % 2 ? 1 : -1, at, depth));
  });
  return weld(parts);
}

/** The bracket's outline on one side, from where it leaves the rim up to its head: the scroll, the shoulder, the cusp. */
function bracketSide(): P2[] {
  const pts: P2[] = [];
  const curve = (a: P2, c: P2, b: P2, n = 6): void => {
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      pts.push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]);
    }
  };
  const start = polar(0.992, 62);
  pts.push(start);
  // out along the rim's shoulder to the scroll, and round it
  const scroll: P2 = [0.548, 0.93];
  const on = (degrees: number): P2 => [scroll[0] + 0.058 * Math.cos(degrees * DEG), scroll[1] + 0.058 * Math.sin(degrees * DEG)];
  curve(start, [0.53, 0.865], on(-60));
  for (let a = -45; a <= 165; a += 15) pts.push(on(a));
  // up the side: a hollow, a shoulder, a cusp, and the head that the shackle is pinned through
  curve(on(165), [0.43, 0.99], [0.365, 1.065]);
  curve([0.365, 1.065], [0.335, 1.125], [0.255, 1.15]);
  curve([0.255, 1.15], [0.175, 1.17], [0.135, 1.235]);
  curve([0.135, 1.235], [0.095, 1.3], [0.045, 1.315]);
  return pts;
}
/** The bracket (the "throne"): pierced, a scroll at each lower corner, sitting on the top of the limb. */
export function throneShape(depth: number): THREE.BufferGeometry {
  const side = bracketSide();
  const pts: P2[] = [...side, ...side.slice().reverse().map(([x, y]) => [-x, y] as P2)];
  for (let a = 114; a >= 66; a -= 4) pts.push(polar(0.992, a));
  // the piercing: leaves in pairs either side of a stem, in the manner of the original's scrollwork
  const leaves: P2[][] = [
    leaf([0.045, 1.035], [0.105, 1.15], 0.25, 0.034),
    leaf([0.13, 1.025], [0.245, 1.105], -0.3, 0.03),
    leaf([0.21, 1.005], [0.35, 1.03], 0.3, 0.026),
    leaf([0.33, 0.975], [0.455, 0.965], -0.35, 0.024),
    leaf([0.05, 1.18], [0.1, 1.245], -0.3, 0.026),
  ];
  const eye: P2[] = [];
  for (let a = 0; a < 360; a += 30) eye.push([0.548 + 0.017 * Math.cos(a * DEG), 0.93 + 0.017 * Math.sin(a * DEG)]);
  const pin: P2[] = [];
  for (let a = 0; a < 360; a += 30) pin.push([0.018 * Math.cos(a * DEG), 1.275 + 0.018 * Math.sin(a * DEG)]);
  const mirror = (h: readonly P2[]): P2[] => h.map(([x, y]) => [-x, y] as P2);
  const holes: P2[][] = [leaf([0, 1.04], [0, 1.135], 0, 0.03), pin, eye, mirror(eye)];
  for (const l of leaves) holes.push(l, mirror(l));
  return outline(pts, depth, holes).translate(0, 0, -depth / 2);
}

/** A rule: a bar through the middle, pointed at both ends, with a boss where the pin passes. */
function ruleShape(length: number, width: number, depth: number, boss: number, swell: number): THREE.BufferGeometry {
  const pts: P2[] = [[-length, 0], [-length + 0.1, width], [-boss, width]];
  for (let i = 1; i < 8; i++) {
    const a = Math.PI - (i / 8) * Math.PI;
    pts.push([Math.cos(a) * boss, width + Math.sin(a) * swell]);
  }
  pts.push([boss, width], [length - 0.1, width], [length, 0], [length - 0.1, -width], [boss, -width]);
  for (let i = 1; i < 8; i++) {
    const a = -(i / 8) * Math.PI;
    pts.push([Math.cos(a) * boss, -width + Math.sin(a) * swell]);
  }
  pts.push([-boss, -width], [-length + 0.1, -width]);
  return outline(pts, depth);
}
/**
 * The alidade of the back, as the photograph shows it: a bar whose one edge runs through the middle, a pointed
 * washer under the pin, a sight standing near each end, and a tube that narrows from the one sight to the other
 * lying along the bar between them. Its face is toward −z (it lies on the back).
 */
export function alidadeShape(): THREE.BufferGeometry {
  const L = 0.9;
  const W = 0.1;
  const pts: P2[] = [[-L, 0], [-0.075, 0], [-0.062, -0.052], [0, -0.108], [0.062, -0.052], [0.075, 0], [L, 0], [0.72, 0.036], [0.665, W], [-0.665, W], [-0.72, 0.036]];
  const thick = 0.011;
  const bar = outline(pts, thick).translate(0, 0, -thick);
  const sights = [-1, 1].map((side) => new THREE.BoxGeometry(0.014, W, 0.1).translate(side * 0.63, W / 2, -thick - 0.05));
  const tube = new THREE.CylinderGeometry(0.019, 0.03, 1.24, 20).rotateZ(Math.PI / 2).translate(0, 0.072, -thick - 0.03);
  return weld([bar, ...sights, tube]);
}
/** The head of the pin on the back: a low boss, scalloped round its edge. */
function rosette(radius: number, high: number, lobes: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, lobes * 6, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const out = Math.hypot(x, z);
    const pinch = out * (0.5 - 0.5 * Math.cos(Math.atan2(z, x) * lobes));
    p.setXYZ(i, x * radius * (1 - 0.18 * pinch), y * high * (1 - 0.3 * pinch), z * radius * (1 - 0.18 * pinch));
  }
  g.computeVertexNormals();
  return g.rotateX(-Math.PI / 2);
}

export class Astrolabe {
  /** the instrument, a radius of one, its face toward +z and its middle at the origin; scale and stand it as wanted */
  readonly group = new THREE.Group();
  triangles = 0;
  /** how far open it stands, 0 to 1 */
  open = 0;
  private readonly plate: THREE.Mesh;
  private readonly rete: THREE.Mesh;
  private readonly rule: THREE.Mesh;
  private readonly alidade: THREE.Mesh;
  private readonly pin: THREE.Mesh;
  private readonly head: THREE.Mesh;
  private readonly knob: THREE.Mesh;
  private readonly middle = new THREE.Vector3();
  private placed = false;

  constructor(medium: Medium, textureSize = 2048) {
    this.group.name = "astrolabe";
    const face = faceOf(textureSize);
    const back = backOf(textureSize);
    const add = (g: THREE.BufferGeometry, material: THREE.Material, name: string): THREE.Mesh => {
      const mesh = new THREE.Mesh(g, material);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      this.triangles += g.getAttribute("position").count / 3;
      return mesh;
    };
    const T = THICK;
    const bare = brass(medium, undefined, undefined, 0.7);
    // ---- the case (the "mater"): a disc with a raised limb, the plates lying in its hollow
    const profile = [[0, -T], [0.986, -T], [1, -T + 0.014], [1, T - 0.014], [0.986, T], [LIMB + 0.014, T], [LIMB, T - 0.014], [LIMB, 0], [0, 0]].map(([r, z]) => new THREE.Vector2(r!, z!));
    const mater = plain(new THREE.LatheGeometry(profile, 220).rotateX(Math.PI / 2));
    mater.computeVertexNormals();
    add(mater, brass(medium, face, back, 0.55, LIMB + 0.004), "mater");
    // ---- the bracket, its shackle and its ring; and the tooth in the hollow that the plates' notches sit on
    const shackle = new THREE.TorusGeometry(0.062, 0.02, 10, 28).rotateY(Math.PI / 2).translate(0, 1.4, 0);
    const bolt = new THREE.SphereGeometry(0.036, 14, 10).scale(1, 1.5, 1).translate(0, 1.318, 0);
    const ring = new THREE.TorusGeometry(0.135, 0.022, 12, 40).translate(0, 0.135, 0).rotateX(0.4).translate(0, 1.4, 0);
    const tooth = new THREE.BoxGeometry(0.03, 0.03, 0.03).translate(0, -(LIMB - 0.012), 0.015);
    add(weld([throneShape(T * 2), shackle, bolt, ring, tooth]), bare, "throne");
    // ---- the pin through the middle, its scalloped head on the back and its knob on the face
    this.pin = add(plain(new THREE.CylinderGeometry(0.022, 0.022, 1, 16).rotateX(Math.PI / 2)), bare, "pin");
    this.head = add(plain(rosette(0.052, 0.03, 10)), bare, "pin-head");
    this.knob = add(plain(new THREE.SphereGeometry(0.032, 16, 10).scale(1, 1, 0.7)), bare, "pin-knob");
    // ---- the plate, with the notch at its foot
    const R = PLATE + 0.006;
    const notch = 0.02;
    const gap = Math.asin(notch / R) / DEG;
    const disc: P2[] = [];
    for (let i = 0; i <= 160; i++) disc.push(polar(R, -90 + gap + ((360 - 2 * gap) * i) / 160));
    disc.push([-notch, -R + 0.026], [notch, -R + 0.026]);
    this.plate = add(plain(new THREE.ExtrudeGeometry(new THREE.Shape(disc.map(([x, y]) => new THREE.Vector2(x, y))), { bevelEnabled: false, depth: 0.012 }).translate(0, 0, 0.0005)), brass(medium, face, undefined, 0.4), "plate");
    // ---- the rete, over the plate
    this.rete = add(reteShape(0.016).translate(0, 0, 0.016), brass(medium, reteOf(textureSize), undefined, 0.35), "rete");
    // ---- the rule on the face, and the alidade on the back
    const bars = brass(medium, undefined, undefined, 0.4);
    this.rule = add(plain(ruleShape(PLATE - 0.008, 0.012, 0.01, 0.045, 0.026)).translate(0, 0, 0.04), bars, "rule");
    this.alidade = add(alidadeShape().translate(0, 0, -T), bars, "alidade");
    this.rule.rotation.z = 0.62;
    this.alidade.rotation.z = -0.35;
    this.set(0, 0);
  }

  /** Set as it is to stand: how far open (0 to 1), and how far round the rete is turned (radians). */
  set(open: number, turn: number): void {
    this.open = open;
    this.plate.position.z = 0.17 * open;
    this.rete.position.z = 0.38 * open;
    this.rule.position.z = 0.58 * open;
    this.alidade.position.z = -0.26 * open;
    this.rete.rotation.z = turn;
    // the pin is as long as what is threaded on it: its head beyond the alidade, its knob beyond the rule
    const z0 = -THICK - 0.018 - 0.28 * open;
    const z1 = 0.062 + 0.56 * open;
    this.pin.position.z = (z0 + z1) / 2;
    this.pin.scale.z = z1 - z0;
    this.head.position.z = z0;
    this.knob.position.z = z1;
  }

  /** Each frame: `eye` is where the diver is, in the world. */
  update(time: number, eye: { x: number; y: number; z: number }): void {
    if (!this.placed) {
      this.group.updateWorldMatrix(true, false);
      this.group.getWorldPosition(this.middle);
      this.placed = true;
    }
    const far = Math.hypot(eye.x - this.middle.x, eye.y - this.middle.y, eye.z - this.middle.z);
    const t = Math.max(0, Math.min(1, (6.5 - far) / (6.5 - 2.6)));
    this.set(t * t * (3 - 2 * t), -(time / 180) * Math.PI * 2);
  }
}
