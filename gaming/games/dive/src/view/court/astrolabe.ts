// The astrolabe of the court: a planispheric astrolabe, the instrument that the makers of al-Andalus brought to its
// finished form, enlarged here to the scale of a monument (a metre across) so that a diver can swim round it and
// between its parts.
//
// Nothing on it is drawn by eye. Its face is the stereographic projection of the sky from the south celestial pole
// on to the plane of the equator, which is how the instrument was always set out:
//   - a point of declination d falls at a distance R·tan((90° − d)/2) from the pole, R being the equator's radius;
//   - the plate is cut at the tropic of Capricorn, and carries the equator and the tropic of Cancer as circles;
//   - for the latitude it is made for, every circle of equal altitude is a circle on the plate (the almucantars,
//     here every five degrees from the horizon to the zenith, with the line of twilight eighteen degrees below it),
//     and every line of equal bearing is an arc through the zenith (every ten degrees);
//   - under the horizon, the arcs of the unequal hours divide the night into twelve.
// The plate is cut for the latitude of Granada, 37°11′ north. Over it turns the rete, the pierced map of the stars:
// the ring of the ecliptic, divided into its twelve signs, and a pointer for each of nineteen bright stars, each tip
// at the star's own place (right ascension and declination of the year 2000: the stars stand where they stand now,
// not where they stood for a maker of the fourteenth century, whose points would lie a few degrees back along the
// ecliptic). On the back: the scale of altitudes, the scales of the zodiac and the calendar, the shadow square and
// the quadrant of the unequal hours, and the alidade with its two sights.
//
// There is no writing on it and no imitation of writing: the scales are cut as divisions alone. A real instrument
// carries the names of its stars, its signs and its maker; they are left for the museum's own record to tell.
//
// As a diver comes close the instrument opens: the plate, the rete and the rule lift off the mater along the pin,
// and the alidade stands off the back, so that each can be seen by itself. The rete turns all the while, once round
// in three minutes, as the sky turns once in a day.
import * as THREE from "three/webgpu";
import { float, max, mix, mx_fractal_noise_float, mx_noise_float, normalLocal, normalWorld, normalize, positionLocal, positionWorld, reflectVector, smoothstep, texture, transformNormalToView, vec2, vec3 } from "three/tsl";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { type Medium, daylight } from "../optics";
import type { F, V3 } from "../tsl";
import { type Drawing, type Pattern, pattern } from "./patterns";

const DEG = Math.PI / 180;
/** Granada */
export const LATITUDE = 37.18;
const OBLIQUITY = 23.44;
// (lengths in radii of the whole instrument)
const PLATE = 0.84;
const R_EQ = PLATE / Math.tan((45 + OBLIQUITY / 2) * DEG);
const R_CAN = R_EQ * Math.tan((45 - OBLIQUITY / 2) * DEG);
const LIMB = 0.86;
/** the rete at rest: the first point of Capricorn at the top, under the throne */
const RETE0 = -180 * DEG;

/** The stars of the rete: right ascension in hours and declination in degrees, for the year 2000. */
export const STARS: readonly (readonly [name: string, ra: number, dec: number])[] = [
  ["Alpheratz", 0.14, 29.09],
  ["Algol", 3.136, 40.96],
  ["Aldebaran", 4.599, 16.51],
  ["Rigel", 5.242, -8.2],
  ["Capella", 5.278, 46.0],
  ["Betelgeuse", 5.919, 7.41],
  ["Sirius", 6.752, -16.72],
  ["Procyon", 7.655, 5.22],
  ["Alphard", 9.46, -8.66],
  ["Regulus", 10.139, 11.97],
  ["Denebola", 11.818, 14.57],
  ["Spica", 13.42, -11.16],
  ["Arcturus", 14.261, 19.18],
  ["Alphecca", 15.578, 26.71],
  ["Rasalhague", 17.582, 12.56],
  ["Vega", 18.616, 38.78],
  ["Altair", 19.846, 8.87],
  ["Deneb", 20.69, 45.28],
  ["Markab", 23.079, 15.21],
];

