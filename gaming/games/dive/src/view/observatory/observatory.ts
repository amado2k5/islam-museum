// The Observatory of the Meridian: the second historic place of the sea (founder's instruction, 18 December 2026),
// on a shelf of the reef's wall some twenty-six metres down, across the place where a visit begins from the Court
// of Patterns: deeper than the court, in dimmer water, where the diver's lamp is lit.
//
// One tradition, kept to: the building of Timurid Samarqand in the fifteenth century, and the observatory that
// Ulugh Beg founded there about 823 AH (1420), which the museum holds as `invention/samarqand-observatory`. What is
// known of that building is its plan (a round building some forty-six metres across), the lower part of its great
// meridian arc (two marble rails in a trench cut in the rock, a circle of forty metres' radius, with steps beside
// them) and pieces of its tile. From those this takes its idea and no more: a round drum of fired brick with tiers
// of pointed niches faced in cut tile, a tall portal between two round towers, and inside a sixth of a circle in
// marble rising in the meridian from the floor to the top of the south wall, graduated in degrees, with steps on
// either hand. It is a quarter the size of the building at Samarqand, its arc stands above the ground instead of
// lying in a trench (so that a diver can swim under it, by two arched ways), and everything of its elevation is
// DIVE's own. It is an observatory and nothing else: no prayer niche, no dome, no figure, and no writing or
// imitation of writing anywhere on it (the patterned brick is a net of lozenges, not square script).
//
// Its relic is a brass armillary sphere on a marble pedestal, east of the arc: rings for the horizon and the
// meridian, and within them a cage of the equator, the two tropics, the ecliptic and the two colures on a polar
// axle raised to Samarqand's latitude. Far off it lies folded, its rings nested flat; as the diver comes to it the
// rings swing out to their places, and the cage turns slowly about its pole. In the floor are set 1,018 small
// stars of brass, as many as the star catalogue of the Zij-i Sultani holds; where they lie is DIVE's own scatter
// and is no chart of the sky.
//
// It has been under the sea a long time: the west side of the drum is down and its brick lies where it fell, one
// tower is broken, the portal has lost a corner, tile has fallen in patches, sand lies in drifts on the paving, and
// growth has taken the ledges and the standing brick while the glaze is still bright.
//
// Everything is built here by rule from the numbers in plan.ts; every surface is drawn in the shader, so it needs
// nothing of the media pack.
import * as THREE from "three/webgpu";
import { abs, atan, cameraPosition, dot, float, floor, fract, length, max, min, mix, mod, mx_fractal_noise_float, mx_noise_float, normalize, normalLocal, normalWorld, positionLocal, positionWorld, sin, smoothstep, step, vec2, vec3 } from "three/tsl";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import { brass } from "../court/astrolabe";
import { seen } from "../court/court";
import { goldMaterial } from "../court/hoard";
import { bumped } from "../floor";
import { type Medium, seaAround, wet } from "../optics";
import { seeded } from "../reef/rocks";
import { reefGrowth } from "../surfaces";
import { ARC, ARC_SWEEP, DRUM, DUSK, TRENCH, inTrench, LATITUDE, OBLIQUITY, PLAQUES, PLINTH, PORTAL, PORTAL_GAP, SPHERE, STARS, TOWERS, UNDER, arcAt, arcTop, bearing, floorOf, partAt, rise, solidsOf, wallHeights } from "./plan";

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

// ---------------------------------------------------------------------------------------------------------------
// Putting shapes together

export type G = THREE.BufferGeometry;
/** A geometry with places and normals only, every triangle its own, so that any two can be joined. */
const bare = (g: G): G => {
  const n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (k !== "position" && k !== "normal") n.deleteAttribute(k);
  if (!n.getAttribute("normal")) n.computeVertexNormals();
  return n;
};
export const join = (parts: G[]): G => mergeGeometries(parts.map(bare), false)!;
/** A block standing on `y`, turned by `yaw` about the upright. */
export const box = (w: number, h: number, d: number, x: number, y: number, z: number, yaw = 0): G => new THREE.BoxGeometry(w, h, d).rotateY(yaw).translate(x, y + h / 2, z);
export type P3 = [number, number, number];
/** Triangles written by hand: each face is given its corners in order and the way it looks, and is wound to look that way. */
class Faces {
  private readonly pos: number[] = [];
  private readonly nor: number[] = [];
  quad(a: P3, b: P3, c: P3, d: P3, na: P3, nb: P3 = na, nc: P3 = na, nd: P3 = na): void {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const facing = (uy * vz - uz * vy) * na[0] + (uz * vx - ux * vz) * na[1] + (ux * vy - uy * vx) * na[2];
    const order: [P3, P3][] = facing >= 0 ? [[a, na], [b, nb], [c, nc], [a, na], [c, nc], [d, nd]] : [[a, na], [c, nc], [b, nb], [a, na], [d, nd], [c, nc]];
    for (const [p, n] of order) {
      this.pos.push(...p);
      this.nor.push(...n);
    }
  }
  done(): G {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    return g;
  }
}
/** a place on a ring: bearing `a` from north, `r` from the middle, `y` up */
const ringAt = (a: number, r: number, y: number): P3 => [r * Math.sin(a), y, -r * Math.cos(a)];
/**
 * A length of ring wall between two bearings, from `y0` up to `y1`: its outer and inner faces, its top, and its two
 * ends above the heights `n0` and `n1` of what stands next to it (an end hidden by its neighbour is not made).
 */
function wedge(f: Faces, a0: number, a1: number, rIn: number, rOut: number, y0: number, y1: number, n0 = 0, n1 = 0): void {
  const out0: P3 = [Math.sin(a0), 0, -Math.cos(a0)];
  const out1: P3 = [Math.sin(a1), 0, -Math.cos(a1)];
  const neg = (v: P3): P3 => [-v[0], -v[1], -v[2]];
  f.quad(ringAt(a0, rOut, y0), ringAt(a1, rOut, y0), ringAt(a1, rOut, y1), ringAt(a0, rOut, y1), out0, out1, out1, out0);
  f.quad(ringAt(a0, rIn, y0), ringAt(a1, rIn, y0), ringAt(a1, rIn, y1), ringAt(a0, rIn, y1), neg(out0), neg(out1), neg(out1), neg(out0));
  f.quad(ringAt(a0, rIn, y1), ringAt(a1, rIn, y1), ringAt(a1, rOut, y1), ringAt(a0, rOut, y1), [0, 1, 0]);
  if (n0 < y1) f.quad(ringAt(a0, rIn, Math.max(y0, n0)), ringAt(a0, rOut, Math.max(y0, n0)), ringAt(a0, rOut, y1), ringAt(a0, rIn, y1), [-Math.cos(a0), 0, -Math.sin(a0)]);
  if (n1 < y1) f.quad(ringAt(a1, rIn, Math.max(y0, n1)), ringAt(a1, rOut, Math.max(y0, n1)), ringAt(a1, rOut, y1), ringAt(a1, rIn, y1), [Math.cos(a1), 0, Math.sin(a1)]);
}
/**
 * A length of ring wall whose top is broken: it stands to `l` at its first bearing and `r` at its second, and its
 * outer face has lost `kl` and `kr` more than its inner, so the top slopes as a wall's does where it has come down.
 * `nl` and `nr` are the heights of what stands next to it at each end (an end hidden by its neighbour is not made).
 */
function ragged(f: Faces, a0: number, a1: number, rIn: number, rOut: number, y0: number, l: number, r: number, kl: number, kr: number, nl: number, nr: number): void {
  const out0: P3 = [Math.sin(a0), 0, -Math.cos(a0)];
  const out1: P3 = [Math.sin(a1), 0, -Math.cos(a1)];
  const neg = (v: P3): P3 => [-v[0], -v[1], -v[2]];
  f.quad(ringAt(a0, rOut, y0), ringAt(a1, rOut, y0), ringAt(a1, rOut, r - kr), ringAt(a0, rOut, l - kl), out0, out1, out1, out0);
  f.quad(ringAt(a0, rIn, y0), ringAt(a1, rIn, y0), ringAt(a1, rIn, r), ringAt(a0, rIn, l), neg(out0), neg(out1), neg(out1), neg(out0));
  f.quad(ringAt(a0, rIn, l), ringAt(a1, rIn, r), ringAt(a1, rOut, r - kr), ringAt(a0, rOut, l - kl), [0, 1, 0]);
  if (nl < l) f.quad(ringAt(a0, rIn, Math.max(y0, nl)), ringAt(a0, rOut, Math.max(y0, nl - kl)), ringAt(a0, rOut, l - kl), ringAt(a0, rIn, l), [-Math.cos(a0), 0, -Math.sin(a0)]);
  if (nr < r) f.quad(ringAt(a1, rIn, Math.max(y0, nr)), ringAt(a1, rOut, Math.max(y0, nr - kr)), ringAt(a1, rOut, r - kr), ringAt(a1, rIn, r), [Math.cos(a1), 0, Math.sin(a1)]);
}
/** The line of a pointed arch struck from two centres, from its right foot over its point to its left foot. */
export function archLine(mid: number, half: number, spring: number, apart: number, foot = 0, steps = 10): [number, number][] {
  const r = half + apart;
  const top = Math.acos(apart / r);
  const pts: [number, number][] = [[mid + half, foot]];
  for (let i = 0; i <= steps; i++) {
    const a = (top * i) / steps;
    pts.push([mid - apart + r * Math.cos(a), spring + r * Math.sin(a)]);
  }
  for (let i = 1; i <= steps; i++) {
    const a = Math.PI - top + (top * i) / steps;
    pts.push([mid + apart + r * Math.cos(a), spring + r * Math.sin(a)]);
  }
  pts.push([mid - half, foot]);
  return pts;
}
/** A flat outline in (across, up) made a slab `deep` thick. Its first face looks along −z. */
export const slab = (outline: [number, number][], deep: number): G => new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y))), { depth: deep, bevelEnabled: false });
/** An outline drawn in (south, up) made a slab that runs east from `x0`, `wide` across. */
const alongSlab = (outline: [number, number][], x0: number, wide: number): G => slab(outline, wide).rotateY(-Math.PI / 2).translate(x0 + wide, 0, 0);
/** A band of the great arc between two radii of its circle, as an outline in (south, up). */
function arcBand(rIn: number, rOut: number, from = 0, to = ARC_SWEEP, steps = 72): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const phi = from + ((to - from) * i) / steps;
    pts.push([ARC.z + rOut * Math.sin(phi), ARC.y - rOut * Math.cos(phi)]);
  }
  for (let i = steps; i >= 0; i--) {
    const phi = from + ((to - from) * i) / steps;
    pts.push([ARC.z + rIn * Math.sin(phi), ARC.y - rIn * Math.cos(phi)]);
  }
  return pts;
}

