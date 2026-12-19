// Where the light of the lamps goes in the Dark Chamber. Nothing here draws anything; this is the optics, in plain
// numbers, as Ibn al-Haytham set it out and as the sea changes it.
//
//   - Light travels in straight lines. The light of a lamp that passes the hole falls on the wall opposite where
//     the line from the lamp through the hole meets it (`spot`): so a lamp to the north lights the south of the
//     wall, and a higher lamp a lower place. The picture on the wall is the row of lamps turned about.
//   - A lamp has a size and so has the hole, so each light on the wall is a patch, not a point: wholly lit within
//     `core` of its middle (every part of the lamp is seen from there through the hole), and fading to nothing at
//     `edge` (no part of it is). This is the same geometry that gives a shadow its penumbra. The hole is square
//     and the lamp round, so the patch is a square with rounded corners (`share`).
//   - The lights cross in the hole without mixing, and part again. Put anything opaque in the way of one lamp's
//     light, before the hole or after it, and that lamp's patch alone goes dark (`lit`). In the hole itself every
//     lamp's light is in the same place, and a body there darkens them all.
//   - Light thins as the square of the distance, and sea water takes a share of it with every metre besides
//     (`strength`: the Beer-Lambert law).
export type P3 = readonly [number, number, number];

/** a share of light lost to clear sea water in each metre, as an exponent */
export const ABSORBED = 0.12;

/** Where the light of a lamp falls on the wall at `screenX` after passing the hole: its middle, and how many times further the wall is from the hole than the lamp is. */
export function spot(lamp: P3, hole: P3, screenX: number): { y: number; z: number; t: number } {
  const t = (hole[0] - screenX) / (lamp[0] - hole[0]);
  return { y: hole[1] + (hole[1] - lamp[1]) * t, z: hole[2] + (hole[2] - lamp[2]) * t, t };
}

/** The radius within which a patch is wholly lit: a hole of half-width `a`, a lamp of radius `s`, the wall `t` times further than the lamp. */
export const core = (a: number, s: number, t: number): number => Math.max(0, a * (1 + t) - s * t);
/** The radius at which a patch has faded to nothing. */
export const edge = (a: number, s: number, t: number): number => a * (1 + t) + s * t;

/**
 * How much of a lamp is seen through a square hole from a place on the wall `dy` up and `dz` along from the patch's
 * middle, 0 to 1: all of it within the square of half-side `core`, none of it beyond `edge`, and between them by how
 * far the place is outside that square (so the patch's corners are round, as the lamp is).
 */
export function share(dy: number, dz: number, a: number, s: number, t: number): number {
  const c = core(a, s, t);
  const out = Math.hypot(Math.max(Math.abs(dy) - c, 0), Math.max(Math.abs(dz) - c, 0));
  const soft = edge(a, s, t) - c;
  if (soft <= 0) return out <= 0 ? 1 : 0;
  const u = Math.max(0, Math.min(1, out / soft));
  return 1 - u * u * (3 - 2 * u);
}

/** How strong a lamp's light is after `far` metres of sea: thinned as the square of the distance and absorbed by the water. */
export const strength = (far: number): number => Math.exp(-ABSORBED * far) / (far * far);

/** How far a point is from the straight line between two others (the nearest point of the segment). */
export function apart(p: P3, a: P3, b: P3): number {
  const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = dx * dx + dy * dy + dz * dz;
  const u = len === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / len));
  return Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dy * u, p[2] - a[2] - dz * u);
}

/**
 * How much of a lamp's light reaches the wall, 0 to 1, with a body of radius `body` at `at`: none if the body
 * stands in the line from the lamp to the hole or from the hole to the wall, all of it if the body is clear of both
 * by `soft` metres more (the body's edge is not sharp, and a lamp is not a point).
 */
export function lit(at: P3, lamp: P3, hole: P3, onWall: P3, body = 0.4, soft = 0.3): number {
  const near = Math.min(apart(at, lamp, hole), apart(at, hole, onWall));
  const t = Math.max(0, Math.min(1, (near - body) / soft));
  return t * t * (3 - 2 * t);
}
