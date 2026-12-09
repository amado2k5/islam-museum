// The green turtle, Chelonia mydas: its shell, its head and its flippers, and the stroke it flies with.
//
// Units are the straight carapace length (SCL = 1; an adult is about a metre). The carapace is a low oval dome,
// a little pointed behind, with a sharp margin; the plastron is flatter and set in from the margin. The head is
// small for the body, rounded, with a short horny beak; it comes out from under the front of the shell on a neck.
// The fore-flippers are long curved blades with one claw, the rear flippers rounded paddles; a short tail shows
// behind the plastron.
//
// The carapace carries the plates a green turtle has: five vertebral scutes down the middle, four costals on each
// side, the marginals round the rim (eleven pairs, the nuchal over the neck and the supracaudal pair over the tail).
// Each is painted as it grows: streaks radiating from its growth centre (its areola) in olive, brown and amber,
// faint growth lines round it, and a seam between it and its neighbours that lies a little lower than the plate.
// Head and limbs are covered in polygonal scales, brown with pale edges, large plates on the head, small scales on
// the neck. The colours are those of the living animal in sunlight, not darkened: the light of the sea does that.
//
// The fore-flippers beat in the turtle's "underwater flight": down and back, then up and forward, the blade
// feathered on the way up so it slips through the water; the tip traces a loop. The rear flippers trim and steer.
import * as THREE from "three/webgpu";
import { Fn, attribute, cos, float, length, mix, normalLocal, normalView, normalWorld, normalGeometry, normalize, positionGeometry, positionWorld, sin, smoothstep, step, texture, uv, vec3, vec4 } from "three/tsl";
import { type Medium, openWater } from "../optics";
import type { V3, V4 } from "../tsl";
import { Builder } from "./fish";
import { bumped, inst, rotateAxis, rotateQ } from "./shader";
import { hash1, mixc, pictureTexture, shade } from "./skin";
import { clamp, fbm, noise2, smooth } from "./util";

/** part codes */
const SHELL = 0, HEAD = 1, FORE = 2, REAR = 3, TAIL = 4;

/** the carapace outline: distance from the centre in the direction u (0 ahead, π/2 to the left) */
export function rim(u: number): number {
  const a = 0.5, b = 0.405;
  const c = Math.cos(u), s = Math.sin(u);
  let r = 1 / Math.sqrt((c / a) ** 2 + (s / b) ** 2);
  // a little pointed behind, a little straight across the front where the head comes out
  r *= 1 - 0.1 * Math.max(0, -c) ** 3;
  r *= 1 - 0.04 * Math.max(0, c) ** 6;
  return r;
}
const HC = 0.16;
const HP = 0.05;
/** where the marginal scutes begin, as a share of the way out to the rim */
const MARGIN = 0.84;

// ---------------------------------------------------------------------------------------------------------------
// The plates of the carapace

const VERTEBRAL_Z = [0.285, 0.14, -0.005, -0.15, -0.29];
const COSTAL_X = 0.225;
const COSTAL_Z = [0.2, 0.055, -0.09, -0.235];
interface Seed {
  x: number;
  z: number;
}
const INNER: Seed[] = [...VERTEBRAL_Z.map((z) => ({ x: 0, z })), ...COSTAL_Z.flatMap((z) => [{ x: COSTAL_X, z }, { x: -COSTAL_X, z }])];

export interface Scute {
  /** vertebral, costal, marginal (the nuchal is marginal 0, the supracaudals ±12) */
  kind: "vertebral" | "costal" | "marginal";
  /** which one: vertebrals 1–5 from the front; costals 1–4 from the front, negative on the right; marginals −12..12 */
  index: number;
  /** distance to the nearest seam, SCL */
  seam: number;
  /** the growth centre the plate's streaks radiate from */
  cx: number;
  cz: number;
}

