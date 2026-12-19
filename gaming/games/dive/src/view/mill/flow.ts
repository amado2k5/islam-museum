// The water about the Mill of the Winds and the turning of its wheels, in plain numbers, so the tests can read
// them. Nothing here draws anything (mill.ts draws). The physics, each a standard result, kept simple:
//
//   - What a moving fluid presses on a plate with is half its density times the square of its speed (the dynamic
//     pressure), times the plate's area and a number near one for its shape (`push`). Sea water is some 850 times
//     as dense as air, so a slow current presses as hard as a gale: the current here, well under a metre a second,
//     presses as a wind of some twenty metres a second does (`asWind`). That is why these wheels, made for the
//     wind of Sistan, turn in the sea.
//   - Water does not pile up: what comes to a narrowing must go faster through it, as the widths stand to each
//     other (continuity). A wing of wall before each bay narrows the way to the slot, but much of the water goes
//     round the house instead, so only a share of that gain is kept (`throat`).
//   - The wheel is driven by drag: the water pushes the vane that stands in the slot's stream, by its speed past
//     that vane, which is the stream's less the vane's own (`drive`). So the vane can never go as fast as the
//     stream: a drag wheel's rim always lags the flow (`tip`). The vanes coming back are in the lee of the whole
//     half of the wall, and drag a little on the still water there (`lee`).
//   - The upper stone rubs on the lower. To start it the wheel must beat the stones' grip at rest, which is more
//     than their rub once moving; below a certain current a stopped mill does not start at all (`cutIn`). The
//     stone's weight in water is less than in air by the water it displaces (`weight`).
//   - Turning rate changes by the torque left over, over the wheel's inertia (`step`).
//
// The current is the same at every visit: a steady set with two slow swells on it (`current`), and how far the
// water has gone since the start is its sum, written out exactly (`travel`), so the specks that show the stream
// are in the same places at the same time on every visit.
import { BAY, DECK, HOUSE, ROTOR, SLOT, SLOT_WIDE, STONES } from "./plan";

const TAU = Math.PI * 2;

/** Sea water and air, kilograms a cubic metre; the stone of the millstones; SI units. */
export const SEA = 1025;
export const AIR = 1.2;
export const GRAVITY = 9.81;

/** The current up the slope: its mean, metres a second, and two swells on it (share of the mean, period in seconds, start). */
export const CURRENT = { mean: 0.7, swells: [[0.3, 23, 0], [0.12, 7.3, 1.1]] } as const;
/** The speed of the current `t` seconds into a visit, metres a second. */
export function current(t: number): number {
  let u = 1;
  for (const [a, p, at] of CURRENT.swells) u += a * Math.sin((TAU * t) / p + at);
  return CURRENT.mean * u;
}
/** How far the free current has carried the water in the first `t` seconds, metres: the sum of `current`. */
export function travel(t: number): number {
  let d = t;
  for (const [a, p, at] of CURRENT.swells) d -= ((a * p) / TAU) * (Math.cos((TAU * t) / p + at) - Math.cos(at));
  return CURRENT.mean * d;
}

/** The wind that presses as hard as a current of `u` metres a second, metres a second. */
export const asWind = (u: number): number => u * Math.sqrt(SEA / AIR);
/** What a stream of speed `v` and density `density` presses on a plate of `area` with, newtons (its sign that of v). */
export const push = (v: number, area: number, density = SEA, shape = 1.2): number => 0.5 * density * shape * area * v * Math.abs(v);

/** how much of the gain of the narrowing is kept (the rest of the water goes round the house) */
export const KEPT = 0.6;
/** The speed of the water in a bay's slot when the free current is `u`, with `shut` of the slot shut (0 to 1). */
export function throat(u: number, shut = 0): number {
  return u * Math.max(1, (BAY.wide / SLOT_WIDE) * KEPT) * (1 - shut);
}

/** The wheel as the water sees it. */
export const WHEEL = {
  /** one vane's face, square metres, and the distance of its middle from the shaft */
  area: ROTOR.high * (ROTOR.r - ROTOR.inner),
  arm: (ROTOR.r + ROTOR.inner) / 2,
  /** how many vanes' worth of face stand in the stream at once */
  inStream: 1.6,
  /** the vanes coming back, in the wall's lee: their drag as a share of a vane in the open */
  lee: 0.15,
  /** kilogram square metres: the stone, the timber and the water that turns with them */
  inertia: 2500,
} as const;
/** The upper stone: its density, and how it rubs on the lower (at rest, and moving). */
export const STONE = { density: 2700, grip: 0.3, rub: 0.24 } as const;
/** The upper stone's weight in the sea, newtons. */
export const weight = (): number => (STONE.density - SEA) * Math.PI * STONES.r ** 2 * STONES.thick * GRAVITY;
/** The torque it takes to turn the upper stone on the lower, newton metres: at rest (`grip`) or moving (`rub`). */
export const friction = (moving: boolean): number => (moving ? STONE.rub : STONE.grip) * weight() * (2 / 3) * STONES.r;

/**
 * The torque of the stream on the wheel, newton metres, with the water in the slot at `v` and the wheel turning at
 * `rate` radians a second. A vane's outer part goes faster than its inner, so the vane is taken in strips: each is
 * pushed by the stream's speed less its own, and a strip that outruns the stream is held back by it.
 */