// ---------------------------------------------------------------------------------------------------------------
// Surfaces. All of them are drawn in the shader from where a point is: nothing is fetched and nothing is painted
// into a picture first.

// (the shader's nodes are loosely typed here: every one is a number, a pair or a triple, as its name says)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type N = any;
export const v3 = (c: readonly [number, number, number]): N => vec3(c[0], c[1], c[2]);
/** The glazes of Timurid tile: turquoise and a deeper one, cobalt and a deeper one, tin white, and the ochre of unglazed fired clay. */
const TURQ = v3([0.07, 0.5, 0.5]);
const TURQ_DEEP = v3([0.04, 0.36, 0.42]);
const COBALT = v3([0.06, 0.14, 0.46]);
const COBALT_DEEP = v3([0.035, 0.07, 0.3]);
const WHITE = v3([0.84, 0.83, 0.76]);
const OCHRE = v3([0.72, 0.5, 0.18]);
export const MORTAR = v3([0.5, 0.46, 0.38]);
const BRICK_A = v3([0.5, 0.37, 0.24]);
const BRICK_B = v3([0.64, 0.5, 0.33]);
export const SAND = v3([0.3, 0.27, 0.215]);
export const hash = (c: N): N => fract(sin(dot(c, vec2(127.1, 311.7))).mul(43758.5453));
/** 1 inside a band of a value, 0 outside, with soft edges */
export const band = (v: N, a: number, b: number, soft = 0.01): N => smoothstep(a - soft, a + soft, v).mul(float(1).sub(smoothstep(b - soft, b + soft, v)));

export interface Laid {
  colour: N;
  /** how far the surface here is whole glaze (0 brick, mortar or a lost piece) */
  glazed: N;
  /** the relief, in metres */
  height: N;
}
/**
 * Cut-tile mosaic on the star and the cross: eight-pointed stars set corner to corner with crosses between them, the
 * commonest of the tiled grounds of Iran and Central Asia. `uv` counts stars; `loss` is the share of pieces fallen.
 */
function mosaic(uv: N, loss: number, key = 0): Laid {
  const cell = floor(uv);
  const q: N = fract(uv).sub(0.5);
  const ax = abs(q.x);
  const ay = abs(q.y);
  const S = 0.3536;
  // a star is two squares, one turned an eighth of a turn
  const star = min(max(ax, ay).sub(S), ax.add(ay).mul(0.7071).sub(S));
  const inStar = smoothstep(0.012, -0.012, star);
  const joint = smoothstep(0.03, 0.012, abs(star));
  const hs = hash(cell.add(key));
  const hc = hash(floor(uv.add(0.5)).add(key + 17.3));
  // the stars: turquoise, one in seven white; in each a smaller star drawn in white line, and a boss of ochre
  const starColour = mix(mix(TURQ, TURQ_DEEP, hs), WHITE, step(0.86, hs));
  const inner = smoothstep(0.022, 0.008, abs(star.add(0.13))).mul(inStar);
  const boss = smoothstep(0.075, 0.055, length(q));
  let colour: N = mix(mix(COBALT, COBALT_DEEP, hc), starColour, inStar);
  colour = mix(colour, mix(WHITE, TURQ, step(0.86, hs)), inner.mul(0.85));
  colour = mix(colour, OCHRE, boss.mul(inStar));
  const lost = mix(step(hash(floor(uv.add(0.5)).add(key + 5.1)), loss), step(hash(cell.add(key + 9.7)), loss), inStar);
  const bed = max(lost, joint);
  return { colour: mix(colour, MORTAR.mul(mix(float(0.8), float(1.05), hs)), bed), glazed: float(1).sub(bed), height: float(1).sub(bed).mul(0.006) };
}
/** Fired brick in courses, `u` metres along and `y` metres up. */
export function brick(u: N, y: N): Laid {
  const course = y.div(0.075);
  const row = floor(course);
  const along = u.div(0.26).add(mod(row, 2).mul(0.5));
  const edge = (f: N, w: number): N => max(smoothstep(w, w * 0.4, f), smoothstep(1 - w, 1 - w * 0.4, f));
  // (far off a joint is finer than a pixel and would glitter: the courses are let go into the wall's own colour)
  const near = float(1).sub(smoothstep(7, 22, length((positionWorld as N).sub(cameraPosition))));
  const joint = max(edge(fract(course), 0.16), edge(fract(along), 0.07)).mul(near);
  const tone = mix(float(0.5), hash(vec2(floor(along), row)), near);
  const worn = mx_noise_float(vec3(u.mul(1.7), y.mul(1.7), 3.3)).mul(0.5).add(0.5);
  const colour = mix(mix(BRICK_A, BRICK_B, tone).mul(mix(float(0.82), float(1.08), worn)), MORTAR, joint);
  return { colour, glazed: float(0), height: float(1).sub(joint).mul(0.004) };
}
/**
 * Patterned brick: among the plain bricks, the ends of glazed ones laid so that they draw a net of lozenges over the
 * wall, turquoise one way and cobalt the other. `spiral` leaves out one of the two ways (a tower's bands).
 */
function patterned(u: N, y: N, spiral = false): Laid {
  const plain = brick(u, y);
  const gi = floor(u.div(0.13));
  const gj = floor(y.div(0.075));
  const one = float(1).sub(step(0.5, mod(gi.add(gj), 8)));
  const two = spiral ? float(0) : float(1).sub(step(0.5, mod(gi.sub(gj).add(800), 8)));
  const inBrick = band(fract(u.div(0.13)), 0.1, 0.9, 0.03).mul(band(fract(y.div(0.075)), 0.16, 0.84, 0.05));
  // (and the glazed ends, each a finger wide, are seen far off as the lines they draw)
  const far = smoothstep(9, 26, length((positionWorld as N).sub(cameraPosition)));
  const glazed = max(one, two).mul(mix(inBrick, float(0.62), far));
  return { colour: mix(plain.colour, mix(COBALT, TURQ, one), glazed), glazed, height: plain.height };
}
/** How far a point is outside a pointed arch standing on `foot` (negative inside): `x` from its middle line, `y` up. */
export const archOut = (x: N, y: N, foot: number, spring: number, half: number, apart: number): N =>
  max(length(vec2(abs(x).add(apart), max(y.sub(spring), 0))).sub(half + apart), float(foot).sub(y));

/**
 * What a glaze gives back of what is about it (the court's rule, view/court/court.ts `sheen`): faintly seen square
 * on, strongly seen along the wall.
 */
function sheen(m: Medium, normal: N, gloss: N): N {
  const p = positionWorld as N;
  const view: N = normalize(p.sub(cameraPosition));
  const square = max(dot(normal, view.negate()), 0);
  const least = mix(float(0.045), float(0.02), wet(m));
  const share = least.add(float(1).sub(least).mul(float(1).sub(square).pow(5)));
  const back: N = view.sub(normal.mul(dot(view, normal).mul(2)));
  return seaAround(m, back, max(p.y.negate(), 0) as N).mul(share).mul(gloss);
}
/**
 * What the sea has done: a film at the foot, growth and sand on what faces up, algae and coralline crust on what
 * stands. Glaze sheds most of it. `y` is the height over the floor the face stands on.
 */
