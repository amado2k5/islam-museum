// The plan of the Mill of the Winds, in plain numbers: where it stands, its terrace, the mill house, its three
// mills, what of it is solid to a diver and where its records are met. Nothing here draws anything (mill.ts builds
// from these numbers; flow.ts says how the water moves and how the mills turn).
//
// The Mill of the Winds is the sixth historic place of the sea, added on 19 December 2026 at the founder's word. It
// is DIVE's own, after the mills of Sistan that al-Muqaddasi listed among the wonders of Khurasan: a wheel of
// upright vanes on an upright shaft, shut in a house whose southern wall is open by one slot to each wheel, so that
// what blows reaches one side of the wheel only and turns it; under the wheel, on the same shaft, the upper
// millstone turns on the lower. Here the wind is the sea's own current, which sets up the slope from the deep.
// The place stands due south of where a visit begins, on a terrace built out from the reef's outer slope, a little
// deeper than the Dark Chamber.
//
// Its own frame: x is metres east of the terrace's middle, z metres south, y metres above the terrace.
import type { Solid } from "../../ui/diver";

/** the key of the landmark in data/signatures.json */
export const KEY = "mill-of-winds";

/**
 * The dusk of the place: whole within `near` metres of its middle, gone beyond `far`. It is the deepest of the
 * places and the darkest (the founder's word, 19 December 2026): where the other places' dusk is whole at 1, this
 * one goes on to `deep`, so the eye opens far less here and the diver's lamp does most of the seeing.
 */
export const DUSK = { near: 15, far: 72, deep: 1.7 } as const;

/** A pointed arch struck from two centres stands this high over its spring. */
export const rise = (half: number, apart: number): number => Math.sqrt((half + apart) ** 2 - apart ** 2);

/** The terrace: its sides go down `skirt` metres, to below the ground on the downhill side. */
export const TERRACE = { x0: -13, x1: 13, z0: -10, z1: 11, skirt: 32 } as const;
/**
 * The mill house: its outer faces; the thickness of the lower walls; the clear height of the lower room (the
 * stones' room); the thickness of the floor over it (the deck); and the height of the upper walls (the wheels' house).
 */
export const HOUSE = { x0: -7.45, x1: 7.45, z0: -3, z1: 3, wall: 0.7, room: 3.0, deck: 0.4, high: 4.8 } as const;
/** how high the deck's top stands over the terrace */
export const DECK = HOUSE.room + HOUSE.deck;
/** A bay of the upper house, one to each mill: its width between the walls that part the bays, and those walls' thickness. */
export const BAY = { wide: 4.1, wall: 0.65 } as const;
/** The three mills, west to east. The middle one is broken and does not turn. */
export const MILLS = [
  { x: -4.75, works: true },
  { x: 0, works: false },
  { x: 4.75, works: true },
] as const;
/**
 * A wheel: upright vanes about an upright shaft. The vanes reach from `inner` to `r` from the shaft's middle and
 * stand `high` tall, their feet `foot` over the deck.
 */
export const ROTOR = { r: 1.75, inner: 0.3, hub: 0.16, vanes: 6, foot: 0.3, high: 4.2 } as const;
/**
 * The slot in the southern wall, one to each bay, on the eastern side of its wheel: from `from` to `to` metres east
 * of the shaft. West of it the wall is whole, and a wing of wall stands out from the bay's western edge to
 * `reach` metres south, slanting in to the slot's western edge, to lead the water into the slot.
 */
export const SLOT = { from: 0.15, to: BAY.wide / 2, reach: 5.4, wing: 0.5 } as const;
/** the slot's width */
export const SLOT_WIDE = SLOT.to - SLOT.from;
/** The stones under each wheel: the lower lies on a plinth; the upper (`r` in radius, `thick`) turns on it with the shaft. */
export const STONES = { r: 0.8, bed: 0.86, thick: 0.28, plinth: 0.55 } as const;
/** The door of the stones' room, in the northern wall between the middle and the eastern mill, under a pointed arch. */
export const DOOR = { x: 2.375, half: 0.9, spring: 1.6, apart: 0.28 } as const;
export const DOOR_APEX = DOOR.spring + rise(DOOR.half, DOOR.apart);
/** A second door, in the middle of the western end wall. */
export const END_DOOR = { z: 0, half: 0.85, spring: 1.5, apart: 0.26 } as const;
export const END_DOOR_APEX = END_DOOR.spring + rise(END_DOOR.half, END_DOOR.apart);

/** The height of what the place gives a diver to swim over, from the terrace: the terrace itself; nothing outside. */
export function floorOf(x: number, z: number): number | null {
  return x < TERRACE.x0 || x > TERRACE.x1 || z < TERRACE.z0 || z > TERRACE.z1 ? null : 0;
}

/** The wing of wall before a bay: its two ends on the map, (x, z), from the bay's western edge to the slot's. */
export function wing(cx: number): { ax: number; az: number; bx: number; bz: number } {
  return { ax: cx - BAY.wide / 2, az: SLOT.reach, bx: cx + SLOT.from, bz: HOUSE.z1 };
}

