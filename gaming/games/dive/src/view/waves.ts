// The sea state: one list of waves that everything in DIVE reads.
//
// The surface the diver sees, the height the camera floats at, the light that dances on the sea floor and the shafts
// in the water all come from this one list, so that they agree with one another. Each wave is a trochoidal (Gerstner)
// wave in deep water: its speed follows from its length (ω² = g·k), its crest is sharper than its trough. Waves of
// twelve metres and shorter have wave vectors on a lattice, so the pattern they make repeats exactly every TILE
// metres: that lets the light they focus be drawn once on a tile and laid over the whole floor.
//
// Two further sets of small ripples (the "cascades") exist only as slopes, drawn into repeating textures each frame:
// they are too small to move the mesh, and they are what makes the sun glitter.
//
// Nothing here is taken from another work: it is the textbook superposition of sinusoids, written for this ocean.
// Seeded and deterministic (ADR G-0005): the same seed and time give the same sea.
import { Rng } from "@im/kernel/prng";

export const GRAVITY = 9.81;
/** The edge of the square on which every wave of twelve metres and shorter repeats, in metres. */
export const TILE = 48;
/** The ripples of the first cascade repeat on a fifth of the tile, those of the second on a twentieth. */
export const CASCADE_TILE: readonly [number, number] = [TILE / 5, TILE / 20];

export interface Wave {
  /** unit direction of travel (x east, z south) */
  dx: number;
  dz: number;
  /** wavelength in metres, and the wavenumber 2π/length */
  length: number;
  k: number;
  /** amplitude in metres */
  amp: number;
  /** horizontal sharpening: 0 a sine, 1 the limit before the crest loops */
  q: number;
  /** angular speed, radians a second */
  omega: number;
  phase: number;
  /** true when its wave vector lies on the lattice of TILE */
  tiled: boolean;
}

export interface SeaState {
  seed: number;
  /** direction the wind blows toward, radians from east toward south */
  wind: number;
  /** 0 glassy, 1 the calm lively sea of DIVE, 2 a fresh breeze */
  sea: number;
  waves: Wave[];
  /** ripples of each cascade: lattice wave vectors on its own tile */
  cascades: [Ripple[], Ripple[]];
  /** mean square slope of each cascade: what the glitter widens by when the ripples are too far to see */
  cascadeMss: [number, number];
}
export interface Ripple {
  /** lattice wave vector: whole turns across the cascade's tile */
  m: number;
  n: number;
  amp: number;
  omega: number;
  phase: number;
}

const TAU = Math.PI * 2;

