// DIVE: the light of the Light Tower's fire in sea water, worked out from first principles.
//
// A fire burns in the lantern; behind it a round mirror of polished metal throws its light out as a beam, and the
// mirror turns, so the beam sweeps round the dark. Three things take the light away as it goes:
//   it spreads: a mirror that is not perfect sends out a narrow cone, not a rod, so the same light crosses a wider
//     and wider disc (the square of the disc's radius);
//   the water takes it: by Beer and Lambert's law each metre of water passes on a fixed share of each colour, and
//     sea water passes the red least and the blue-green most, so the beam is the fire's colour at the mirror, pale
//     gold a few metres out, green beyond, and gone within some tens of metres;
//   and what the water scatters toward the eye is all the eye sees of a beam that is not aimed at it, which is why
//     a beam is seen at all in water and not in clear air.
// A body in the beam takes the light from the water behind it: the diver throws a shadow down the beam.
//
// Plain numbers and no drawing, so that it can be tested. Lengths are metres, times seconds, in the place's frame.
import { FALLEN, FIRE, LANTERN, MIRROR } from "./plan";

/**
 * How much of each colour (red, green, blue) one metre of this sea's clear water takes: shares per metre, by order
 * of size as measured for clear ocean water. The red here is a flame's red, which is mostly orange (about 600 to
 * 620 nm): water takes about a quarter of it in a metre, less than it takes of the deep red beyond.
 */
export const TAKEN = [0.24, 0.07, 0.045] as const;
/** The fire's own colour, as shares of red, green and blue: a flame is rich in red and poor in blue. */
export const FLAME = [1, 0.62, 0.24] as const;
/** The beam: half its angle of spread (degrees), how far it is drawn (metres), how far below level it is aimed (degrees). */
export const BEAM = { half: 3.2, reach: 48, dip: 5 } as const;
/** The diver's body, as a ball: its radius. */
export const BODY = 0.45;

export type P3 = readonly [number, number, number];
const RAD = Math.PI / 180;

/** Where the mirror's face is turned at a time: the angle about the tower's axis, radians, from east toward south. */
export const turned = (t: number): number => MIRROR.phase + (t / MIRROR.period) * Math.PI * 2;
/** The beam's direction at a time, a unit vector. */
export function aim(t: number): P3 {
  const a = turned(t);
  const c = Math.cos(BEAM.dip * RAD);
  return [Math.cos(a) * c, -Math.sin(BEAM.dip * RAD), Math.sin(a) * c];
}
/** Where the beam leaves the mirror. */
export const SOURCE: P3 = [0, FIRE.y, 0];

/** The radius of the beam's disc `d` metres out. */
export const wide = (d: number): number => MIRROR.r + Math.max(0, d) * Math.tan(BEAM.half * RAD);
/** The share of the light left by spreading alone at `d` metres (1 at the mirror). */
export const spread = (d: number): number => (MIRROR.r / wide(d)) ** 2;
/** The share of one colour the water has passed on after `d` metres (Beer and Lambert). */
export const passed = (d: number, channel: 0 | 1 | 2): number => Math.exp(-TAKEN[channel] * Math.max(0, d));
/** The beam's light `d` metres out, as red, green and blue (the flame's own colour at the mirror). */
export function light(d: number): [number, number, number] {
  const s = spread(d);
  return [FLAME[0] * passed(d, 0) * s, FLAME[1] * passed(d, 1) * s, FLAME[2] * passed(d, 2) * s];
}
/** How bright that is to the eye. */
export const bright = (d: number): number => {
  const [r, g, b] = light(d);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** How far out the beam still has `share` of the brightness it left the mirror with (by halving the gap). */
export function reach(share: number): number {
  const full = bright(0);
  let [lo, hi] = [0, 400];
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (bright(mid) > full * share) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** How far along the beam a point is, and how far off its axis, at a time. */
export function along(p: P3, t: number): { d: number; off: number } {
  const u = aim(t);
  const v = [p[0] - SOURCE[0], p[1] - SOURCE[1], p[2] - SOURCE[2]] as const;
  const d = v[0] * u[0] + v[1] * u[1] + v[2] * u[2];
  const off = Math.hypot(v[0] - u[0] * d, v[1] - u[1] * d, v[2] - u[2] * d);
  return { d, off };
}
/** Is a point in the beam at a time? */
export function lit(p: P3, t: number): boolean {
  const { d, off } = along(p, t);
  return d > 0 && d < BEAM.reach && off < wide(d);
}
/**
 * Does a body at `body` take the light from a point `p` in the beam? It does when the straight line from the
 * mirror to the point passes through the body, and the point is beyond it.
 */
export function shaded(p: P3, body: P3, r = BODY): boolean {
  const v = [p[0] - SOURCE[0], p[1] - SOURCE[1], p[2] - SOURCE[2]] as const;
  const e = [body[0] - SOURCE[0], body[1] - SOURCE[1], body[2] - SOURCE[2]] as const;
  const len2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
  if (len2 < 1e-9) return false;
  const f = (e[0] * v[0] + e[1] * v[1] + e[2] * v[2]) / len2;
  if (f <= 0 || f >= 1) return false;
  return Math.hypot(e[0] - v[0] * f, e[1] - v[1] * f, e[2] - v[2] * f) < r;
}
/** How long the beam takes to pass over a point `d` metres out: the time its disc takes to cross it. */
export const passing = (d: number): number => {
  const c = Math.cos(BEAM.dip * RAD);
  const arc = (2 * wide(d)) / Math.max(1e-6, d * c);
  return (Math.min(Math.PI * 2, arc) / (Math.PI * 2)) * MIRROR.period;
};

/**
 * How much of the beam gets out between the lantern's piers when the mirror is turned to an angle. A pier is a
 * strip across the beam's disc, and the share it hides is the strip's area over the disc's: its width times the
 * chord of the disc where it stands. The disc is wider than an opening, so between whole piers some pier is always in the beam; how
 * much is hidden changes as the beam sweeps, and the beam flickers a little as a light does behind the bars of
 * its lantern. Where a pier has fallen more gets out.
 */
export function clear(angle: number): number {
  const disc = wide(LANTERN.at);
  let hidden = 0;
  for (let k = 0; k < LANTERN.piers; k++) {
    if (k === FALLEN) continue;
    const at = ((k + 0.5) / LANTERN.piers) * Math.PI * 2;
    const off = Math.abs(((angle - at + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (off >= Math.PI / 2) continue;
    const x = LANTERN.at * Math.tan(off);
    if (x >= disc) continue;
    hidden += (LANTERN.pier * 2 * Math.sqrt(disc * disc - x * x)) / (Math.PI * disc * disc);
  }
  return Math.max(0.3, 1 - hidden);
}
