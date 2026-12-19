// The camera's path through one shot of a film of DIVE (tools/film.ts): plain numbers and no browser, so that a
// test can read it. Metres and degrees as everywhere in DIVE: y is height with the still surface at 0, yaw 0 looks
// down the z axis and 90 toward +x, pitch is upward.

/** One moment of a shot: where the camera stands, and where it looks (a place, or a bearing). */
export interface Key {
  /** when, as a share of the shot: 0 its first frame, 1 its last */
  at: number;
  /** where the camera stands */
  p: [number, number, number];
  /** the place it looks at … */
  look?: [number, number, number];
  /** … or the way it faces (degrees) */
  yaw?: number;
  pitch?: number;
  /** the camera comes to rest here (a path through its neighbours would swing past it) */
  rest?: boolean;
}

export interface Shot {
  name: string;
  /** seconds on screen, unless the film's plan gives another length */
  seconds: number;
  /** what the shot is for, in a line */
  says: string;
  keys: Key[];
  /** the sea's own time as the shot begins (the light on the floor and the waves are a function of it) */
  sea?: number;
  /** seconds the sea runs at the first key before the first frame is kept: animals arrive, the eye settles */
  warm?: number;
  /** the page's own interface is on (its bar and its cards), in the film's language */
  hud?: boolean;
  /** `y` of every key is metres over the moving surface, not a height on the map */
  above?: boolean;
  /** how the shot's time runs along the path: "even" (a move that is cut into and out of), "settle" (eases to a stop), "gather" (eases from one) */
  pace?: "even" | "settle" | "gather" | "both";
  /**
   * the camera first goes to `from` (x, y, z, yaw and pitch in degrees) so that the animals of the place are made,
   * and is then set down beside the nearest animal of this kind, so many metres off; the keys are measured from there
   */
  beside?: { kind: string; metres: number; nth?: number; from: [number, number, number, number, number] };
  /**
   * The camera keeps its eye on the nearest animal of this kind (the nth nearest) as it goes along its keys: the
   * keys say where the camera is, the animal says where it looks; `tilt` lifts or lowers the eye by so many degrees.
   */
  follow?: { kind: string; nth?: number; tilt?: number };  /**
   * Filmed on a page newly opened. The turtle keeps to its round only while the sea's hour goes on by small steps:
   * after a shot at a far hour it is a long swim from where its round now has it, and the seconds before a shot are
   * too few for it to get there. A page newly opened has it at the start of its round, so a shot that shows the
   * turtle is given an early hour of the sea and a page of its own.
   */
  fresh?: boolean;
}

export interface Pose {
  x: number;
  y: number;
  z: number;
  /** radians */
  yaw: number;
  pitch: number;
}

const DEG = Math.PI / 180;

/** How far along the path the camera is when a share `u` of the shot's time has gone. */
export function paced(u: number, pace: Shot["pace"] = "even"): number {
  const t = Math.min(1, Math.max(0, u));
  if (pace === "settle") return 1 - (1 - t) ** 2.2;
  if (pace === "gather") return t ** 2.2;
  if (pace === "both") return t * t * (3 - 2 * t);
  return t;
}

/** A smooth curve through numbers set at uneven times (cubic Hermite, slopes from the neighbours on either side). */
function through(times: number[], values: number[], rests: boolean[], t: number): number {
  const n = times.length;
  if (n === 1) return values[0]!;
  let i = 0;
  while (i < n - 2 && t > times[i + 1]!) i++;
  const t0 = times[i]!;
  const t1 = times[i + 1]!;
  const span = t1 - t0 || 1;
  const slope = (k: number): number => {
    if (rests[k]) return 0;
    const a = Math.max(0, k - 1);
    const b = Math.min(n - 1, k + 1);
    return (values[b]! - values[a]!) / (times[b]! - times[a]! || 1);
  };
  const s = Math.min(1, Math.max(0, (t - t0) / span));
  const s2 = s * s;
  const s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * values[i]! + (s3 - 2 * s2 + s) * span * slope(i) + (-2 * s3 + 3 * s2) * values[i + 1]! + (s3 - s2) * span * slope(i + 1);
}

/** Bearings set one after another, each written as the nearest turn from the one before (350 then 10 is a turn of 20). */
function unwound(degrees: number[]): number[] {
  const out: number[] = [];
  for (const d of degrees) {
    if (!out.length) out.push(d);
    else {
      const before = out[out.length - 1]!;
      out.push(before + ((((d - before) % 360) + 540) % 360) - 180);
    }
  }
  return out;
}

/**
 * Where the camera stands and faces when a share `u` (0 to 1) of the shot's time has gone. A shot whose keys all
 * name a place to look at keeps its eye on a point that travels smoothly between them; otherwise its bearing does.
 * A key's `yaw` may be written past 360 to ask for a whole turn (0, 180, 360: once round).
 */
export function poseAt(shot: Shot, u: number): Pose {
  const keys = shot.keys;
  const t = paced(u, shot.pace);
  const times = keys.map((k) => k.at);
  const rests = keys.map((k) => k.rest === true);
  const x = through(times, keys.map((k) => k.p[0]), rests, t);
  const y = through(times, keys.map((k) => k.p[1]), rests, t);
  const z = through(times, keys.map((k) => k.p[2]), rests, t);
  if (keys.every((k) => k.look)) {
    const lx = through(times, keys.map((k) => k.look![0]), rests, t);
    const ly = through(times, keys.map((k) => k.look![1]), rests, t);
    const lz = through(times, keys.map((k) => k.look![2]), rests, t);
    const dx = lx - x;
    const dy = ly - y;
    const dz = lz - z;
    return { x, y, z, yaw: Math.atan2(dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
  }
  // (a turn written out by hand, 0 then 180 then 360, is kept as written: only a jump of more than half a turn is unwound)
  const yaws = keys.some((k) => (k.yaw ?? 0) > 360 || (k.yaw ?? 0) < -360) ? keys.map((k) => k.yaw ?? 0) : unwound(keys.map((k) => k.yaw ?? 0));
  const yaw = through(times, yaws, rests, t);
  const pitch = through(times, keys.map((k) => k.pitch ?? 0), rests, t);
  return { x, y, z, yaw: yaw * DEG, pitch: pitch * DEG };
}

/** The fastest the camera travels in a shot, metres a second, and the fastest it turns, degrees a second. */
export function fastest(shot: Shot, seconds = shot.seconds, steps = 240): { metres: number; degrees: number } {
  let metres = 0;
  let degrees = 0;
  let before = poseAt(shot, 0);
  for (let i = 1; i <= steps; i++) {
    const now = poseAt(shot, i / steps);
    const dt = seconds / steps;
    metres = Math.max(metres, Math.hypot(now.x - before.x, now.y - before.y, now.z - before.z) / dt);
    // (a camera that keeps its eye on a place passes due south of it with its bearing going from 180 to -180: that is
    // no turn at all, so the turn is measured the short way round)
    const swung = Math.atan2(Math.sin(now.yaw - before.yaw), Math.cos(now.yaw - before.yaw));
    const turn = Math.hypot((swung * Math.cos(now.pitch)) / DEG, (now.pitch - before.pitch) / DEG);
    degrees = Math.max(degrees, turn / dt);
    before = now;
  }
  return { metres, degrees };
}
