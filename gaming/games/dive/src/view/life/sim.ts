// The bodies of the swimmers as the simulation keeps them: fixed-size typed arrays, one pool per species.
//
// A behaviour (behave.ts) says only what an animal wants: a velocity, and which way it would face if it is nearly
// still. This file turns wanting into moving as a fish moves: it accelerates within its power (a burst is fast, a
// coast is slow), it turns no faster than it can, it cannot swim sideways fast (the velocity is pulled round to the
// way it faces), it banks into a turn and bends its body with it, it beats its tail faster the faster it goes and
// more strongly while it accelerates, and it never goes into the floor or out of the water.
import type { Swim } from "./species";

/** What the body rules need to know of a swimmer. */
export interface Mover {
  key: string;
  length: number;
  cruise: number;
  burst: number;
  turn: number;
  shy: number;
  swim: Swim;
}
import { clamp } from "./util";

export class Pool {
  readonly cap: number;
  alive: Uint8Array;
  px: Float32Array; py: Float32Array; pz: Float32Array;
  vx: Float32Array; vy: Float32Array; vz: Float32Array;
  /** unit vector the animal faces */
  hx: Float32Array; hy: Float32Array; hz: Float32Array;
  /** wanted velocity, and wanted facing when slow (0,0,0: keep) */
  wx: Float32Array; wy: Float32Array; wz: Float32Array;
  fx: Float32Array; fy: Float32Array; fz: Float32Array;
  bank: Float32Array; yawRate: Float32Array; wave: Float32Array; amp: Float32Array; pec: Float32Array; bend: Float32Array; pecAmp: Float32Array;
  /** individual: size (metres of SL), variant, brightness */
  size: Float32Array; variant: Float32Array; tint: Float32Array;
  /** the floor under it, refreshed now and then; the lowest it may go and the highest */
  floor: Float32Array; low: Float32Array;
  /** behaviour state: a mode, a timer, a target, a station, fear */
  mode: Uint8Array; timer: Float32Array; tx: Float32Array; ty: Float32Array; tz: Float32Array;
  sx: Float32Array; sy: Float32Array; sz: Float32Array; fear: Float32Array; seed: Float32Array;
  /** the most the animal may pitch, radians */
  maxPitch: Float32Array;
  private free: number[] = [];
  constructor(readonly species: Mover, cap: number) {
    this.cap = cap;
    const f = () => new Float32Array(cap);
    this.alive = new Uint8Array(cap);
    this.mode = new Uint8Array(cap);
    this.px = f(); this.py = f(); this.pz = f(); this.vx = f(); this.vy = f(); this.vz = f();
    this.hx = f(); this.hy = f(); this.hz = f(); this.wx = f(); this.wy = f(); this.wz = f(); this.fx = f(); this.fy = f(); this.fz = f();
    this.bank = f(); this.yawRate = f(); this.wave = f(); this.amp = f(); this.pec = f(); this.bend = f(); this.pecAmp = f();
    this.size = f(); this.variant = f(); this.tint = f(); this.floor = f(); this.low = f();
    this.timer = f(); this.tx = f(); this.ty = f(); this.tz = f(); this.sx = f(); this.sy = f(); this.sz = f(); this.fear = f(); this.seed = f();
    this.maxPitch = f();
    for (let i = cap - 1; i >= 0; i--) this.free.push(i);
  }
  get used(): number {
    return this.cap - this.free.length;
  }
  take(): number {
    const i = this.free.pop();
    if (i === undefined) return -1;
    this.alive[i] = 1;
    this.mode[i] = 0;
    this.timer[i] = 0;
    this.fear[i] = 0;
    this.bank[i] = 0;
    this.yawRate[i] = 0;
    this.bend[i] = 0;
    this.vx[i] = this.vy[i] = this.vz[i] = 0;
    this.fx[i] = this.fy[i] = this.fz[i] = 0;
    this.amp[i] = 0.3;
    this.pecAmp[i] = 1;
    this.maxPitch[i] = 0.6;
    return i;
  }
  give(i: number): void {
    if (!this.alive[i]) return;
    this.alive[i] = 0;
    this.free.push(i);
  }
  place(i: number, x: number, y: number, z: number, hx: number, hz: number): void {
    this.px[i] = x; this.py[i] = y; this.pz[i] = z;
    const l = Math.hypot(hx, hz) || 1;
    this.hx[i] = hx / l; this.hy[i] = 0; this.hz[i] = hz / l;
  }
}

