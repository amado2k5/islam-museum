// The route DIVE's recorder swims (tools/record.ts): the places, in order, and what the eye does at each.
//
// Plain numbers and no browser, so that a test can read the route. Metres and degrees as everywhere in DIVE: y is
// height with the still surface at 0, yaw 0 looks down the z axis and 90 toward +x, pitch is upward.

/**
 * One stretch of the route. `to` is a place to swim to (metres; y is height, the still surface at 0); without it the
 * diver stays. `look` is where the eye turns meanwhile: a place, a bearing (degrees: yaw 0 looks down the z axis,
 * 90 toward +x; pitch up), "ahead" (the way it swims) or "life" (the nearest animal before it). `speed` is metres a
 * second, `hold` the seconds stayed once there, `part` the name of the part of the route that begins here, and
 * `closing` marks where the route goes when time is short, so that the recording ends where it was meant to. A
 * measure of `to` left null keeps the diver's own ("straight up from here"). `tap` is a key the visitor taps once
 * as the stretch begins (H: the card of controls, opened and then closed).
 */
export interface Leg {
  part?: string;
  tap?: string;
  to?: [number | null, number | null, number | null];
  look?: [number, number, number] | { yaw: number; pitch: number } | "ahead" | "life";
  speed?: number;
  hold?: number;
  within?: number;
  closing?: boolean;
  /** the diver is put here at once as the stretch begins, with nothing of the sea made ready for it (a stress case, not a visitor's act) */
  jump?: [number, number, number];
}
export interface Route {
  start: { x: number; y: number; z: number; yaw: number; pitch: number };
  /** how long before the end the route goes to its closing stretch, wherever it is */
  closingSeconds: number;
  legs: Leg[];
}

/** The route of the second outside review (9 December 2026): surface, descent, reef, passage, court, astrolabe, free swimming. */
export const REVIEW: Route = {
  start: { x: 12, y: 1.2, z: 476, yaw: 330, pitch: -4 },
  closingSeconds: 16,
  legs: [
    // (the card of controls is open while the diver waits at the surface, as it is for a visitor's first seconds)
    { part: "at the surface", tap: "KeyH", hold: 3, look: { yaw: 330, pitch: -4 } },
    { hold: 6, look: { yaw: 25, pitch: -7 } },
    { part: "under the surface", tap: "KeyH", to: [12, -1.7, 475], speed: 0.7, look: { yaw: 350, pitch: 12 } },
    { hold: 7, look: { yaw: 200, pitch: 40 } },
    { part: "the descent", to: [11.2, -9.7, 467.5], speed: 1.0, look: [0.4, -8.5, 444] },
    { hold: 4, look: { yaw: 329, pitch: 2 } },
    { hold: 4, look: { yaw: 288, pitch: -12 } },
    { part: "the reef, to the arch", to: [1.4, -8.6, 451.5], speed: 1.0, look: "ahead" },
    { part: "the passage", to: [-0.6, -9.0, 443], speed: 0.9, look: "ahead" },
    { to: [-1.5, -9.2, 436], speed: 0.9, look: "ahead" },
    { hold: 5, look: { yaw: 270, pitch: 0 } },
    { hold: 3, look: { yaw: 62, pitch: 24 } },
    { to: [-2.6, -9.2, 424], speed: 1.2, look: "ahead" },
    { to: [-1, -9.2, 414], speed: 1.2, look: "ahead" },
    { part: "the gap: the court first seen", to: [3, -9.2, 405], speed: 1.0, look: [7.9, -7.5, 383], hold: 3 },
    { to: [5.6, -9.3, 402.5], speed: 1.0, look: [7.9, -7.5, 383] },
    { to: [7, -9.3, 397], speed: 1.0, look: [7.9, -7.5, 383] },
    { part: "before the court", to: [7.9, -7.6, 391], speed: 0.9, look: [7.9, -6.9, 383.5], hold: 5 },
    { part: "under the arcade", to: [7.9, -8.3, 385.4], speed: 0.7, look: { yaw: 320, pitch: 36 }, hold: 6 },
    { part: "in the court", to: [7.9, -8.3, 381.2], speed: 0.7, look: [7.9, -9.5, 377.9] },
    { to: [9.5, -8.4, 379.5], speed: 0.5, look: [7.9, -9.6, 377.9], hold: 4 },
    { to: [5.2, -8.9, 374.6], speed: 0.8, look: { yaw: 0, pitch: -3 } },
    { part: "the tiled wall at arm's length", to: [4.9, -9.1, 373.5], speed: 0.3, look: { yaw: 0, pitch: 0 }, hold: 5, within: 0.3 },
    { to: [3.6, -9.1, 373.5], speed: 0.3, look: { yaw: 0, pitch: 0 }, within: 0.3 },
    { part: "the astrolabe", to: [4.6, -8.45, 378.6], speed: 0.7, look: [2.9, -8.55, 376.3], hold: 2 },
    { to: [3.55, -8.45, 377.15], speed: 0.35, look: [2.9, -8.55, 376.3], hold: 9, within: 0.25 },
    { to: [1.3, -8.4, 377.4], speed: 0.45, look: [2.9, -8.55, 376.3], within: 0.5 },
    { to: [1.94, -8.5, 375.02], speed: 0.45, look: [2.9, -8.55, 376.3], hold: 5, within: 0.3 },
    { part: "free swimming", to: [0.5, -6.0, 377], speed: 0.8, look: { yaw: 270, pitch: -15 } },
    { to: [-4, -5.6, 380], speed: 0.9, look: "ahead" },
    { to: [-12, -5.2, 392], speed: 1.5, look: "life" },
    { to: [-6, -5, 402], speed: 1.5, look: "life" },
    { to: [2, -4.5, 410], speed: 1.5, look: "life", hold: 3 },
    { part: "the court from above", to: [7.9, -3, 398], speed: 1.5, look: [7.9, -9.85, 378], hold: 4 },
    { part: "up to the light", closing: true, hold: 6, look: { yaw: 180, pitch: 32 } },
    { to: [null, -1.2, null], speed: 0.5, look: { yaw: 180, pitch: 45 }, hold: 600 },
  ],
};

/**
 * Seconds the route takes as it is written, up to its closing stretch: every stretch at its speed and every stay as
 * long as it says. Turning the eye, gathering speed and slowing to a stop are not in it, so a recording takes longer.
 */
export function planned(route: Route): number {
  let at: [number, number, number] = [route.start.x, route.start.y, route.start.z];
  let seconds = 0;
  for (const leg of route.legs) {
    if (leg.closing) break;
    if (leg.to) {
      const to: [number, number, number] = [leg.to[0] ?? at[0], leg.to[1] ?? at[1], leg.to[2] ?? at[2]];
      seconds += Math.hypot(to[0] - at[0], to[1] - at[1], to[2] - at[2]) / (leg.speed ?? 1);
      at = to;
    }
    seconds += leg.hold ?? 0;
  }
  return seconds;
}
