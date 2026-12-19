// The plan of the Dark Chamber, in plain numbers: where it stands, its terrace, the room, its door, the hole in its
// wall, the lamps outside, the portico, what of it is solid to a diver and where its records are met. Nothing here
// draws anything (chamber.ts builds from these numbers; rays.ts says where the light goes).
//
// The Dark Chamber is the fifth historic place of the sea, added on 19 December 2026 at the founder's word. It is
// DIVE's own, after the dark room of Ibn al-Haytham's Book of Optics: a closed room with one small hole in a wall,
// and lamps set outside it, whose lights meet in the hole and part again on the wall opposite, each in its own
// place. It stands to the west of where a visit begins, on a terrace built out from a steep slope, a little deeper
// than the top of the Well of Measure; below the terrace's western wall the ground falls away.
//
// Its own frame: x is metres east of the terrace's middle, z metres south, y metres above the terrace.
import type { Solid } from "../../ui/diver";

/** the key of the landmark in data/signatures.json */
export const KEY = "dark-chamber";

/** The dusk of the place: whole within `near` metres of its middle, gone beyond `far`. */
export const DUSK = { near: 24, far: 62 } as const;

/** A pointed arch struck from two centres stands this high over its spring. */
export const rise = (half: number, apart: number): number => Math.sqrt((half + apart) ** 2 - apart ** 2);

/** The terrace: its sides go down `skirt` metres, to below the ground on the downhill side. */
export const TERRACE = { x0: -13, x1: 13, z0: -9, z1: 9, skirt: 32 } as const;
/** The room, at the terrace's western end: its outer faces, the thickness of its walls, their height, and the roof on them. */
export const ROOM = { x0: -12, x1: -2, z0: -4.5, z1: 4.5, wall: 0.8, high: 5, roof: 0.6, parapet: 0.7 } as const;
/** The door, in the southern wall, under a pointed arch (its leaf is long gone). */
export const DOOR = { x: -8.4, half: 1.0, spring: 2.0, apart: 0.3 } as const;
/** how high the door's point stands */
export const DOOR_APEX = DOOR.spring + rise(DOOR.half, DOOR.apart);
/**
 * The hole, through the middle of the eastern wall: square, `half` from its middle to a side. (Ibn al-Haytham's
 * was smaller; this one is large enough for its light to be seen in the sea.)
 */
export const HOLE = { x: ROOM.x1 - ROOM.wall / 2, y: 2.4, z: 0, half: 0.12 } as const;
/** the inner face of the western wall, on which the lights fall */
export const SCREEN = ROOM.x0 + ROOM.wall;
/** The bench the lamps stand on, east of the room. */
export const BENCH = { x: 4.2, wide: 1.0, z0: -3.1, z1: 3.1, high: 0.9 } as const;
/**
 * The lamps: glass globes of radius `r`, in a row north to south, each its own colour, each on a marble pier of its
 * own height (`pier` from its middle to a side), so that the row climbs like a stair.
 */
export const LAMP = { x: BENCH.x, r: 0.11, pier: 0.22, foot: 0.3 } as const;
export const LAMPS = [
  { y: 1.8, z: -2.4, colour: [1.0, 0.7, 0.28] },
  { y: 2.1, z: -1.2, colour: [0.42, 1.0, 0.5] },
  { y: 2.4, z: 0, colour: [1.0, 0.96, 0.86] },
  { y: 2.7, z: 1.2, colour: [0.25, 0.5, 1.0] },
  { y: 3.0, z: 2.4, colour: [1.0, 0.42, 0.55] },
] as const;
/** The portico along the terrace's northern edge: four columns, of which the second and fourth have fallen. */
export const PORTICO = { z: -7.3, xs: [1.5, 4.5, 7.5, 10.5], r: 0.32, high: 4.2, stands: [true, false, true, false] } as const;

/** The height of what the place gives a diver to swim over, from the terrace: the terrace itself; nothing outside. */
export function floorOf(x: number, z: number): number | null {
  return x < TERRACE.x0 || x > TERRACE.x1 || z < TERRACE.z0 || z > TERRACE.z1 ? null : 0;
}

/** What a diver cannot pass, in the place's own frame. The door is open; the hole is far too small to pass. */
export function solidsOf(): Solid[] {
  const out: Solid[] = [];
  const wall = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number): void => {
    out.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2, rz: (z1 - z0) / 2, box: true });
  };
  const [T, R, w] = [TERRACE, ROOM, ROOM.wall];
  // the terrace's own body, down to below the ground
  wall(T.x0, T.x1, T.z0, T.z1, -T.skirt, 0);
  // the room: north, west and east walls whole; the south in two parts with the wall over the door
  wall(R.x0, R.x1, R.z0, R.z0 + w, 0, R.high);
  wall(R.x0, R.x0 + w, R.z0, R.z1, 0, R.high);
  wall(R.x1 - w, R.x1, R.z0, R.z1, 0, R.high);
  wall(R.x0, DOOR.x - DOOR.half, R.z1 - w, R.z1, 0, R.high);
  wall(DOOR.x + DOOR.half, R.x1, R.z1 - w, R.z1, 0, R.high);
  wall(DOOR.x - DOOR.half, DOOR.x + DOOR.half, R.z1 - w, R.z1, DOOR_APEX + 0.1, R.high);
  // its roof and parapet
  wall(R.x0, R.x1, R.z0, R.z1, R.high, R.high + R.roof + R.parapet);
  // the lamps' bench and the pier under each lamp (the water before each lamp is open: a diver can swim there)
  wall(BENCH.x - BENCH.wide / 2, BENCH.x + BENCH.wide / 2, BENCH.z0, BENCH.z1, 0, BENCH.high);
  for (const l of LAMPS) wall(LAMP.x - LAMP.pier, LAMP.x + LAMP.pier, l.z - LAMP.pier, l.z + LAMP.pier, BENCH.high, l.y - LAMP.foot);
  // the portico's columns: the standing to their height, the fallen as stumps
  PORTICO.xs.forEach((x, i) => wall(x - 0.4, x + 0.4, PORTICO.z - 0.4, PORTICO.z + 0.4, 0, PORTICO.stands[i] ? PORTICO.high + 0.5 : 0.9));
  return out;
}

/** Where the museum's records are met, in the place's own frame. */
export const PLAQUES = [
  // before the lamps: the experiment itself
  { id: "invention/camera-obscura", x: BENCH.x + 1.9, y: 2.0, z: 0, r: 2.8, note: "own_lamps", also: ["invention/ibn-sahl-refraction", "invention/ibn-al-haytham-circular-reflection"] },
  // inside the room, before the wall the lights fall on: the man and what he showed of sight
  { id: "person/ibn-al-haytham", x: -7.2, y: 2.0, z: 0, r: 2.8, note: "own_chamber", also: ["invention/haytham-incoming-light-vision", "invention/ibn-al-haytham-moonlight", "person/kamal-al-din-al-farisi"] },
  // under the portico: the glass of which such lamps were blown
  { id: "concept/plant-ash-glass", x: 9.0, y: 1.7, z: -5.6, r: 2.4, note: "own_terrace", also: ["practice/islamic-glassmaking", "concept/samarra-millefiori-glass"] },
] as const;