/** Move animal i by dt toward what it wants. `surge` is the water's own motion, which carries small things a little. */
export function move(pool: Pool, i: number, dt: number, sx: number, sz: number, carry: number): void {
  const sp = pool.species;
  const size = pool.size[i]!;
  const speed0 = Math.hypot(pool.vx[i]!, pool.vy[i]!, pool.vz[i]!);
  // ---- accelerate toward the wanted velocity, within the animal's power
  let ax = pool.wx[i]! - pool.vx[i]!;
  let ay = pool.wy[i]! - pool.vy[i]!;
  let az = pool.wz[i]! - pool.vz[i]!;
  const want = Math.hypot(pool.wx[i]!, pool.wy[i]!, pool.wz[i]!);
  const da = Math.hypot(ax, ay, az);
  // speeding up is quick (a kick of the tail); slowing is a coast, slower, unless the animal brakes with its fins
  const speeding = want > speed0;
  const power = speeding ? sp.burst * 2.4 : sp.burst * 1.2;
  if (da > power * dt) {
    const s = (power * dt) / da;
    ax *= s; ay *= s; az *= s;
  }
  let vx = pool.vx[i]! + ax;
  let vy = pool.vy[i]! + ay;
  let vz = pool.vz[i]! + az;
  // ---- turn the body toward where it is going (or toward the facing it wants when nearly still)
  const speed = Math.hypot(vx, vy, vz);
  let gx: number, gy: number, gz: number;
  const wantFace = Math.hypot(pool.fx[i]!, pool.fy[i]!, pool.fz[i]!);
  const moving = clamp((Math.max(speed, want) - sp.cruise * 0.25) / (sp.cruise * 0.5), 0, 1);
  if (wantFace > 0 && moving < 1) {
    // blend: when still, face as wished; when moving, face the way of travel
    const mx = want > 1e-4 ? pool.wx[i]! / want : pool.hx[i]!;
    const my = want > 1e-4 ? pool.wy[i]! / want : pool.hy[i]!;
    const mz = want > 1e-4 ? pool.wz[i]! / want : pool.hz[i]!;
    gx = pool.fx[i]! / wantFace * (1 - moving) + mx * moving;
    gy = pool.fy[i]! / wantFace * (1 - moving) + my * moving;
    gz = pool.fz[i]! / wantFace * (1 - moving) + mz * moving;
  } else if (want > 1e-4) {
    gx = pool.wx[i]!; gy = pool.wy[i]!; gz = pool.wz[i]!;
  } else {
    gx = pool.hx[i]!; gy = pool.hy[i]!; gz = pool.hz[i]!;
  }
  // limit the pitch a fish will take
  let gl = Math.hypot(gx, gy, gz) || 1;
  gx /= gl; gy /= gl; gz /= gl;
  const mp = Math.sin(pool.maxPitch[i]!);
  if (Math.abs(gy) > mp) {
    const h = Math.hypot(gx, gz) || 1e-6;
    const c = Math.sqrt(1 - mp * mp);
    gx = (gx / h) * c; gz = (gz / h) * c; gy = Math.sign(gy) * mp;
  }
  const hx0 = pool.hx[i]!, hy0 = pool.hy[i]!, hz0 = pool.hz[i]!;
  const cosA = clamp(hx0 * gx + hy0 * gy + hz0 * gz, -1, 1);
  const angle = Math.acos(cosA);
  // a fish turns faster when it is swimming than when it hangs still
  const rate = sp.turn * (0.45 + 0.55 * clamp(speed / sp.cruise, 0, 1.6));
  const step = Math.min(angle, rate * dt);
  let nx = gx, ny = gy, nz = gz;
  if (angle > 1e-5 && step < angle) {
    // rotate the heading toward the goal by `step`, in their common plane
    let px = gx - hx0 * cosA, py = gy - hy0 * cosA, pz = gz - hz0 * cosA;
    let pl = Math.hypot(px, py, pz);
    if (pl < 1e-6) { px = -hz0; py = 0; pz = hx0; pl = Math.hypot(px, pz) || 1; }
    px /= pl; py /= pl; pz /= pl;
    const c = Math.cos(step), s = Math.sin(step);
    nx = hx0 * c + px * s; ny = hy0 * c + py * s; nz = hz0 * c + pz * s;
  }
  gl = Math.hypot(nx, ny, nz) || 1;
  nx /= gl; ny /= gl; nz /= gl;
  // how fast the heading swings round, seen from above (positive toward the fish's left, +x of its body)
  const yaw0 = Math.atan2(hx0, hz0);
  const yaw1 = Math.atan2(nx, nz);
  let dyaw = yaw1 - yaw0;
  if (dyaw > Math.PI) dyaw -= 2 * Math.PI;
  if (dyaw < -Math.PI) dyaw += 2 * Math.PI;
  const yr = dt > 0 ? dyaw / dt : 0;
  pool.yawRate[i] = pool.yawRate[i]! + (yr - pool.yawRate[i]!) * Math.min(1, dt * 8);
  pool.hx[i] = nx; pool.hy[i] = ny; pool.hz[i] = nz;
  // ---- a fish cannot slide sideways fast: the part of its velocity across its heading dies away with speed
  const along = vx * nx + vy * ny + vz * nz;
  const slip = Math.min(1, dt * (1.5 + 6 * clamp(speed / sp.cruise, 0, 2)));
  vx += (nx * Math.max(along, 0) - vx) * slip * (along > 0 ? 1 : 0.4);
  vy += (ny * Math.max(along, 0) - vy) * slip * (along > 0 ? 1 : 0.4);
  vz += (nz * Math.max(along, 0) - vz) * slip * (along > 0 ? 1 : 0.4);
  pool.vx[i] = vx; pool.vy[i] = vy; pool.vz[i] = vz;
  // ---- move, carried a little by the surge
  let x = pool.px[i]! + (vx + sx * carry) * dt;
  let y = pool.py[i]! + vy * dt;
  let z = pool.pz[i]! + (vz + sz * carry) * dt;
  // never into the floor, never out of the water
  const lo = Math.max(pool.floor[i]!, pool.low[i]!) + size * 0.35;
  if (y < lo) { y = lo + (y - lo) * 0.2; if (pool.vy[i]! < 0) pool.vy[i] = pool.vy[i]! * 0.3; }
  const hi = -1 - size * 0.3;
  if (y > hi) { y = hi; if (pool.vy[i]! > 0) pool.vy[i] = 0; }
  pool.px[i] = x; pool.py[i] = y; pool.pz[i] = z;
  void x; void z;
  // ---- bank into turns, bend the body round them
  const sp1 = Math.hypot(vx, vy, vz);
  const bankWant = clamp(-pool.yawRate[i]! * (0.25 + sp1 / (sp.cruise + 0.05)) * 0.22, -0.65, 0.65);
  pool.bank[i] = pool.bank[i]! + (bankWant - pool.bank[i]!) * Math.min(1, dt * 4);
  const bendWant = clamp(pool.yawRate[i]! * 0.09, -0.35, 0.35);
  pool.bend[i] = pool.bend[i]! + (bendWant - pool.bend[i]!) * Math.min(1, dt * 6);
  // ---- the beat: faster with speed; stronger while accelerating or turning hard, weak on a coast
  const rel = sp1 / size;
  const sw = sp.swim;
  const thrust = clamp((sp1 - speed0) / Math.max(dt, 1e-3) / (sp.burst * 2.4), -1, 1);
  const hard = clamp(Math.abs(pool.yawRate[i]!) / sp.turn, 0, 1);
  let ampWant = sw.bodyShare * (0.22 + 0.55 * clamp(sp1 / sp.cruise, 0, 1.4) + 0.45 * Math.max(thrust, 0) + 0.3 * hard) + (1 - sw.bodyShare) * (0.12 + 0.15 * hard + 0.35 * Math.max(thrust, 0));
  if (thrust < -0.2) ampWant *= 0.5;
  pool.amp[i] = pool.amp[i]! + (ampWant - pool.amp[i]!) * Math.min(1, dt * 3);
  const beat = clamp(sw.beat0 + sw.beatPerSpeed * rel * (0.6 + 0.4 * sw.bodyShare) + 3 * Math.max(thrust, 0), 0.3, 14);
  pool.wave[i] = (pool.wave[i]! + beat * 2 * Math.PI * dt) % (Math.PI * 2000);
  const pbeat = clamp(sw.pecBeat0 + sw.pecPerSpeed * rel, 0.3, 9);
  pool.pec[i] = (pool.pec[i]! + pbeat * 2 * Math.PI * dt) % (Math.PI * 2000);
  // a swimmer that drives with its body folds its pectorals at speed; a rower keeps them going
  const fold = sw.bodyShare * clamp(sp1 / sp.cruise - 0.4, 0, 1) * 0.8;
  pool.pecAmp[i] = pool.pecAmp[i]! + (1 - fold - pool.pecAmp[i]!) * Math.min(1, dt * 3);
}

/** The quaternion of a heading (unit vector) and a bank, for a body whose forward is +Z and up +Y. */
export function headingQuat(hx: number, hy: number, hz: number, bank: number, out: Float32Array | number[]): void {
  const yaw = Math.atan2(hx, hz);
  const pitch = Math.asin(clamp(hy, -1, 1));
  // q = qYaw(about Y) · qPitch(about X, nose up is negative) · qRoll(about Z)
  const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2);
  const cp = Math.cos(-pitch / 2), spp = Math.sin(-pitch / 2);
  const cr = Math.cos(bank / 2), sr = Math.sin(bank / 2);
  // qYaw · qPitch
  const ax = cy * spp, ay = sy * cp, az = -sy * spp, aw = cy * cp;
  // · qRoll
  out[0] = ax * cr + ay * sr;
  out[1] = ay * cr - ax * sr;
  out[2] = aw * sr + az * cr;
  out[3] = aw * cr - az * sr;
}
