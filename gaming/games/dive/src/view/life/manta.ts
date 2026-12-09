// The reef manta, Mobula alfredi: a flat disc of two great wings, the head between two cephalic lobes, a wide
// mouth at the very front, five pairs of gill slits underneath, a short whip of a tail.
//
// Units are the disc width (wingtip to wingtip = 1; a reef manta is three to four metres). Above it is black, with
// two pale shoulder patches whose front edges run back from the head toward the wings (in the reef manta they
// make a "Y" rather than a "T"); below it is white, the trailing edges of the wings bordered grey, a scatter of dark
// spots on the belly between the gill slits, the mouth pale.
//
// The head is blunt between the wings: the mouth is a wide slot across its very front, the upper lip dark and the
// lower pale; a cephalic fin stands forward from each corner of it, rolled into a horn as a manta carries it when
// it is not feeding; an eye looks out from each side of the head, just behind the root of that fin; a small dorsal
// fin stands at the base of the tail. (The parts and their places are as the builder recalls the species, read
// against no account on the day they were built, 9 December 2026; the proportions are the builder's estimate,
// measured from no specimen.)
//
// It flies: a wave runs back across each wing from its leading edge to its trailing edge while the wing beats,
// slow and deep, and at the top of the stroke the tips curl up.
import * as THREE from "three/webgpu";
import { Fn, attribute, cos, float, max, mix, normalLocal, normalGeometry, normalize, positionGeometry, sin, step, texture, vec3, vec4, abs, pow, sign } from "three/tsl";
import type { V4 } from "../tsl";
import { Builder } from "./fish";
import { inst, rotateQ } from "./shader";
import { hash1, mixc, pictureTexture } from "./skin";
import { clamp, fbm, noise2, smooth } from "./util";

const BODY = 0, LOBE = 1, TAIL = 2, EYE = 3;

/** half the width of the head between the roots of the cephalic fins, and the eye's place on its left side */
const HEAD = 0.07;

/** the planform: for a spanwise position x (0 centre .. 0.5 tip), the z of the leading and trailing edges */
function edges(x: number): [number, number] {
  const s = clamp(x / 0.5, 0, 1);
  // leading edge: straight across the head, then swept back in a gentle curve to the tip
  const lead = 0.24 - 0.04 * smooth(0.0, 0.25, s) - 0.25 * Math.pow(Math.max(0, s - 0.15) / 0.85, 1.35);
  // trailing edge: the body's back at the centre, the wing's hind margin concave, meeting the leading edge at the tip
  const body = -0.27 + 0.05 * s;
  const trail = s < 0.22 ? body - 0.0 * s : lerpN(-0.26, -0.05, Math.pow((s - 0.22) / 0.78, 0.7)) + 0.05 * Math.sin(((s - 0.22) / 0.78) * Math.PI);
  return [lead, Math.min(trail, lead - 0.004)];
}
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
/** thickness of the disc: deep over the body, thinning out over the wing */
function thick(x: number, c: number): number {
  const s = clamp(x / 0.5, 0, 1);
  const body = 0.088 * Math.exp(-((s / 0.24) ** 2));
  const wing = 0.024 * (1 - s) ** 1.3 + 0.002;
  const cc = clamp(c, 0, 1);
  const foil = Math.sin(Math.PI * cc) ** 0.6;
  // the head is blunt in front, where a wing has a thin leading edge
  const blunt = cc < 0.5 ? Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, cc / 0.16)) ** 2)) : foil;
  const head = 1 - smooth(0.12, 0.26, s);
  return (body + wing) * (foil + (blunt - foil) * head) * (1 - 0.35 * cc);
}
/** The manta's left eye: on the side of its head, at the wing's leading edge just outside the cephalic fin. */
export const MANTA_EYE = { x: 0.098, y: 0.004, z: edges(0.098)[0] - 0.004, r: 0.0072 };

const mapUV = (x: number, z: number, top: boolean): [number, number] => [clamp(x + 0.5, 0.002, 0.998), (top ? 0 : 0.5) + clamp((0.36 - z) / 0.96, 0.002, 0.998) * 0.5];