/** The sea of DIVE: a long gentle swell, wind waves across it, and ripples. */
export function makeSea(seed: number, sea = 1, wind = 2.6): SeaState {
  const rng = new Rng(seed);
  const waves: Wave[] = [];
  // Swell and the longer wind waves travel freely; their lengths are spread geometrically.
  const free = [71, 47, 31, 19.5];
  for (const [i, length] of free.entries()) {
    const spread = i === 0 ? -0.42 : (rng.next() - 0.5) * 1.3;
    const a = wind + spread;
    const k = TAU / length;
    waves.push({ dx: Math.cos(a), dz: Math.sin(a), length, k, amp: sea * 0.0078 * length ** 0.9 * (0.75 + 0.25 * rng.next()), q: 0.72, omega: Math.sqrt(GRAVITY * k), phase: rng.next() * TAU, tiled: false });
  }
  // Waves of twelve metres and shorter sit on the lattice of the tile: the nearest lattice vector to the wanted one.
  const wanted = [12, 9.1, 7.2, 5.6, 4.5, 3.7, 3.0, 2.45, 2.0, 1.65];
  const used = new Set<string>();
  for (const length of wanted) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const a = wind + (rng.next() - 0.5) * 1.9;
      const turns = TILE / length;
      const m = Math.round(Math.cos(a) * turns);
      const n = Math.round(Math.sin(a) * turns);
      const key = `${m},${n}`;
      if ((m === 0 && n === 0) || used.has(key)) continue;
      used.add(key);
      const kx = (TAU * m) / TILE;
      const kz = (TAU * n) / TILE;
      const k = Math.hypot(kx, kz);
      const len = TAU / k;
      waves.push({ dx: kx / k, dz: kz / k, length: len, k, amp: sea * 0.0105 * len ** 0.9 * (0.7 + 0.3 * rng.next()), q: 0.8, omega: Math.sqrt(GRAVITY * k), phase: rng.next() * TAU, tiled: true });
      break;
    }
  }
  const cascade = (tile: number, longest: number, shortest: number, count: number, slope: number): Ripple[] => {
    const out: Ripple[] = [];
    const seen = new Set<string>();
    while (out.length < count) {
      // lengths spread geometrically between the longest and the shortest, directions wide round the wind
      const length = longest * (shortest / longest) ** rng.next();
      const a = wind + (rng.next() - 0.5) * 2.6 + (rng.next() < 0.12 ? Math.PI : 0);
      const m = Math.round((Math.cos(a) * tile) / length);
      const n = Math.round((Math.sin(a) * tile) / length);
      const key = `${m},${n}`;
      if ((m === 0 && n === 0) || seen.has(key)) continue;
      seen.add(key);
      const k = (TAU * Math.hypot(m, n)) / tile;
      // every ripple carries about the same slope: the steepness of small waves does not fall with their size
      out.push({ m, n, amp: (sea ** 0.5 * slope * (0.55 + 0.9 * rng.next())) / k, omega: Math.sqrt(GRAVITY * k + 0.000074 * k ** 3), phase: rng.next() * TAU });
    }
    return out;
  };
  const cascades: [Ripple[], Ripple[]] = [cascade(CASCADE_TILE[0], 1.55, 0.42, 30, 0.034), cascade(CASCADE_TILE[1], 0.4, 0.075, 30, 0.03)];
  const mss = (rs: Ripple[], tile: number) => rs.reduce((s, r) => s + 0.5 * (r.amp * ((TAU * Math.hypot(r.m, r.n)) / tile)) ** 2, 0);
  return { seed, wind, sea, waves, cascades, cascadeMss: [mss(cascades[0], CASCADE_TILE[0]), mss(cascades[1], CASCADE_TILE[1])] };
}

/** Where the water that rests at (x, z) is at a time: the trochoidal displacement of every wave, summed. */
export function displace(sea: SeaState, x: number, z: number, t: number): [number, number, number] {
  let ox = 0;
  let oy = 0;
  let oz = 0;
  for (const w of sea.waves) {
    const th = w.k * (w.dx * x + w.dz * z) - w.omega * t + w.phase;
    const s = Math.sin(th);
    ox -= w.q * w.amp * w.dx * s;
    oz -= w.q * w.amp * w.dz * s;
    oy += w.amp * Math.cos(th);
  }
  return [x + ox, oy, z + oz];
}

/**
 * The height of the sea surface above a point of the map, and its slope there. The waves move water sideways as
 * well as up, so the water above (x, z) rests somewhere near it: three steps of a fixed-point search find where.
 */
export function surfaceAt(sea: SeaState, x: number, z: number, t: number): { y: number; sx: number; sz: number } {
  let px = x;
  let pz = z;
  for (let i = 0; i < 3; i++) {
    const d = displace(sea, px, pz, t);
    px += x - d[0];
    pz += z - d[2];
  }
  let y = 0;
  let sx = 0;
  let sz = 0;
  for (const w of sea.waves) {
    const th = w.k * (w.dx * px + w.dz * pz) - w.omega * t + w.phase;
    y += w.amp * Math.cos(th);
    const s = -w.amp * w.k * Math.sin(th);
    sx += s * w.dx;
    sz += s * w.dz;
  }
  return { y, sx, sz };
}

/** The greatest height any point of this sea can reach: the sum of the amplitudes. */
export const crestLimit = (sea: SeaState): number => sea.waves.reduce((s, w) => s + w.amp, 0);
