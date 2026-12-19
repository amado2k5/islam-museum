// The plan of the Light Tower, the seventh historic place of DIVE's sea, in plain numbers.
//
// Lengths are metres. The place's own frame: x east, z south (down the slope, the way the current comes from),
// y up from the paving of its terrace. No drawing here, so that the plan can be tested.
import type { Solid } from "../../ui/diver";

export const KEY = "light-tower";

/**
 * The dusk of the place. It is the deepest of the places and stands in the pitch dark (the founder's word, 19
 * December 2026): at its foot the dusk is `deep`, the most there is (dusk.ts), so nothing is seen there but what
 * the diver's lamp or the tower's own fire lights. The dark is whole within `near` metres of the tower and gone
 * beyond `far`; and it is a dark of the deep, so it thins with height: whole below `low` metres of depth and gone
 * above `high`, which is why the fire at the tower's top, twenty-odd metres up, is met in dim water and not in
 * black. Dim, though, and not the bright day of that depth elsewhere: about the tower a dimness of `dim` is left
 * above `high`, thinning to nothing at `top` metres of depth, so that the fire and its beam are seen against dim
 * water all the way up the tower (after a review, 19 December 2026: in clear day the fire looked put out).
 */
export const DUSK = { near: 18, far: 84, deep: 3, low: 44, high: 33, dim: 1.6, top: 20 } as const;

/** The dusk of the place at a distance from the tower's axis and a depth, metres. */
export function duskOf(away: number, depth: number): number {
  const ease = (v: number): number => {
    const c = Math.max(0, Math.min(1, v));
    return c * c * (3 - 2 * c);
  };
  const near = ease((DUSK.far - away) / (DUSK.far - DUSK.near));
  const dim = DUSK.dim * ease((depth - DUSK.top) / (DUSK.high - DUSK.top));
  return near * (dim + (DUSK.deep - dim) * ease((depth - DUSK.high) / (DUSK.low - DUSK.high)));
}

/** The terrace: a square of paving, with sides that go down into the slope, on a footing of two steps. */
export const TERRACE = { x0: -11, x1: 11, z0: -11, z1: 11, skirt: 30 } as const;
export const STEPS = [{ out: 1.1, down: 0.5 }, { out: 2.3, down: 1.05 }] as const;

/**
 * The tower's three stages, each standing on the last: a square one, an eight-sided one, a round one; and on the
 * round one the lantern, open on all sides, where the fire is. `half` is half a side (or the radius), `y0` and
 * `y1` where the stage begins and ends.
 */
export const BASE = { half: 3.6, y0: 0, y1: 9, wall: 1.0, room: 3.4 } as const;
/** The plinth the square stage stands on, which is also the floor of its room: how high it is over the terrace. */
export const PLINTH = 0.6;
export const MID = { half: 2.7, y0: 9, y1: 16 } as const;
export const TOP = { half: 1.8, y0: 16, y1: 20 } as const;
export const LANTERN = { floor: 2.3, y0: 20, y1: 23.2, piers: 8, at: 1.75, pier: 0.34, cap: 1.4 } as const;
/** Which of the lantern's piers has fallen (counted from the east toward the south). */
export const FALLEN = 1;
/** The walk round the foot of the eight-sided stage, on the square stage's top, with its low wall. */
export const WALK = { wall: 0.9, thick: 0.35 } as const;
/** The door to the room in the tower's foot, in its northern face: half its width, where its arch springs, how far apart the arch's two centres are. */
export const DOOR = { x: 0, half: 0.8, spring: 1.5, apart: 0.26 } as const;
export const DOOR_APEX = DOOR.spring + Math.sqrt((DOOR.half + DOOR.apart) ** 2 - DOOR.apart ** 2);

/**
 * The fire and its mirror, in the lantern: the bowl the fire burns in, and behind it a round mirror of polished
 * metal that turns about the tower's axis once in `period` seconds and throws the fire's light out as a beam.
 */
