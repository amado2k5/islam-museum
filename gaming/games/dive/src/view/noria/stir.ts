// The water about the working machinery of the Wheel of Waters: what moves when the wheel turns and the pump works.
//
// Nothing here draws anything (noria.ts draws the specks); this is the water's movement, in plain numbers, so the
// tests can read it. The physics, each a standard result, kept simple:
//
//   - A body turning in water drags the water next to it round. Close in, the water turns with the body as if
//     solid (speed = rate x distance); further out the swirl dies away as one over the distance. That is the
//     Rankine vortex (`swirl`).
//   - A disc turning in still water is a pump of its own (von Karman's flow): it draws water in along its axle,
//     spins it up, and throws it out at the rim. The pump's toothed wheel does this (`discFlow`).
//   - Each stroke of a piston drives a slug of water out of the pipe's mouth: a pulsed jet. Two pistons working by
//     turns give two pulses to each turn of the wheel that drives them (`pulse`). A round jet keeps its speed for
//     about six widths of its mouth, then slows as one over the distance while it widens by about a tenth of the
//     distance (`jetSpeed`, `jetHalfWidth`).
//   - A paddle sweeping the bed lifts silt only when it moves fast enough: fine sand and silt start to move at
//     about a fifth of a metre a second, and what is lifted grows with the square of the speed over that (`lifted`).
//   - Lifted silt follows the water, since a grain so small is stopped by the water in a fraction of a second, and
//     sinks through it at the speed Stokes's law gives: millimetres a second (`settling`). So a stirred cloud hangs
//     and drifts long after the machine has passed.
//
//   - A cloud of silt does not stay a string of grains: the eddies of the moving water mix it outward, and its
//     width grows as the square root of the time since it was raised (`spread`).
//
// The specks are drawn far larger than a grain of silt (a grain could not be seen at all): each stands for a floc,
// a loose clump of silt, and moves as the water moves.
import { PUMP, RACE, WHEEL, floorOf } from "./plan";

const TAU = Math.PI * 2;

/** Sea water at about 25 °C, and the grain of quartz silt. SI units. */
export const WATER = { density: 1025, viscosity: 1.0e-3, grain: 2650, gravity: 9.81 } as const;

/** How fast a small grain `d` metres across sinks through sea water, metres a second (Stokes's law). */
export const settling = (d: number): number => ((WATER.grain - WATER.density) * WATER.gravity * d * d) / (18 * WATER.viscosity);

/** The speed of the water round a body `R` in radius turning at `rate` radians a second, `r` metres from its axle. */
export const swirl = (r: number, R: number, rate: number): number => (r <= R ? rate * r : (rate * R * R) / r);

/** How hard the two pistons drive water out of the pipe, 0 to 1, with the driving wheel turned by `phase`: two pulses a turn. */
export const pulse = (phase: number): number => Math.abs(Math.cos(phase));

/** The speed on the middle line of a round jet `h` metres from a mouth `wide` across that it leaves at `speed`. */
export const jetSpeed = (h: number, wide: number, speed: number): number => speed * Math.min(1, (6.2 * wide) / Math.max(h, 1e-3));
/** How wide the jet has grown `h` metres from its mouth: its half width. */
export const jetHalfWidth = (h: number, wide: number): number => wide / 2 + 0.11 * h;

/** metres a second: slower than this over the bed, fine silt stays where it lies */
export const STIRS = 0.2;
/** How much silt a paddle moving at `speed` lifts from the bed, 0 to 1. */
export const lifted = (speed: number): number => Math.min(1, Math.max(0, speed - STIRS) ** 2 / 1.6);

/** The pump's parts in the place's own frame (the pump is built about its bed and enlarged by PUMP.size). */
export const PARTS = {
  /** the mouth of the pipe that rises from the two cylinders */
  mouth: { x: PUMP.x, y: PUMP.y + 1.52 * PUMP.size, z: PUMP.z - 0.2 * PUMP.size, wide: 0.1 * PUMP.size },
  /** the toothed wheel that lies flat */
  disc: { x: PUMP.x, y: PUMP.y + 0.52 * PUMP.size, z: PUMP.z + 0.16 * PUMP.size, r: 0.26 * PUMP.size },
  /** metres a second: the water leaving the mouth at the middle of a stroke, the pump working fully */
  jet: 0.9,
} as const;

/** What the machinery is doing now. */
export interface Working {
  /** radians a second: how fast the great wheel turns */
  wheel: number;
  /** radians a second: how fast the pump's flat wheel turns (0 when the pump rests) */
  pump: number;
  /** radians: how far the pump's flat wheel has turned */
  phase: number;
}