export function drive(v: number, rate: number): number {
  const strips = 12;
  const wide = (ROTOR.r - ROTOR.inner) / strips;
  let torque = 0;
  for (let i = 0; i < strips; i++) {
    const r = ROTOR.inner + (i + 0.5) * wide;
    torque += push(v - rate * r, ROTOR.high * wide * WHEEL.inStream) * r;
  }
  return torque;
}
/** The torque of the still water in the lee on the vanes coming back, newton metres (always against the turning). */
export const lee = (rate: number): number => push(rate * WHEEL.arm, WHEEL.area * WHEEL.inStream) * WHEEL.lee * WHEEL.arm;

/** The slowest water in the slot that starts a stopped mill, metres a second. */
export const cutIn = (): number => Math.sqrt(friction(false) / drive(1, 0));

/** The wheel's rate after `dt` seconds more, with the water in the slot at `v`: radians a second, never backward. */
export function step(rate: number, v: number, dt: number): number {
  if (rate <= 0) return drive(v, 0) > friction(false) ? 1e-3 : 0;
  // (small steps: the drag terms are stiff near the settled rate)
  const n = Math.max(1, Math.ceil(dt / 0.02));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    rate += ((drive(v, rate) - friction(true) - lee(rate)) / WHEEL.inertia) * h;
    if (rate <= 0) return 0;
  }
  return rate;
}
/** The rate a wheel settles to in a steady stream of `v` in its slot, once started (nothing if it cannot keep turning). */
export function settled(v: number): number {
  if (drive(v, 0) <= friction(true)) return 0;
  let [lo, hi] = [0, v / ROTOR.inner];
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (drive(v, mid) - friction(true) - lee(mid) > 0) lo = mid;
    else hi = mid;
  }
  return lo;
}
/** How fast the wheel's rim goes as a share of the stream that drives it: always under one. */
export const tip = (rate: number, v: number): number => (v > 0 ? (rate * ROTOR.r) / v : 0);

/** A diver's body as the stream meets it, metres: half its width and half its height. */
export const BODY = { half: 0.4, tall: 0.9 } as const;
/** How much of a bay's slot a diver at `at` (the place's own frame) shuts, 0 to 1, for the mill whose shaft is `cx` east. */
export function shut(at: readonly [number, number, number], cx: number): number {
  const [x, y, z] = at;
  if (z < HOUSE.z1 - HOUSE.wall - 0.3 || z > SLOT.reach) return 0;
  const over = (a0: number, a1: number, b0: number, b1: number): number => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
  const wide = over(x - BODY.half, x + BODY.half, cx + SLOT.from, cx + SLOT.to);
  const tall = over(y - BODY.tall, y + BODY.tall, DECK + ROTOR.foot, DECK + ROTOR.foot + ROTOR.high);
  return (wide * tall) / (SLOT_WIDE * ROTOR.high);
}

/** The stream that is drawn, north to south: where a speck is first seen, the slot's mouth, the bay's lee side, and where it is lost. */
export const PATH = { from: 10.5, mouth: HOUSE.z1, out: HOUSE.z0, to: -7.5, wake: 0.7 } as const;
const smooth = (a: number, b: number, v: number): number => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/**
 * Where a speck of the stream is, in the place's own frame, and how fast it goes as a share of the free current
 * (x, y, z, speed, shown): `a`, `b`, `c` are the speck's own three numbers (0 to 1), `gone` how far the free
 * current has gone, `cx` the mill's shaft. It comes up the slope across the whole bay, is led in to the slot by
 * the wing, goes through the bay on the side of the vanes that run with it, and is lost in the wake behind.
 */
export function carried(a: number, b: number, c: number, gone: number, cx: number, out: number[] = []): number[] {
  const gain = throat(1);
  const A = PATH.from - PATH.mouth;
  const B = (PATH.mouth - PATH.out) / gain;
  const C = (PATH.out - PATH.to) / PATH.wake;
  const L = A + B + C;
  const d = (((a * L + gone) % L) + L) % L;
  const x0 = cx + (b * 2 - 1) * (BAY.wide / 2) * 0.96;
  const xs = cx + SLOT.from + 0.14 + b * (SLOT_WIDE - 0.28);
  let x: number, z: number, speed: number;
  if (d < A) {
    z = PATH.from - d;
    x = x0 + (xs - x0) * smooth(SLOT.reach + 1.5, PATH.mouth, z);
    speed = 1 + (gain - 1) * smooth(SLOT.reach, PATH.mouth, z);
  } else if (d < A + B) {
    z = PATH.mouth - (d - A) * gain;
    x = xs;
    speed = gain;
  } else {
    const p = (d - A - B) / C;
    z = PATH.out - p * (PATH.out - PATH.to);
    // (the wake widens again and wanders)
    x = xs + (x0 - xs) * smooth(0, 0.8, p) + Math.sin(c * 40 + p * 9) * 0.35 * p;
    speed = PATH.wake;
  }
  out[0] = x;
  out[1] = DECK + ROTOR.foot + 0.1 + c * (ROTOR.high - 0.2);
  out[2] = z;
  out[3] = speed;
  out[4] = smooth(0, 1.2, d) * (1 - smooth(L - 4, L, d));
  return out;
}