/** the eye's own texel of the picture, in a corner the disc does not reach */
const EYE_UV: [number, number] = [0.006, 0.006];
/** Turn the triangles from `first` on to face outward from the middle of their own vertices, then give them smooth normals. */
function outward(b: Builder, first: number): void {
  const c = [0, 0, 0];
  let n = 0;
  for (let i = first; i < b.idx.length; i++) {
    for (let k = 0; k < 3; k++) c[k] = c[k]! + b.pos[b.idx[i]! * 3 + k]!;
    n++;
  }
  for (let k = 0; k < 3; k++) c[k] = c[k]! / Math.max(1, n);
  for (let i = first; i < b.idx.length; i += 3) {
    const p = [0, 1, 2].map((q) => [0, 1, 2].map((k) => b.pos[b.idx[i + q]! * 3 + k]!));
    const u = [0, 1, 2].map((k) => p[1]![k]! - p[0]![k]!), v = [0, 1, 2].map((k) => p[2]![k]! - p[0]![k]!);
    const nx = u[1]! * v[2]! - u[2]! * v[1]!, ny = u[2]! * v[0]! - u[0]! * v[2]!, nz = u[0]! * v[1]! - u[1]! * v[0]!;
    if (nx * (p[0]![0]! - c[0]!) + ny * (p[0]![1]! - c[1]!) + nz * (p[0]![2]! - c[2]!) < 0) {
      const t = b.idx[i + 1]!;
      b.idx[i + 1] = b.idx[i + 2]!;
      b.idx[i + 2] = t;
    }
  }
  b.normals(first);
}

