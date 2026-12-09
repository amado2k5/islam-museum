// How the diver moves: as a body in water, not as a camera on a rail.
//
// A diver has mass and the water has drag. A kick takes a moment to become speed, and when the kicking stops the
// diver glides on and slows; there is no weight and no falling (the diver is trimmed to hang where they are). The
// world is solid: the seabed, the rock of the reef, the masonry of the court and the spans of the passage turn the
// diver aside, and the diver slides along what is touched and is never stopped dead or thrown back.
//
// This file is rules and numbers only (no renderer), so the same step can be tried in a test.

/**
 * A thing the diver cannot pass through: a ball squeezed along its axes, or (with `box`) a block whose half
 * measures are the same three numbers. `yaw` turns it about the upright.
 */
export interface Solid {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  box?: boolean;
  yaw?: number;
  /**
   * something low that is swum over (a coral colony): a diver pressing into its side is carried up and over it,
   * as over a rise in the ground, and is not stopped as by a wall
   */
  over?: boolean;
}

export interface Waters {
  /** the height of the seabed at a place */
  floor(x: number, z: number): number;
  /** what stands near a place (the caller chooses how near; a few metres is enough) */
  solids(x: number, y: number, z: number): readonly Solid[];
}

export interface Kick {
  /** forward, sideways (to the right) and up, each from -1 to 1 */
  f: number;
  s: number;
  u: number;
  /** holding the tow: several times the speed of finning */
  fast: boolean;
}

export interface Heading {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
}

/** metres: the diver's body, as a ball round the mask */
export const BODY = 0.42;
/** metres: the least water kept between the mask and the seabed */
export const KEEL = 0.55;
/** metres: how far above the still surface the eye may rise */
const HEAD_UP = 3;
/** metres a second: finning, and under tow */
export const CRUISE = 2.4;
export const TOW = 6.5;
/** seconds to gather most of that speed, and (longer) to lose it when the kicking stops */
const GATHER = 0.42;
const GLIDE = 1.15;

/** Whether a ball of radius `r` at a point touches a solid (for whoever sets a camera down and must not set it in a rock). */
export function touches(s: Solid, x: number, y: number, z: number, r: number): boolean {
  const c = s.yaw ? Math.cos(s.yaw) : 1;
  const sn = s.yaw ? Math.sin(s.yaw) : 0;
  const wx = x - s.x;
  const wz = z - s.z;
  const lx = wx * c - wz * sn;
  const ly = y - s.y;
  const lz = wx * sn + wz * c;
  // (a point inside a block is no distance from it, and that counts: `<=`, or a ball of no size is never inside)
  if (s.box) return Math.hypot(lx - Math.max(-s.rx, Math.min(s.rx, lx)), ly - Math.max(-s.ry, Math.min(s.ry, ly)), lz - Math.max(-s.rz, Math.min(s.rz, lz))) <= r;
  return (lx / (s.rx + r)) ** 2 + (ly / (s.ry + r)) ** 2 + (lz / (s.rz + r)) ** 2 < 1;
}

/** how steeply a diver is carried up the side of something that is swum over (the upward part of the way out) */
const OVER = 0.72;

export class Diver {
  vx = 0;
  vy = 0;
  vz = 0;

  get speed(): number {
    return Math.hypot(this.vx, this.vy, this.vz);
  }

  /** Bring the diver to rest (after being set down somewhere by other means). */
  rest(): void {
    this.vx = this.vy = this.vz = 0;
  }

  /** One step of time: `at` is moved, and how fast the diver is going is kept for the next. */
  step(at: Heading, kick: Kick, dt: number, waters: Waters): void {
    if (dt <= 0) return;
    const cp = Math.cos(at.pitch);
    // the way the kick pushes: forward along the line of sight, sideways level, up straight up
    let ax = Math.sin(at.yaw) * cp * kick.f + Math.cos(at.yaw) * kick.s;
    let ay = Math.sin(at.pitch) * kick.f + kick.u;
    let az = -Math.cos(at.yaw) * cp * kick.f + Math.sin(at.yaw) * kick.s;
    const push = Math.hypot(ax, ay, az);
    const top = kick.fast ? TOW : CRUISE;
    if (push > 1) {
      ax /= push;
      ay /= push;
      az /= push;
    }
    // Drag in proportion to speed: a steady kick settles at `top`, and with no kick the speed dies away. Worked
    // exactly over the step, so a long step (a slow frame) cannot overshoot.
    const kicking = push > 1e-3;
    // (a diver at rest who is not kicking stays exactly where they were set down, wherever that is)
    if (!kicking && this.vx === 0 && this.vy === 0 && this.vz === 0) return;
    const tau = kicking ? GATHER : GLIDE;
    const keep = Math.exp(-dt / tau);
    this.vx = ax * top + (this.vx - ax * top) * keep;
    this.vy = ay * top + (this.vy - ay * top) * keep;
    this.vz = az * top + (this.vz - az * top) * keep;
    if (!kicking && this.speed < 0.01) this.rest();

    // a fast diver is moved in short stretches, so that nothing thin is stepped through
    const far = this.speed * dt;
    const parts = Math.max(1, Math.min(8, Math.ceil(far / (BODY * 0.5))));
    const h = dt / parts;
    for (let k = 0; k < parts; k++) {
      const x0 = at.x;
      const z0 = at.z;
      at.x += this.vx * h;
      at.y += this.vy * h;
      at.z += this.vz * h;
      this.keepOffGround(at, x0, z0, h, waters);
      this.keepOut(at, waters);
      // (a push out of a rock may have put the diver into the ground beside it, so the ground has the last word)
      const least = waters.floor(at.x, at.z) + KEEL;
      if (at.y < least) at.y = least;
      if (at.y > HEAD_UP) {
        at.y = HEAD_UP;
        if (this.vy > 0) this.vy = 0;
      }
    }
  }

