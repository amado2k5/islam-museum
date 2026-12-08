// The green turtle, Chelonia mydas: its shell, its head and its flippers, and the stroke it flies with.
//
// Units are the straight carapace length (SCL = 1; an adult is about a metre). The carapace is a low oval dome,
// a little pointed behind, with a sharp margin; the plastron is flatter and set in from the margin. The head is
// rounded with a short horny beak (the green turtle's head is small for its body). The fore-flippers are long
// curved blades, the rear flippers rounded paddles. The skin is painted with the turtle's plates: on the carapace
// five vertebral, four pairs of costal and the marginal scutes, each streaked out from its own growth centre in
// olive, brown and amber; on the head and flippers polygonal scales with pale edges.
//
// The fore-flippers beat in the turtle's "underwater flight": down and back, then up and forward, the blade
// feathered on the way up so it slips through the water; the tip traces a loop. The rear flippers trim and steer.
import * as THREE from "three/webgpu";
import { Fn, attribute, cos, float, mix, normalLocal, normalGeometry, positionGeometry, sin, step, texture, vec3, vec4 } from "three/tsl";
import type { V3, V4 } from "../tsl";
import { Builder } from "./fish";
import { inst, rotateAxis, rotateQ } from "./shader";
import { mixc, shade } from "./skin";
import { clamp, fbm, noise2, smooth } from "./util";

/** part codes */
const SHELL = 0, HEAD = 1, FORE = 2, REAR = 3;

/** the carapace outline: distance from the centre in the direction u (0 ahead, π/2 to the left) */
function rim(u: number): number {
  const a = 0.5, b = 0.405;
  const c = Math.cos(u), s = Math.sin(u);
  let r = 1 / Math.sqrt((c / a) ** 2 + (s / b) ** 2);
  // a little pointed behind, a little straight across the front where the head comes out
  r *= 1 - 0.1 * Math.max(0, -c) ** 3;
  r *= 1 - 0.04 * Math.max(0, c) ** 6;
  return r;
}
const CZ = 0.0;
const HC = 0.155;
const HP = 0.05;

// atlas tiles: carapace (top left), plastron (top right), head (bottom left), flippers (bottom right)
const tileUV = (tile: number, u: number, v: number): [number, number] => [((tile % 2) + clamp(u, 0.01, 0.99)) * 0.5, (Math.floor(tile / 2) + clamp(v, 0.01, 0.99)) * 0.5];
const shellUV = (x: number, z: number, top: boolean): [number, number] => tileUV(top ? 0 : 1, x / 0.9 + 0.5, 0.5 - (z - CZ) / 1.1);