export function mantaGeometry(level: 0 | 1 | 2): THREE.BufferGeometry {
  const b = new Builder();
  const ns = [30, 14, 6][level]!;
  const nc = [18, 9, 4][level]!;
  // ---- the disc: for each side, a grid over the planform, top and bottom meeting at the edges
  for (const side of [1, -1]) {
    const first = b.idx.length;
    const start = b.count;
    const row = 2 * nc;
    for (let i = 0; i <= ns; i++) {
      const s = (i / ns) ** 0.9;
      const x = s * 0.5;
      const [lead, trail] = edges(x);
      for (let k = 0; k < row; k++) {
        // round the section: c runs 0..1 on the top from leading to trailing edge, then back underneath
        const top = k < nc;
        const c = top ? k / nc : 1 - (k - nc) / nc;
        const cc = 0.5 - 0.5 * Math.cos(Math.PI * c);
        const t = thick(x, cc);
        const y = top ? t * 0.62 : -t * 0.38;
        // (the mouth: the very front of the head is drawn in between the lips, a slot a little open)
        const slot = k === 0 ? 0.014 * (1 - smooth(HEAD * 0.8, HEAD, x)) : 0;
        const z = lead + (trail - lead) * cc - slot;
        b.vert([x * side, y, z], mapUV(x * side, z, top), BODY, s, side);
      }
    }
    for (let i = 0; i < ns; i++)
      for (let k = 0; k < row; k++) {
        const k1 = (k + 1) % row;
        const a0 = start + i * row + k, a1 = start + i * row + k1, c0 = start + (i + 1) * row + k, c1 = start + (i + 1) * row + k1;
        if (side > 0) { b.tri(a0, a1, c0); b.tri(a1, c1, c0); } else { b.tri(a0, c0, a1); b.tri(a1, c0, c1); }
      }
    // close the tip
    const tip = b.vert([0.5 * side, 0, edges(0.5)[0]], mapUV(0.5 * side, edges(0.5)[0], true), BODY, 1, side);
    for (let k = 0; k < row; k++) {
      const a0 = start + ns * row + k, a1 = start + ns * row + ((k + 1) % row);
      if (side > 0) b.tri(a0, a1, tip); else b.tri(a1, a0, tip);
    }
    b.normals(first);
  }
  // ---- the cephalic fins: rolled, each a horn standing forward from a corner of the head
  for (const side of [1, -1]) {
    const first = b.idx.length;
    const nl = [12, 5, 2][level]!;
    const nw = [12, 6, 4][level]!;
    const root: [number, number, number] = [side * (HEAD + 0.004), -0.004, 0.2];
    const rows: number[] = [];
    for (let i = 0; i <= nl; i++) {
      const v = i / nl;
      rows.push(b.count);
      // (it begins inside the head, leans in a little toward the mouth and down, and tapers to a blunt tip; rolled,
      // it is taller than it is wide)
      const cx = side * (HEAD + 0.004 - 0.016 * v * v);
      const cy = -0.004 - 0.014 * v;
      const cz = 0.165 + 0.16 * v;
      const rx = 0.013 * (1 - 0.55 * v);
      const ry = 0.026 * (1 - 0.6 * v);
      for (let k = 0; k < nw; k++) {
        const a = (k / nw) * Math.PI * 2;
        // the roll shows as one turn of a shallow groove along the horn
        const groove = 1 - 0.1 * Math.max(0, Math.cos(a - v * 4 - 0.6 * side)) ** 6;
        const x = cx + Math.cos(a) * rx * groove, y = cy + Math.sin(a) * ry * groove;
        b.vert([x, y, cz], mapUV(side * 0.02, 0.19, Math.sin(a) > -0.45 || Math.cos(a) * side > 0.2), LOBE, v, side, root, [0, 1, 0]);
      }
    }
    for (let i = 0; i < nl; i++)
      for (let k = 0; k < nw; k++) {
        const k1 = (k + 1) % nw;
        const a0 = rows[i]! + k, a1 = rows[i]! + k1, c0 = rows[i + 1]! + k, c1 = rows[i + 1]! + k1;
        b.tri(a0, c0, a1);
        b.tri(a1, c0, c1);
      }
    const tip = b.vert([side * (HEAD - 0.012), -0.018, 0.33], mapUV(side * 0.02, 0.19, true), LOBE, 1, side, root, [0, 1, 0]);
    for (let k = 0; k < nw; k++) b.tri(rows[nl]! + k, tip, rows[nl]! + ((k + 1) % nw));
    outward(b, first);
  }
  // ---- the eyes: a dark ball at each side of the head
  if (level < 2)
    for (const side of [1, -1]) {
      const first = b.idx.length;
      const E = MANTA_EYE;
      // it looks out to the side and a little ahead
      const look = new THREE.Vector3(side * 0.85, 0.1, 0.5).normalize();
      const u = new THREE.Vector3(0, 1, 0).cross(look).normalize();
      const w = new THREE.Vector3().crossVectors(look, u);
      const centre = new THREE.Vector3(side * E.x, E.y, E.z).addScaledVector(look, -E.r * 0.72);
      const nr = [6, 3][level]!, ne = [14, 7][level]!;
      const at = (th: number, ph: number): number => {
        const d = look.clone().multiplyScalar(Math.cos(th)).addScaledVector(u, Math.sin(th) * Math.cos(ph)).addScaledVector(w, Math.sin(th) * Math.sin(ph));
        const k = b.vert([centre.x + d.x * E.r, centre.y + d.y * E.r, centre.z + d.z * E.r], EYE_UV, EYE, 0, side);
        b.nor[k * 3] = d.x;
        b.nor[k * 3 + 1] = d.y;
        b.nor[k * 3 + 2] = d.z;
        return k;
      };
      const pole = at(0, 0);
      const rings: number[] = [];
      for (let i = 1; i <= nr; i++) {
        rings.push(b.count);
        for (let k = 0; k < ne; k++) at((i / nr) * 1.75, (k / ne) * Math.PI * 2);
      }
      for (let k = 0; k < ne; k++) b.tri(pole, rings[0]! + k, rings[0]! + ((k + 1) % ne));
      for (let i = 0; i < nr - 1; i++)
        for (let k = 0; k < ne; k++) {
          const k1 = (k + 1) % ne;
          b.tri(rings[i]! + k, rings[i + 1]! + k, rings[i]! + k1);
          b.tri(rings[i]! + k1, rings[i + 1]! + k, rings[i + 1]! + k1);
        }
      void first;
    }
  // ---- the dorsal fin: small, at the base of the tail, swept back
  if (level < 2) {
    const first = b.idx.length;
    const n = 10;
    const start = b.count;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      b.vert([Math.sin(a) * 0.007, 0.012, -0.228 + Math.cos(a) * 0.03], mapUV(0, -0.23, true), BODY, 0, 0);
    }
    const apex = b.vert([0, 0.046, -0.262], mapUV(0, -0.23, true), BODY, 0, 0);
    for (let k = 0; k < n; k++) b.tri(start + k, apex, start + ((k + 1) % n));
    outward(b, first);
  }
  // ---- the tail: a thin whip
  {
    const first = b.idx.length;
    const start = b.count;
    const n = [10, 5, 2][level]!;
    const m = [6, 4, 3][level]!;
    for (let i = 0; i <= n; i++) {
      const v = i / n;
      const r = 0.012 * (1 - v * 0.85);
      const z = -0.24 - v * 0.34;
      for (let k = 0; k < m; k++) {
        const a = (k / m) * Math.PI * 2;
        b.vert([Math.cos(a) * r, Math.sin(a) * r * 0.8 + 0.006, z], mapUV(0, -0.27, true), TAIL, v, 0);
      }
    }
    for (let i = 0; i < n; i++)
      for (let k = 0; k < m; k++) {
        const k1 = (k + 1) % m;
        const a0 = start + i * m + k, a1 = start + i * m + k1, c0 = start + (i + 1) * m + k, c1 = start + (i + 1) * m + k1;
        b.tri(a0, c0, a1);
        b.tri(a1, c0, c1);
      }
    b.normals(first);
  }
  return b.geometry();
}

