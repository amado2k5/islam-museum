// The shots of DIVE's promotional film (9 December 2026), in the order they are cut. Each is a camera path through
// the sea as it stands; tools/film.ts flies it and keeps what the page draws. Places are those of the README's
// section 4: the court's middle is (7.9, -9.85, 377.9), its arcade fronts the reef at about z 384, the tiled wall
// is its far side at about z 372.8, the astrolabe stands at (2.9, -8.55, 376.3), the hoard lies at (10.4, 388.4),
// the arch of reef rock spans the groove at (0.4, 444) and the groove opens on the flat at the gap (3, 405).
// The sun stands in the south-east (bearing 138).
//
// Each shot has its own hour of the sea (`sea`, in seconds), chosen for where the green turtle of the place is on
// its round (film.ts --when turtle lists it): near the surface over the court's front at 0 to 16, gliding down to
// the arcade by 40, in through it and across the court to 60, out by the far side after that (where it would pass
// through the tiled wall, which no shot shows), far to the east from 100 to 300.
// The two shots that show the turtle are each filmed on a page of their own (`fresh`): see film-path.ts.
import type { Shot } from "./film-path";

export const SHOTS: Shot[] = [
  {
    name: "arcade",
    seconds: 6,
    says: "the opening: toward the court's front as the turtle glides in under its arcade, and in after it",
    pace: "even",
    fresh: true,
    sea: 38,
    keys: [
      { at: 0, p: [7.2, -8.7, 397.5], look: [7.9, -7.0, 384] },
      { at: 0.55, p: [7.9, -8.2, 389.2], look: [7.9, -6.6, 383.4] },
      { at: 1, p: [7.9, -8.35, 384.6], look: [7.4, -8.3, 374] },
    ],
  },
  {
    name: "plunge",
    seconds: 7,
    says: "over the waves toward the sun, then down through the surface",
    pace: "even",
    sea: 12,
    keys: [
      { at: 0, p: [4, 1.5, 492], yaw: 118, pitch: 2 },
      { at: 0.33, p: [8.0, 1.2, 485], yaw: 146, pitch: -2 },
      { at: 0.47, p: [10.2, 0.2, 481.3], yaw: 190, pitch: -30 },
      { at: 0.7, p: [11.4, -2.2, 477.5], yaw: 275, pitch: -30 },
      { at: 1, p: [11.6, -4.8, 474], yaw: 322, pitch: -16 },
    ],
  },
  {
    name: "descent",
    seconds: 7,
    says: "down the fore-reef between its two spurs, corals on both hands",
    pace: "even",
    sea: 20,
    keys: [
      { at: 0, p: [13.5, -5.2, 476], look: [6, -9, 458] },
      { at: 0.6, p: [11.4, -9.2, 468.2], look: [2, -8.8, 450] },
      { at: 1, p: [8.2, -9.5, 462.2], look: [0.4, -8.7, 446] },
    ],
  },
  {
    name: "passage",
    seconds: 6,
    says: "along the groove and under the arch of reef rock",
    pace: "even",
    sea: 26,
    keys: [
      { at: 0, p: [5.2, -9.1, 457.2], look: [1.4, -8.6, 451.5] },
      { at: 0.3, p: [1.4, -8.6, 451.5], look: [-0.6, -9.0, 443] },
      { at: 0.68, p: [-0.6, -9.0, 443], look: [-1.6, -9.2, 434] },
      { at: 1, p: [-1.5, -9.2, 437], look: [-2.6, -9.1, 424] },
    ],
  },
  {
    name: "found",
    seconds: 6.5,
    says: "out of the groove at the gap: the court first seen, and on along the paved way toward its front",
    pace: "settle",
    sea: 100,
    keys: [
      { at: 0, p: [0.5, -9.15, 410.5], look: [5.5, -8.4, 396] },
      { at: 0.45, p: [3, -9.1, 405], look: [7.9, -7.6, 384] },
      { at: 1, p: [7.2, -8.7, 393], look: [7.9, -7.2, 384] },
    ],
  },
  {
    name: "hoard",
    seconds: 3,
    says: "low over the hoard on the sand, rising to the arcade behind it",
    pace: "both",
    sea: 110,
    keys: [
      { at: 0, p: [12.6, -9.35, 391.6], look: [10.4, -9.6, 388.5] },
      { at: 1, p: [13.1, -8.5, 392.6], look: [9.4, -8.4, 386] },
    ],
  },
  {
    name: "capitals",
    seconds: 4,
    says: "along the arcade at the height of its capitals",
    pace: "even",
    sea: 116,
    keys: [
      { at: 0, p: [12.2, -7.0, 385.6], look: [9.6, -6.9, 383.9] },
      { at: 1, p: [5.8, -6.9, 386.0], look: [4.6, -6.7, 383.9] },
    ],
  },
  {
    name: "tile",
    seconds: 4,
    says: "along the tiled wall at arm's length",
    pace: "even",
    sea: 122,
    keys: [
      { at: 0, p: [3.2, -9.3, 373.95], yaw: 8, pitch: -3 },
      { at: 1, p: [6.0, -9.25, 373.9], yaw: -6, pitch: -2 },
    ],
  },
  {
    name: "astrolabe",
    seconds: 12.5,
    says: "to the astrolabe from seven metres off; it opens into its parts as the camera comes (wholly by 2.6 m), seen aslant so that the parts show one behind another",
    pace: "settle",
    sea: 128,
    hud: true,
    keys: [
      { at: 0, p: [7.6, -8.2, 381.6], look: [2.95, -8.3, 376.3] },
      { at: 0.5, p: [4.6, -8.3, 378.9], look: [2.95, -8.3, 376.3] },
      { at: 1, p: [4.5, -8.3, 377.5], look: [2.95, -8.3, 376.3] },
    ],
  },
  {
    name: "round",
    seconds: 8.5,
    says: "once round, from the middle of the court: every way a visitor may look",
    pace: "even",
    sea: 200,
    keys: [
      { at: 0, p: [7.9, -7.6, 379.6], yaw: 150, pitch: 4 },
      { at: 0.5, p: [7.9, -7.3, 379.4], yaw: 330, pitch: 8 },
      { at: 1, p: [7.9, -7.0, 379.2], yaw: 510, pitch: 14 },
    ],
  },
  {
    name: "turtle",
    seconds: 4,
    says: "the green turtle from close by, as it comes down over the arcade into the court",
    pace: "even",
    fresh: true,
    sea: 36.5,
    follow: { kind: "turtle", tilt: -4 },
    keys: [
      { at: 0, p: [11.0, -5.6, 388.6], yaw: 0, pitch: 0 },
      { at: 1, p: [10.3, -5.2, 387.2], yaw: 0, pitch: 0 },
    ],
  },
  {
    name: "above",
    seconds: 4.5,
    says: "the court from above, drawing away",
    pace: "even",
    sea: 46,
    keys: [
      { at: 0, p: [7.9, -4.4, 396], look: [7.9, -9.6, 379] },
      { at: 1, p: [9.5, -2.6, 404], look: [7.9, -9.6, 380] },
    ],
  },
  {
    name: "ascent",
    seconds: 19.5,
    says: "up through the light, out through the surface, and the eye lifted to the sky, where the film ends",
    pace: "even",
    sea: 150,
    keys: [
      { at: 0, p: [9.5, -6.5, 404], yaw: 160, pitch: 38 },
      { at: 0.2, p: [10.4, -2.2, 407.5], yaw: 148, pitch: 50 },
      { at: 0.28, p: [10.9, 0.5, 409.6], yaw: 136, pitch: 20 },
      { at: 0.4, p: [11.3, 1.5, 411.8], yaw: 122, pitch: 22 },
      { at: 0.6, p: [11.6, 1.7, 413], yaw: 112, pitch: 38 },
      { at: 1, p: [12, 1.9, 414.5], yaw: 100, pitch: 50 },
    ],
  },
];