export function turtleGeometry(level: 0 | 1 | 2): THREE.BufferGeometry {
  const b = new Builder();
  const around = [64, 28, 10][level]!;
  const rings = [16, 7, 3][level]!;
  // ---- the shell: rings from the plastron's centre out to the margin and over the carapace to its crown
  let first = b.idx.length;
  const ringList: { rho: number; top: boolean; y: (rho: number, u: number) => number; scale: number }[] = [];
  for (let i = 1; i <= rings; i++) {
    const rho = i / rings;
    ringList.push({ rho, top: false, scale: 0.86, y: (r) => -0.03 - HP * Math.sqrt(Math.max(0, 1 - r * r)) });
  }
  ringList.push({ rho: 1, top: false, scale: 0.985, y: () => -0.018 });
  for (let i = rings; i >= 1; i--) {
    const rho = i / rings;
    // the carapace rises fast from its margin and is broad on top, with a low keel along the middle
    ringList.push({ rho, top: true, scale: 1, y: (r, u) => HC * Math.pow(Math.max(0, 1 - r ** 1.8), 0.72) * (1 + 0.06 * Math.cos(u) * r) + 0.01 * (1 - r) * Math.cos(u * 2) ** 8 });
  }
  const pc = b.vert([0, -0.03 - HP, CZ], shellUV(0, CZ, false), SHELL);
  const starts: number[] = [];
  for (const rg of ringList) {
    starts.push(b.count);
    for (let j = 0; j < around; j++) {
      const u = (j / around) * Math.PI * 2;
      const R = rim(u) * rg.rho * rg.scale;
      const x = Math.sin(u) * R;
      const z = Math.cos(u) * R + CZ;
      const y = rg.y(rg.rho, u);
      b.vert([x, y, z], shellUV(x, z, rg.top), SHELL);
    }
  }
  const crown = b.vert([0, HC + 0.012, CZ], shellUV(0, CZ, true), SHELL);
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

  // ---- the head: a rounded ellipsoid narrowing to the beak, its back inside the shell
  {
    first = b.idx.length;
    const nu = [28, 12, 6][level]!;
    const nv = [16, 8, 4][level]!;
    const cz = 0.58, rz = 0.17, rx = 0.072, ry = 0.066;
    const pivot = [0, 0, 0.44];
    const at = (i: number, j: number): number[] => {
      const th = (i / nv) * Math.PI; // 0 at the beak, π at the back
      const ph = (j / nu) * Math.PI * 2;
      const front = Math.max(0, Math.cos(th));
      const taper = 1 - 0.38 * front ** 1.6;
      let x = Math.sin(th) * Math.cos(ph) * rx * taper;
      let y = Math.sin(th) * Math.sin(ph) * ry * taper;
      const z = cz + Math.cos(th) * rz;
      // the beak: the snout a little lower, the crown a little domed
      y += -0.012 * front ** 2 + 0.008 * Math.max(0, Math.sin(ph)) * (1 - front);
      x *= 1 + 0.08 * Math.max(0, -Math.sin(ph));
      return [x, y + 0.005, z];
    };
    const tip = b.vert(at(0, 0), tileUV(2, 1, 0.5), HEAD, 0, 0, pivot, [1, 0, 0]);
    const rowS: number[] = [];
    for (let i = 1; i <= nv; i++) {
      rowS.push(b.count);
      for (let j = 0; j < nu; j++) {
        const p = at(i, j);
        b.vert(p, tileUV(2, (p[2]! - 0.41) / 0.34, 0.5 - p[1]! / 0.16), HEAD, 0, 0, pivot, [1, 0, 0]);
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

  // ---- the flippers: blades with an airfoil section, thick at the leading edge
  const flipper = (part: number, side: number, root: number[], span: THREE.Vector3, len: number, chord0: number, chord1: number, sweepBack: number, thick: number) => {
    first = b.idx.length;
    const ns = [16, 7, 3][level]!;
    const nc = [12, 6, 4][level]!;
    const up = new THREE.Vector3(0, 1, 0);
    const across = new THREE.Vector3().crossVectors(up, span).normalize(); // toward the leading edge (forward)
    if (across.z < 0) across.negate();
    const normal = new THREE.Vector3().crossVectors(span, across).normalize();
    if (normal.y < 0) normal.negate();
    const start = b.count;
    for (let i = 0; i <= ns; i++) {
      const s = i / ns;
      const chord = chord0 * (1 - s ** 1.5) + chord1 * s ** 1.5 + 0.07 * Math.sin(Math.PI * s) * (1 - s);
      const c = new THREE.Vector3(...(root as [number, number, number])).addScaledVector(span, len * s);
      // the blade curves back toward its tip
      c.z -= sweepBack * s * s;
      const th = thick * (1 - 0.75 * s);
      for (let k = 0; k < nc; k++) {
        const a = (k / nc) * Math.PI * 2;
        // an ellipse with its fullest part forward (the leading edge)
        const ca = Math.cos(a);
        const lead = ca > 0 ? ca : ca * 1.0;
        const off = across.clone().multiplyScalar(lead * chord * 0.5 + chord * 0.08).addScaledVector(normal, Math.sin(a) * th * (ca > 0 ? 1 : 0.6 + 0.4 * (1 + ca)));
        const p = c.clone().add(off);
        b.vert([p.x, p.y, p.z], tileUV(3, s, 0.5 + ca * 0.48 * (Math.sin(a) > 0 ? 1 : -1) * 0.5 + (Math.sin(a) > 0 ? 0 : 0.0)), part, s, side, root, [span.x, span.y, span.z]);
      }
    }
    for (let i = 0; i < ns; i++)
      for (let k = 0; k < nc; k++) {
        const k1 = (k + 1) % nc;
        const a0 = start + i * nc + k, a1 = start + i * nc + k1, c0 = start + (i + 1) * nc + k, c1 = start + (i + 1) * nc + k1;
        if (side > 0) { b.tri(a0, c0, a1); b.tri(a1, c0, c1); } else { b.tri(a0, a1, c0); b.tri(a1, c1, c0); }
      }
    // close the tip
    const tipC = b.vert(b.pos.slice((start + ns * nc) * 3, (start + ns * nc) * 3 + 3), tileUV(3, 1, 0.5), part, 1, side, root, [span.x, span.y, span.z]);
    for (let k = 0; k < nc; k++) {
      const a0 = start + ns * nc + k, a1 = start + ns * nc + ((k + 1) % nc);
      if (side > 0) b.tri(a0, a1, tipC); else b.tri(a1, a0, tipC);
    }
    b.normals(first);
  };
  for (const side of [1, -1]) {
    const fore = new THREE.Vector3(side * Math.cos(0.62) * Math.cos(0.12), -Math.sin(0.12), -Math.sin(0.62) * 0.9).normalize();
    flipper(FORE, side, [side * 0.2, -0.015, 0.3], fore, 0.62, 0.2, 0.045, 0.14, 0.034);
    const rear = new THREE.Vector3(side * 0.55, -0.12, -0.83).normalize();
    flipper(REAR, side, [side * 0.15, -0.03, -0.36], rear, 0.25, 0.15, 0.1, 0.0, 0.02);
  }
  // the tail: a short blunt cone under the back of the shell
  return b.geometry();
}

/** The painted skin of the turtle. */
export function turtleSkin(seed: number): THREE.Texture {
  const N = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = N;
  canvas.height = N;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(N, N);
  const d = img.data;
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
      if (tile === 0 || tile === 1) {
        // shell coordinates
        const x = (u - 0.5) * 0.9;
        const z = (0.5 - v) * 1.1 + CZ;
        const ang = Math.atan2(x, z - CZ);
        const rr = Math.hypot(x, z - CZ) / rim(ang);
        const xn = x / (rim(Math.PI / 2) * Math.sqrt(Math.max(0.05, 1 - ((z - CZ) / 0.5) ** 2)));
        const zn = (z - CZ) / 0.5;
        if (tile === 0) {
          // which scute, and how far from its seams
          let seam = 1;
          let cx = 0, cz = 0;
          if (rr > 0.86) {
            // marginals: eleven or twelve along each side
            const k = ((ang + Math.PI) / (2 * Math.PI)) * 25;
            const f = Math.abs(k - Math.round(k));
            seam = Math.min(f * 0.06 * 4, (rr - 0.86) * 0.5);
            const ka = (Math.round(k - 0.5) + 0.5) / 25 * 2 * Math.PI - Math.PI;
            cx = Math.sin(ka) * 0.95; cz = Math.cos(ka) * 0.95;
          } else if (Math.abs(xn) < 0.3 + 0.06 * Math.cos(zn * 9)) {
            // vertebrals: five down the middle
            const bounds = [-0.7, -0.33, 0.04, 0.4, 0.78];
            let k = 0;
            while (k < bounds.length && zn > bounds[k]!) k++;
            const lo = bounds[k - 1] ?? -1, hi = bounds[k] ?? 1;
            seam = Math.min(Math.abs(zn - lo), Math.abs(zn - hi), (0.3 + 0.06 * Math.cos(zn * 9) - Math.abs(xn))) * 0.5;
            cx = 0; cz = (lo + hi) / 2;
          } else {
            // costals: four on each side
            const bounds = [-0.52, -0.12, 0.25, 0.62];
            let k = 0;
            while (k < bounds.length && zn > bounds[k]! + xn * 0.1) k++;
            const lo = (bounds[k - 1] ?? -1) + xn * 0.1, hi = (bounds[k] ?? 1) + xn * 0.1;
            seam = Math.min(Math.abs(zn - lo), Math.abs(zn - hi), Math.abs(Math.abs(xn) - (0.3 + 0.06 * Math.cos(zn * 9))), (0.86 - rr)) * 0.5;
            cx = Math.sign(xn) * 0.6; cz = (lo + hi) / 2;
          }
          // the starburst of a green turtle's scute: streaks out from its centre, olive, brown and amber
          const warp = mottle(x * 9 + 3, z * 9 - 2, 3) - 0.5;
          const sa = Math.atan2(xn - cx, zn - cz) + warp * 1.6;
          const dist = Math.hypot(xn - cx, zn - cz);
          const ray = streak(sa * 5 + cx * 13 + cz * 7, dist * 2.5 + cz * 5);
          const fine = streak(sa * 17 + 4, dist * 9);
          const m = mottle(x * 14, z * 14, 3);
          const own = streak(cx * 31 + 7, cz * 29 - 3);
          c = mixc([0.24, 0.21, 0.12], [0.58, 0.45, 0.22], smooth(0.3, 0.8, ray * 0.7 + fine * 0.3));
          c = mixc(c, [0.13, 0.11, 0.07], smooth(0.5, 0.85, m) * 0.7);
          c = mixc(c, own > 0.5 ? [0.36, 0.38, 0.22] : [0.45, 0.33, 0.18], 0.3);
          // the seams: a fine pale line with a dark edge
          c = mixc(c, [0.55, 0.5, 0.36], (1 - smooth(0.0, 0.005, seam)) * 0.5);
          c = mixc(c, [0.12, 0.1, 0.07], (1 - smooth(0.006, 0.014, seam)) * smooth(0.0, 0.006, seam) * 0.5);
          if (rr > 1.01) c = [0.4, 0.35, 0.25];
        } else {
          // the plastron: pale cream, the seams of its plates faint
          c = [0.76, 0.7, 0.5];
          const seamX = 1 - smooth(0.004, 0.012, Math.abs(x));
          const seamZ = Math.max(...[-0.25, 0.0, 0.2, 0.38].map((b) => 1 - smooth(0.004, 0.012, Math.abs(z - CZ - b))));
          c = shade(c, 1 - 0.18 * Math.max(seamX, seamZ));
          c = mixc(c, [0.7, 0.62, 0.42], mottle(x * 8, z * 8) * 0.3);
        }
      } else {
        // skin: polygonal scales, dark brown-olive with pale edges, larger on the head and the leading edge
        const scale = tile === 2 ? 11 : 20;
        const [edge, id] = voronoi(u * scale, v * scale * (tile === 3 ? 0.6 : 1));
        const base: [number, number, number] = mixc([0.27, 0.24, 0.16], [0.4, 0.34, 0.2], id);
        c = mixc([0.7, 0.66, 0.5], base, smooth(0.02, 0.09, edge));
        if (tile === 2) {
          // the eye, the beak and the mouth line on the head's side view
          const z = 0.41 + u * 0.34;
          const y = (0.5 - v) * 0.16;
          const de = Math.hypot(z - 0.662, y - 0.022);
          if (de < 0.016) c = de < 0.009 ? [0.03, 0.03, 0.03] : de < 0.014 ? [0.42, 0.3, 0.14] : [0.12, 0.1, 0.07];
          const beak = smooth(0.705, 0.725, z);
          c = mixc(c, [0.55, 0.48, 0.32], beak * 0.8);
          if (Math.abs(y + 0.018 + (z - 0.66) * 0.25) < 0.0025 && z > 0.62) c = shade(c, 0.4);
          // the throat and underside paler
          c = mixc(c, [0.85, 0.8, 0.62], smooth(-0.02, -0.06, y) * 0.6);
        } else {
          // the flipper: paler on its trailing margin and its underside
          c = mixc(c, [0.8, 0.75, 0.6], smooth(0.75, 0.95, v) * 0.5);
        }
      }
      const i = (py * N + px) * 4;
      d[i] = clamp(c[0], 0, 1) * 255;
      d[i + 1] = clamp(c[1], 0, 1) * 255;
      d[i + 2] = clamp(c[2], 0, 1) * 255;
      d[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function turtleMaterial(tex: THREE.Texture): THREE.MeshStandardNodeMaterial {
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
  const t = texture(tex);
  mat.colorNode = vec4(t.rgb, float(1));
  const shellPart = step(attribute("fin", "vec4").x, 0.5);
  mat.roughnessNode = mix(float(0.66), float(0.72), shellPart);
  mat.metalnessNode = float(0);
  return mat;
}
