// Where a visit begins, and the way from there to the court of the Rosette Reef.
//
// A visitor is set down on the fore-reef at the mouth of a groove, among the corals of its two spurs, looking in.
// The groove leads under an arch of reef rock and on between the spurs for forty metres; where it opens onto the
// reef flat the court stands thirty metres off, beyond a head of reef. So the court is found: it is not what a
// visitor is first shown. (Until 9 December 2026 the visit began on open sand before the court's front, and the
// outside review of 8 December called that a stage set: docs/gaming/dive/review-2026-12-08-chatgpt.md, D06.)
//
// Plain numbers, metres and degrees, so that the page, the picture tool and the tests read the same ones. Yaw 0
// looks toward the middle of the ocean (down the z axis), 90 toward +x; the reef's slope runs out along +z.

/** Where the diver is set down, and which way they face. */
export const ARRIVAL = { x: 10.5, y: -10.6, z: 466, yaw: 329, pitch: 2 } as const;

/** The arch of reef rock over the groove: the reef's own opening, which the way in passes under. */
export const ARCH = { x: 0.4, z: 444 } as const;

/** Where the groove opens onto the reef flat: the first place the whole court can be seen from. */
export const GAP = { x: 3, z: 405 } as const;