  /**
   * The seabed. A gentle rise lifts the diver over it; a wall of ground (the side of a groove, the foot of a spur)
   * is not climbed by swimming into it: the diver is held back at its foot and slides along it.
   */
  private keepOffGround(at: Heading, x0: number, z0: number, h: number, waters: Waters): void {
    const need = waters.floor(at.x, at.z) + KEEL - at.y;
    if (need <= 0) return;
    // what the ground may lift the diver in this stretch of time: about a body's height a second
    const lift = 1.8 * h + 0.004;
    if (need <= lift) {
      at.y += need;
      if (this.vy < 0) this.vy = 0;
      return;
    }
    at.y += lift;
    if (this.vy < 0) this.vy = 0;
    // go back along the way come until the ground no longer stands over the diver
    const mx = at.x - x0;
    const mz = at.z - z0;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 6; i++) {
      const mid = (lo + hi) / 2;
      if (waters.floor(x0 + mx * mid, z0 + mz * mid) + KEEL <= at.y) lo = mid;
      else hi = mid;
    }
    at.x = x0 + mx * lo;
    at.z = z0 + mz * lo;
    // the speed toward the wall is lost; the speed along it is kept
    const e = 0.35;
    const gx = waters.floor(at.x + e, at.z) - waters.floor(at.x - e, at.z);
    const gz = waters.floor(at.x, at.z + e) - waters.floor(at.x, at.z - e);
    const g = Math.hypot(gx, gz);
    if (g > 1e-6) {
      const into = (this.vx * gx + this.vz * gz) / g;
      if (into > 0) {
        this.vx -= (gx / g) * into;
        this.vz -= (gz / g) * into;
      }
    }
  }

  /** Rock and masonry: the diver is put back outside whatever is entered, and loses only the speed into it. */
  private keepOut(at: Heading, waters: Waters): void {
    for (let pass = 0; pass < 3; pass++) {
      let touched = false;
      for (const s of waters.solids(at.x, at.y, at.z)) {
        // the diver, as the solid sees them: from its middle, in its own turning
        const c = s.yaw ? Math.cos(s.yaw) : 1;
        const sn = s.yaw ? Math.sin(s.yaw) : 0;
        const wx = at.x - s.x;
        const wz = at.z - s.z;
        const lx = wx * c - wz * sn;
        const ly = at.y - s.y;
        const lz = wx * sn + wz * c;
        // `out`: the way out (not yet of length one), and `by` how far along it the diver must go
        let ox = 0;
        let oy = 0;
        let oz = 0;
        let by = 0;
        if (s.box) {
          const qx = Math.max(-s.rx, Math.min(s.rx, lx));
          const qy = Math.max(-s.ry, Math.min(s.ry, ly));
          const qz = Math.max(-s.rz, Math.min(s.rz, lz));
          const dx = lx - qx;
          const dy = ly - qy;
          const dz = lz - qz;
          const d = Math.hypot(dx, dy, dz);
          if (d >= BODY) continue;
          if (d > 1e-6) {
            ox = dx / d;
            oy = dy / d;
            oz = dz / d;
            by = BODY - d;
          } else {
            // the mask itself is inside the block: out through the nearest face
            const fx = s.rx - Math.abs(lx);
            const fy = s.ry - Math.abs(ly);
            const fz = s.rz - Math.abs(lz);
            if (fx <= fy && fx <= fz) ox = lx < 0 ? -1 : 1;
            else if (fy <= fz) oy = ly < 0 ? -1 : 1;
            else oz = lz < 0 ? -1 : 1;
            by = Math.min(fx, fy, fz) + BODY;
          }
        } else {
          // in the solid's own measure (its radii grown by the diver's body) it is a ball of radius one
          const rx = s.rx + BODY;
          const ry = s.ry + BODY;
          const rz = s.rz + BODY;
          const ux = lx / rx;
          const uy = ly / ry;
          const uz = lz / rz;
          const d = Math.hypot(ux, uy, uz);
          if (d >= 1) continue;
          if (d < 1e-6) {
            oy = 1;
            by = ry;
          } else {
            // across the surface nearest the diver; the step that reaches the surface along that line
            ox = ux / rx;
            oy = uy / ry;
            oz = uz / rz;
            const n = Math.hypot(ox, oy, oz);
            ox /= n;
            oy /= n;
            oz /= n;
            const tx = (ux / d) * rx - lx;
            const ty = (uy / d) * ry - ly;
            const tz = (uz / d) * rz - lz;
            by = tx * ox + ty * oy + tz * oz;
            if (s.over && oy < OVER && uy > -0.35) {
              // up its side: the way out leans upward, so the speed into the colony becomes speed over it
              const flat = Math.hypot(ox, oz);
              const k = flat > 1e-6 ? Math.sqrt(1 - OVER * OVER) / flat : 0;
              ox *= k;
              oz *= k;
              oy = OVER;
            }
          }
        }
        touched = true;
        // back into the world's turning
        const nx = ox * c + oz * sn;
        const nz = -ox * sn + oz * c;
        at.x += nx * by;
        at.y += oy * by;
        at.z += nz * by;
        const into = this.vx * nx + this.vy * oy + this.vz * nz;
        if (into < 0) {
          this.vx -= nx * into;
          this.vy -= oy * into;
          this.vz -= nz * into;
        }
      }
      if (!touched) break;
    }
  }
}