/** Which plate of the carapace lies over (x, z) (seen from above), and how far it is to that plate's seams. */
export function scuteAt(x: number, z: number): Scute {
  const ang = Math.atan2(x, z);
  const r = Math.hypot(x, z);
  const R = rim(ang);
  const rr = r / R;
  if (rr > MARGIN) {
    // twenty-five marginals round the rim, the nuchal centred over the neck
    const k = (ang / (2 * Math.PI)) * 25;
    const index = Math.round(k);
    const across = (0.5 - Math.abs(k - index)) / 25 * 2 * Math.PI * r;
    const seam = Math.min(across, (rr - MARGIN) * R);
    const ka = (index / 25) * 2 * Math.PI;
    const rc = rim(ka) * 0.985;
    return { kind: "marginal", index, seam, cx: Math.sin(ka) * rc, cz: Math.cos(ka) * rc };
  }
  let best = 0, bd = Infinity;
  for (let i = 0; i < INNER.length; i++) {
    const d = (x - INNER[i]!.x) ** 2 + (z - INNER[i]!.z) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  const a = INNER[best]!;
  let seam = (MARGIN - rr) * R;
  for (let i = 0; i < INNER.length; i++) {
    if (i === best) continue;
    const b = INNER[i]!;
    const db = (x - b.x) ** 2 + (z - b.z) ** 2;
    seam = Math.min(seam, (db - bd) / (2 * Math.hypot(b.x - a.x, b.z - a.z)));
  }
  const vertebral = best < VERTEBRAL_Z.length;
  const index = vertebral ? best + 1 : (Math.floor((best - VERTEBRAL_Z.length) / 2) + 1) * (a.x > 0 ? 1 : -1);
  // the areola: toward the back of a plate, and for a costal toward the midline
  return { kind: vertebral ? "vertebral" : "costal", index, seam, cx: a.x * 0.8, cz: a.z - 0.035 };
}

// ---------------------------------------------------------------------------------------------------------------
// The atlas: carapace (top left), plastron (top right), head (bottom left), flippers and tail (bottom right)

const tileUV = (tile: number, u: number, v: number): [number, number] => [((tile % 2) + clamp(u, 0.004, 0.996)) * 0.5, (Math.floor(tile / 2) + clamp(v, 0.004, 0.996)) * 0.5];
const shellUV = (x: number, z: number, top: boolean): [number, number] => tileUV(top ? 0 : 1, x / 0.9 + 0.5, 0.5 - z / 1.1);
/** the head's side view: along it from the back of the neck to the beak, and up it */
const HEAD_Z0 = 0.4, HEAD_ZL = 0.26, HEAD_YH = 0.16;
const headUV = (y: number, z: number): [number, number] => tileUV(2, (z - HEAD_Z0) / HEAD_ZL, 0.5 - y / HEAD_YH);
/** the head: a rounded ellipsoid, the beak forward, the neck behind running in under the shell */
const HG = { cz: 0.555, front: 0.098, back: 0.15, rx: 0.06, ry: 0.057 };
export const TURTLE_EYE = { z: 0.6, y: 0.022, r: 0.0125 };

function headPoint(th: number, ph: number): [number, number, number] {
  // th 0 at the beak, π at the back of the neck; ph round the head, 0 on the left, π/2 on top
  const c = Math.cos(th);
  const front = Math.max(0, c);
  const back = Math.max(0, -c);
  const taper = 1 - 0.36 * front ** 1.6;
  const neck = 1 - 0.16 * back ** 2;
  let x = Math.sin(th) * Math.cos(ph) * HG.rx * taper * neck;
  let y = Math.sin(th) * Math.sin(ph) * HG.ry * taper * neck;
  const z = HG.cz + c * (c > 0 ? HG.front : HG.back);
  // the snout a little lower, the crown a little domed, the jaw full below the eye
  y += -0.012 * front ** 2 + 0.008 * Math.max(0, Math.sin(ph)) * (1 - front);
  x *= 1 + 0.08 * Math.max(0, -Math.sin(ph));
  return [x, y + 0.004, z];
}
/** the side of the head at the eye's height and place, for the eye's glint */
function eyeX(): number {
  let best = 0, bd = Infinity;
  for (let i = 0; i <= 200; i++)
    for (let j = 0; j <= 50; j++) {
      const p = headPoint((i / 200) * Math.PI, (j / 50 - 0.5) * Math.PI);
      const d = Math.hypot(p[1] - TURTLE_EYE.y, p[2] - TURTLE_EYE.z);
      if (d < bd) { bd = d; best = p[0]; }
    }
  return best;
}

export function turtleGeometry(level: 0 | 1 | 2): THREE.BufferGeometry {
  const b = new Builder();
  const around = [96, 36, 12][level]!;
  const rings = [22, 9, 4][level]!;
  // ---- the shell: rings from the plastron's centre out to the margin and over the carapace to its crown
  let first = b.idx.length;
  const ringList: { rho: number; top: boolean; y: (rho: number, u: number) => number; scale: number }[] = [];
  for (let i = 1; i <= rings; i++) {
    const rho = i / rings;
    ringList.push({ rho, top: false, scale: 0.86, y: (r) => -0.03 - HP * Math.sqrt(Math.max(0, 1 - r * r)) });
  }
  // the bridge up to the margin, and the margin's thin edge
  ringList.push({ rho: 1, top: false, scale: 0.95, y: () => -0.026 });
  ringList.push({ rho: 1, top: false, scale: 0.995, y: () => -0.014 });
  for (let i = rings; i >= 1; i--) {
    const rho = i / rings;
    // the carapace rises from its margin and is broad on top, a little higher in front of the middle
    ringList.push({ rho, top: true, scale: 1, y: (r, u) => -0.008 + HC * Math.pow(Math.max(0, 1 - r ** 2), 0.62) * (1 + 0.05 * Math.cos(u) * r) });
  }
  const pc = b.vert([0, -0.03 - HP, 0], shellUV(0, 0, false), SHELL);
  const starts: number[] = [];
  for (const rg of ringList) {
    starts.push(b.count);
    for (let j = 0; j < around; j++) {
      const u = (j / around) * Math.PI * 2;
      const R = rim(u) * rg.rho * rg.scale;
      const x = Math.sin(u) * R;
      const z = Math.cos(u) * R;
      const y = rg.y(rg.rho, u);
      b.vert([x, y, z], shellUV(x, z, rg.top), SHELL);
    }
  }
  const crown = b.vert([0, HC - 0.008, 0], shellUV(0, 0, true), SHELL);
  for (let j = 0; j < around; j++) b.tri(pc, starts[0]! + ((j + 1) % around), starts[0]! + j);
  for (let k = 0; k < starts.length - 1; k++)
    for (let j = 0; j < around; j++) {
      const j1 = (j + 1) % around;
      const a0 = starts[k]! + j, a1 = starts[k]! + j1, c0 = starts[k + 1]! + j, c1 = starts[k + 1]! + j1;
      b.tri(a0, a1, c0);
      b.tri(a1, c1, c0);
    }
  const last = starts[starts.length - 1]!;
  for (let j = 0; j < around; j++) b.tri(last + j, last + ((j + 1) % around), crown);
  b.normals(first);

  // ---- the head and neck
  {
    first = b.idx.length;
    const nu = [32, 12, 6][level]!;
    const nv = [24, 9, 4][level]!;
    const pivot = [0, 0, 0.44];
    const tip = b.vert(headPoint(0, 0), headUV(headPoint(0, 0)[1], headPoint(0, 0)[2]), HEAD, 0, 0, pivot, [1, 0, 0]);
    const rowS: number[] = [];
    for (let i = 1; i <= nv; i++) {
      rowS.push(b.count);
      for (let j = 0; j < nu; j++) {
        const p = headPoint((i / nv) * Math.PI * (i === nv ? 0.97 : 1), (j / nu) * Math.PI * 2);
        b.vert(p, headUV(p[1], p[2]), HEAD, 0, 0, pivot, [1, 0, 0]);
      }
    }
    for (let j = 0; j < nu; j++) b.tri(tip, rowS[0]! + j, rowS[0]! + ((j + 1) % nu));
    for (let i = 0; i < nv - 1; i++)
      for (let j = 0; j < nu; j++) {
        const j1 = (j + 1) % nu;
        const a0 = rowS[i]! + j, a1 = rowS[i]! + j1, c0 = rowS[i + 1]! + j, c1 = rowS[i + 1]! + j1;
        b.tri(a0, c0, a1);
        b.tri(a1, c0, c1);
      }
    b.normals(first);
  }

  // ---- the flippers: blades with an airfoil section, thick at the leading edge. Their skin: the upper side in the
  // first half of the tile's height (leading edge at 0, trailing at 0.5), the underside in the second.
  const flipper = (part: number, side: number, root: number[], span: THREE.Vector3, len: number, chord0: number, chord1: number, sweepBack: number, thick: number, u0: number, u1: number) => {
    first = b.idx.length;
    const ns = [18, 7, 3][level]!;
    const nc = [14, 6, 4][level]!;
    const up = new THREE.Vector3(0, 1, 0);
    const across = new THREE.Vector3().crossVectors(up, span).normalize(); // toward the leading edge (forward)
    if (across.z < 0) across.negate();
    const normal = new THREE.Vector3().crossVectors(span, across).normalize();
    if (normal.y < 0) normal.negate();
    const start = b.count;
    for (let i = 0; i <= ns; i++) {
      const s = i / ns;
      const chord = (chord0 * (1 - s ** 1.5) + chord1 * s ** 1.5 + 0.06 * Math.sin(Math.PI * s) * (1 - s)) * Math.sqrt(Math.max(0.04, 1 - s ** 6));
      const c = new THREE.Vector3(...(root as [number, number, number])).addScaledVector(span, len * s);
      // the blade curves back toward its tip
      c.z -= sweepBack * s * s;
      const th = thick * (1 - 0.75 * s);
      for (let k = 0; k < nc; k++) {
        const a = (k / nc) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const off = across.clone().multiplyScalar(ca * chord * 0.5 + chord * 0.08).addScaledVector(normal, sa * th * (ca > 0 ? 1 : 0.6 + 0.4 * (1 + ca)));
        const p = c.clone().add(off);
        const v = sa >= 0 ? 0.25 * (1 - ca) : 1 - 0.25 * (1 - ca);
        b.vert([p.x, p.y, p.z], tileUV(3, u0 + (u1 - u0) * s, v), part, s, side, root, [span.x, span.y, span.z]);
      }
    }
    for (let i = 0; i < ns; i++)
      for (let k = 0; k < nc; k++) {
        const k1 = (k + 1) % nc;
        const a0 = start + i * nc + k, a1 = start + i * nc + k1, c0 = start + (i + 1) * nc + k, c1 = start + (i + 1) * nc + k1;
        if (side > 0) { b.tri(a0, c0, a1); b.tri(a1, c0, c1); } else { b.tri(a0, a1, c0); b.tri(a1, c1, c0); }
      }
    // close the tip
    const tipC = b.vert(b.pos.slice((start + ns * nc) * 3, (start + ns * nc) * 3 + 3), tileUV(3, u1, 0.25), part, 1, side, root, [span.x, span.y, span.z]);
    for (let k = 0; k < nc; k++) {
      const a0 = start + ns * nc + k, a1 = start + ns * nc + ((k + 1) % nc);
      if (side > 0) b.tri(a0, a1, tipC); else b.tri(a1, a0, tipC);
    }
    b.normals(first);
  };
  for (const side of [1, -1]) {
    const fore = new THREE.Vector3(side * Math.cos(0.62) * Math.cos(0.12), -Math.sin(0.12), -Math.sin(0.62) * 0.9).normalize();
    flipper(FORE, side, [side * 0.2, -0.015, 0.3], fore, 0.54, 0.18, 0.04, 0.22, 0.032, 0.02, 0.7);
    const rear = new THREE.Vector3(side * 0.55, -0.12, -0.83).normalize();
    flipper(REAR, side, [side * 0.14, -0.035, -0.34], rear, 0.2, 0.13, 0.12, 0.0, 0.022, 0.72, 0.96);
  }

  // ---- the tail: short and blunt, just showing behind the plastron
  if (level < 2) {
    first = b.idx.length;
    const n = [12, 6][level]!;
    const z0 = -0.38, z1 = -0.53;
    const rings2 = [6, 3][level]!;
    const st = b.count;
    for (let i = 0; i <= rings2; i++) {
      const s = i / rings2;
      const z = z0 + (z1 - z0) * s;
      const r = 0.042 * (1 - s) ** 0.8 + 0.003;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        b.vert([Math.cos(a) * r, -0.05 + Math.sin(a) * r * 0.7 - 0.012 * s, z], tileUV(3, 0.985, 0.6 + 0.3 * s), TAIL);
      }
    }
    for (let i = 0; i < rings2; i++)
      for (let k = 0; k < n; k++) {
        const k1 = (k + 1) % n;
        const a0 = st + i * n + k, a1 = st + i * n + k1, c0 = st + (i + 1) * n + k, c1 = st + (i + 1) * n + k1;
        b.tri(a0, a1, c0);
        b.tri(a1, c1, c0);
      }
    b.normals(first);
  }
  return b.geometry();
}

