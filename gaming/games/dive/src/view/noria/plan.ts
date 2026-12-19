// The plan of the Wheel of Waters, in plain numbers: where it stands, its quay, its aqueduct, its great wheel, the
// basin and the pump in it, what of it is solid to a diver and where its records are met. Nothing here draws
// anything, so the page, the picture tools and the tests read the same numbers (noria.ts builds from them).
//
// The Wheel of Waters is the third historic place of the sea, added on 19 December 2026 at the founder's word: it
// stands on a shelf of the reef's wall some thirty-three metres down, deeper and dimmer than the observatory, and to
// the west of where a visit begins, so that the radar shows the three places in three directions.
//
// Its own frame: x is metres east of its middle, z metres south, y metres above its quay. It is not turned: the
// aqueduct runs east and west, and the wheel stands across its eastern end.
import type { Solid } from "../../ui/diver";

/** the key of the landmark in data/signatures.json */
export const KEY = "wheel-of-waters";

/** The dusk of the shelf: whole within `near` metres of the place's middle, gone beyond `far`. */
export const DUSK = { near: 26, far: 66 } as const;

/** The quay it stands on: a stone embankment, its sides going down into the ground. */
export const QUAY = { x0: -35, x1: 23, z0: -10, z1: 10.5, skirt: 19.5 } as const;

/** A pointed arch struck from two centres stands this high over its spring. */
export const rise = (half: number, apart: number): number => Math.sqrt((half + apart) ** 2 - apart ** 2);

/**
 * The aqueduct: a wall of banded stone on pointed arches, with the channel on its top. `arches` are the middles of
 * its five arches; the second has fallen, and the wall is open to the sky from `gap[0]` to `gap[1]`.
 */
export const AQUEDUCT = { x0: -20.4, x1: 9, half: 1.1, high: 9.4, arches: [-17.4, -11.6, -5.8, 0, 5.8], fallen: 1, gap: [-14.2, -9.0], open: { half: 2.0, spring: 4.4, apart: 0.5 }, trough: 0.55 } as const;
/** how high the point of an arch stands over the quay */
export const APEX = AQUEDUCT.open.spring + rise(AQUEDUCT.open.half, AQUEDUCT.open.apart);
/** The tower at the aqueduct's head, which takes the water the wheel lifts. */
export const TOWER = { x0: 9, x1: 13, half: 1.7, high: 14.2 } as const;
/** The flume on the tower's side toward the wheel: the boxes on the rim empty into it as they come over the top. */
export const FLUME = { wide: 1.0, long: 6.4, y: TOWER.high - 0.75 } as const;
/** The parapet along the quay's northern edge: what still stands of it, each run from `x0` to `x1`. */
export const PARAPET = { z: QUAY.z0 + 0.35, high: 0.85, thick: 0.5, runs: [[-34, -23.5], [-19, -8.5], [1.5, 12.6]] } as const;
/** The great wheel: its axle lies east and west, so the wheel stands across the aqueduct's line. */
export const WHEEL = { x: 15.3, y: 7.5, z: 0, r: 8.5, wide: 1.3, spokes: 16, paddles: 32, slow: 0.03, quick: 0.2 } as const;
/** The race: the channel through the quay in which the wheel's foot stands. */
export const RACE = { x0: 13.5, x1: 17.1, deep: 2.3 } as const;
/** The stepped pier that carries the far end of the axle. */
export const PIER = { x0: 17.4, x1: 20.4, half: 1.6, high: 8.3 } as const;
/** The basin at the aqueduct's foot, eight-sided, with the pump on its pedestal in the middle. */
export const BASIN = { x: -27.5, z: 0, r: 5.4, deep: 0.9, kerb: 0.45 } as const;
/** The pump: where its pedestal stands, how high its bed lies, and how far off it starts to work. */
export const PUMP = { x: BASIN.x, z: BASIN.z, y: 0.75, size: 1.45, wakes: 8, works: 3.2 } as const;

/** Is a place over the race? */
export const inRace = (x: number, z: number): boolean => x > RACE.x0 && x < RACE.x1 && z > QUAY.z0 && z < QUAY.z1;
/** Is a place over the basin's water (inside its kerb)? */
export const inBasin = (x: number, z: number): boolean => Math.hypot(x - BASIN.x, z - BASIN.z) < BASIN.r - BASIN.kerb;
/** The height of what the place gives a diver to swim over, from its quay: the quay, the race, the basin; nothing outside. */
export function floorOf(x: number, z: number): number | null {
  if (x < QUAY.x0 || x > QUAY.x1 || z < QUAY.z0 || z > QUAY.z1) return null;
  if (inRace(x, z)) return -RACE.deep;
  if (inBasin(x, z)) return -BASIN.deep;
  return 0;
}