export function seaTouch(colour: N, rough: N, y: N, glazed: N, much: N | number = 1): { colour: N; rough: N } {
  const amount: N = typeof much === "number" ? float(much) : much;
  const p = positionWorld as N;
  const up = (normalWorld as N).y;
  const holds = float(1).sub(glazed.mul(0.85));
  const foot = float(1).sub(smoothstep(0.0, 0.9, y)).mul(mx_noise_float(p.mul(1.3)).mul(0.5).add(0.6)).clamp(0, 1);
  let c: N = mix(colour, colour.mul(vec3(0.5, 0.62, 0.46)), foot.mul(0.7).mul(amount));
  const ledge = smoothstep(0.55, 0.9, up);
  const patch = smoothstep(0.42, 0.66, mx_noise_float(p.mul(0.42).add(vec3(3.1, 7.7, 1.9))));
  c = mix(c, reefGrowth(c, p, up), ledge.mul(patch).add(foot.mul(0.5)).mul(amount).mul(holds).clamp(0, 1));
  const drift = ledge.mul(smoothstep(0.36, 0.6, mx_fractal_noise_float(p.mul(0.55), 3, 2, 0.5).mul(0.5).add(0.5)));
  c = mix(c, SAND, drift.mul(0.8).mul(amount));
  const stands = float(1).sub(smoothstep(0.35, 0.75, abs(up)));
  const run = mx_noise_float(vec3(p.x.mul(8), p.y.mul(0.6), p.z.mul(8))).mul(0.5).add(0.5);
  const spread = mx_fractal_noise_float(p.mul(0.7).add(vec3(1.9, 6.4, 3.3)), 4, 2, 0.55).mul(0.5).add(0.5);
  const film = smoothstep(0.34, 0.62, spread.add(run.sub(0.5).mul(0.3))).mul(stands).mul(holds).mul(amount);
  c = mix(c, c.mul(mix(vec3(0.5, 0.56, 0.3), vec3(0.36, 0.44, 0.3), run)), film.mul(0.8));
  const isle = mx_fractal_noise_float(p.mul(1.7).add(vec3(5.9, 0.4, 8.1)), 4, 2.1, 0.6).add(mx_noise_float(p.mul(31)).mul(0.06));
  const crust = smoothstep(0.38, 0.52, isle).mul(stands).mul(holds).mul(amount);
  c = mix(c, mix(vec3(0.22, 0.14, 0.155), vec3(0.3, 0.21, 0.22), mx_noise_float(p.mul(29)).mul(0.5).add(0.5)), crust.mul(0.65));
  return { colour: c, rough: mix(rough, float(0.95), max(max(foot, drift), max(film, crust))) };
}
/** A material from what is laid on a face: its colour, its glaze and its relief, then the sea's touch. */
export function finish(m: Medium, laid: Laid, y: N, amount: N | number = 1): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const world = bumped(normalWorld as N, positionWorld as N, laid.height) as N;
  const aged = seaTouch(laid.colour, mix(float(0.88), float(0.16), laid.glazed), y, laid.glazed, amount);
  // (where the glaze is whole it keeps most of its own colour through the film)
  material.colorNode = mix(aged.colour, laid.colour, laid.glazed.mul(0.7));
  material.roughnessNode = aged.rough;
  material.metalnessNode = float(0);
  material.normalNode = seen(world);
  material.emissiveNode = sheen(m, world, laid.glazed.mul(float(1).sub(smoothstep(0.25, 0.6, aged.rough))));
  return material;
}
/** Where the facing has come away in sheets and left the brick: more of it high up. */
const fallen = (y: N, least: number): N => {
  const p = positionWorld as N;
  return smoothstep(0.02, 0.3, mx_fractal_noise_float(p.mul(0.33).add(vec3(8.2, 1.1, 4.6)), 3, 2, 0.5).add(y.mul(0.035)).sub(0.5 - least));
};

/**
 * The drum. Outside: a dado of plain brick, then two tiers of pointed niches, twenty-four round the wall, each lined
 * with star-and-cross mosaic and framed in turquoise, with patterned brick between them, a band of chevrons over
 * each tier, and small panels under the top. Inside: plain brick with what is left of its plaster.
 */
function drumMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const nl = normalLocal as N;
  const theta = atan(pl.x, pl.z.negate());
  const y = pl.y;
  const u = theta.mul(DRUM.out);
  const outward = dot(normalize(vec2(pl.x, pl.z.negate())), vec2(nl.x, nl.z.negate()));
  // (the glaze is a skin on the wall's outer face alone: where the wall is broken through, its core of brick shows)
  const outside = smoothstep(0.55, 0.85, outward).mul(float(1).sub(smoothstep(0.5, 0.8, abs(nl.y))));
  const inner = smoothstep(0.55, 0.85, outward.negate()).mul(float(1).sub(smoothstep(0.5, 0.8, abs(nl.y))));
  const core = float(1).sub(max(outside, inner));
  const wide = (TAU * DRUM.out) / 24;
  const px = fract(u.div(wide)).sub(0.5).mul(wide);
  const niche = min(archOut(px, y, 0.75, 2.6, 0.95, 0.4), archOut(px, y, 4.95, 6.3, 0.95, 0.4));
  const inNiche = smoothstep(0.012, -0.012, niche);
  const frame = band(niche, 0.0, 0.11, 0.008);
  const field = patterned(u, y);
  const tile = mosaic(vec2(u, y).div(0.36), 0.07);
  // the two bands of chevrons, and the row of small squares under the top
  const zig = (y0: number, h: number): N => {
    const t = y.sub(y0).div(h);
    const tooth = abs(fract(u.div(0.42)).sub(0.5)).mul(2);
    return { on: band(y, y0, y0 + h, 0.006), white: band(abs(t.sub(tooth).sub(0.0)), 0.0, 0.16, 0.03) };
  };
  const z1 = zig(4.28, 0.44);
  const z2 = zig(7.88, 0.44);
  const onBand = max(z1.on, z2.on);
  const bandColour = mix(COBALT, WHITE, mix(z2.white, z1.white, z1.on));
  const square = band(y, 8.6, 9.3, 0.01).mul(band(abs(fract(u.div(wide / 3)).sub(0.5)), 0.0, 0.3, 0.01));
  let colour: N = mix(field.colour, tile.colour, inNiche);
  let glazed: N = mix(field.glazed, tile.glazed, inNiche);
  colour = mix(colour, TURQ, frame);
  glazed = max(glazed, frame);
  colour = mix(colour, bandColour, onBand);
  glazed = max(glazed, onBand);
  const panel = mosaic(vec2(u, y).div(0.2), 0.12, 31);
  colour = mix(colour, panel.colour, square);
  glazed = mix(glazed, panel.glazed, square);
  // the dado, and where the facing has come away
  const plain = brick(u, y);
  const kept = float(1).sub(fallen(y, 0.06)).mul(smoothstep(0.55, 0.75, y)).mul(outside);
  // inside: brick, and plaster where it still holds
  // inside: two tiers of blind niches, set back in the brick and still holding most of their plaster, a line of
  // turquoise round each; between them plain brick, with plaster in patches
  const blind = min(archOut(px, y, 0.7, 2.5, 0.86, 0.36), archOut(px, y, 5.0, 6.3, 0.86, 0.36));
  const inBlind = smoothstep(0.012, -0.012, blind).mul(inner);
  // (its reveal: the brick's own thickness seen at the niche's edge, lit on the sill and dark under the arch)
  const blindFrame = band(blind, -0.1, 0.0, 0.008).mul(inner);
  const sill = band(y, 0.7, 0.8, 0.01).add(band(y, 5.0, 5.1, 0.01)).clamp(0, 1).mul(blindFrame);
  // (a niche is in its own shade: darkest under its arch and just inside its edge, as a thing set back a brick's length is)
  const recess = smoothstep(-0.55, -0.1, blind).mul(0.34).add(0.16).mul(inBlind).mul(float(1).sub(blindFrame));
  const plaster = smoothstep(0.1, 0.4, mx_fractal_noise_float((positionWorld as N).mul(0.6).add(vec3(2.2, 9.1, 0.4)), 3, 2, 0.5).add(inBlind.mul(0.32))).mul(inner);
  let base: N = mix(plain.colour, vec3(0.6, 0.56, 0.47), plaster.mul(0.85));
  base = mix(base, plain.colour.mul(mix(float(0.42), float(1.12), sill)), blindFrame).mul(float(1).sub(recess));
  // (the broken faces and the top: the wall's core, rough brick and lime, darker than its faces)
  const rough = mx_fractal_noise_float((positionWorld as N).mul(4.2), 3, 2, 0.55).mul(0.5).add(0.5);
  base = mix(base, mix(BRICK_A, MORTAR, rough).mul(mix(float(0.5), float(0.82), rough)), core);
  const laid: Laid = {
    colour: mix(base, colour, kept),
    glazed: glazed.mul(kept),
    // (a niche is set back a hand's breadth: its edge shows as a line of shade)
    height: mix(plain.height.sub(inBlind.mul(0.06)).add(blindFrame.mul(0.01)).add(core.mul(rough).mul(0.02)), mix(field.height, tile.height, inNiche).sub(inNiche.mul(0.05)), kept),
  };
  // (the inside of the drum is in its own shade and holds less growth than the outside, which the light reaches)
  return finish(m, laid, y, mix(float(0.3), float(1), outside));
}

/**
 * The portal's face: a border of small mosaic, a field of large stars, a rope of turquoise and a band of chevrons
 * round the opening, a rosette in each spandrel, a dado of marble; its sides and back are patterned brick.
 */
function portalMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const nl = normalLocal as N;
  const x = pl.x;
  const y = pl.y;
  const front = smoothstep(0.5, 0.9, nl.z.negate());
  const o = PORTAL.open;
  const opening = archOut(x, y, -1, o.spring, o.half, o.apart);
  const border = max(smoothstep(PORTAL.half - 0.62, PORTAL.half - 0.6, abs(x)), smoothstep(PORTAL.high - 0.62, PORTAL.high - 0.6, y));
  const fillet = max(band(abs(x), PORTAL.half - 0.7, PORTAL.half - 0.62, 0.006), band(y, PORTAL.high - 0.7, PORTAL.high - 0.62, 0.006).mul(float(1).sub(step(PORTAL.half - 0.62, abs(x)))));
  const small = mosaic(vec2(x, y).div(0.26), 0.08, 7);
  const large = mosaic(vec2(x, y).div(0.62), 0.05, 3);
  const rope = band(opening, 0.02, 0.18, 0.008);
  // (how far round the opening a point is, in metres from the floor up the jamb and over the arch: the rope's twist
  // and the chevrons are counted by it, so they keep one size from the springing to the point)
  const round = min(y, float(o.spring)).add(atan(max(y.sub(o.spring), 0), abs(x).add(o.apart)).mul(o.half + o.apart + 0.37));
  const twist = smoothstep(0.35, 0.65, fract(round.mul(5).add(opening.mul(4))));
  const chevrons = band(opening, 0.22, 0.52, 0.008);
  const tooth = abs(fract(round.div(0.46)).sub(0.5)).mul(2);
  const chev = band(abs(opening.sub(0.37).div(0.15).sub(tooth.sub(0.5).mul(1.4))), 0.0, 0.3, 0.05);
  // a rosette of twelve points in each spandrel
  const rx = abs(x).sub(2.0);
  const ry = y.sub(7.75);
  const rr = length(vec2(rx, ry));
  const petals = float(0.62).mul(sin(atan(ry, rx).mul(12)).mul(0.14).add(0.86));
  const rosette = smoothstep(0.012, -0.012, rr.sub(petals));
  const heart = smoothstep(0.012, -0.012, rr.sub(0.24));
  const dado = float(1).sub(smoothstep(1.1, 1.12, y));
  let colour: N = mix(large.colour, small.colour, border);
  let glazed: N = mix(large.glazed, small.glazed, border);
  colour = mix(colour, mix(COBALT_DEEP, mix(OCHRE, WHITE, heart), rosette.mul(float(1).sub(band(rr, 0.24, 0.3, 0.008)))), rosette);
  glazed = max(glazed, rosette);
  colour = mix(colour, mix(COBALT, WHITE, chev), chevrons);
  colour = mix(colour, mix(TURQ, TURQ_DEEP, twist), max(rope, fillet));
  glazed = max(glazed, max(max(rope, fillet), chevrons));
  // the dado: slabs of marble, a joint every metre and a quarter
  const slabJoint = smoothstep(0.02, 0.008, abs(fract(x.div(1.25)).sub(0.5)).sub(0.48).abs());
  const marble = vec3(0.7, 0.69, 0.64).mul(mix(float(0.86), float(1.04), mx_fractal_noise_float(vec3(x.mul(1.4), y.mul(3.2), 1.7), 3, 2, 0.5).mul(0.5).add(0.5)));
  colour = mix(colour, mix(marble, MORTAR, slabJoint), dado);
  glazed = glazed.mul(float(1).sub(dado));
  const side = patterned(pl.z.add(x.mul(0.37)), y);
  const kept = float(1).sub(fallen(y, 0.03));
  const plain = brick(x.add(pl.z), y);
  // (where the frame is broken off, and on its top, the brick of its core shows: no glaze lies on a break)
  const broken = smoothstep(0.15, 0.45, nl.y);
  const rough = mx_fractal_noise_float((positionWorld as N).mul(4.2), 3, 2, 0.55).mul(0.5).add(0.5);
  const coreColour = mix(BRICK_A, MORTAR, rough).mul(mix(float(0.5), float(0.82), rough));
  // (each rosette is a boss set in a sunk ring: the ring is in shade)
  const sunkRing = band(rr.sub(petals), 0.0, 0.07, 0.012).mul(float(1).sub(rosette));
  const laid: Laid = {
    colour: mix(mix(mix(side.colour, plain.colour, float(1).sub(kept)), mix(plain.colour, colour.mul(float(1).sub(sunkRing.mul(0.55))), kept), front), coreColour, broken),
    glazed: mix(side.glazed.mul(kept), glazed.mul(kept).mul(float(1).sub(sunkRing)), front).mul(float(1).sub(broken)),
    height: mix(side.height, mix(large.height, small.height, border).add(max(rope, rosette).mul(0.035)).sub(sunkRing.mul(0.03)), front.mul(kept)).add(broken.mul(rough).mul(0.02)),
  };
  return finish(m, laid, y);
}

/** A tower: patterned brick in bands that wind round it, a ring of cobalt and white at each storey. */
function towerMaterial(m: Medium, cx: number, cz: number, r: number): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const y = pl.y;
  const u = atan(pl.x.sub(cx), pl.z.sub(cz).negate()).mul(r);
  const wound = patterned(u, y, true);
  const ring = max(band(y, 3.3, 3.75, 0.006), max(band(y, 6.9, 7.35, 0.006), band(y, 10.4, 10.85, 0.006)));
  const tooth = abs(fract(u.div(0.36)).sub(0.5)).mul(2);
  const white = band(abs(fract(y.sub(0.3).div(0.45)).sub(tooth)), 0.0, 0.18, 0.03);
  // (a tower's broken top is its core of brick)
  const broken = smoothstep(0.3, 0.6, (normalLocal as N).y);
  const kept = float(1).sub(fallen(y, 0.05)).mul(float(1).sub(broken));
  const plain = brick(u, y);
  const laid: Laid = {
    colour: mix(plain.colour.mul(mix(float(1), float(0.62), broken)), mix(wound.colour, mix(COBALT, WHITE, white), ring), kept),
    glazed: max(wound.glazed, ring).mul(kept),
    height: wound.height,
  };
  return finish(m, laid, y);
}

/** The masonry that carries the arc: brick, with a strip of mosaic under the line of the arc on either flank. */
function rampMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const nl = normalLocal as N;
  const y = pl.y;
  const flank = smoothstep(0.5, 0.9, abs(nl.x));
  const from = length(vec2(pl.z.sub(ARC.z), y.sub(ARC.y)));
  const strip = band(from, ARC.r + 0.3, ARC.r + 0.72, 0.008).mul(flank);
  const line = max(band(from, ARC.r + 0.22, ARC.r + 0.3, 0.006), band(from, ARC.r + 0.72, ARC.r + 0.8, 0.006)).mul(flank);
  const along = atan(pl.z.sub(ARC.z), float(ARC.y).sub(y)).mul(ARC.r);
  const tile = mosaic(vec2(along, from.sub(ARC.r + 0.3)).div(0.21), 0.1, 11);
  const plain = brick(pl.z.add(pl.x), y);
  const laid: Laid = {
    colour: mix(mix(plain.colour, tile.colour, strip), TURQ, line),
    glazed: max(tile.glazed.mul(strip), line),
    height: plain.height,
  };
  return finish(m, laid, y);
}

/**
 * Marble: pale, veined, dulled by the sea. With `graduated` it is the arc's rail: a line cut across it at every
 * half degree of the circle, longer at each degree and right across at every fifth, each filled with brass.
 */
export function marbleMaterial(m: Medium, graduated: boolean): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const pl = positionLocal as N;
  const pw = positionWorld as N;
  const vein = mx_fractal_noise_float(vec3(pw.x.mul(1.3).add(pw.y.mul(2.1)), pw.y.mul(0.7), pw.z.mul(1.3)), 4, 2.1, 0.55);
  const streak = smoothstep(0.12, 0.0, abs(vein.sub(0.08)));
  let colour: N = mix(vec3(0.62, 0.62, 0.58), vec3(0.5, 0.51, 0.49), mx_noise_float(pw.mul(0.9)).mul(0.5).add(0.5));
  colour = mix(colour, vec3(0.42, 0.44, 0.46), streak.mul(0.55));
  let metal: N = float(0);
  let rough: N = float(0.5);
  let height: N = float(0);
  if (graduated) {
    const from = length(vec2(pl.z.sub(ARC.z), pl.y.sub(ARC.y)));
    const degrees = atan(pl.z.sub(ARC.z), float(ARC.y).sub(pl.y)).mul(180 / Math.PI);
    // across the rail: 0 at its inner edge (toward the middle line), 1 at its outer
    const across = abs(pl.x).sub(ARC.rail).div(ARC.railWide);
    const upper = float(1).sub(smoothstep(ARC.r - ARC.railHigh + 0.012, ARC.r - ARC.railHigh + 0.03, from));
    const at = (every: number, wide: number): N => {
      const f = abs(fract(degrees.div(every)).sub(0.5)).sub(0.5).abs().mul(every);
      return smoothstep(wide, wide * 0.45, f);
    };
    const cut = max(max(at(0.5, 0.03).mul(step(across, 0.34)), at(1, 0.045).mul(step(across, 0.62))), at(5, 0.075)).mul(upper).mul(band(across, 0.04, 0.96, 0.02));
    // (the inlay is brass gone dark in the sea: the scale must read as a scale from across the floor)
    const inlay = vec3(0.34, 0.24, 0.1).mul(mix(float(0.75), float(1.1), mx_noise_float(pw.mul(40)).mul(0.5).add(0.5)));
    colour = mix(colour, inlay, cut);
    metal = cut.mul(0.2);
    rough = mix(rough, float(0.34), cut);
    height = cut.mul(-0.003);
  }
  const aged = seaTouch(colour, rough, pl.y, metal.mul(0.9), 0.7);
  material.colorNode = aged.colour;
  material.roughnessNode = aged.rough;
  material.metalnessNode = metal.mul(float(1).sub(smoothstep(0.6, 0.9, aged.rough)));
  material.normalNode = seen(bumped(normalWorld as N, pw, height) as N);
  return material;
}

/**
 * The platform's top: square slabs of marble with a small turquoise star set at every meeting of four, a ring of
 * mosaic at the foot of the drum and another at the platform's edge, and sand in drifts, deepest toward the breach.
 */
function pavingMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const pw = positionWorld as N;
  const top = smoothstep(0.6, 0.9, (normalLocal as N).y);
  const r = length(vec2(pl.x, pl.z));
  const g: N = vec2(pl.x, pl.z).div(0.82);
  const q: N = fract(g).sub(0.5);
  const joint = smoothstep(0.47, 0.492, max(abs(q.x), abs(q.y)));
  const tone = hash(floor(g));
  const c: N = fract(g.add(0.5)).sub(0.5);
  const S = 0.11;
  const star = min(max(abs(c.x), abs(c.y)).sub(S), abs(c.x).add(abs(c.y)).mul(0.7071).sub(S));
  const inlay = smoothstep(0.008, -0.008, star);
  // (the slabs are a grey marble gone dull: a pale floor would throw the day back up into the drum and the place would not be dim)
  let colour: N = mix(vec3(0.44, 0.44, 0.42), vec3(0.36, 0.37, 0.36), tone).mul(mix(float(0.86), float(1.05), mx_noise_float(pw.mul(2.3)).mul(0.5).add(0.5)));
  colour = mix(colour, MORTAR.mul(0.8), joint);
  colour = mix(colour, mix(TURQ, COBALT, step(0.5, hash(floor(g.add(0.5)).add(3.3)))), inlay);
  const rings = max(band(r, DRUM.in - 0.75, DRUM.in - 0.2, 0.01), band(r, PLINTH.r - 0.6, PLINTH.r - 0.08, 0.01));
  const ringTile = mosaic(vec2(atan(pl.x, pl.z.negate()).mul(9.2), r).div(0.275), 0.1, 23);
  colour = mix(colour, ringTile.colour, rings);
  const glazed = max(inlay, ringTile.glazed.mul(rings)).mul(top);
  // sand: in drifts everywhere, a bank against the inside of the drum, and a fan of it through the breach on the west
  const breach = smoothstep(6.5, 1.5, length(vec2(pl.x.add(8.6), pl.z.sub(0.6))));
  const bank = smoothstep(DRUM.in - 2.4, DRUM.in - 0.3, r).mul(float(1).sub(step(DRUM.in, r)));
  // (and the trench's floor is deep in it)
  const sunk = float(1).sub(step(-0.5, pl.y));
  const drift = smoothstep(0.42, 0.66, mx_fractal_noise_float(pw.mul(0.42).add(vec3(4.4, 0, 7.1)), 3, 2, 0.5).mul(0.5).add(0.5).add(bank.mul(0.22)).add(breach.mul(0.4)).add(sunk.mul(0.3))).mul(top);
  const grain = mx_noise_float(pw.mul(26)).mul(0.5).add(0.5);
  const sand = SAND.mul(mix(float(0.72), float(0.98), grain));
  const side = vec3(0.42, 0.42, 0.4).mul(mix(float(0.85), float(1.05), mx_noise_float(pw.mul(1.7)).mul(0.5).add(0.5)));
  const laid: Laid = {
    // (the trench is in its own shade, its walls and its floor)
    colour: mix(side, mix(colour, sand, drift.mul(0.94)), top).mul(float(1).sub(step(pl.y, -0.05).mul(float(1).sub(step(PLINTH.r - 0.5, r))).mul(0.4))),
    glazed: glazed.mul(float(1).sub(drift)),
    height: float(1).sub(joint).mul(0.004).mul(float(1).sub(drift)).add(drift.mul(mx_noise_float(pw.mul(5)).mul(0.012))),
  };
  return finish(m, laid, pl.y.add(1), 0.55);
}

/** Sand, banked and rippled, with growth where it has lain long. */
export function sandMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const pw = positionWorld as N;
  const grain = mx_noise_float(pw.mul(26)).mul(0.5).add(0.5);
  const ripple = sin(pw.x.mul(9).add(pw.z.mul(5)).add(mx_noise_float(pw.mul(0.9)).mul(4))).mul(0.5).add(0.5);
  const laid: Laid = { colour: SAND.mul(mix(float(0.6), float(0.86), grain)).mul(mix(float(0.93), float(1.05), ripple)), glazed: float(0), height: ripple.mul(0.012).add(grain.mul(0.004)) };
  return finish(m, laid, (positionLocal as N).y.add(1.2), 1.1);
}

/** Fallen brickwork: lumps of wall with their courses lost, grown over. */
export function rubbleMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const pw = positionWorld as N;
  const pl = positionLocal as N;
  const tone = mx_fractal_noise_float(pw.mul(3.1), 3, 2, 0.55).mul(0.5).add(0.5);
  const course = smoothstep(0.2, 0.08, abs(fract(pw.y.add(pw.x.mul(0.31)).div(0.075)).sub(0.5)).sub(0.5).abs());
  // (here and there a face still carries its tile)
  const faced = smoothstep(0.25, 0.4, mx_noise_float(pw.mul(0.55).add(vec3(6.1, 2.4, 9.9))));
  const tile = mosaic(vec2(pw.x.add(pw.z), pw.y).div(0.36), 0.3, 41);
  const laid: Laid = { colour: mix(mix(BRICK_A, BRICK_B, tone).mul(0.8), MORTAR.mul(0.8), course.mul(0.7)), glazed: tile.glazed.mul(faced).mul(0.8), height: tone.mul(0.012).add(course.mul(-0.004)) };
  laid.colour = mix(laid.colour, tile.colour, faced.mul(0.8));
  return finish(m, laid, pl.y, 1.3);
}

// ---------------------------------------------------------------------------------------------------------------
// The instrument

/** A ring of brass, a radius of `r`, lying in the plane across its own z axis. */
const ringOf = (r: number, tube = 0.026): G => new THREE.TorusGeometry(r, tube, 10, 96);

/**
 * The armillary sphere. It is built a radius of one about its middle, in the observatory's frame (north is −z); the
 * observatory scales it and sets it on its pedestal. `set(open, turn)` stands it as it is to be seen.
 */
class Armillary {
  readonly group = new THREE.Group();
  triangles = 0;
  /** how far unfolded it stands, 0 to 1 */
  open = 0;
  private readonly cage = new THREE.Group();
  private readonly spin = new THREE.Group();
  private readonly ecliptic: THREE.Mesh;
  private readonly north: THREE.Mesh;
  private readonly south: THREE.Mesh;
  private readonly colure: THREE.Mesh;
  private readonly middle = new THREE.Vector3();
  private placed = false;