export const FIRE = { y: LANTERN.y0 + 1.25, bowl: 0.5 } as const;
export const MIRROR = { r: 0.8, back: 0.75, period: 24, phase: 0.6 } as const;

/** The terrace's top under a place, or null outside it (the diver's keel is kept off it). */
export function floorOf(x: number, z: number): number | null {
  return x >= TERRACE.x0 && x <= TERRACE.x1 && z >= TERRACE.z0 && z <= TERRACE.z1 ? 0 : null;
}

/** What of the place is solid, as boxes in its own frame. */
export function solidsOf(): Solid[] {
  const out: Solid[] = [];
  const wall = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number): void => {
    out.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2, rz: (z1 - z0) / 2, box: true });
  };
  const T = TERRACE;
  wall(T.x0, T.x1, T.z0, T.z1, -T.skirt, 0);
  for (const s of STEPS) wall(T.x0 - s.out, T.x1 + s.out, T.z0 - s.out, T.z1 + s.out, -T.skirt, -s.down);
  // the square stage: three walls whole, the northern in two parts with the wall over its door; solid over the room
  const [h, w] = [BASE.half, BASE.wall];
  wall(-h, h, h - w, h, 0, BASE.room);
  wall(-h, -h + w, -h, h, 0, BASE.room);
  wall(h - w, h, -h, h, 0, BASE.room);
  wall(-h, DOOR.x - DOOR.half, -h, -h + w, 0, BASE.room);
  wall(DOOR.x + DOOR.half, h, -h, -h + w, 0, BASE.room);
  wall(DOOR.x - DOOR.half, DOOR.x + DOOR.half, -h, -h + w, DOOR_APEX + 0.1, BASE.room);
  wall(-h, h, -h, h, BASE.room, BASE.y1);
  // (the plinth under it all, whose top is the room's floor)
  wall(-h - 0.25, h + 0.25, -h - 0.25, h + 0.25, 0, PLINTH);
  // the low wall round the walk, as four lengths
  const [a, t] = [h, WALK.thick];
  wall(-a, a, -a, -a + t, BASE.y1, BASE.y1 + WALK.wall);
  wall(-a, a, a - t, a, BASE.y1, BASE.y1 + WALK.wall);
  wall(-a, -a + t, -a, a, BASE.y1, BASE.y1 + WALK.wall);
  wall(a - t, a, -a, a, BASE.y1, BASE.y1 + WALK.wall);
  // the eight-sided and the round stage, each as the box that lies within it; the lantern's floor and its cap
  const within = (half: number): number => half * 0.9;
  wall(-within(MID.half), within(MID.half), -within(MID.half), within(MID.half), MID.y0, MID.y1);
  wall(-within(TOP.half), within(TOP.half), -within(TOP.half), within(TOP.half), TOP.y0, TOP.y1);
  wall(-LANTERN.floor * 0.8, LANTERN.floor * 0.8, -LANTERN.floor * 0.8, LANTERN.floor * 0.8, LANTERN.y0 - 0.3, LANTERN.y0);
  wall(-LANTERN.floor * 0.8, LANTERN.floor * 0.8, -LANTERN.floor * 0.8, LANTERN.floor * 0.8, LANTERN.y1, LANTERN.y1 + LANTERN.cap);
  return out;
}

/** Where the museum's records are met: before the door, beside the lantern, and within the room in the tower's foot. */
export const PLAQUES = [
  { id: "place/alexandria", x: 0, y: 1.7, z: -6.4, r: 3.0, note: "own_tower", also: ["person/al-idrisi-muhammad-ibn-abd-allah", "person/al-masudi"] },
  { id: "person/al-idrisi-muhammad-ibn-abd-allah", x: 0, y: FIRE.y + 0.3, z: -4.6, r: 2.6, note: "own_fire", also: ["person/ibn-al-haytham", "concept/inlaid-metalwork"] },
  { id: "person/ibn-jubayr-muhammad", x: 0, y: 1.6, z: 0, r: 2.1, note: "own_dark", also: ["journey/cairo-to-qus-jubayr", "place/alexandria"] },
] as const;
