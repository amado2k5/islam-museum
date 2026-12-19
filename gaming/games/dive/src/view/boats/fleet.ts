// DIVE: the sailing boats on the surface, in plain numbers (19 December 2026, at the founder's word).
//
// Over the reef, on the surface, lie sailing boats with nobody in them: a company of five over the place where the
// diver arrives, and three more by themselves farther off. Each rides the waves (it takes its height and its tilt
// from the sea under its hull), and each drifts slowly about the place where it lies. They are the museum's own
// boats and say so: the founder asked for writing on them, which no historic place of the sea has. Each sail
// carries the museum's mark (the door) and its name; each hull carries one of the museum's addresses and one of
// its calls to volunteers and friends.
//
// No drawing here, so that it can be tested. Lengths are metres, times seconds.
import { seeded } from "../reef/rocks";

/** The hull: its length, its beam, how deep it sits, and how high its side stands out of the water amidships. */
export const HULL = { long: 7.5, beam: 2.5, draft: 0.5, free: 0.8 } as const;
/** The museum's addresses, written on the hulls as they are. */
export const URLS = ["university.islam.museum", "dive.islam.museum", "games.islam.museum", "school.islam.museum", "shop.islam.museum"] as const;
/** The calls written under them: keys of the interface's strings, so each is read in the visitor's language. */
export const CALLS = ["boat_volunteer", "boat_history", "boat_shop"] as const;
/** The name on every sail, under the mark. */
export const NAME = "islam.museum";
/** Paint: the hull, its trim and its sail, for each boat in turn. */
export const PAINTS: readonly { hull: string; trim: string; sail: string; ink: string }[] = [
  { hull: "#d62839", trim: "#f6f1e7", sail: "#f6f1e7", ink: "#113f4e" },
  { hull: "#1d70b8", trim: "#ffd447", sail: "#ffd447", ink: "#113f4e" },
  { hull: "#1f9d6b", trim: "#f6f1e7", sail: "#ff7f3f", ink: "#113f4e" },
  { hull: "#f2a900", trim: "#113f4e", sail: "#e8f4f8", ink: "#113f4e" },
  { hull: "#7a3fa0", trim: "#ffd447", sail: "#f7b7d2", ink: "#113f4e" },
  { hull: "#e85d04", trim: "#f6f1e7", sail: "#9be0d8", ink: "#113f4e" },
  { hull: "#0a9396", trim: "#ffd447", sail: "#f6f1e7", ink: "#113f4e" },
  { hull: "#c1121f", trim: "#113f4e", sail: "#ffe8a3", ink: "#113f4e" },
];

export interface Boat {
  /** where it lies, and which way its bow points when it lies still (radians, from east toward south) */
  x: number;
  z: number;
  heading: number;
  paint: (typeof PAINTS)[number];
  url: string;
  call: (typeof CALLS)[number];
  /** its slow drift about that place: how far each way, how long each swing takes, and where in the swing it starts */
  drift: { a: number; b: number; ta: number; tb: number; pa: number; pb: number; swing: number; ts: number; ps: number };
}

/** How many lie together over the arrival, and how many by themselves. */
export const TOGETHER = 5;
export const APART = 3;
/** No two boats lie closer than this, drift and all. */
export const CLEAR = 13;

/** The boats, from the sea's seed and the place the diver arrives at. The same seed gives the same boats. */
export function fleet(seed: number, arrival: { x: number; z: number }): Boat[] {
  const rnd = seeded(seed ^ 0x5a11b0a7);
  const out: Boat[] = [];
  const make = (x: number, z: number, i: number): Boat => ({
    x,
    z,
    heading: rnd() * Math.PI * 2,
    paint: PAINTS[i % PAINTS.length]!,
    url: URLS[i % URLS.length]!,
    call: CALLS[i % CALLS.length]!,
    drift: { a: 1.5 + rnd() * 1.5, b: 1.5 + rnd() * 1.5, ta: 70 + rnd() * 50, tb: 90 + rnd() * 60, pa: rnd() * Math.PI * 2, pb: rnd() * Math.PI * 2, swing: 0.25 + rnd() * 0.25, ts: 40 + rnd() * 30, ps: rnd() * Math.PI * 2 },
  });
  // the company: round a middle a little off the arrival, so that one hull is nearly overhead
  for (let i = 0; i < TOGETHER; i++) {
    const ang = (i / TOGETHER) * Math.PI * 2 + rnd() * 0.5;
    const r = i === 0 ? 5 : 19 + rnd() * 7;
    out.push(make(arrival.x + 4 + Math.cos(ang) * r, arrival.z - 6 + Math.sin(ang) * r, i));
  }
  // the others: by themselves, each a good way off in a direction of its own
  for (let i = 0; i < APART; i++) {
    const ang = 0.9 + (i / APART) * Math.PI * 2 + rnd() * 0.6;
    const r = 85 + rnd() * 45;
    out.push(make(arrival.x + Math.cos(ang) * r, arrival.z + Math.sin(ang) * r, TOGETHER + i));
  }
  return out;
}

/** Where a boat is at a time, and which way its bow points: it wanders slowly about its place and swings a little. */
export function lie(b: Boat, t: number): { x: number; z: number; heading: number } {
  const d = b.drift;
  return {
    x: b.x + d.a * Math.sin((t / d.ta) * Math.PI * 2 + d.pa),
    z: b.z + d.b * Math.sin((t / d.tb) * Math.PI * 2 + d.pb),
    heading: b.heading + d.swing * Math.sin((t / d.ts) * Math.PI * 2 + d.ps),
  };
}

/**
 * How a hull rides the sea: its height, and how it is tilted fore and aft and from side to side, from the height
 * of the water under its bow, its stern and its two sides. A hull is long, so a wave shorter than the hull lifts
 * it less than a point on the water: that is what taking the four heights does.
 */
export function ride(height: (x: number, z: number) => number, x: number, z: number, heading: number): { y: number; pitch: number; roll: number } {
  const [c, s] = [Math.cos(heading), Math.sin(heading)];
  const fore = HULL.long * 0.4;
  const side = HULL.beam * 0.5;
  const bow = height(x + c * fore, z + s * fore);
  const stern = height(x - c * fore, z - s * fore);
  const star = height(x - s * side, z + c * side);
  const port = height(x + s * side, z - c * side);
  return { y: (bow + stern + star + port) / 4, pitch: Math.atan2(bow - stern, fore * 2), roll: Math.atan2(star - port, side * 2) };
}

/** The half breadth of the hull at a place along it (0 the stern, 1 the bow): a broad stern, full amidships, drawn to a point at the bow. */
export function halfBeam(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  const full = u < 0.42 ? 0.72 + 0.28 * Math.sin((Math.PI / 2) * (u / 0.42)) : Math.max(0, 1 - ((u - 0.42) / 0.58) ** 2) ** 0.8;
  return (HULL.beam / 2) * full;
}
/** How deep the keel is at a place along the hull, and how high the side stands there (the sheer rises to the bow). */
export function keel(t: number): number {
  return HULL.draft * (1 - 0.8 * Math.max(0, (t - 0.6) / 0.4) ** 2) * (0.8 + 0.2 * Math.min(1, t / 0.2));
}
export function sheer(t: number): number {
  return HULL.free + 0.5 * Math.max(0, (t - 0.5) / 0.5) ** 2 + 0.15 * Math.max(0, (0.3 - t) / 0.3) ** 2;
}