type P2 = [number, number];
/** distance from the pole of a point of the given declination */
export const poleDistance = (dec: number): number => R_EQ * Math.tan(((90 - dec) / 2) * DEG);
/** where on the rete a point of the sky falls */
export function onRete(raHours: number, dec: number): P2 {
  const a = raHours * 15 * DEG + RETE0;
  const r = poleDistance(dec);
  return [r * Math.cos(a), r * Math.sin(a)];
}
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
/** the ring of the ecliptic on the rete: its centre (toward Capricorn) and its radius */
const CAPRICORN = 270 * DEG + RETE0;
const ECLIPTIC = { x: Math.cos(CAPRICORN) * ((PLATE - R_CAN) / 2), y: Math.sin(CAPRICORN) * ((PLATE - R_CAN) / 2), r: (PLATE + R_CAN) / 2 };
const BAND = 0.052;

// ---------------------------------------------------------------------------------------------------------------
// What is cut into the brass: drawn as lines, and read by the surface as colour, depth and gloss

const GROUND = ["rgb(196,150,66)", "#ffffff", "rgb(96,96,96)"] as const;
const CUT = ["rgb(58,44,22)", "#000000", "rgb(215,215,215)"] as const;

interface Pen {
  /** a line of a width in thousandths of the instrument's radius; the path is given in the instrument's own lengths */
  line(width: number, path: (c: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number, S: number) => void, dash?: number[]): void;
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
const circle = (x: number, y: number, r: number) => (c: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number, S: number): void => {
  c.moveTo(X(x) + r * S, Y(y));
  c.arc(X(x), Y(y), r * S, 0, Math.PI * 2);
};
const segment = (a: P2, b: P2) => (c: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number): void => {
  c.moveTo(X(a[0]), Y(a[1]));
  c.lineTo(X(b[0]), Y(b[1]));
};
/** divisions round a circle: one every `step` degrees from r0 out to r1 */
const divisions = (step: number, r0: number, r1: number, from = 0, to = 360, skip = 0) => (c: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number): void => {
  for (let a = from; a < to - 1e-6; a += step) {
    if (skip && Math.abs(a / skip - Math.round(a / skip)) < 1e-6) continue;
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
const along = (pts: readonly P2[]) => (c: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number): void => {
  pts.forEach((p, i) => (i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))));
};

/** The points where the arcs of the unequal hours cross one of the plate's three circles, under the horizon. */
export function hourPoints(radius: number, latitude = LATITUDE): P2[] {
  const h = almucantar(0, latitude);
  const t0 = Math.asin(Math.max(-1, Math.min(1, (radius * radius + h.y * h.y - h.r * h.r) / (2 * radius * h.y))));
  const length = Math.PI + 2 * t0;
  const out: P2[] = [];
  for (let i = 1; i < 12; i++) {
    const t = Math.PI - t0 + (length * i) / 12;
    out.push([radius * Math.cos(t), radius * Math.sin(t)]);
  }
  return out;
}

/** The face: the scale of the limb, and inside it the plate for the latitude. */
function faceOf(size: number): Pattern {
  return pattern(size, 0.0007, (d) => {
    const p = pen(d);
    // ---- the limb: three hundred and sixty degrees, gathered in fives, and the twenty-four hours
    for (const r of [0.99, 0.972, 0.94, 0.9, 0.872]) p.line(2.4, circle(0, 0, r));
    p.line(1.5, divisions(1, 0.94, 0.972, 0, 360, 5));
    p.line(2.6, divisions(5, 0.92, 0.972, 0, 360, 15));
    p.line(3.6, divisions(15, 0.9, 0.972));
    p.line(3.2, (c, X, Y, S) => {
      for (let a = 7.5; a < 360; a += 15) {
        const x = X(Math.cos(a * DEG) * 0.886);
        const y = Y(Math.sin(a * DEG) * 0.886);
        c.moveTo(x + 0.006 * S, y);
        c.arc(x, y, 0.006 * S, 0, Math.PI * 2);
      }
    });
    // ---- the plate
    const plate: readonly [number, number, number] = [0, 0, PLATE];
    p.line(3, circle(0, 0, PLATE - 0.003));
    p.within([plate], () => {
      p.line(2.8, circle(0, 0, R_EQ));
      p.line(2.8, circle(0, 0, R_CAN));
      p.line(2.4, segment([0, -PLATE], [0, PLATE]));
      p.line(2.4, segment([-PLATE, 0], [PLATE, 0]));
      // the horizon, the almucantars above it, the line of twilight below
      const horizon = almucantar(0);
      p.line(4.6, circle(0, horizon.y, horizon.r));
      for (let a = 5; a < 90; a += 5) {
        const k = almucantar(a);
        p.line(a % 10 === 0 ? 2.4 : 1.5, circle(0, k.y, k.r));
      }
      const dusk = almucantar(-18);
      p.line(2, circle(0, dusk.y, dusk.r), [0.016, 0.012]);
      // the unequal hours of the night
      const cancer = hourPoints(R_CAN);
      const equator = hourPoints(R_EQ);
      const capricorn = hourPoints(PLATE);
      for (let i = 0; i < 11; i++) p.line(i === 5 ? 2.6 : 1.8, along(through(cancer[i]!, equator[i]!, capricorn[i]!)));
      // the bearings, over the horizon only
      p.within([[0, horizon.y, horizon.r]], () => {
        for (let b = 10; b < 180; b += 10) {
          const k = azimuth(b);
          p.line(b === 90 ? 2.6 : 1.5, circle(k.x, k.y, k.r));
        }
      });
    });
    // the zenith: a small ring where every bearing meets
    p.line(2.2, circle(0, almucantar(90).y, 0.012));
    p.line(3, circle(0, 0, 0.045));
  });
}

/** The back: altitudes round the limb, the zodiac and the year inside them, the shadow square and the hours. */
function backOf(size: number): Pattern {
  return pattern(size, 0.0007, (d) => {
    const p = pen(d);
    for (const r of [0.99, 0.966, 0.93, 0.9, 0.87, 0.835, 0.805, 0.77]) p.line(2.4, circle(0, 0, r));
    // altitudes: each quadrant from the level line to the upright
    p.line(1.5, divisions(1, 0.94, 0.966, 0, 360, 5));
    p.line(2.6, divisions(5, 0.93, 0.966, 0, 360, 10));
    p.line(3.4, divisions(10, 0.9, 0.966));
    // the zodiac: twelve signs of thirty degrees
    p.line(1.4, divisions(2, 0.845, 0.87, 0, 360, 10));
    p.line(2.2, divisions(10, 0.835, 0.87, 0, 360, 30));
    p.line(3.4, divisions(30, 0.805, 0.87));
    // the year: twelve months of their own lengths, every fifth day marked
    const months = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    p.line(1.3, (c, X, Y) => {
      for (let day = 0; day < 365; day += 5) {
        const a = (day / 365) * 360 * DEG + 80 * DEG;
        c.moveTo(X(Math.cos(a) * 0.785), Y(Math.sin(a) * 0.785));
        c.lineTo(X(Math.cos(a) * 0.805), Y(Math.sin(a) * 0.805));
      }
    });
    p.line(3, (c, X, Y) => {
      let day = 0;
      for (const m of months) {
        const a = (day / 365) * 360 * DEG + 80 * DEG;
        c.moveTo(X(Math.cos(a) * 0.77), Y(Math.sin(a) * 0.77));
        c.lineTo(X(Math.cos(a) * 0.805), Y(Math.sin(a) * 0.805));
        day += m;
      }
    });
    p.line(2.4, segment([-0.77, 0], [0.77, 0]));
    p.line(2.4, segment([0, -0.77], [0, 0.77]));
    // the shadow square, in twelve digits each way
    const Q = 0.4;
    p.line(2.6, along([[-Q, 0], [-Q, -Q], [Q, -Q], [Q, 0]]));
    p.line(2, along([[-Q + 0.05, 0], [-Q + 0.05, -Q + 0.05], [Q - 0.05, -Q + 0.05], [Q - 0.05, 0]]));
    p.line(1.6, (c, X, Y) => {
      for (let i = 1; i < 24; i++) {
        const x = -Q + (i * Q) / 12;
        if (i === 12) continue;
        c.moveTo(X(x), Y(-Q));
        c.lineTo(X(x + (x < 0 ? 1 : -1) * 0.05 * (Math.abs(x) / Q)), Y(-Q + 0.05));
      }
      for (let i = 1; i < 12; i++) {
        const y = (-i * Q) / 12;
        for (const side of [-1, 1]) {
          c.moveTo(X(side * Q), Y(y));
          c.lineTo(X(side * (Q - 0.05)), Y(y + 0.05 * (Math.abs(y) / Q)));
        }
      }
    });
    // the unequal hours by the sun's height: arcs through the middle, their centres on the upright line
    const H = 0.66;
    p.within([[0, 0, H]], () => {
      p.line(2.4, circle(0, 0, H - 0.003));
      for (let i = 1; i <= 6; i++) {
        const a = i * 15 * DEG;
        const cy = H / (2 * Math.sin(a));
        p.line(i === 6 ? 2.4 : 1.7, (c, X, Y, S) => {
          // (only the quarter between the upright and the level line on the right)
          c.save();
          c.beginPath();
          c.rect(X(0), Y(H), H * S, H * S);
          c.clip();
          c.beginPath();
          c.arc(X(0), Y(cy), cy * S, 0, Math.PI * 2);
          c.stroke();
          c.restore();
          c.beginPath();
        });
      }
      // the lines of the sines, level, in the other quarter
      p.line(1.5, (c, X, Y) => {
        for (let i = 1; i < 12; i++) {
          const y = (H * i) / 12;
          c.moveTo(X(0), Y(y));
          c.lineTo(X(-Math.sqrt(H * H - y * y)), Y(y));
        }
      });
    });
    p.line(3, circle(0, 0, 0.045));
  });
}

/** What is cut on the rete: the divisions of the ecliptic, and a line chased along each bar. */
function reteOf(size: number): Pattern {
  return pattern(size, 0.0007, (d) => {
    const p = pen(d);
    const E = ECLIPTIC;
    p.line(1.8, circle(E.x, E.y, E.r - 0.004));
    p.line(1.8, circle(E.x, E.y, E.r - BAND + 0.004));
    p.line(1.6, circle(E.x, E.y, E.r - BAND * 0.42));
    const tick = (step: number, share: number, skip: number) => (c: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number): void => {
      for (let l = 0; l < 360; l += step) {
        if (skip && l % skip === 0) continue;
        const [x, y] = onEcliptic(l);
        const k = (BAND * share) / Math.hypot(x - E.x, y - E.y);
        c.moveTo(X(x), Y(y));
        c.lineTo(X(x + (E.x - x) * k), Y(y + (E.y - y) * k));
      }
    };
    p.line(1.4, tick(2, 0.42, 10));
    p.line(2.2, tick(10, 0.7, 30));
    p.line(3.2, tick(30, 1, 0));
    p.line(1.8, circle(0, 0, PLATE - 0.006));
    p.line(1.8, circle(0, 0, PLATE - 0.039));
    p.line(1.6, segment([0, -PLATE], [0, PLATE]));
    p.line(1.6, segment([-PLATE, 0], [PLATE, 0]));
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Brass that has been under the sea

/** The light that polished metal gives back: the bright surface overhead, the blue of the water round, the sand below. */
export function surroundings(m: Medium): V3 {
  const depth = max(positionWorld.y.negate(), 0) as unknown as F;
  const day = daylight(m, depth);
  const above = mix(m.skyZenith, m.skyHorizon, 0.4).mul(2.2).mul(day).mul(0.5) as unknown as V3;
  const round = m.scatter.mul(m.e0).div(m.c).mul(day).mul(1.7) as unknown as V3;
  const below = m.e0.mul(day).mul(vec3(0.3, 0.27, 0.2)).div(Math.PI) as unknown as V3;
  const r = reflectVector as unknown as V3;
  return mix(mix(round, below, smoothstep(0.0, -0.7, r.y)), above, smoothstep(0.25, 0.9, r.y));
}

/**
 * Brass, cut and aged. `face` is what is cut into the side that looks forward (toward +z of the part), `back` into
 * the other; either may be absent. The sea has greened the cuts and crept out from them in patches, and left the
 * proud metal rubbed and still bright.
 */
function brass(m: Medium, face?: Pattern, back?: Pattern, worn = 0.5): THREE.MeshStandardNodeMaterial {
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
  if (face) read(face, 1, smoothstep(0.5, 0.9, nl.z));
  if (back) read(back, -1, smoothstep(0.5, 0.9, nl.z.negate()));
  // the metal itself is never one colour: redder where the zinc has gone, paler where it is rubbed
  const tone = mx_fractal_noise_float(pw.mul(5.5), 3, 2, 0.5);
  colour = colour.mul(mix(vec3(1.08, 0.94, 0.8), vec3(0.96, 1.02, 1.08), tone.mul(0.5).add(0.5))) as unknown as V3;
  const fine = mx_noise_float(pw.mul(70)).mul(0.5).add(0.5);
  // Brass that has lain in the sea is not bright all over. Most of it has gone to a brown-black tarnish that
  // hardly shines; the bright metal is left where it stands proud and is rubbed, along the rims and the raised
  // lines. That, and not one gold colour, is what makes it read as old metal.
  const film = smoothstep(-0.28, 0.3, mx_fractal_noise_float(pw.mul(2.6).add(vec3(4.2, 1.1, 7.7)), 3, 2, 0.55).add(fine.sub(0.5).mul(0.3)));
  const tarnish = film.mul(float(1).sub(smoothstep(0.72, 0.98, proud).mul(0.35))).mul(0.55 + worn * 0.4).clamp(0, 1);
  colour = mix(colour, mix(vec3(0.2, 0.125, 0.05), vec3(0.3, 0.2, 0.08), fine), tarnish.mul(0.86)) as unknown as V3;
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
  c = mix(c, vec3(0.36, 0.35, 0.3), lime);
  material.colorNode = c;
  material.metalnessNode = float(0.82).sub(tarnish.mul(0.46)).mul(float(1).sub(green)).mul(float(1).sub(lime));
  material.roughnessNode = mix(mix(rough.add(tarnish.mul(0.26)).min(0.95), float(0.92), green), float(0.95), lime);
  material.normalNode = transformNormalToView(normal);
  material.envNode = surroundings(m);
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
function outline(pts: readonly P2[], depth: number): THREE.BufferGeometry {
  return new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { ...cutOut, depth });
}
function strut(a: P2, b: P2, width: number, depth: number): THREE.BufferGeometry {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const nx = (-dy / l) * width * 0.5;
  const ny = (dx / l) * width * 0.5;
  return outline([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], depth);
}
/** A star's pointer: a curved blade from the frame to a point, the point at the star. */
function pointer(from: P2, tip: P2, depth: number, bend: number): THREE.BufferGeometry {
  const dx = tip[0] - from[0];
  const dy = tip[1] - from[1];
  const l = Math.hypot(dx, dy);
  const nx = -dy / l;
  const ny = dx / l;
  const mid: P2 = [from[0] + dx * 0.5 + nx * l * bend, from[1] + dy * 0.5 + ny * l * bend];
  const w0 = 0.02 + 0.09 * l;
  const left: P2[] = [];
  const right: P2[] = [];
  const N = 10;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * mid[0] + t * t * tip[0];
    const y = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * mid[1] + t * t * tip[1];
    let tx = 2 * (1 - t) * (mid[0] - from[0]) + 2 * t * (tip[0] - mid[0]);
    let ty = 2 * (1 - t) * (mid[1] - from[1]) + 2 * t * (tip[1] - mid[1]);
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    // (a blade: it swells a little past its root, then runs to the point)
    const w = w0 * (0.55 + 0.9 * t) * Math.pow(1 - t, 0.85) + 0.0015;
    left.push([x - ty * w, y + tx * w]);
    right.push([x + ty * w, y - tx * w]);
  }
  return outline([...left, ...right.reverse()], depth);
}

/** The rete: its frame, and a pointer to every star from the nearest part of the frame. */
function reteShape(depth: number): THREE.BufferGeometry {
  const E = ECLIPTIC;
  const parts: THREE.BufferGeometry[] = [
    ringOf(0, 0, PLATE - 0.045, PLATE, depth),
    ringOf(E.x, E.y, E.r - BAND, E.r, depth),
    ringOf(0, 0, 0.034, 0.09, depth),
    strut([0, 0.08], [0, PLATE - 0.02], 0.034, depth),
    strut([0, -0.08], [0, -PLATE + 0.02], 0.034, depth),
    strut([0.08, 0], [PLATE - 0.02, 0], 0.034, depth),
    strut([-0.08, 0], [-PLATE + 0.02, 0], 0.034, depth),
  ];
  STARS.forEach(([, ra, dec], i) => {
    const tip = onRete(ra, dec);
    const r = Math.hypot(tip[0], tip[1]);
    const ex = tip[0] - E.x;
    const ey = tip[1] - E.y;
    const er = Math.hypot(ex, ey);
    // the places on the frame it could spring from: the outer band, the ecliptic's two edges, the two bars, the boss
    const roots: P2[] = [
      [(tip[0] / r) * (PLATE - 0.04), (tip[1] / r) * (PLATE - 0.04)],
      [E.x + (ex / er) * (er > E.r ? E.r - 0.006 : E.r - BAND + 0.006), E.y + (ey / er) * (er > E.r ? E.r - 0.006 : E.r - BAND + 0.006)],
      [0, tip[1]],
      [tip[0], 0],
      [(tip[0] / r) * 0.085, (tip[1] / r) * 0.085],
    ];
    let best = roots[0]!;
    let near = 1e9;
    for (const root of roots) {
      const dd = Math.hypot(root[0] - tip[0], root[1] - tip[1]);
      if (dd < near && dd > 0.035) {
        near = dd;
        best = root;
      }
    }
    parts.push(pointer(best, tip, depth, (i % 2 ? 1 : -1) * 0.22));
  });
  return weld(parts);
}

/** The throne: the pierced bracket that the ring hangs from, sitting on the top of the limb. */
function throneShape(depth: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const a0 = 107 * DEG;
  const a1 = 73 * DEG;
  const R = 0.992;
  s.moveTo(Math.cos(a0) * R, Math.sin(a0) * R);
  s.quadraticCurveTo(-0.3, 1.1, -0.19, 1.09);
  s.quadraticCurveTo(-0.215, 1.22, -0.085, 1.215);
  s.quadraticCurveTo(-0.07, 1.36, 0, 1.365);
  s.quadraticCurveTo(0.07, 1.36, 0.085, 1.215);
  s.quadraticCurveTo(0.215, 1.22, 0.19, 1.09);
  s.quadraticCurveTo(0.3, 1.1, Math.cos(a1) * R, Math.sin(a1) * R);
  s.absarc(0, 0, R, a1, a0, false);
  for (const [x, y, r] of [[-0.13, 1.075, 0.034], [0.13, 1.075, 0.034], [0, 1.14, 0.05], [0, 1.29, 0.024]] as const) {
    const hole = new THREE.Path();
    hole.absarc(x, y, r, 0, Math.PI * 2, true);
    s.holes.push(hole);
  }
  return new THREE.ExtrudeGeometry(s, { ...cutOut, depth }).translate(0, 0, -depth / 2);
}

/** A rule or an alidade: a bar through the middle, pointed at both ends, with a boss where the pin passes. */
function barShape(length: number, width: number, depth: number): THREE.BufferGeometry {
  const pts: P2[] = [[-length, 0], [-length + 0.1, width], [-0.1, width]];
  for (let i = 1; i < 8; i++) {
    const a = Math.PI - (i / 8) * Math.PI;
    pts.push([Math.cos(a) * 0.1, width + Math.sin(a) * 0.045]);
  }
  pts.push([0.1, width], [length - 0.1, width], [length, 0], [length - 0.1, -width], [0.1, -width]);
  for (let i = 1; i < 8; i++) {
    const a = -(i / 8) * Math.PI;
    pts.push([Math.cos(a) * 0.1, -width + Math.sin(a) * 0.045]);
  }
  pts.push([-0.1, -width], [-length + 0.1, -width]);
  return outline(pts, depth);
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
    // ---- the mater: the body, a disc with a raised limb, the plate lying in its hollow
    const T = 0.036;
    const profile = [[0, -T], [0.986, -T], [1, -T + 0.014], [1, T - 0.014], [0.986, T], [LIMB + 0.014, T], [LIMB, T - 0.014], [LIMB, 0], [0, 0]].map(([r, z]) => new THREE.Vector2(r!, z!));
    const mater = plain(new THREE.LatheGeometry(profile, 220).rotateX(Math.PI / 2));
    mater.computeVertexNormals();
    add(mater, brass(medium, face, back, 0.55), "mater");
    // ---- the throne, the shackle and the ring; the pin and the wedge that holds everything on it
    const pin = new THREE.CylinderGeometry(0.026, 0.03, 0.15, 20).rotateX(Math.PI / 2).translate(0, 0, 0.012);
    const head = new THREE.SphereGeometry(0.045, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2).translate(0, 0, -0.05);
    const wedge = new THREE.BoxGeometry(0.2, 0.034, 0.012).rotateZ(0.5).translate(0, 0, 0.078);
    const shackle = new THREE.TorusGeometry(0.05, 0.013, 10, 28).rotateY(Math.PI / 2).translate(0, 1.325, 0);
    const ring = new THREE.TorusGeometry(0.105, 0.016, 10, 36).rotateX(0.5).translate(0, 1.44, 0.03);
    add(weld([throneShape(T * 2), pin, head, wedge, shackle, ring]), brass(medium, undefined, undefined, 0.7), "throne");
    // ---- the plate
    this.plate = add(plain(new THREE.CylinderGeometry(PLATE + 0.008, PLATE + 0.008, 0.012, 160).rotateX(Math.PI / 2).translate(0, 0, 0.0065)), brass(medium, face, undefined, 0.4), "plate");
    // ---- the rete, over the plate
    this.rete = add(reteShape(0.016).translate(0, 0, 0.016), brass(medium, reteOf(textureSize), undefined, 0.35), "rete");
    // ---- the rule on the face and the alidade on the back, with its two sights
    this.rule = add(plain(barShape(PLATE, 0.03, 0.01)).translate(0, 0, 0.04), brass(medium, undefined, undefined, 0.3), "rule");
    const sights = [-1, 1].map((side) => new THREE.BoxGeometry(0.012, 0.1, 0.085).translate(side * 0.62, 0, -0.0425));
    this.alidade = add(weld([barShape(0.97, 0.036, 0.011).translate(0, 0, -0.011), ...sights]).translate(0, 0, -T), brass(medium, undefined, undefined, 0.45), "alidade");
    this.rule.rotation.z = 0.62;
    this.alidade.rotation.z = -0.35;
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
    this.open = t * t * (3 - 2 * t);
    this.plate.position.z = 0.17 * this.open;
    this.rete.position.z = 0.38 * this.open;
    this.rule.position.z = 0.58 * this.open;
    this.alidade.position.z = -0.26 * this.open;
    this.rete.rotation.z = -(time / 180) * Math.PI * 2;
  }
}