/** What a diver cannot pass, in the place's own frame. Both doors are open, and so is the water before each slot. */
/** The terrace's footing: two steps that stand out from its body, each `out` metres wide with its top `down` metres under the paving. */
export const STEPS = [{ out: 1.1, down: 0.5 }, { out: 2.3, down: 1.05 }] as const;
/** The broken mill's wing, in three lengths from its outer end in to the house: how high each still stands. */
export const WING_BROKEN = [2.6, DECK + 1.1, DECK + HOUSE.high - 1.3] as const;

export function solidsOf(): Solid[] {
  const out: Solid[] = [];
  const wall = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number): void => {
    out.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2, rz: (z1 - z0) / 2, box: true });
  };
  const [T, H, w] = [TERRACE, HOUSE, HOUSE.wall];
  // the terrace's own body, down to below the ground
  wall(T.x0, T.x1, T.z0, T.z1, -T.skirt, 0);
  for (const s of STEPS) wall(T.x0 - s.out, T.x1 + s.out, T.z0 - s.out, T.z1 + s.out, -T.skirt, -s.down);
  // the stones' room: the southern and eastern walls whole; the northern in two parts with the wall over its door;
  // the western in two parts with the wall over its door
  wall(H.x0, H.x1, H.z1 - w, H.z1, 0, H.room);
  wall(H.x1 - w, H.x1, H.z0, H.z1, 0, H.room);
  wall(H.x0, DOOR.x - DOOR.half, H.z0, H.z0 + w, 0, H.room);
  wall(DOOR.x + DOOR.half, H.x1, H.z0, H.z0 + w, 0, H.room);
  wall(DOOR.x - DOOR.half, DOOR.x + DOOR.half, H.z0, H.z0 + w, DOOR_APEX + 0.1, H.room);
  wall(H.x0, H.x0 + w, H.z0, END_DOOR.z - END_DOOR.half, 0, H.room);
  wall(H.x0, H.x0 + w, END_DOOR.z + END_DOOR.half, H.z1, 0, H.room);
  wall(H.x0, H.x0 + w, END_DOOR.z - END_DOOR.half, END_DOOR.z + END_DOOR.half, END_DOOR_APEX + 0.1, H.room);
  // the deck over it
  wall(H.x0, H.x1, H.z0, H.z1, H.room, DECK);
  const top = DECK + H.high;
  for (const m of MILLS) {
    // the walls that part the bays (each bay's western wall; the last bay's eastern wall after the loop)
    wall(m.x - BAY.wide / 2 - BAY.wall, m.x - BAY.wide / 2, H.z0, H.z1, DECK, top);
    // the whole half of the southern wall, west of the slot
    wall(m.x - BAY.wide / 2, m.x + SLOT.from, H.z1 - w, H.z1, DECK, top);
    // the wing before it, as three blocks along its slant (the broken one stands low)
    const g = wing(m.x);
    for (let k = 0; k < 3; k++) {
      const [x0, x1] = [g.ax + ((g.bx - g.ax) * k) / 3, g.ax + ((g.bx - g.ax) * (k + 1)) / 3];
      const [z0, z1] = [g.az + ((g.bz - g.az) * (k + 1)) / 3, g.az + ((g.bz - g.az) * k) / 3];
      wall(x0 - 0.1, x1 + 0.1, z0 - 0.1, z1 + 0.1, 0, m.works ? top : WING_BROKEN[k]!);
    }
    // the wheel itself, and the stones under it
    wall(m.x - ROTOR.r, m.x + ROTOR.r, -ROTOR.r, ROTOR.r, DECK, top);
    wall(m.x - 1.0, m.x + 1.0, -1.0, 1.0, 0, STONES.plinth + 0.3 + STONES.thick + 0.1);
  }
  const last = MILLS[MILLS.length - 1]!;
  wall(last.x + BAY.wide / 2, last.x + BAY.wide / 2 + BAY.wall, H.z0, H.z1, DECK, top);
  return out;
}

/** Where the museum's records are met, in the place's own frame. */
export const PLAQUES = [
  // in the lee of the house, where the three wheels are seen in their bays: the machine itself
  { id: "invention/sistan-vertical-axis-windmill", x: 0, y: DECK + 2.2, z: -7.2, r: 3.2, note: "own_mill", also: ["invention/windcatcher-adaptation", "person/al-muqaddasi"] },
  // before the slots, in the way of the current: the land of the wind
  { id: "place/sijistan", x: 0, y: DECK + 2.2, z: 7.6, r: 3.2, note: "own_current", also: ["place/khurasan", "person/al-istakhri-ibrahim-ibn-muhammad"] },
  // within, by the stones: the man who wrote the mills down
  { id: "person/al-muqaddasi", x: -2.4, y: 1.6, z: 0, r: 2.3, note: "own_stones", also: ["concept/aqalim-al-muqaddasi", "person/ibn-hawqal"] },
] as const;