export function mantaSkin(seed: number): THREE.Texture {
  const N = 1024;
  const d = new Uint8Array(N * N * 4);
  const mott = fbm(seed + 17);
  const spots = noise2(seed + 23);
  for (let py = 0; py < N; py++)
    for (let px = 0; px < N; px++) {
      const top = py < N / 2;
      const x = (px + 0.5) / N - 0.5;
      const z = 0.36 - (((py % (N / 2)) + 0.5) / (N / 2)) * 0.96;
      const ax = Math.abs(x);
      let c: [number, number, number];
      const m = mott(x * 18, z * 18, 3);
      if (px < 14 && py < 14) {
        // the eye's own corner: near black, a little brown
        c = [0.02, 0.018, 0.016];
      } else if (top) {
        c = mixc([0.05, 0.055, 0.065], [0.1, 0.11, 0.12], m);
        // the shoulder patches: pale, starting behind the head and running out and back toward the wing, their
        // front edges angled back from the midline (a "Y" between them)
        const along = (ax - 0.06) / 0.28;
        const frontEdge = 0.17 - 0.05 * clamp(along, 0, 1) - 0.18 * Math.max(0, ax - 0.06);
        const backEdge = 0.02 - 0.18 * clamp(along, 0, 1);
        // (grey-white rather than white, their edges soft and broken by the mottling, fading toward the wing)
        const inPatch = smooth(0.06, 0.11, ax) * smooth(-0.01, 0.04, frontEdge - z) * smooth(-0.05, 0.03, z - backEdge) * (1 - smooth(0.2, 0.34, ax));
        const broken = smooth(0.25, 0.6, mott(x * 40 + 7, z * 40, 2));
        c = mixc(c, mixc([0.5, 0.52, 0.55], [0.36, 0.38, 0.41], m), inPatch * (0.55 + 0.25 * broken));
        // a paler wash at the trailing edge of the wing, as the black thins
        c = mixc(c, [0.2, 0.22, 0.24], smooth(0.25, 0.45, ax) * 0.25);
        // the mouth's dark rim and the white inside, at the very front
        if (z > 0.2 && ax < 0.07) c = mixc(c, [0.03, 0.03, 0.035], 0.6);
      } else {
        c = mixc([0.92, 0.93, 0.92], [0.85, 0.86, 0.86], m);
        // the grey border along the hind margin of each wing and at the tips
        const [lead, trail] = edges(ax);
        const fromTrail = (z - trail) / Math.max(0.01, lead - trail);
        c = mixc(c, [0.32, 0.34, 0.38], (1 - smooth(0.0, 0.22, fromTrail)) * smooth(0.12, 0.3, ax) + smooth(0.4, 0.48, ax) * 0.8);
        // five pairs of gill slits, curving, on the front of the belly
        // (each a thin line with soft edges and soft ends, bowed a little: a hard-edged bar a few texels wide
        // reads from the side as a row of marks cut into the animal)
        for (let k = 0; k < 5; k++) {
          const gz = 0.13 - k * 0.032;
          const gx = 0.06 + k * 0.004;
          const len = 0.05 - k * 0.004;
          const s01 = (ax - gx) / len;
          const dl = Math.abs(z - gz - (ax - gx) * 0.25 + 0.006 * Math.sin(Math.PI * clamp(s01, 0, 1)));
          const line = (1 - smooth(0.0012, 0.0034, dl)) * smooth(-0.04, 0.1, s01) * (1 - smooth(0.9, 1.04, s01));
          c = mixc(c, [0.4, 0.41, 0.44], line * 0.75);
        }
        // the reef manta's dark spots between the gill slits and down the belly, each animal its own: round,
        // soft-edged, of several sizes, one or none to a cell of a loose grid
        const cell = 0.03;
        const gi = Math.floor(x / cell), gj = Math.floor(z / cell);
        let spot = 0;
        for (let i = gi - 1; i <= gi + 1; i++)
          for (let j = gj - 1; j <= gj + 1; j++) {
            const hk = hash1(i * 37.1 + j * 91.7 + seed * 0.013);
            if (hk < 0.62) continue;
            const sx = (i + 0.2 + 0.6 * hash1(hk * 71.3)) * cell, sz = (j + 0.2 + 0.6 * hash1(hk * 113.9)) * cell;
            const r = 0.0035 + 0.006 * hash1(hk * 29.7);
            // (a little out of round, each its own way)
            const wob = 1 + 0.25 * (spots(x * 90 + hk * 40, z * 90) - 0.5);
            spot = Math.max(spot, 1 - smooth(r * 0.55 * wob, r * wob, Math.hypot(x - sx, z - sz)));
          }
        const belly = (1 - smooth(0.085, 0.125, ax)) * smooth(-0.24, -0.18, z) * (1 - smooth(0.1, 0.15, z));
        c = mixc(c, [0.2, 0.2, 0.23], spot * belly * 0.85);
        // the pale mouth
        if (z > 0.2 && ax < 0.075) c = mixc(c, [0.95, 0.95, 0.94], 0.7);
      }
      const i = (py * N + px) * 4;
      d[i] = c[0] * 255;
      d[i + 1] = c[1] * 255;
      d[i + 2] = c[2] * 255;
      d[i + 3] = 255;
    }
  return pictureTexture(d, N, 8);
}