  constructor(m: Medium) {
    this.group.name = "armillary";
    const metal = brass(m, undefined, undefined, 0.5);
    const worn = brass(m, undefined, undefined, 0.75);
    const add = (parent: THREE.Object3D, g: G, material: THREE.Material, name: string): THREE.Mesh => {
      const mesh = new THREE.Mesh(g, material);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      this.triangles += (g.index ? g.index.count : g.getAttribute("position").count) / 3;
      return mesh;
    };
    // ---- what stands still: the ring of the horizon, a flat band on four posts, and the ring of the meridian in it
    const flat = new THREE.RingGeometry(1.0, 1.12, 96).rotateX(-Math.PI / 2);
    const under = new THREE.RingGeometry(1.0, 1.12, 96).rotateX(Math.PI / 2).translate(0, -0.035, 0);
    const rim = new THREE.CylinderGeometry(1.12, 1.12, 0.035, 96, 1, true).translate(0, -0.0175, 0);
    const lip = new THREE.CylinderGeometry(1.0, 1.0, 0.035, 96, 1, true).scale(-1, 1, 1).translate(0, -0.0175, 0);
    const posts: G[] = [];
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      posts.push(new THREE.CylinderGeometry(0.03, 0.045, 1.2, 18).translate(Math.cos(a) * 1.06, -0.635, Math.sin(a) * 1.06));
      posts.push(new THREE.SphereGeometry(0.06, 12, 8).translate(Math.cos(a) * 1.06, -0.04, Math.sin(a) * 1.06));
    }
    const foot = new THREE.TorusGeometry(1.06, 0.035, 8, 64).rotateX(Math.PI / 2).translate(0, -1.22, 0);
    // (the horizon is a scale: a stud of brass at every fifth degree, a longer one at every thirtieth; and a
    // bracket holds the meridian where it passes through it, north and south)
    const marks: G[] = [];
    for (let k = 0; k < 72; k++) {
      const a = (k / 72) * TAU;
      const long = k % 6 === 0;
      marks.push(new THREE.BoxGeometry(0.012, 0.014, long ? 0.1 : 0.05).translate(0, 0.005, long ? -1.06 : -1.085).rotateY(a));
    }
    for (const s of [-1, 1]) marks.push(new THREE.BoxGeometry(0.11, 0.07, 0.1).translate(0, -0.02, s * 1.03), new THREE.SphereGeometry(0.022, 10, 6).translate(0.035, 0.02, s * 1.03), new THREE.SphereGeometry(0.022, 10, 6).translate(-0.035, 0.02, s * 1.03));
    add(this.group, join([flat, under, rim, lip, ...posts, foot, ...marks]), worn, "horizon");
    add(this.group, ringOf(0.985, 0.032).rotateY(Math.PI / 2), metal, "meridian");
    // ---- the cage, on its axle: the pole is raised toward the north by the latitude
    const lat = LATITUDE * DEG;
    this.cage.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, Math.sin(lat), -Math.cos(lat)));
    this.group.add(this.cage);
    this.cage.add(this.spin);
    const R = 0.88;
    add(this.spin, new THREE.CylinderGeometry(0.014, 0.014, 2 * 0.985, 10).rotateX(Math.PI / 2), metal, "axle");
    add(this.spin, join([new THREE.SphereGeometry(0.035, 12, 8).translate(0, 0, 0.955), new THREE.SphereGeometry(0.035, 12, 8).translate(0, 0, -0.955)]), metal, "pivots");
    // (the equator carries its own scale, a bead at every fifteenth degree, an hour of the sky's turning; and a
    // collar rivets it to each colure)
    const beads: G[] = [];
    for (let k = 0; k < 24; k++) beads.push(new THREE.SphereGeometry(k % 6 === 0 ? 0.03 : 0.016, 10, 6).translate(Math.cos((k / 24) * TAU) * (R + 0.03), Math.sin((k / 24) * TAU) * (R + 0.03), 0));
    for (let k = 0; k < 4; k++) beads.push(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12).rotateX(Math.PI / 2).translate(Math.cos((k / 4) * TAU) * R, Math.sin((k / 4) * TAU) * R, 0));
    add(this.spin, join(beads), worn, "equator-scale");
    add(this.spin, ringOf(R, 0.03), metal, "equator");
    add(this.spin, ringOf(R - 0.012, 0.022).rotateX(Math.PI / 2), metal, "colure-solstices");
    this.colure = add(this.spin, ringOf(R - 0.024, 0.022).rotateX(Math.PI / 2), metal, "colure-equinoxes");
    const eps = OBLIQUITY * DEG;
    this.north = add(this.spin, ringOf(R * Math.cos(eps), 0.02), metal, "tropic-north");
    this.south = add(this.spin, ringOf(R * Math.cos(eps), 0.02), metal, "tropic-south");
    // the ecliptic: a broad band, since it is the ring the instrument is read on
    this.ecliptic = add(this.spin, ringOf(R - 0.045, 0.036).scale(1, 1, 1.9), brass(m, undefined, undefined, 0.3), "ecliptic");
    add(this.spin, new THREE.SphereGeometry(0.1, 20, 14), worn, "earth");
    this.set(0, 0);
  }

  /** Stand it: how far unfolded (0 to 1), and how far the cage is turned about its pole (radians). */
  set(open: number, turn: number): void {
    this.open = open;
    const eps = OBLIQUITY * DEG;
    // folded, every ring of the cage lies in one plane with the first colure; unfolding, each swings to its place
    this.ecliptic.rotation.set(Math.PI / 2 - (Math.PI / 2 - eps) * open, 0, 0);
    this.colure.rotation.set(0, 0, (Math.PI / 2) * open);
    const lift = 0.88 * Math.sin(eps) * open;
    this.north.rotation.set((Math.PI / 2) * (1 - open), 0, 0);
    this.south.rotation.set((Math.PI / 2) * (1 - open), 0, 0);
    this.north.position.set(0, 0, lift);
    this.south.position.set(0, 0, -lift);
    this.spin.rotation.z = turn;
  }

  /** Each frame: `eye` is where the diver is, in the world. */
  update(time: number, eye: { x: number; y: number; z: number }): void {
    if (!this.placed) {
      this.group.updateWorldMatrix(true, false);
      this.group.getWorldPosition(this.middle);
      this.placed = true;
    }
    const far = Math.hypot(eye.x - this.middle.x, eye.y - this.middle.y, eye.z - this.middle.z);
    const t = Math.max(0, Math.min(1, (7.5 - far) / (7.5 - 3)));
    this.set(t * t * (3 - 2 * t), (time / 120) * TAU);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The observatory

export class Observatory {
  readonly group = new THREE.Group();
  triangles = 0;
  /** the height of its floor in the world */
  readonly floor: number;
  readonly x: number;
  readonly z: number;
  private readonly heights: number[];
  private readonly sphere: Armillary;
  private readonly lumps: [number, number, number][] = [];

  /** The height of the observatory's floor where it stands: a step over the highest ground under it. */
  static floorOver(terrain: Terrain, at: { x: number; z: number }): number {
    let high = -1e9;
    for (let i = 0; i < 48; i++) for (const r of [0, 4, 8, PLINTH.r]) high = Math.max(high, terrain.height(at.x + Math.cos((i / 48) * TAU) * r, at.z + Math.sin((i / 48) * TAU) * r));
    return high + 0.3;
  }

  constructor(terrain: Terrain, m: Medium, at: { x: number; z: number }, seed: number) {
    this.x = at.x;
    this.z = at.z;
    this.floor = Observatory.floorOver(terrain, at);
    this.heights = wallHeights(seed);
    this.group.name = "observatory";
    this.group.position.set(at.x, this.floor, at.z);
    const rnd = seeded(seed ^ 0x72617364);
    // (a second run of numbers, for what was added after the review: the first keeps what it laid where it was)
    const top = seeded(seed ^ 0x746f7073);
    const add = (parts: G[], material: THREE.Material, name: string): void => {
      const g = join(parts);
      const mesh = new THREE.Mesh(g, material);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      this.triangles += g.getAttribute("position").count / 3;
    };

    // ---- the platform and the step round it (their skirts go down into the ground)
    // (the platform is cut through by the trench the arc lies in: its walls and its floor are part of it)
    const round = new THREE.Shape().absarc(0, 0, PLINTH.r, 0, TAU, false);
    round.holes.push(new THREE.Path([new THREE.Vector2(-TRENCH.half, TRENCH.z0), new THREE.Vector2(TRENCH.half, TRENCH.z0), new THREE.Vector2(TRENCH.half, TRENCH.z1), new THREE.Vector2(-TRENCH.half, TRENCH.z1)]));
    const platform = new THREE.ExtrudeGeometry(round, { depth: 2.6, bevelEnabled: false, curveSegments: 48 }).rotateX(Math.PI / 2);
    add([platform, box(TRENCH.half * 2, 0.4, TRENCH.z1 - TRENCH.z0, 0, -TRENCH.deep - 0.4, (TRENCH.z0 + TRENCH.z1) / 2), new THREE.CylinderGeometry(PLINTH.step, PLINTH.step + 0.3, 2.6, 96).translate(0, -1.3 - PLINTH.drop, 0)], pavingMaterial(m), "observatory-paving");

    // ---- the drum: its parts as they still stand, the two cornices where the wall is high enough to carry them,
    // and a half-round shaft at every second pier
    const H = this.heights;
    const N = DRUM.parts;
    const f = new Faces();
    const edge = (i: number): number => -Math.PI + (i / N) * TAU;
    // The top of the wall is no flight of level steps: every part's top is tilted its own way, the drops between
    // them are uneven, and the wall's outer face has lost more than its inner.
    // (the level behind the head of the arc is kept: the arc ends on it)
    const left: number[] = new Array<number>(N).fill(0);
    const right: number[] = new Array<number>(N).fill(0);
    const lean: number[] = new Array<number>(N).fill(0);
    for (let i = 0; i < N; i++) {
      const a = H[(i + N - 1) % N]!;
      const b = H[i]!;
      const [r1, r2, r3] = [top(), top(), top()];
      const level = a === 9.2 && b === 9.2;
      // (each part keeps its own height, a little more or less at each end: no two tops are level, and no two
      // drops between them are alike)
      right[(i + N - 1) % N] = a <= 0 || level ? a : Math.max(0.3, a + (r1 - 0.5) * 0.55);
      left[i] = b <= 0 || level ? b : Math.max(0.3, b + (r2 - 0.5) * 0.55);
      lean[i] = level || Math.min(a, b) <= 0 ? 0 : r3 * r3 * 0.34;
    }
    for (let i = 0; i < N; i++) {
      const h = H[i]!;
      if (h <= 0) continue;
      const before = H[(i + N - 1) % N]!;
      const after = H[(i + 1) % N]!;
      // (each part is broken once more in its middle, by a brick or two, so that no top is a clean block)
      const half = (edge(i) + edge(i + 1)) / 2;
      const level = h === 9.2 && before === 9.2 && after === 9.2;
      const [m1, m2, km] = level ? [left[i]!, right[i]!, 0] : [Math.max(0.3, (left[i]! + right[i]!) / 2 + (top() - 0.5) * 0.36), Math.max(0.3, (left[i]! + right[i]!) / 2 + (top() - 0.5) * 0.36), top() * 0.3];
      ragged(f, edge(i), half, DRUM.in, DRUM.out, -0.4, left[i]!, m1, lean[i]!, km, right[(i + N - 1) % N]!, m2);
      ragged(f, half, edge(i + 1), DRUM.in, DRUM.out, -0.4, m2, right[i]!, km, lean[(i + 1) % N]!, m1, left[(i + 1) % N]!);
      const low = Math.min(left[i]!, right[i]!) - 0.3;
      for (const [y0, y1] of [[4.25, 4.75], [7.85, 8.35]] as const) if (low >= y1) wedge(f, edge(i), edge(i + 1), DRUM.out, DRUM.out + 0.14, y0, y1, before >= y1 + 0.5 ? y1 : 0, after >= y1 + 0.5 ? y1 : 0);
      // (inside: a course of brick stands out round the wall between its two tiers of blind niches)
      if (low >= 4.6) wedge(f, edge(i), edge(i + 1), DRUM.in - 0.13, DRUM.in, 4.3, 4.6, before >= 5.1 ? 4.6 : 0, after >= 5.1 ? 4.6 : 0);
    }
    const drum: G[] = [f.done()];
    for (let k = 1; k < 12; k++) {
      const a = (k * TAU) / 12;
      const b = a > Math.PI ? a - TAU : a;
      if (Math.abs(b) < PORTAL_GAP + 0.1) continue;
      const h = Math.min(H[partAt(b - 0.03)]!, H[partAt(b + 0.03)]!);
      if (h < 1) continue;
      const [x, , z] = ringAt(b, DRUM.out + 0.02, 0);
      drum.push(new THREE.CylinderGeometry(0.4, 0.44, h, 12).translate(x, h / 2, z));
    }
    // (inside: a flat pier of brick between every two blind niches, as high as the wall still stands there)
    const piers = new Faces();
    for (let k = 0; k < 24; k++) {
      const a = -Math.PI + (k * TAU) / 24;
      if (Math.abs(a) < PORTAL_GAP + 0.12 || Math.PI - Math.abs(a) < 0.22) continue;
      const h = Math.min(H[partAt(a - 0.03)]!, H[partAt(a + 0.03)]!) - 0.35;
      if (h < 1.2) continue;
      wedge(piers, a - 0.024, a + 0.024, DRUM.in - 0.2, DRUM.in, 0, h);
    }
    drum.push(piers.done());
    add(drum, drumMaterial(m), "observatory-drum");

    // ---- the portal: a tall frame with a pointed opening, its western corner fallen
    const o = PORTAL.open;
    const outline: [number, number][] = [
      [PORTAL.half, 0], [PORTAL.half, PORTAL.high], [0.7, PORTAL.high], [0.3, 9.9], [-0.9, 9.6], [-1.4, 8.7], [-2.3, 8.4], [-PORTAL.half, 7.6], [-PORTAL.half, 0],
      ...archLine(0, o.half, o.spring, o.apart).reverse(),
    ];
    add([slab(outline, PORTAL.back - PORTAL.front).translate(0, 0, PORTAL.front)], portalMaterial(m), "observatory-portal");

    // ---- the towers beside it: one whole, with its gallery and cap; one broken short
    for (const t of TOWERS) {
      const parts: G[] = [new THREE.CylinderGeometry(t.r, t.r + 0.06, t.high + 0.4, 24).translate(t.x, t.high / 2 - 0.2, t.z)];
      if (t.whole) {
        const cap = new THREE.LatheGeometry([[t.r, 0], [t.r + 0.28, 0.32], [t.r + 0.28, 0.5], [t.r - 0.1, 0.5], [t.r - 0.1, 1.25], [t.r + 0.05, 1.3], [t.r + 0.05, 1.42], [0.0, 1.9]].map(([r, y]) => new THREE.Vector2(r!, y!)), 24);
        parts.push(cap.translate(t.x, t.high, t.z));
      } else {
        // (its top lies where it broke: a slope of brick, not a clean cut)
        parts.push(new THREE.CylinderGeometry(t.r * 0.55, t.r, 0.9, 9).rotateZ(0.3).translate(t.x - 0.1, t.high + 0.3, t.z));
      }
      add(parts, towerMaterial(m, t.x, t.z, t.r), `observatory-tower-${t.whole ? "east" : "west"}`);
    }

    // ---- the great arc: its masonry, with the two ways under it
    const ramp: [number, number][] = [[ARC.z - 0.6, 0], [ARC.z - 0.6, arcAt(0).y]];
    for (let i = 0; i <= 72; i++) {
      const p = arcAt((ARC_SWEEP * i) / 72);
      ramp.push([p.z, p.y]);
    }
    ramp.push([ARC.end, 0]);
    for (const u of [...UNDER].reverse()) ramp.push(...archLine(u.z, u.half, u.spring, u.apart));
    // (and its footing, which goes down into the trench)
    add([alongSlab(ramp, -ARC.half, ARC.half * 2), box(ARC.half * 2, TRENCH.deep + 0.05, TRENCH.z1 - ARC.z + 0.6, 0, -TRENCH.deep - 0.05, (ARC.z - 0.6 + TRENCH.z1) / 2)], rampMaterial(m), "observatory-arc");
    // its two rails of marble, graduated
    add([alongSlab(arcBand(ARC.r - ARC.railHigh, ARC.r), ARC.rail, ARC.railWide), alongSlab(arcBand(ARC.r - ARC.railHigh, ARC.r), -ARC.rail - ARC.railWide, ARC.railWide)], marbleMaterial(m, true), "observatory-rails");
    // the steps on either hand, a low parapet outside them, the landing at the head, and the pedestal
    const marble: G[] = [];
    const STEPS = 58;
    for (let k = 0; k < STEPS; k++) {
      const a = arcAt((ARC_SWEEP * k) / STEPS);
      const b = arcAt((ARC_SWEEP * (k + 1)) / STEPS);
      for (const s of [-1, 1]) marble.push(box(0.78, b.y - a.y + 0.14, b.z - a.z, s * 1.14, a.y - 0.12, (a.z + b.z) / 2));
    }
    marble.push(alongSlab(arcBand(ARC.r - 0.42, ARC.r), ARC.half - 0.2, 0.2), alongSlab(arcBand(ARC.r - 0.42, ARC.r), -ARC.half, 0.2));
    marble.push(box(ARC.half * 2 + 0.5, 0.16, 0.5, 0, arcAt(0).y - 0.04, ARC.z - 0.5));
    // (the pedestal: an eight-sided foot, a waist, and a table for the instrument's ring)
    marble.push(new THREE.CylinderGeometry(0.78, 0.86, 0.34, 8).translate(SPHERE.x, 0.17, SPHERE.z), new THREE.CylinderGeometry(0.5, 0.62, 0.4, 8).translate(SPHERE.x, 0.54, SPHERE.z), new THREE.CylinderGeometry(0.98, 0.56, 0.21, 8).translate(SPHERE.x, 0.845, SPHERE.z));
    // (drums of two fallen shafts, by the breach)
    for (const [x, z, yaw, len] of [[-6.2, 3.4, 0.5, 2.3], [-7.4, -2.6, 2.2, 1.6], [-4.4, 5.6, 1.4, 1.2]] as const) marble.push(new THREE.CylinderGeometry(0.33, 0.33, len, 14).rotateZ(Math.PI / 2).rotateY(yaw).translate(x, 0.3, z));
    // (a kerb of marble round the trench: worn stones of unequal length, a few of them gone)
    const kerb = (x0: number, z0: number, x1: number, z1: number): void => {
      const long = Math.hypot(x1 - x0, z1 - z0);
      let at = 0;
      while (at < long - 0.2) {
        const len = Math.min(long - at, 0.7 + top() * 0.7);
        const [mx, mz] = [x0 + ((x1 - x0) * (at + len / 2)) / long, z0 + ((z1 - z0) * (at + len / 2)) / long];
        if (top() > 0.14) marble.push(new THREE.CylinderGeometry(0.5, 0.5, 1, 4, 1).rotateY(Math.PI / 4).scale(x1 === x0 ? 0.36 : (len - 0.04) / 0.707, 0.09 + top() * 0.04, x1 === x0 ? (len - 0.04) / 0.707 : 0.36).translate(mx, 0.04, mz));
        at += len;
      }
    };
    const K = TRENCH.half + 0.13;
    kerb(-K, TRENCH.z0 - 0.13, K, TRENCH.z0 - 0.13);
    kerb(K, TRENCH.z0, K, TRENCH.z1);
    kerb(-K, TRENCH.z0, -K, TRENCH.z1);
    kerb(-K, TRENCH.z1 + 0.13, -ARC.half - 0.05, TRENCH.z1 + 0.13);
    kerb(ARC.half + 0.05, TRENCH.z1 + 0.13, K, TRENCH.z1 + 0.13);
    add(marble, marbleMaterial(m, false), "observatory-marble");

    // ---- what fell: lumps of brickwork inside and outside the breach on the west, and under the broken corner
    const rubble: G[] = [];
    const heaps: G[] = [];
    const ground = (x: number, z: number): number => (inTrench(x, z) ? -TRENCH.deep : Math.hypot(x, z) <= PLINTH.r ? 0 : Math.hypot(x, z) <= PLINTH.step ? -PLINTH.drop : terrain.height(at.x + x, at.z + z) - this.floor);
    const strew = (count: number, cx: number, cz: number, spread: number, big: number): void => {
      for (let i = 0; i < count; i++) {
        const a = rnd() * TAU;
        const d = Math.sqrt(rnd()) * spread;
        const x = cx + Math.cos(a) * d;
        const z = cz + Math.sin(a) * d * 1.25;
        const r = Math.hypot(x, z);
        const size = big * (0.35 + rnd() * rnd());
        // (not in the wall, not on the arc, not under the instrument)
        if (Math.abs(r - (DRUM.in + DRUM.out) / 2) < 0.9 + size && H[partAt(bearing(x, z))]! > 0.6) continue;
        if (Math.abs(x) < ARC.half + size + 0.3 && z > ARC.z - 1.5) continue;
        if (Math.abs(x) < TRENCH.half + size && z > TRENCH.z0 - size && z < TRENCH.z1 + size && size > 0.45) continue;
        if (Math.hypot(x - SPHERE.x, z - SPHERE.z) < 2.2) continue;
        // (a lump of fallen wall is no clean block: its corners are knocked off, each by its own amount)
        const wide = size * (1 + rnd());
        const tall = size * (0.5 + rnd() * 0.5);
        const deep = size * (0.8 + rnd() * 0.7);
        const g: G = new THREE.BoxGeometry(wide, tall, deep, 2, 2, 2).toNonIndexed();
        const at = g.getAttribute("position");
        const knock = new Map<string, number>();
        for (let v = 0; v < at.count; v++) {
          const key = `${Math.sign(at.getX(v))},${Math.sign(at.getY(v))},${Math.sign(at.getZ(v))}`;
          if (!knock.has(key)) knock.set(key, 1 - rnd() * 0.42 * Math.abs(Math.sign(at.getX(v)) * Math.sign(at.getY(v)) * Math.sign(at.getZ(v))) - rnd() * 0.08);
          const k = knock.get(key)!;
          at.setXYZ(v, at.getX(v) * k, at.getY(v) * k, at.getZ(v) * k);
        }
        g.deleteAttribute("normal");
        g.computeVertexNormals();
        const high = tall * 0.5;
        // (it lies sunk in the sand it fell on, deeper off the platform than on its stone)
        const onStone = Math.hypot(x, z) <= PLINTH.r;
        const sunkBy = onStone ? 0.2 : -0.08;
        // (and sand has gathered against it)
        if (size > 0.4) heaps.push(new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2).scale(Math.max(wide, deep) * (0.46 + rnd() * 0.14), tall * (onStone ? 0.16 : 0.3), Math.max(wide, deep) * (0.46 + rnd() * 0.14)).translate(x + (rnd() - 0.5) * 0.2, ground(x, z) - 0.02, z + (rnd() - 0.5) * 0.2));
        g.rotateX((rnd() - 0.5) * 0.7).rotateY(rnd() * TAU).rotateZ((rnd() - 0.5) * 0.7).translate(x, ground(x, z) + high * sunkBy, z);
        rubble.push(g);
        if (size > 0.5) this.lumps.push([x, ground(x, z) + high * (sunkBy + 0.55), z]);
      }
    };
    strew(46, -8.6, 0.4, 4.6, 1.15);
    strew(22, -11.6, -0.2, 3.4, 1.0);
    strew(12, -3.4, -12.4, 1.8, 0.8);
    strew(10, 6.5, 6.0, 2.6, 0.6);
    // loose bricks left lying along the broken top of the wall
    for (let i = 0; i < 90; i++) {
      const a = -Math.PI + top() * TAU;
      const h = Math.min(H[partAt(a - 0.02)]!, H[partAt(a + 0.02)]!);
      const [w, d, yaw, off] = [0.2 + top() * 0.3, 0.1 + top() * 0.14, top() * TAU, (top() - 0.5) * 0.5];
      if (h < 0.9 || Math.PI - Math.abs(a) < 0.24) continue;
      const [x, , z] = ringAt(a, (DRUM.in + DRUM.out) / 2 + off, 0);
      rubble.push(new THREE.BoxGeometry(w, 0.075 + top() * 0.08, d).toNonIndexed().rotateY(yaw).rotateX((top() - 0.5) * 0.5).translate(x, h - 0.26, z));
    }
    add(rubble, rubbleMaterial(m), "observatory-rubble");

    // ---- sand banked against the platform's foot: the sea has been laying it there for centuries, higher on one
    // hand than the other, and the step is half under it
    const banks: number[] = [];
    const [AROUND, ACROSS, WIDE] = [144, 7, 3.4];
    const bankAt = (i: number, k: number): [number, number, number] => {
      const a = (i / AROUND) * TAU;
      const t = k / ACROSS;
      const r = PLINTH.step - 0.12 + WIDE * t;
      const [x, z] = [Math.sin(a) * r, -Math.cos(a) * r];
      const lie = terrain.height(at.x + x, at.z + z) - this.floor;
      const heap = 0.3 + 0.75 * (0.5 + 0.5 * Math.sin(a * 3 + 1.3)) * (0.6 + 0.4 * Math.sin(a * 7 + 0.4)) + 0.12 * Math.sin(a * 23);
      const y = lie - 0.12 + (heap + 0.12) * (1 - t) * (1 - t);
      return [x, k === 0 ? Math.min(y, -0.03) : Math.min(y, -PLINTH.drop + 0.1 + t), z];
    };
    for (let i = 0; i < AROUND; i++) {
      for (let k = 0; k < ACROSS; k++) {
        const [p00, p10, p01, p11] = [bankAt(i, k), bankAt(i + 1, k), bankAt(i, k + 1), bankAt(i + 1, k + 1)];
        banks.push(...p00, ...p01, ...p10, ...p10, ...p01, ...p11);
      }
    }
    const bank = new THREE.BufferGeometry();
    bank.setAttribute("position", new THREE.Float32BufferAttribute(banks, 3));
    const smooth = mergeVertices(bank);
    smooth.computeVertexNormals();
    // (sand lies in the trench too: against its walls, deepest in its corners)
    for (const sx of [-1, 1]) {
      for (const [z, r] of [[TRENCH.z0 + 0.25, 0.75], [TRENCH.z1 - 0.3, 0.9], [-4.4, 0.5], [-1.2, 0.6]] as const) heaps.push(new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2).scale(r, 0.3 + top() * 0.25, r * 1.5).translate(sx * (TRENCH.half - 0.2), -TRENCH.deep - 0.02, z));
    }
    heaps.push(new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2).scale(1.5, 0.35, 0.6).translate(0.3, -TRENCH.deep - 0.02, TRENCH.z0 + 0.2));
    add([smooth, ...heaps], sandMaterial(m), "observatory-sand");

    // ---- the stars in the floor: small bosses of brass, a few of them larger, as the catalogue's stars differ in brightness
    const boss = new THREE.SphereGeometry(1, 10, 5, 0, TAU, 0, Math.PI / 2).scale(1, 0.32, 1);
    const stars = new THREE.InstancedMesh(boss, goldMaterial(m, false), STARS);
    const one = new THREE.Matrix4();
    let set = 0;
    while (set < STARS) {
      const a = rnd() * TAU;
      const d = 0.8 + Math.sqrt(rnd()) * (DRUM.in - 1.5);
      const x = Math.sin(a) * d;
      const z = -Math.cos(a) * d;
      const size = 0.016 + 0.05 * Math.pow(rnd(), 5);
      if (Math.abs(x) < ARC.half + 0.25 && z > ARC.z - 1.3) continue;
      if (Math.abs(x) < TRENCH.half + 0.12 && z > TRENCH.z0 - 0.12 && z < TRENCH.z1 + 0.12) continue;
      if (Math.hypot(x - SPHERE.x, z - SPHERE.z) < 1.05) continue;
      one.compose(new THREE.Vector3(x, 0.001, z), new THREE.Quaternion(), new THREE.Vector3(size, size, size));
      stars.setMatrixAt(set++, one);
    }
    stars.name = "observatory-stars";
    stars.receiveShadow = true;
    this.group.add(stars);
    this.triangles += STARS * 80;

    // ---- the instrument, on its pedestal
    this.sphere = new Armillary(m);
    this.sphere.group.scale.setScalar(SPHERE.r);
    this.sphere.group.position.set(SPHERE.x, SPHERE.y, SPHERE.z);
    this.group.add(this.sphere.group);
    this.triangles += this.sphere.triangles;
  }

  /** Each frame: the instrument unfolds as the diver comes to it, and its cage turns. */
  update(time: number, eye: { x: number; y: number; z: number }): void {
    this.sphere.update(time, eye);
  }

  /** Where the museum's records are met here, in the world. */
  plaques(): { id: string; x: number; y: number; z: number; r: number; note: string; also: string[] }[] {
    return PLAQUES.map((p) => ({ id: p.id, x: this.x + p.x, y: this.floor + p.y, z: this.z + p.z, r: p.r, note: p.note, also: [...p.also] }));
  }

  /** Where a diver cannot pass: the standing masonry and the instrument, in the world. */
  solids(): Solid[] {
    return solidsOf(this.heights).map((s) => ({ ...s, x: this.x + s.x, y: this.floor + s.y, z: this.z + s.z }));
  }

  /** The height of what the observatory gives a diver to swim over (its platform), or nothing outside it. */
  floorAt(x: number, z: number): number | null {
    const h = floorOf(x - this.x, z - this.z);
    return h === null ? null : this.floor + h;
  }

  /**
   * How far into the observatory's dusk a spot of the sea is, 0 to 1: whole within its walls and a little about
   * them, gone a stone's throw off. The shelf is deep and in the shade of the reef's wall.
   */
  dusk(x: number, z: number): number {
    const t = Math.min(1, Math.max(0, (DUSK.far - Math.hypot(x - this.x, z - this.z)) / (DUSK.far - DUSK.near)));
    return t * t * (3 - 2 * t);
  }

  /** The sheltered water inside the drum, west of the arc, where a shoal rests by day: its middle, radius, depth, number. */
  shelter(): { x: number; y: number; z: number; r: number; deep: number; count: number } {
    return { x: this.x - 4.8, y: this.floor + 1.9, z: this.z + 1.6, r: 1.5, deep: 1.1, count: 60 };
  }

  /**
   * Points in the world with the way each faces, for whoever sets corals: along the tops of the standing wall, on
   * the larger lumps of fallen brick, and on the ground round the platform's foot (the way in from the north is
   * kept open; the glaze, the marble and the paving are left clean).
   */
  footings(seed: number): { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] {
    const rnd = seeded(seed + 733);
    const out: { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] = [];
    const mid = (DRUM.in + DRUM.out) / 2;
    for (let i = 0; i < 90; i++) {
      const a = -Math.PI + rnd() * TAU;
      const h = this.heights[partAt(a)]!;
      // (not on the level behind the head of the arc, where a diver comes over the wall)
      if (h < 0.9 || Math.PI - Math.abs(a) < 0.24) continue;
      out.push({ x: this.x + mid * Math.sin(a), y: this.floor + h - 0.02, z: this.z - mid * Math.cos(a), nx: 0, ny: 1, nz: 0, cover: 0.7, most: 0.36 });
    }
    for (const [x, y, z] of this.lumps) out.push({ x: this.x + x, y: this.floor + y, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.8, most: 0.34 });
    for (let i = 0; i < 70; i++) {
      const a = -Math.PI + rnd() * TAU;
      if (Math.abs(a) < 0.55) continue;
      const d = PLINTH.step + 0.5 + 1.8 * rnd();
      out.push({ x: this.x + d * Math.sin(a), y: 1e9, z: this.z - d * Math.cos(a), nx: 0, ny: 1, nz: 0, cover: 0.85 });
    }
    return out;
  }

  info(): Record<string, unknown> {
    return { at: [this.x, Number(this.floor.toFixed(2)), this.z], triangles: Math.round(this.triangles), sphere: { at: [this.x + SPHERE.x, Number((this.floor + SPHERE.y).toFixed(2)), this.z + SPHERE.z], open: Number(this.sphere.open.toFixed(2)) }, arcTop: Number((this.floor + arcTop(ARC.end)).toFixed(2)), under: UNDER.map((u) => Number((u.spring + rise(u.half, u.apart)).toFixed(2))) };
  }
}