// ---------------------------------------------------------------------------------------------------------------
// The skin

export interface TurtleSkin {
  /** colour */
  map: THREE.Texture;
  /** relief: how high the surface stands (red), for the light to pick out seams and scales */
  relief: THREE.Texture;
}

/** The painted skin of the turtle. */
export function turtleSkin(seed: number): TurtleSkin {
  const N = 1024;
  const d = new Uint8Array(N * N * 4);
  const hgt = new Uint8Array(N * N * 4);
  const streak = noise2(seed + 3);
  const mottle = fbm(seed + 5);
  const cell = noise2(seed + 9);
  // a Voronoi of jittered cells, for scales: the distance to the nearest edge, and the cell's own number
  const voronoi = (x: number, y: number): [number, number] => {
    const ix = Math.floor(x), iy = Math.floor(y);
    let d1 = 9, d2 = 9, id = 0;
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const cx = ix + i + cell(ix + i, iy + j) * 0.8 + 0.1;
        const cy = iy + j + cell(iy + j + 71, ix + i - 13) * 0.8 + 0.1;
        const dd = Math.hypot(x - cx, y - cy);
        if (dd < d1) { d2 = d1; d1 = dd; id = cell(ix + i + 5, iy + j + 9); } else if (dd < d2) d2 = dd;
      }
    return [d2 - d1, id];
  };
  for (let py = 0; py < N; py++)
    for (let px = 0; px < N; px++) {
      const tile = (py < N / 2 ? 0 : 2) + (px < N / 2 ? 0 : 1);
      const u = (px % (N / 2)) / (N / 2);
      const v = (py % (N / 2)) / (N / 2);
      let c: [number, number, number];
      let h = 0.5;
      if (tile === 0) {
        // ---- the carapace, seen from above
        const x = (u - 0.5) * 0.9;
        const z = (0.5 - v) * 1.1;
        const sc = scuteAt(x, z);
        const key = (sc.kind === "vertebral" ? 10 : sc.kind === "costal" ? 30 : 60) + sc.index;
        // each plate its own olive-brown
        const own = hash1(key + seed * 0.001);
        let base: [number, number, number] = mixc([0.5, 0.47, 0.29], [0.53, 0.39, 0.23], own);
        base = shade(base, 0.92 + 0.16 * hash1(key * 3.7));
        // streaks radiating from the plate's growth centre: dark brown and amber, wavering, of uneven width
        const dx = x - sc.cx, dz = z - sc.cz;
        const dist = Math.hypot(dx, dz);
        // (broad, few and irregular: a fan of flames toward the front of the plate, not a star)
        const warp = (mottle(x * 7 + 3, z * 7 - 2, 3) - 0.5) * 1.6 + (mottle(x * 23, z * 23, 2) - 0.5) * 0.5;
        const th = Math.atan2(dx, dz) + warp;
        const ray = streak(th * 2.6 + key * 1.3, dist * 3 + key);
        const fine = streak(th * 9 + key * 0.7 + 4, dist * 7);
        const rays = ray * 0.75 + fine * 0.25;
        const reach = smooth(0.0, 0.05, dist);
        c = mixc(base, [0.3, 0.22, 0.12], smooth(0.5, 0.75, rays) * 0.75 * reach);
        c = mixc(c, [0.68, 0.52, 0.27], smooth(0.4, 0.2, rays) * 0.55 * reach);
        // a little yellow-olive at the areola, and faint growth lines round it
        c = mixc(c, [0.6, 0.56, 0.34], (1 - smooth(0.0, 0.035, dist)) * 0.4);
        const growth = Math.sin(sc.seam * 260) * 0.5 + 0.5;
        c = shade(c, 1 - 0.06 * growth * smooth(0.004, 0.02, sc.seam));
        // mottling
        c = shade(c, 0.9 + 0.2 * mottle(x * 24, z * 24, 3));
        // the seam: a narrow pale line in a shallow dark groove
        const groove = 1 - smooth(0.002, 0.009, sc.seam);
        c = mixc(c, [0.32, 0.25, 0.15], groove * 0.55);
        c = mixc(c, [0.7, 0.64, 0.46], (1 - smooth(0.0008, 0.0022, sc.seam)) * 0.7);
        // each plate is a low dome: highest a little in from its seams
        h = 0.3 + 0.7 * smooth(0.0, 0.025, sc.seam) + 0.04 * growth;
        if (Math.hypot(x, z) > rim(Math.atan2(x, z)) * 1.003) c = [0.62, 0.56, 0.4];
      } else if (tile === 1) {
        // ---- the plastron: pale yellow-cream, the seams of its plates faint
        const x = (u - 0.5) * 0.9;
        const z = (0.5 - v) * 1.1;
        c = [0.9, 0.84, 0.62];
        const seamX = 1 - smooth(0.002, 0.008, Math.abs(x));
        const zs = [-0.28, -0.12, 0.04, 0.18, 0.3];
        const seamZ = Math.max(...zs.map((b) => 1 - smooth(0.002, 0.008, Math.abs(z - b - 0.02 * Math.abs(x) / 0.3))));
        const seam = Math.max(seamX, seamZ) * (Math.abs(x) < 0.3 ? 1 : 0);
        c = shade(c, 1 - 0.16 * seam);
        c = mixc(c, [0.8, 0.72, 0.48], mottle(x * 8, z * 8) * 0.35);
        h = 0.6 - 0.3 * seam;
      } else if (tile === 2) {
        // ---- the head, from the side: plates, large over the crown and cheek, small on the neck and throat
        const z = HEAD_Z0 + u * HEAD_ZL;
        const y = (0.5 - v) * HEAD_YH;
        const neck = smooth(0.5, 0.44, z);
        const size = 1 / (0.026 - 0.012 * neck - 0.006 * smooth(0.0, -0.04, y));
        const [edge, id] = voronoi(z * size, y * size);
        const plate: [number, number, number] = mixc([0.42, 0.33, 0.2], [0.52, 0.42, 0.26], id);
        c = mixc([0.8, 0.74, 0.56], plate, smooth(0.04, 0.14, edge));
        h = 0.35 + 0.65 * smooth(0.02, 0.2, edge);
        // the throat and the underside of the neck pale
        c = mixc(c, [0.86, 0.8, 0.6], smooth(-0.005, -0.04, y) * 0.75);
        // the beak: horn, grey-yellow, its cutting edge serrated
        const beak = smooth(0.632, 0.642, z + Math.abs(y + 0.01) * 0.3);
        c = mixc(c, [0.72, 0.66, 0.46], beak * 0.9);
        const jaw = -0.012 + (z - 0.6) * 0.15;
        if (z > 0.585) {
          const line = 1 - smooth(0.0012, 0.0032, Math.abs(y - jaw - 0.0012 * Math.sin(z * 700)));
          c = mixc(c, [0.12, 0.1, 0.07], line * 0.9);
          h -= 0.3 * line;
        }
        // the eye: dark, with a narrow pale lid round it
        const de = Math.hypot(z - TURTLE_EYE.z, y - TURTLE_EYE.y) / TURTLE_EYE.r;
        if (de < 1.35) {
          if (de < 0.45) c = [0.02, 0.02, 0.02];
          else if (de < 0.92) c = mixc([0.16, 0.11, 0.06], [0.3, 0.2, 0.1], (de - 0.45) / 0.47);
          else if (de < 1.05) c = [0.06, 0.05, 0.04];
          else c = mixc([0.78, 0.72, 0.56], c, smooth(1.05, 1.35, de));
          h = de < 1.05 ? 0.9 - 0.3 * de * de : h;
        }
      } else {
        // ---- the flippers (upper side in the first half of v, underside in the second) and the tail
        const top = v < 0.5;
        const vv = top ? v * 2 : (1 - v) * 2; // 0 leading edge .. 1 trailing edge
        const big = top ? 1 - 0.5 * vv : 0.6;
        const [edge, id] = voronoi(u * 28 / big, vv * 7 / big);
        const scale: [number, number, number] = top ? mixc([0.4, 0.32, 0.2], [0.5, 0.41, 0.25], id) : mixc([0.78, 0.72, 0.52], [0.86, 0.8, 0.6], id);
        c = mixc(top ? [0.86, 0.8, 0.62] : [0.66, 0.6, 0.44], scale, smooth(0.03, 0.12, edge));
        h = 0.35 + 0.65 * smooth(0.02, 0.16, edge);
        // the trailing margin pale, and the claw on the leading edge of the fore-flipper
        c = mixc(c, [0.88, 0.83, 0.66], smooth(0.8, 0.96, vv) * (top ? 0.8 : 0.4));
        const claw = Math.hypot((u - 0.28) * 3, vv - 0.04);
        if (claw < 0.05) c = mixc(c, [0.25, 0.2, 0.14], 1 - smooth(0.03, 0.05, claw));
      }
      const i = (py * N + px) * 4;
      d[i] = clamp(c[0], 0, 1) * 255;
      d[i + 1] = clamp(c[1], 0, 1) * 255;
      d[i + 2] = clamp(c[2], 0, 1) * 255;
      d[i + 3] = 255;
      hgt[i] = clamp(h, 0, 1) * 255;
      hgt[i + 1] = hgt[i]!;
      hgt[i + 2] = hgt[i]!;
      hgt[i + 3] = 255;
    }
  const relief = pictureTexture(hgt, N, 4);
  relief.colorSpace = THREE.NoColorSpace;
  return { map: pictureTexture(d, N, 8), relief };
}

