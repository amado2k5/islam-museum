// The plan of the Well of Measure, in plain numbers: where it stands, its block of masonry, the shaft in it, the
// column, the stairs, the tunnel, the kiosk over the shaft's mouth, the balance, what of it is solid to a diver and
// where its records are met. Nothing here draws anything (measure.ts builds from these numbers).
//
// The Well of Measure is the fourth historic place of the sea, added on 19 December 2026 at the founder's word. It
// is DIVE's own, after the Nilometer on Rawda Island in Cairo: a stone-lined shaft about a marble column on which
// the height of the river was read. Here the shaft stands above the sea floor in a block of masonry, so that a
// diver can go down inside it: its top is a little deeper than the quay of the Wheel of Waters, and its floor is
// the deepest place a visit reaches. It stands to the east, where the wheel is to the west.
//
// Its own frame: x is metres east of the shaft's middle, z metres south, y metres above the top of the block.
import type { Solid } from "../../ui/diver";

/** the key of the landmark in data/signatures.json */
export const KEY = "well-of-measure";

/** The dusk of the place: whole within `near` metres of its middle, gone beyond `far`. */
export const DUSK = { near: 22, far: 60 } as const;

/** A pointed arch struck from two centres stands this high over its spring. */
export const rise = (half: number, apart: number): number => Math.sqrt((half + apart) ** 2 - apart ** 2);

/** The block of masonry: square, `half` from its middle to a face; its sides go down `skirt` metres into the ground. */
export const BLOCK = { half: 9, skirt: 17 } as const;
/** The shaft: square, as at Rawda (which is 6.2 m a side), and this deep below the block's top. */
export const SHAFT = { half: 3.1, deep: 10.2 } as const;
/** One cubit of the column's scale, metres (the cubit of the Nilometer is about 54 cm). */
export const CUBIT = 0.54;
/** The column: eight-sided marble on a base, marked in cubits, under a capital and a beam that spans the shaft. */
export const COLUMN = { r: 0.25, base: 0.4, cubits: 16, capital: 0.55, beam: 0.35 } as const;
/** how high the column's top (under the beam) stands, from the block's top */
export const COLUMN_TOP = -SHAFT.deep + COLUMN.base + COLUMN.cubits * CUBIT + COLUMN.capital;
/** The tunnel by which the water came in: through the eastern wall at the shaft's floor, under a pointed arch. */
export const TUNNEL = { half: 0.9, spring: 1.2, apart: 0.25 } as const;
/** how high the tunnel's point stands over the shaft's floor */
export const TUNNEL_APEX = TUNNEL.spring + rise(TUNNEL.half, TUNNEL.apart);
/** The stairs inside the shaft: slabs that stand out of the wall, down the southern wall, then the eastern, then a turn. */
export const STAIRS = { wide: 1.0, tread: 0.42, rise: 0.34, thick: 0.25 } as const;
/** The kiosk over the shaft's mouth: four walls, each one pointed arch; the western has fallen. */
export const KIOSK = { at: 4.85, thick: 0.9, end: 5.3, half: 3.0, spring: 2.6, apart: 0.7, high: 7.4 } as const;
/** how high the point of a kiosk arch stands over the block's top */
export const KIOSK_APEX = KIOSK.spring + rise(KIOSK.half, KIOSK.apart);
/** The flight of steps up the block's southern face, from the ground at its western end to the top at its eastern. */
export const CLIMB = { x0: -8.2, tread: 0.5, rise: 0.34, wide: 1.6, steps: 30 } as const;
/** The balance, on its plinth north of the kiosk: its beam lies east and west. */
export const BALANCE = { x: 0, z: -7.15, plinth: 0.3, pivot: 1.55, beam: 2.0, wakes: 7 } as const;

/** Every step inside the shaft: its middle, the height of its top, and which way it runs. */
export function steps(): { x: number; y: number; z: number; along: "x" | "z" }[] {
  const out: { x: number; y: number; z: number; along: "x" | "z" }[] = [];
  const s = STAIRS;
  const wall = SHAFT.half - s.wide / 2;
  // down the southern wall, from the west
  let y = 0;
  for (let k = 0; k < 14; k++) out.push({ x: -SHAFT.half + s.tread * (k + 0.5), y: (y -= s.rise), z: wall, along: "x" });
  // the landing in the south-eastern corner
  out.push({ x: wall, y: (y -= s.rise), z: wall, along: "x" });
  // down the eastern wall, to the north (it passes over the tunnel's mouth)
  for (let j = 0; j < 12; j++) out.push({ x: wall, y: (y -= s.rise), z: SHAFT.half - s.wide - s.tread * (j + 0.5), along: "z" });
  // and a turn along the northern wall to the floor
  for (let m = 0; y - s.rise > -SHAFT.deep + 0.05; m++) out.push({ x: SHAFT.half - s.wide - s.tread * (m + 0.5), y: (y -= s.rise), z: -wall, along: "x" });
  return out;
}

