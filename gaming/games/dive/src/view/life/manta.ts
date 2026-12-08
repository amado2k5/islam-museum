// The reef manta, Mobula alfredi: a flat disc of two great wings, the head between two cephalic lobes, a wide
// mouth at the very front, five pairs of gill slits underneath, a short whip of a tail.
//
// Units are the disc width (wingtip to wingtip = 1; a reef manta is three to four metres). Above it is black, with
// two pale shoulder patches whose front edges run back from the head toward the wings (in the reef manta they
// make a "Y" rather than a "T"); below it is white, the trailing edges of the wings bordered grey, a scatter of dark
// spots on the belly between the gill slits, the mouth pale.
//
// It flies: a wave runs back across each wing from its leading edge to its trailing edge while the wing beats,
// slow and deep, and at the top of the stroke the tips curl up.
import * as THREE from "three/webgpu";
import { Fn, attribute, cos, float, max, mix, normalLocal, normalGeometry, normalize, positionGeometry, sin, step, texture, vec3, vec4, abs, pow, sign } from "three/tsl";
import type { V4 } from "../tsl";
import { Builder } from "./fish";
import { inst, rotateQ } from "./shader";
import { mixc } from "./skin";
import { clamp, fbm, noise2, smooth } from "./util";

const BODY = 0, LOBE = 1, TAIL = 2;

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
  const body = 0.075 * Math.exp(-((s / 0.22) ** 2));
  const wing = 0.022 * (1 - s) ** 1.3 + 0.002;
  const chord = Math.sin(Math.PI * clamp(c, 0, 1)) ** 0.6 * (1 - 0.35 * c);
  return (body + wing) * chord;
}

const mapUV = (x: number, z: number, top: boolean): [number, number] => [clamp(x + 0.5, 0.002, 0.998), (top ? 0 : 0.5) + clamp((0.36 - z) / 0.96, 0.002, 0.998) * 0.5];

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
        const z = lead + (trail - lead) * cc;
        const t = thick(x, cc);
        const y = top ? t * 0.62 : -t * 0.38;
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
  // ---- the cephalic lobes: flaps standing forward from the sides of the head, a little rolled inward
  for (const side of [1, -1]) {
    const first = b.idx.length;
    const start = b.count;
    const nl = [8, 4, 2][level]!;
    const nw = [5, 3, 2][level]!;
    for (let i = 0; i <= nl; i++) {
      const v = i / nl;
      for (let k = 0; k <= nw; k++) {
        const w = k / nw;
        const roll = (w - 0.5) * 2;
        const x = side * (0.072 + 0.018 * roll * (1 - v * 0.3) - 0.012 * v);
        const y = -0.012 + 0.022 * (1 - roll * roll) * 0.5 + 0.024 * roll * 0 + 0.01 * w;
        const z = 0.215 + 0.13 * v * (1 - 0.15 * Math.abs(roll));
        b.vert([x, y - 0.006 * v + 0.02 * (w - 0.5) * (1 - v), z], mapUV(x, 0.2, true), LOBE, v, side, [side * 0.075, -0.005, 0.215], [0, 1, 0]);
      }
    }
    for (let i = 0; i < nl; i++)
      for (let k = 0; k < nw; k++) {
        const a = start + i * (nw + 1) + k;
        const c = a + nw + 1;
        b.tri(a, c, a + 1);
        b.tri(a + 1, c, c + 1);
      }
    b.normals(first);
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
  const canvas = document.createElement("canvas");
  canvas.width = N;
  canvas.height = N;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(N, N);
  const d = img.data;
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
      if (top) {
        c = mixc([0.05, 0.055, 0.065], [0.1, 0.11, 0.12], m);
        // the shoulder patches: pale, starting behind the head and running out and back toward the wing, their
        // front edges angled back from the midline (a "Y" between them)
        const along = (ax - 0.06) / 0.28;
        const frontEdge = 0.17 - 0.05 * clamp(along, 0, 1) - 0.18 * Math.max(0, ax - 0.06);
        const backEdge = 0.02 - 0.18 * clamp(along, 0, 1);
        const inPatch = smooth(0.06, 0.09, ax) * smooth(-0.004, 0.02, frontEdge - z) * smooth(-0.03, 0.02, z - backEdge) * (1 - smooth(0.26, 0.34, ax));
        c = mixc(c, mixc([0.78, 0.8, 0.82], [0.62, 0.65, 0.68], m), inPatch * 0.95);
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
        for (let k = 0; k < 5; k++) {
          const gz = 0.13 - k * 0.032;
          const gx = 0.06 + k * 0.004;
          const dl = Math.abs(z - gz - (ax - gx) * 0.25);
          if (ax > gx && ax < gx + 0.05 - k * 0.004 && dl < 0.004) c = mixc(c, [0.3, 0.3, 0.33], 0.8);
        }
        // the reef manta's dark spots between the gill slits and down the belly, each animal its own
        const sp = spots(x * 60, z * 60);
        if (ax < 0.12 && z < 0.14 && z > -0.22 && sp > 0.82) c = mixc(c, [0.15, 0.15, 0.18], smooth(0.82, 0.88, sp));
        // the pale mouth
        if (z > 0.2 && ax < 0.075) c = mixc(c, [0.95, 0.95, 0.94], 0.7);
      }
      const i = (py * N + px) * 4;
      d[i] = c[0] * 255;
      d[i + 1] = c[1] * 255;
      d[i + 2] = c[2] * 255;
      d[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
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
    const isTail = step(1.5, part);
    const lobeY = isLobe.mul(fin.y).mul(sin(ph.mul(0.5).add(1)).mul(0.01));
    const tailX = isTail.mul(fin.y.mul(fin.y)).mul(sin(ph.add(fin.y.mul(3))).mul(0.03));
    const pl = vec3(p.x.sub(pull).add(tailX), p.y.add(dy).add(lobeY), p.z);
    const nl = normalize(vec3(n.x.sub(dydx.mul(n.y)), n.y, n.z.sub(dydz.mul(n.y))));
    normalLocal.assign(rotateQ(iq, nl));
    return rotateQ(iq, pl.mul(ip.w)).add(ip.xyz);
  })();
  const t = texture(tex);
  mat.colorNode = vec4(t.rgb, float(1));
  mat.roughnessNode = float(0.45);
  mat.metalnessNode = float(0);
  void mix; void cos;
  return mat;
}