export function mantaMaterial(tex: THREE.Texture): THREE.MeshStandardNodeMaterial {
  const mat = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  const { ip, iq, ia } = inst();
  const fin = attribute("fin", "vec4") as unknown as V4;
  mat.positionNode = Fn(() => {
    const part = fin.x;
    const p = vec3(positionGeometry).toVar();
    const n = vec3(normalGeometry).toVar();
    const ph = ia.x;
    const A = ia.y;
    const ax = abs(p.x);
    const s = ax.div(0.5).min(1);
    const isWing = step(part, 0.5);
    // the beat: the wing rises and falls about the body, a wave running back over it from the leading edge
    const k = float(4.2);
    const lag = float(0.24).sub(p.z).mul(k);
    const beat = sin(ph.sub(lag));
    const reach = pow(s, float(1.5));
    // at the top of the stroke the tips curl up
    const curl = max(beat, 0).mul(pow(max(s.sub(0.6), 0).div(0.4), float(2))).mul(0.07);
    const dy = isWing.mul(A.mul(0.2).mul(reach).mul(beat).add(curl.mul(A)));
    // derivatives for the normals: across the span and along the chord
    const dReach = pow(s, float(0.5)).mul(1.5).div(0.5).mul(sign(p.x));
    const dydx = isWing.mul(A.mul(0.2).mul(dReach).mul(beat));
    const dydz = isWing.mul(A.mul(0.2).mul(reach).mul(cos(ph.sub(lag))).mul(k));
    // the wing shortens a little as it bends, so its tip swings in toward the body
    const pull = dy.mul(dy).mul(0.8).div(max(ax, 0.05)).mul(sign(p.x));
    // the lobes curl and uncurl slowly; the tail streams behind and sways
    const isLobe = step(0.5, part).mul(step(part, 1.5));
    const isTail = step(1.5, part).mul(step(part, 2.5));
    const lobeY = isLobe.mul(fin.y).mul(sin(ph.mul(0.5).add(1)).mul(0.01));
    const tailX = isTail.mul(fin.y.mul(fin.y)).mul(sin(ph.add(fin.y.mul(3))).mul(0.03));
    const pl = vec3(p.x.sub(pull).add(tailX), p.y.add(dy).add(lobeY), p.z);
    const nl = normalize(vec3(n.x.sub(dydx.mul(n.y)), n.y, n.z.sub(dydz.mul(n.y))));
    normalLocal.assign(rotateQ(iq, nl));
    return rotateQ(iq, pl.mul(ip.w)).add(ip.xyz);
  })();
  const t = texture(tex);
  mat.colorNode = vec4(t.rgb, float(1));
  // the skin is smooth and a little glossy when wet; the eye is a wet ball
  mat.roughnessNode = mix(float(0.6), float(0.08), step(2.5, attribute("fin", "vec4").x));
  mat.metalnessNode = float(0);
  void cos;
  return mat;
}