/**
 * The water's velocity at a point of the place, metres a second, from the machinery alone (still water gives 0).
 * `out` is filled and returned.
 */
export function flow(x: number, y: number, z: number, now: Working, out: [number, number, number] = [0, 0, 0]): [number, number, number] {
  let [ux, uy, uz] = [0, 0, 0];
  // ---- the great wheel: the water between and beside its paddles is carried round with the rim
  const wy = y - WHEEL.y;
  const wz = z - WHEEL.z;
  const d = Math.hypot(wy, wz);
  const beside = Math.abs(x - WHEEL.x);
  if (beside < 2.2 && d > 1) {
    const rim = Math.exp(-(((d - WHEEL.r) / 0.75) ** 2)) * Math.exp(-((beside / 1.1) ** 2)) * 0.55;
    // (a wheel turning by rotation.x carries a point at (y, z) from its axle with velocity (-rate z, rate y))
    uy += -now.wheel * wz * rim;
    uz += now.wheel * wy * rim;
  }
  if (now.pump > 0) {
    // ---- the pump's flat wheel: swirl about its axle, water drawn in along the axle and thrown out at the rim
    const k = PARTS.disc;
    const [dx, dy, dz] = [x - k.x, y - k.y, z - k.z];
    const rho = Math.hypot(dx, dz);
    if (rho < 2 && Math.abs(dy) < 1) {
      const near = Math.exp(-Math.abs(dy) / 0.14);
      const turn = swirl(rho, k.r, now.pump) * near;
      const safe = Math.max(rho, 1e-3);
      // (the wheel turns by rotation.y: a point at (x, z) from its axle moves with velocity (rate z, -rate x))
      ux += (dz / safe) * turn;
      uz += (-dx / safe) * turn;
      const thrown = 0.35 * swirl(rho, k.r, now.pump) * near;
      ux += (dx / safe) * thrown;
      uz += (dz / safe) * thrown;
      uy += -Math.sign(dy) * 0.3 * now.pump * k.r * Math.exp(-rho / k.r) * Math.exp(-Math.abs(dy) / 0.35) * (1 - near);
    }
    // ---- the jet from the pipe's mouth, in pulses
    const j = PARTS.mouth;
    const h = y - j.y;
    if (h > -0.02 && h < 6) {
      const r = Math.hypot(x - j.x, z - j.z);
      const b = jetHalfWidth(Math.max(h, 0), j.wide);
      if (r < b * 3) {
        const strength = (now.pump / 1.5) * (0.3 + 0.7 * pulse(now.phase));
        const speed = jetSpeed(h, j.wide, PARTS.jet * strength) * Math.exp(-((r / b) ** 2));
        uy += speed;
        // (the jet widens: the water in it moves outward too)
        ux += ((x - j.x) / b) * 0.11 * speed;
        uz += ((z - j.z) / b) * 0.11 * speed;
      }
    }
  }
  out[0] = ux;
  out[1] = uy;
  out[2] = uz;
  return out;
}

