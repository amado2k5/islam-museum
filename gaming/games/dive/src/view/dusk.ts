// DIVE: how the day's light fades with depth, and how far the eye is let open in the dim (19 December 2026, at the
// founder's word: "think of how the light fades away when going deeper and how it comes back when going up").
//
// The sea's own light is worked out from the water (optics.ts): each colour dies away with depth at its own rate.
// The eye then opens as the water darkens (`Stage.exposureAt`), which is true of an eye and of a camera, and which
// by itself would make sixty metres look much like twenty. `dusk` is how far that opening is held back: 0 where
// the eye opens as far as the light asks, 1 the whole dusk of a deep shaded place, and on past 1 to the pitch dark,
// where only a lamp or a fire shows anything.
//
// Two things give dusk: the depth itself (`seaDusk`, the same everywhere in the sea), and a place that is darker
// than its depth (each place's own `dusk`). The greater of them rules. Going down, the sea dims slowly at first and
// then fast; going up again the light comes back the same way, since both are read from where the diver is.
//
// Plain numbers and no drawing, so that it can be tested.

/** how much less the eye opens for each whole unit of dusk, up to `KNEE` */
export const DUSK = 0.45;
/** past this much dusk the eye closes by a share for each further unit, not by a step: the dark comes on fast */
export const KNEE = 1.7;
export const FALL = 3.2;
/** the most dusk there is (the pitch dark), and the least the eye is ever let open, as a share */
export const DUSK_MOST = 3;
export const DUSK_LEAST = 0.004;

/** How far the eye opens in a dusk of `d`, as a share of what the depth's own light would have it open. */
export function duskEye(d: number): number {
  const c = Math.min(DUSK_MOST, Math.max(0, d));
  const eye = c <= KNEE ? 1 - DUSK * c : (1 - DUSK * KNEE) * Math.exp(-(c - KNEE) * FALL);
  return Math.max(DUSK_LEAST, eye);
}

/**
 * The dusk of the sea itself by depth, metres down, as points joined by straight lines: none in the upper sea,
 * where the eye keeps up with the fading light; the whole dusk of a shaded place by the mid forties; the pitch dark
 * from the low fifties down.
 */
export const SEA_DUSK: readonly (readonly [number, number])[] = [[32, 0], [40, 0.6], [46, 1.6], [49, 2.4], [52, 3]];
export function seaDusk(depth: number): number {
  const p = SEA_DUSK;
  if (depth <= p[0]![0]) return 0;
  for (let i = 1; i < p.length; i++) {
    const [d0, v0] = p[i - 1]!;
    const [d1, v1] = p[i]!;
    if (depth <= d1) return v0 + ((v1 - v0) * (depth - d0)) / (d1 - d0);
  }
  return p[p.length - 1]![1];
}