/** Is a place over the shaft? */
export const inShaft = (x: number, z: number): boolean => Math.abs(x) < SHAFT.half && Math.abs(z) < SHAFT.half;
/** Is a place over the tunnel? */
export const inTunnel = (x: number, z: number): boolean => x >= SHAFT.half && x <= BLOCK.half && Math.abs(z) < TUNNEL.half;
/** The height of what the place gives a diver to swim over, from the block's top: the top, the shaft's floor and the tunnel's; nothing outside. */
export function floorOf(x: number, z: number): number | null {
  if (Math.abs(x) > BLOCK.half || Math.abs(z) > BLOCK.half) return null;
  return inShaft(x, z) || inTunnel(x, z) ? -SHAFT.deep : 0;
}

/** What a diver cannot pass, in the place's own frame. The shaft, the tunnel and the kiosk's arches are open. */
export function solidsOf(): Solid[] {
  const out: Solid[] = [];
  const [B, S, D] = [BLOCK.half, SHAFT.half, BLOCK.skirt];
  const wall = (x0: number, x1: number, z0: number, z1: number, y0 = -D, y1 = 0): void => {
    out.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2, rz: (z1 - z0) / 2, box: true });
  };
  // the block about the shaft: north, south, west, and the east in two parts with the wall over the tunnel
  wall(-B, B, -B, -S);
  wall(-B, B, S, B);
  wall(-B, -S, -S, S);
  wall(S, B, -S, -TUNNEL.half);
  wall(S, B, TUNNEL.half, S);
  wall(S, B, -TUNNEL.half, TUNNEL.half, -SHAFT.deep + TUNNEL_APEX + 0.1, 0);
  // (and what is under the shaft's floor)
  wall(-S, B, -S, S, -D, -SHAFT.deep);
  // the column and the beam over it
  wall(-0.42, 0.42, -0.42, 0.42, -SHAFT.deep, COLUMN_TOP);
  wall(-0.2, 0.2, -S, S, COLUMN_TOP, COLUMN_TOP + COLUMN.beam);
  // the stairs, three steps to a block
  const all = steps();
  for (let i = 0; i < all.length; i += 3) {
    const part = all.slice(i, i + 3);
    const xs = part.map((p) => p.x), ys = part.map((p) => p.y), zs = part.map((p) => p.z);
    const [hx, hz] = part[0]!.along === "x" ? [STAIRS.tread / 2, STAIRS.wide / 2] : [STAIRS.wide / 2, STAIRS.tread / 2];
    wall(Math.min(...xs) - hx, Math.max(...xs) + hx, Math.min(...zs) - hz, Math.max(...zs) + hz, Math.min(...ys) - STAIRS.thick, Math.max(...ys));
  }
  // the kiosk: on each standing side two piers and the wall over the arch; on the fallen side two stumps
  const K = KIOSK;
  const [k0, k1] = [K.at - K.thick / 2, K.at + K.thick / 2];
  for (const side of [-1, 1]) {
    // (north and south walls run east and west)
    wall(-K.end, -K.half, side < 0 ? -k1 : k0, side < 0 ? -k0 : k1, 0, K.high);
    wall(K.half, K.end, side < 0 ? -k1 : k0, side < 0 ? -k0 : k1, 0, K.high);
    wall(-K.half, K.half, side < 0 ? -k1 : k0, side < 0 ? -k0 : k1, KIOSK_APEX + 0.1, K.high);
  }
  // (the eastern wall stands; of the western only the two piers' stumps)
  wall(k0, k1, -K.end, -K.half, 0, K.high);
  wall(k0, k1, K.half, K.end, 0, K.high);
  wall(k0, k1, -K.half, K.half, KIOSK_APEX + 0.1, K.high);
  wall(-k1, -k0, -K.end, -K.half, 0, 2.2);
  wall(-k1, -k0, K.half, K.end, 0, 3.1);
  // the balance on its plinth
  wall(BALANCE.x - 1.5, BALANCE.x + 1.5, BALANCE.z - 0.55, BALANCE.z + 0.55, 0, BALANCE.plinth + BALANCE.pivot + 0.5);
  // the steps up the southern face, five to a block
  const c = CLIMB;
  for (let i = 0; i < c.steps; i += 5) {
    const top = -c.rise * (c.steps - 1 - (i + 4));
    wall(c.x0 + c.tread * i, c.x0 + c.tread * (i + 5), B, B + c.wide, -D, top);
  }
  return out;
}

/** Where the museum's records are met, in the place's own frame. */
export const PLAQUES = [
  // at the shaft's mouth, looking down the well: the river whose flood such a well measured (after a review of
  // 19 December 2026: the first card a diver meets here is about the well, not about weights)
  { id: "place/nile-delta", x: 0, y: 1.2, z: 2.0, r: 3.0, note: "own_well", also: ["person/al-mutawakkil", "place/al-fustat"] },
  // on the shaft's floor, at the column's foot: measures kept true
  { id: "concept/islamic-glass-weights", x: 1.6, y: -SHAFT.deep + 1.4, z: -1.6, r: 2.6, note: "own_column", also: ["invention/mamun-meridian-degree-survey", "invention/al-biruni-earth-radius"] },
  // at the balance
  { id: "invention/balance-of-wisdom", x: BALANCE.x, y: BALANCE.plinth + 1.3, z: BALANCE.z, r: 3.0, note: "own_balance", also: ["person/al-khazini", "invention/biruni-displacement-vessel"] },
] as const;
