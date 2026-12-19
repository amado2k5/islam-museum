// The shots of the tour of DIVE's seven places (19 December 2026), in the order they are cut:
//   npx tsx --tsconfig tsconfig.json games/dive/tools/film.ts <out dir> --shots games/dive/tools/tour-shots.ts
// Each is a camera path through the sea as it stands. The lengths are those of the narration's lines (the longer
// of the English and the Arabic reading of each), so one picture serves both films; tools/tour-cut.py lays the
// voices over it. Places are those of the README: the boats lie about the arrival (10.5, 466), the court at
// (7.9, 377.9), the observatory at (45.4, 540.1), the wheel at (-90, 559.8), the well at (201.8, 554.4), the
// chamber at (-221.8, 454.8), the mill at (0, 656) and the tower at (-245.4, 578.1), its fire at -30.4.
import type { Shot } from "./film-path";

export const SHOTS: Shot[] = [
  {
    name: "t01-boats",
    seconds: 8.5,
    says: "over the waves among the empty boats: their sails, the museum's mark and the writing on their sides",
    above: true,
    keys: [
      { at: 0, p: [4, 2.4, 478], look: [14, 2.6, 468] },
      { at: 1, p: [9.5, 1.7, 468.5], look: [16.3, 2.2, 460.7] },
    ],
  },
  {
    name: "t02-plunge",
    seconds: 8,
    says: "from beside a boat down through the surface, and round to look up at the hulls from below",
    keys: [
      { at: 0, p: [9.5, 1.5, 468.5], yaw: 135, pitch: 2 },
      { at: 0.3, p: [10.2, 0.2, 467.5], yaw: 170, pitch: -28 },
      { at: 0.65, p: [10.5, -4.5, 466.5], yaw: 250, pitch: -12 },
      { at: 1, p: [10.5, -8, 464], yaw: 330, pitch: 24 },
    ],
  },
  {
    name: "t03-descent",
    seconds: 9.6,
    says: "under the boats' keels and away north along the reef, toward the first place",
    keys: [
      { at: 0, p: [10.5, -8, 464], look: [16.3, -0.3, 460.7] },
      { at: 0.45, p: [10.5, -5.4, 456], look: [9.5, -5, 436] },
      { at: 1, p: [9.4, -4, 441], look: [7.9, -9, 404] },
    ],
  },
  {
    name: "t04-court",
    seconds: 8,
    says: "the Court of Patterns: toward its arcade and in under it",
    sea: 60,
    keys: [
      { at: 0, p: [7.2, -8.7, 397.5], look: [7.9, -7.0, 384] },
      { at: 0.55, p: [7.9, -8.2, 389.2], look: [7.9, -6.6, 383.4] },
      { at: 1, p: [7.9, -8.35, 384.6], look: [7.4, -8.3, 374] },
    ],
  },
  {
    name: "t05-astrolabe",
    seconds: 7.6,
    says: "to the court's astrolabe, which opens into its parts as the camera comes",
    pace: "settle",
    sea: 128,
    keys: [
      { at: 0, p: [7.6, -8.2, 381.6], look: [2.95, -8.3, 376.3] },
      { at: 0.5, p: [4.6, -8.3, 378.9], look: [2.95, -8.3, 376.3] },
      { at: 1, p: [4.5, -8.3, 377.5], look: [2.95, -8.3, 376.3] },
    ],
  },
  {
    name: "t06-observatory",
    seconds: 13,
    says: "round the Observatory of the Meridian from the north, coming down toward its drum and its arc",
    keys: [
      { at: 0, p: [28, -8, 512], look: [45.4, -22, 540.1] },
      { at: 0.5, p: [45.4, -8.5, 509], look: [45.4, -22, 540.1] },
      { at: 1, p: [62, -11, 518], look: [45.4, -22.5, 540.1] },
    ],
  },
  {
    name: "t07-wheel",
    seconds: 11.4,
    says: "round the Wheel of Waters as it turns, from the north-east to the north",
    keys: [
      { at: 0, p: [-62, -17, 536], look: [-90, -30, 559.8] },
      { at: 0.5, p: [-78.4, -17.5, 527.9], look: [-90, -30.5, 559.8] },
      { at: 1, p: [-96, -19, 531], look: [-90, -31, 559.8] },
    ],
  },
  {
    name: "t08-well",
    seconds: 10.3,
    says: "down to the Well of Measure: its kiosk, and the column in the shaft",
    pace: "settle",
    keys: [
      { at: 0, p: [172, -33, 538], look: [201.8, -42.5, 554.4] },
      { at: 0.5, p: [184, -35, 532], look: [201.8, -42.5, 554.4] },
      { at: 1, p: [197, -36.5, 531], look: [201.8, -43, 554.4] },
    ],
  },
  {
    name: "t09-chamber",
    seconds: 6,
    says: "the Dark Chamber from over its terrace, down to the lamps before the wall with the hole",
    pace: "settle",
    keys: [
      { at: 0, p: [-205.3, -35.2, 461], yaw: 282, pitch: -5 },
      { at: 1, p: [-208.8, -36.4, 455.4], yaw: 272, pitch: -1 },
    ],
  },
  {
    name: "t10-lights",
    seconds: 5.9,
    says: "inside the chamber: the lamps' lights on the wall, turned about",
    keys: [
      { at: 0, p: [-225.0, -36.5, 457.7], yaw: 284, pitch: 3 },
      { at: 1, p: [-225.8, -36.5, 457.4], yaw: 290, pitch: 3 },
    ],
  },
  {
    name: "t11-mill",
    seconds: 7.2,
    says: "the Mill of the Winds from up the slope, round to its lee",
    keys: [
      { at: 0, p: [8, -34.66, 616], yaw: 188, pitch: -10 },
      { at: 0.6, p: [-12, -36.66, 634], yaw: 145, pitch: -12 },
      { at: 1, p: [-15, -37.2, 641], yaw: 132, pitch: -10 },
    ],
  },
  {
    name: "t12-vanes",
    seconds: 5,
    says: "one of the mill's wheels turning in the current, from close by",
    keys: [
      { at: 0, p: [7.6, -40.2, 663.6], yaw: 333, pitch: -4 },
      { at: 1, p: [6.4, -39.76, 662.6], yaw: 340, pitch: -6 },
    ],
  },
  {
    name: "t13-dark",
    seconds: 15.2,
    says: "in the dark at fifty metres: the beam passing overhead, then the foot of the Light Tower in the lamp",
    pace: "settle",
    keys: [
      { at: 0, p: [-213, -45, 553], look: [-245.4, -32, 578.1] },
      { at: 0.5, p: [-231, -49.5, 566.5], look: [-245.4, -44, 578.1] },
      { at: 1, p: [-238.5, -50, 572.3], look: [-245.4, -47.5, 578.1] },
    ],
  },
  {
    name: "t14-rise",
    seconds: 11.3,
    says: "up along the tower as the light comes back, to its fire and the turning mirror",
    pace: "both",
    keys: [
      { at: 0, p: [-238.5, -49, 572.3], look: [-245.4, -45, 578.1] },
      { at: 0.5, p: [-236, -39, 569.5], look: [-245.4, -36.5, 578.1] },
      { at: 1, p: [-237.5, -29.6, 571.5], look: [-245.4, -30.4, 578.1] },
    ],
  },
  {
    name: "t15-return",
    seconds: 11,
    says: "back up through the surface beside a boat, to its sail and the address on its side",
    pace: "settle",
    keys: [
      { at: 0, p: [12, -5, 471], look: [16.3, 0, 460.7] },
      { at: 0.4, p: [11, -0.5, 469.5], look: [16.3, 1.6, 460.7] },
      { at: 1, p: [9.5, 1.8, 467.5], look: [16.3, 2.5, 460.7] },
    ],
  },
];