/** A small seeded generator (the same numbers on every machine and every visit). */
function seededOf(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

/**
 * The stirred silt: a pool of specks, each carried by the water's flow, shaken a little by its eddies, sinking at
 * its own speed, and gone when it comes to rest on a floor or grows old. `x`, `y`, `z` and `size` (0 when a speck
 * is not in the water) are read by whoever draws them.
 */
export class Stirred {
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly z: Float32Array;
  readonly size: Float32Array;
  /** metres: how wide the cloud about each speck has spread (0 when it is not in the water) */
  readonly spread: Float32Array;
  private readonly vx: Float32Array;
  private readonly vy: Float32Array;
  private readonly vz: Float32Array;
  private readonly age: Float32Array;
  private readonly life: Float32Array;
  private readonly sink: Float32Array;
  private readonly full: Float32Array;
  private readonly rnd: () => number;
  private next = 0;
  private owed = [0, 0, 0];
  private readonly u: [number, number, number] = [0, 0, 0];
  /** how many specks are in the water now */
  alive = 0;

  constructor(readonly count: number, seed: number) {
    const make = () => new Float32Array(count);
    [this.x, this.y, this.z, this.size, this.spread, this.vx, this.vy, this.vz, this.age, this.life, this.sink, this.full] = [make(), make(), make(), make(), make(), make(), make(), make(), make(), make(), make(), make()];
    this.rnd = seededOf(seed ^ 0x73746972);
  }

  private put(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number): void {
    const i = this.next;
    this.next = (this.next + 1) % this.count;
    const r = this.rnd;
    this.x[i] = x;
    this.y[i] = y;
    this.z[i] = z;
    this.vx[i] = vx;
    this.vy[i] = vy;
    this.vz[i] = vz;
    this.age[i] = 0;
    this.life[i] = life * (0.7 + r() * 0.6);
    // (grains of 40 to 110 thousandths of a millimetre: they sink at 1.5 to 11 mm a second)
    this.sink[i] = settling(40e-6 + r() * 70e-6);
    this.full[i] = 0.004 + r() * r() * 0.012;
  }

  /** Move the water on by `dt` seconds. */
  step(dt: number, now: Working): void {
    const r = this.rnd;
    dt = Math.min(dt, 0.05);
    if (dt <= 0) return;
    // ---- what the machinery lifts and drives out in this time
    const tip = Math.abs(now.wheel) * (WHEEL.r + 0.75);
    this.owed[0]! += dt * 170 * lifted(tip);
    for (; this.owed[0]! >= 1; this.owed[0]! -= 1) {
      // (from the bed of the race under the wheel's foot, thrown the way the paddles go)
      const way = Math.sign(now.wheel) || 1;
      this.put(WHEEL.x + (r() - 0.5) * (WHEEL.wide + 0.8), -RACE.deep + 0.04 + r() * 0.2, WHEEL.z + (r() - 0.5) * 3.2, (r() - 0.5) * 0.2, 0.05 + r() * 0.3 * tip, -way * tip * (0.2 + r() * 0.4), 11);
    }
    const working = now.pump / 1.5;
    this.owed[1]! += dt * 70 * working * (0.15 + 0.85 * pulse(now.phase));
    for (; this.owed[1]! >= 1; this.owed[1]! -= 1) {
      // (out of the pipe's mouth with the water)
      const j = PARTS.mouth;
      const [a, rr] = [r() * TAU, Math.sqrt(r()) * j.wide * 0.45];
      this.put(j.x + Math.cos(a) * rr, j.y + r() * 0.05, j.z + Math.sin(a) * rr, 0, PARTS.jet * working * pulse(now.phase), 0, 8);
    }
    this.owed[2]! += dt * 34 * working;
    for (; this.owed[2]! >= 1; this.owed[2]! -= 1) {
      // (what lay on the machine and about its wheel is taken up by the swirl)
      const k = PARTS.disc;
      const [a, rr] = [r() * TAU, k.r * (0.3 + r() * 1.5)];
      this.put(k.x + Math.cos(a) * rr, k.y + (r() - 0.5) * 0.24, k.z + Math.sin(a) * rr, 0, 0, 0, 6);
    }
    // ---- every speck in the water: it takes the water's speed within a fraction of a second, is shaken by the
    // eddies where the water is moving, and sinks
    let alive = 0;
    const follow = 1 - Math.exp(-dt / 0.18);
    for (let i = 0; i < this.count; i++) {
      if (this.life[i]! <= 0) continue;
      const age = (this.age[i]! += dt);
      if (age >= this.life[i]!) {
        this.life[i] = 0;
        this.size[i] = 0;
        this.spread[i] = 0;
        continue;
      }
      const u = flow(this.x[i]!, this.y[i]!, this.z[i]!, now, this.u);
      const fast = Math.hypot(u[0], u[1], u[2]);
      const shake = (0.02 + fast * 0.35) * Math.sqrt(dt) * 3.4;
      this.vx[i]! += (u[0] - this.vx[i]!) * follow + (r() - 0.5) * shake;
      this.vy[i]! += (u[1] - this.sink[i]! - this.vy[i]!) * follow + (r() - 0.5) * shake;
      this.vz[i]! += (u[2] - this.vz[i]!) * follow + (r() - 0.5) * shake;
      this.x[i]! += this.vx[i]! * dt;
      this.y[i]! += this.vy[i]! * dt;
      this.z[i]! += this.vz[i]! * dt;
      // (come to rest on a floor: it lies there, and is a speck of the bed again)
      const ground = floorOf(this.x[i]!, this.z[i]!);
      if (ground !== null && this.y[i]! < ground + 0.01 && this.vy[i]! < 0 && age > 0.4) {
        this.life[i] = 0;
        this.size[i] = 0;
        this.spread[i] = 0;
        continue;
      }
      const t = age / this.life[i]!;
      const shown = Math.min(1, age / 0.25) * Math.min(1, (1 - t) / 0.3);
      this.size[i] = this.full[i]! * shown;
      // (the silt about a speck spreads as eddies mix it: its width grows as the square root of the time)
      this.spread[i] = (0.035 + 0.075 * Math.sqrt(age)) * (0.5 + this.full[i]! * 60) * shown;
      alive++;
    }
    this.alive = alive;
  }
}

/** how many specks the place keeps in its pool */
export const SPECKS = 1500;
