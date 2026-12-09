// DIVE: the law of the diver's lamp, as plain numbers (the stage reads it into its shaders; the tests read it here).
// Nothing in this file touches the renderer.

/**
 * The diver's lamp (review of 8 December 2026, D12: "the lamp is a broad wash").
 *
 * What is physics: the lamp is held at the shoulder, to one side of the eye; its light is a bright middle inside a
 * wide dim round, as a reflector throws it; the water takes its toll on the way out as on the way back, the red
 * first; and the eye closes on what the lamp lights, so that a thing at arm's length is seen as it is and what
 * stands behind it goes dark.
 *
 * What is chosen: the light falls with distance a little more slowly than the square (`power`), because a picture
 * holds far less range of brightness than the eye does within one view, and with the true law everything a few
 * metres behind the thing looked at is black. And the hand turns the lamp to what the eye is on, at whatever
 * distance that is: the stage finds the distance from the picture's own depths.
 */
export const LAMP = {
  /** where it is held, in the eye's own frame: to the right, a little up, metres */
  at: [0.46, 0.2, 0.05] as const,
  /** the light's strength is stated for a thing this far off on the middle of the beam, metres */
  far: 4,
  /** nearer than about this the lamp is not a point and its light stops rising, metres */
  knee: 0.45,
  /** half the power the light falls with distance by (1 would be the inverse square) */
  power: 0.75,
  /** the bright middle: full inside the second angle, gone outside the first (degrees off the beam) */
  spot: [25, 6] as const,
  /** the dim round about the middle, as a share of it */
  round: 0.3,
  /** how strongly a thing is lit (as the eye sees it, the exposure taken out) at which the eye begins to close */
  eye: 3.4,
  /** how bright the view may be on the whole (1 is white) before the eye closes further on it */
  glare: 0.85,
  /** the strength in the dark, in the deep where the red is gone, and by day as a small fill for what is in shade */
  night: 5,
  deep: 2.6,
  fill: 0.06,
} as const;
/** How the lamp's light falls with distance (1 at `LAMP.far`). */
export const lampFalloff = (d: number): number => ((LAMP.far ** 2 + LAMP.knee ** 2) / (d * d + LAMP.knee ** 2)) ** LAMP.power;
/** How bright the beam is at an angle off its middle, degrees (1 on the middle). */
export function lampBeam(degrees: number): number {
  const c = Math.cos((degrees * Math.PI) / 180);
  const [c0, c1] = [Math.cos((LAMP.spot[0] * Math.PI) / 180), Math.cos((LAMP.spot[1] * Math.PI) / 180)];
  const t = Math.min(1, Math.max(0, (c - c0) / (c1 - c0)));
  return LAMP.round + (1 - LAMP.round) * t * t * (3 - 2 * t);
}
/** How far the eye closes on a thing the lamp lights this strongly (1 is open). */
export const lampEye = (lit: number): number => 1 / Math.sqrt(1 + (lit / LAMP.eye) ** 2);