export function turtleMaterial(skin: TurtleSkin, m: Medium): THREE.MeshStandardNodeMaterial {
  const mat = new THREE.MeshStandardNodeMaterial();
  const { ip, iq, ia } = inst();
  const fin = attribute("fin", "vec4") as unknown as V4;
  const pivot = attribute("pivot", "vec3") as unknown as V3;
  const hinge = attribute("hinge", "vec3") as unknown as V3;
  mat.positionNode = Fn(() => {
    const part = fin.x;
    const s = fin.y;
    const side = fin.z;
    const ph = ia.x;
    const A = ia.y;
    const p = vec3(positionGeometry).toVar();
    const n = vec3(normalGeometry).toVar();
    const isFore = step(1.5, part).mul(step(part, 2.5));
    const isRear = step(2.5, part).mul(step(part, 3.5));
    const isHead = step(0.5, part).mul(step(part, 1.5));
    // the fore stroke: feather about the blade, lift about the body's long axis, sweep fore and aft
    const twist = isFore.mul(A).mul(cos(ph).mul(0.55)).mul(s.mul(0.6).add(0.4)).mul(side).add(isRear.mul(sin(ph.add(1)).mul(0.2)));
    const lift = isFore.mul(A).mul(sin(ph).mul(0.72).add(0.12)).add(isRear.mul(A).mul(sin(ph.mul(1).add(2.2)).mul(0.12)));
    const sweep = isFore.mul(A).mul(sin(ph).mul(-0.32).add(sin(ph.mul(2)).mul(0.12)).add(0.05)).add(isRear.mul(sin(ph.mul(0.5)).mul(0.15)));
    // the blade bends a little along its length: more lift at the tip than the root
    const bendLift = lift.mul(s.mul(0.35).add(0.8));
    const rel = p.sub(pivot);
    const r1 = rotateAxis(rel, hinge, twist);
    const n1 = rotateAxis(n, hinge, twist);
    const zAxis = vec3(0, 0, 1);
    const r2 = rotateAxis(r1, zAxis, bendLift.mul(side));
    const n2 = rotateAxis(n1, zAxis, bendLift.mul(side));
    const yAxis = vec3(0, 1, 0);
    const r3 = rotateAxis(r2, yAxis, sweep.mul(side));
    const n3 = rotateAxis(n2, yAxis, sweep.mul(side));
    const limb = isFore.add(isRear);
    // the head nods a little with the stroke and looks about slowly
    const nod = isHead.mul(sin(ph).mul(0.05));
    const look = isHead.mul(sin(ph.mul(0.13).add(ia.w)).mul(0.18));
    const rh = rotateAxis(rotateAxis(rel, vec3(1, 0, 0), nod), yAxis, look);
    const nh = rotateAxis(rotateAxis(n, vec3(1, 0, 0), nod), yAxis, look);
    const pl = mix(mix(p, pivot.add(r3), limb), pivot.add(rh), isHead);
    const nl = mix(mix(n, n3, limb), nh, isHead);
    normalLocal.assign(rotateQ(iq, nl));
    return rotateQ(iq, pl.mul(ip.w)).add(ip.xyz);
  })();
  const t = texture(skin.map);
  mat.colorNode = vec4(t.rgb, float(1));
  const partF = attribute("fin", "vec4").x;
  const shellPart = step(partF, 0.5);
  // the relief: seams and scales stand out in the light, a few millimetres deep on a metre of turtle
  const rel = texture(skin.relief, uv()).r;
  const size = attribute("ip", "vec4").w;
  mat.normalNode = bumped(rel.mul(mix(float(0.0035), float(0.0025), shellPart)).mul(size), normalView);
  // the eye: wet and glossy, holding a small bright image of the window overhead
  const g = positionGeometry;
  const ex = eyeX();
  const toEye = length(vec3(g.x.abs().sub(ex), g.y.sub(TURTLE_EYE.y), g.z.sub(TURTLE_EYE.z)));
  const inEye = float(1).sub(smoothstep(TURTLE_EYE.r * 0.85, TURTLE_EYE.r, toEye)).mul(step(0.5, partF)).mul(step(partF, 1.5));
  const glintAt = length(vec3(g.x.abs().sub(ex), g.y.sub(TURTLE_EYE.y + TURTLE_EYE.r * 0.35), g.z.sub(TURTLE_EYE.z + TURTLE_EYE.r * 0.25)));
  const glint = float(1).sub(smoothstep(TURTLE_EYE.r * 0.12, TURTLE_EYE.r * 0.3, glintAt)).mul(inEye);
  const depth = positionWorld.y.negate().max(0);
  mat.emissiveNode = openWater(m, depth, vec3(0, 1, 0)).mul(glint).mul(2.2);
  mat.roughnessNode = mix(mix(float(0.62), float(0.5), shellPart), float(0.12), inEye);
  mat.metalnessNode = float(0);
  // the body shades itself: the plastron, the underside of the head and of the flippers see less of the light
  // scattered from above than the carapace does
  mat.aoNode = mix(float(0.4), float(1), smoothstep(-0.85, 0.7, normalize(normalWorld).y));
  return mat;
}