/** The piers of the aqueduct that still stand: each from `x0` to `x1`. */
export function piers(): { x0: number; x1: number }[] {
  const a = AQUEDUCT;
  const out: { x0: number; x1: number }[] = [];
  const edges: number[] = [a.x0];
  for (const c of a.arches) edges.push(c - a.open.half, c + a.open.half);
  edges.push(a.x1);
  for (let i = 0; i < edges.length; i += 2) {
    const [x0, x1] = [edges[i]!, edges[i + 1]!];
    // (the two piers of the fallen arch stand, each to its own side of the gap)
    out.push({ x0, x1 });
  }
  return out;
}

/**
 * What a diver cannot pass, in the place's own frame: the aqueduct's piers, the wall over its arches (not over the
 * fallen one), the tower, the wheel, the pier, the pedestal and the pump. The arches are open.
 */
export function solidsOf(): Solid[] {
  const out: Solid[] = [];
  const a = AQUEDUCT;
  for (const p of piers()) out.push({ x: (p.x0 + p.x1) / 2, y: a.high / 2, z: 0, rx: (p.x1 - p.x0) / 2, ry: a.high / 2, rz: a.half, box: true });
  a.arches.forEach((c, i) => {
    if (i === a.fallen) return;
    out.push({ x: c, y: (APEX + 0.1 + a.high) / 2, z: 0, rx: a.open.half, ry: (a.high - APEX - 0.1) / 2, rz: a.half, box: true });
  });
  out.push({ x: (TOWER.x0 + TOWER.x1) / 2, y: TOWER.high / 2, z: 0, rx: (TOWER.x1 - TOWER.x0) / 2, ry: TOWER.high / 2, rz: TOWER.half, box: true });
  out.push({ x: WHEEL.x, y: WHEEL.y, z: WHEEL.z, rx: WHEEL.wide / 2 + 0.25, ry: WHEEL.r + 0.5, rz: WHEEL.r + 0.5, box: true });
  out.push({ x: (PIER.x0 + PIER.x1) / 2, y: PIER.high / 2, z: 0, rx: (PIER.x1 - PIER.x0) / 2, ry: PIER.high / 2, rz: PIER.half, box: true });
  out.push({ x: PUMP.x, y: (PUMP.y - BASIN.deep) / 2, z: PUMP.z, rx: 1.0, ry: (PUMP.y + BASIN.deep) / 2, rz: 0.8, box: true });
  out.push({ x: PUMP.x, y: PUMP.y + 0.55, z: PUMP.z, rx: 1.15, ry: 0.55, rz: 0.6, box: true });
  out.push({ x: TOWER.x1 + FLUME.wide / 2, y: FLUME.y + 0.2, z: 0, rx: FLUME.wide / 2, ry: 0.45, rz: FLUME.long / 2, box: true });
  for (const [x0, x1] of PARAPET.runs) out.push({ x: (x0 + x1) / 2, y: PARAPET.high / 2, z: PARAPET.z, rx: (x1 - x0) / 2, ry: PARAPET.high / 2, rz: PARAPET.thick / 2, box: true });
  return out;
}

/** Where the museum's records are met, in the place's own frame. */
export const PLAQUES = [
  // before the wheel, on its southern side: the wheels of Hama
  { id: "invention/norias-of-hama", x: WHEEL.x - 4.5, y: 2.6, z: 6.2, r: 5.2, note: "own_wheel", also: ["place/hama", "invention/saqiya-improvements"] },
  // under the middle arch: how water was levelled and led
  { id: "invention/karaji-qanat-surveying", x: 0, y: 2.6, z: 0, r: 3.6, note: "own_aqueduct", also: ["invention/mansur-covered-water-conduits", "concept/sabil", "invention/jazari-hidden-drive-water-lifter"] },
  // at the pump: al-Jazari's machine
  { id: "invention/jazari-double-piston-pump", x: PUMP.x, y: PUMP.y + 0.6, z: PUMP.z, r: 3.4, note: "own_pump", also: ["invention/taqi-six-cylinder-pump"] },
] as const;
