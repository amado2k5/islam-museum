// The shapes of the reef's builders that no scan in the pack gives: the great domes, the tables, the whorls of
// plates, the sea fans and whips, the soft corals and the sponges. Each is grown here by the rule the animal grows
// by (a dome swells, a table spreads from a stalk, a plate curls from its edge, a fan branches in one plane), in
// three finenesses, from a seed: the same colony on every machine. A scan of the real thing replaces any of these
// when the pack has one.
//
// Every shape is made at the size of one metre (its radius or its height, as said at each) and carries position,
// normal and uv; what the uv means is said at each, because the materials read it.
import * as THREE from "three/webgpu";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { seeded } from "./rocks";

// ---- a small noise of its own (the shapes are made once, on the processor)
const hash = (x: number, y: number, z: number, s: number): number => {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(s | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const fade = (t: number) => t * t * (3 - 2 * t);
export function noise3(x: number, y: number, z: number, s = 0): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const w = fade(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  return l(
    l(l(hash(xi, yi, zi, s), hash(xi + 1, yi, zi, s), u), l(hash(xi, yi + 1, zi, s), hash(xi + 1, yi + 1, zi, s), u), v),
    l(l(hash(xi, yi, zi + 1, s), hash(xi + 1, yi, zi + 1, s), u), l(hash(xi, yi + 1, zi + 1, s), hash(xi + 1, yi + 1, zi + 1, s), u), v),
    w,
  );
}
export function fbm3(x: number, y: number, z: number, s: number, octaves: number): number {
  let sum = 0;
  let amp = 0.5;
  let total = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise3(x, y, z, s + o * 31);
    total += amp;
    amp *= 0.5;
    x *= 2.03;
    y *= 2.03;
    z *= 2.03;
  }
  return sum / total;
}

/** A surface given as a grid of points: rows of `nu + 1`, `nv + 1` rows. */
function grid(nu: number, nv: number, at: (u: number, v: number) => [number, number, number], uvOf: (u: number, v: number) => [number, number], wrapU = false): THREE.BufferGeometry {
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const v = j / nv;
      pos.push(...at(wrapU && i === nu ? 0 : u, v));
      uvs.push(...uvOf(u, v));
    }
  const w = nu + 1;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * w + i;
      idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  return g;
}
/** Join shapes and give the whole smooth normals. Seams that share a place are welded when `weld` is set. */
function finish(parts: THREE.BufferGeometry[], weld = false): THREE.BufferGeometry {
  const plain = parts.map((p) => {
    const g = p.index ? p.toNonIndexed() : p;
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "uv") g.deleteAttribute(name);
    return g;
  });
  let g = plain.length === 1 ? plain[0]! : mergeGeometries(plain, false)!;
  g = mergeVertices(g, weld ? 1e-4 : 1e-7);
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/**
 * A massive coral: a dome of lobes, wider than tall, tucked in underneath. Radius one metre.
 * uv: x is 1 on the crown of a lobe and 0 in the crease between two, y the height from 0 to 1.
 */
export function massive(detail: number, seed: number): THREE.BufferGeometry {
  const ico = new THREE.IcosahedronGeometry(1, detail);
  ico.deleteAttribute("normal");
  ico.deleteAttribute("uv");
  const g = mergeVertices(ico, 1e-5);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  const crease = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    // lobes at two sizes: the great swellings of an old colony and the knobs on them, with creases between
    const big = fbm3(x * 1.5 + 3.1, y * 1.5 - 1.7, z * 1.5 + 8.2, seed, 3);
    const knob = 1 - Math.abs(fbm3(x * 3.6 + 1.3, y * 3.6 + 5.2, z * 3.6 - 2.4, seed + 7, 3) - 0.5) * 2;
    const lobe = Math.pow(Math.max(0, knob), 0.7);
    const r = 1 + (big - 0.5) * 0.42 + (lobe - 0.55) * 0.24;
    let px = x * r;
    let py = y * r * 0.74;
    let pz = z * r;
    if (y < -0.15) {
      const under = (-0.15 - y) / 0.85;
      const tuck = 1 - 0.55 * under;
      px *= tuck;
      pz *= tuck;
      py = -0.15 * 0.74 - under * 0.3;
    }
    crease[i] = lobe;
    p.setXYZ(i, px, py, pz);
    uv[i * 2] = crease[i]!;
    uv[i * 2 + 1] = Math.max(0, Math.min(1, (py + 0.4) / 1.25));
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/**
 * A table coral: a plate spread from a stalk, its rim thin and uneven, its top a turf of small upright branches.
 * Radius one metre, the top near y = 0, the stalk going down to −0.45.
 * uv.y says which part: 0 the top, 1 the underside and stalk, 0.5 a branchlet (whose uv.x runs from foot to tip);
 * on the top and the underside uv.x runs from the middle (0) to the rim (1).
 */
export function table(rings: number, spokes: number, nubs: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 7919 + 13);
  const ph = [rnd() * 6.283, rnd() * 6.283, rnd() * 6.283, rnd() * 6.283];
  // (the fine scallops of the rim only where there are spokes enough to draw them: on a coarse shape they would
  // come out as the points of a star)
  const fineRim = spokes >= 40 ? 1 : 0;
  const outline = (a: number) => 1 + 0.11 * Math.sin(3 * a + ph[0]!) + 0.06 * Math.sin(5 * a + ph[1]!) + fineRim * (0.045 * Math.sin(9 * a + ph[2]!) + 0.03 * Math.sin(17 * a + ph[3]!));
  const topY = (u: number, a: number) => 0.05 * u * u * Math.sin(2 * a + ph[1]!) + 0.035 * u * Math.sin(4 * a + ph[2]!) - 0.03 * u * u;
  const top = grid(spokes, rings, (s, u) => {
    const a = s * 2 * Math.PI;
    const r = u * outline(a);
    return [Math.cos(a) * r, topY(u, a), Math.sin(a) * r];
  }, (_s, u) => [u, 0], true);
  // the underside: thick at the middle, a knife's edge at the rim, drawn down into a stalk
  const under = grid(spokes, rings, (s, u) => {
    const a = -s * 2 * Math.PI;
    const r = u * outline(a);
    const thick = 0.03 + 0.17 * Math.pow(1 - u, 1.4) + 0.3 * Math.pow(Math.max(0, 1 - u / 0.34), 2);
    const pinch = u < 0.3 ? 0.55 + 0.45 * (u / 0.3) : 1;
    return [Math.cos(a) * r * pinch, topY(u, a) - thick, Math.sin(a) * r * pinch];
  }, (_s, u) => [u, 1], true);
  const parts = [top, under];
  if (nubs > 0) {
    const cone = new THREE.ConeGeometry(1, 1, 5, 1, true);
    cone.translate(0, 0.5, 0);
    const cuv = cone.getAttribute("uv") as THREE.BufferAttribute;
    const cp = cone.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < cuv.count; i++) cuv.setXY(i, cp.getY(i), 0.5);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    for (let k = 0; k < nubs; k++) {
      const a = rnd() * 2 * Math.PI;
      const u = Math.sqrt(rnd()) * 0.97;
      const r = u * outline(a);
      const h = 0.04 + 0.05 * rnd();
      const w = 0.012 + 0.009 * rnd();
      e.set((rnd() - 0.5) * 0.7 + Math.sin(a) * u * 0.3, rnd() * 6.283, (rnd() - 0.5) * 0.7 - Math.cos(a) * u * 0.3);
      m.compose(new THREE.Vector3(Math.cos(a) * r, topY(u, a) - 0.004, Math.sin(a) * r), q.setFromEuler(e), new THREE.Vector3(w, h, w));
      parts.push(cone.clone().applyMatrix4(m));
    }
  }
  return finish(parts);
}

/**
 * A plating coral: thin plates curling up and outward from one foot, tier over tier, their rims ruffled.
 * About one metre across. uv.x runs from the foot of a plate (0) to its rim (1); uv.y across it.
 */
export function plates(count: number, nu: number, nv: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 104729 + 5);
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < count; k++) {
    const tier = k / Math.max(1, count - 1);
    const facing = k * 2.4 + rnd() * 0.8;
    const span = 1.5 + rnd() * 1.1;
    const reach = (0.5 + 0.45 * rnd()) * (1 - 0.35 * tier);
    const tilt = 0.12 + 0.3 * tier + 0.12 * rnd();
    const lift = 0.03 + 0.3 * tier;
    const p1 = rnd() * 6.283;
    const p2 = rnd() * 6.283;
    parts.push(
      grid(nu, nv, (u, v) => {
        const w = v * 2 - 1;
        const a = facing + (w * span) / 2;
        const r = reach * (0.1 + 0.9 * u) * (1 - 0.22 * w * w * u);
        const y = lift + Math.tan(tilt) * r * 0.55 * u + 0.05 * u * u * Math.sin(w * 6 + p1) + 0.028 * u * u * Math.sin(w * 13 + p2) - 0.05 * (1 - u);
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      }, (u, v) => [u, v]),
    );
  }
  return finish(parts);
}

/** A flat sheet for a sea fan, standing in the x-y plane, one metre tall, gently cupped. uv covers the picture. */
export function fanSheet(n: number): THREE.BufferGeometry {
  const g = grid(n, n, (u, v) => {
    const x = (u - 0.5) * 1.05;
    return [x, v, 0.1 * v * Math.sin(u * Math.PI) - 0.05 * v + 0.04 * Math.sin(v * 4.2) * (u - 0.5)];
  }, (u, v) => [u, v]);
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/**
 * The picture of a sea fan: a net of branches in one plane, each forking and forking again, drawn in white on
 * nothing. Red carries the branch (and, brighter, the polyps that stand along it); alpha is where the fan is.
 */
export function fanPicture(seed: number, size = 1024): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!;
  c.clearRect(0, 0, size, size);
  c.lineCap = "round";
  const rnd = seeded(seed * 15485863 + 3);
  const dots: [number, number, number][] = [];
  const grow = (x: number, y: number, angle: number, length: number, width: number, depth: number): void => {
    const steps = 4;
    let px = x;
    let py = y;
    let a = angle;
    for (let s = 0; s < steps; s++) {
      a += (rnd() - 0.5) * 0.22;
      const nx = px + Math.sin(a) * (length / steps);
      const ny = py - Math.cos(a) * (length / steps);
      c.strokeStyle = "rgb(150,150,150)";
      c.lineWidth = Math.max(1.1, width * (1 - (0.25 * s) / steps));
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(nx, ny);
      c.stroke();
      if (width < 5) dots.push([nx, ny, Math.max(1.2, width * 0.75)]);
      px = nx;
      py = ny;
    }
    if (depth >= 9 || width < 1.15 || py < size * 0.03 || px < size * 0.03 || px > size * 0.97) return;
    const kids = depth < 2 ? 3 : rnd() < 0.72 ? 2 : 3;
    const spread = 0.34 + 0.3 * rnd();
    for (let k = 0; k < kids; k++) {
      const t = k / (kids - 1) - 0.5;
      grow(px, py, a + t * spread * 2 + (rnd() - 0.5) * 0.16, length * (0.7 + 0.16 * rnd()), width * (0.7 + 0.08 * rnd()), depth + 1);
    }
  };
  grow(size * 0.5, size * 0.995, 0, size * 0.2, size * 0.02, 0);
  // the polyps: pale points along the fine branches
  c.fillStyle = "rgb(255,255,255)";
  for (const [x, y, r] of dots) {
    if (rnd() < 0.5) continue;
    c.beginPath();
    c.arc(x + (rnd() - 0.5) * r * 2, y + (rnd() - 0.5) * r * 2, r * 0.6, 0, 6.283);
    c.fill();
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/** A tube along a bending path: rings of `radial` points. `r(t)` is its radius; uv is (round, along). */
function tube(path: (t: number) => [number, number, number], r: (t: number) => number, segs: number, radial: number, uvY: (t: number) => number = (t) => t): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) pts.push(new THREE.Vector3(...path(i / segs)));
  const up = new THREE.Vector3(0.31, 0.2, 0.93).normalize();
  const tan = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  return grid(radial, segs, (u, t) => {
    const i = Math.min(segs, Math.round(t * segs));
    tan.subVectors(pts[Math.min(segs, i + 1)]!, pts[Math.max(0, i - 1)]!).normalize();
    a.crossVectors(tan, up).normalize();
    b.crossVectors(tan, a);
    const ang = u * 2 * Math.PI;
    const rad = r(t);
    const p = pts[i]!;
    return [p.x + (a.x * Math.cos(ang) + b.x * Math.sin(ang)) * rad, p.y + (a.y * Math.cos(ang) + b.y * Math.sin(ang)) * rad, p.z + (a.z * Math.cos(ang) + b.z * Math.sin(ang)) * rad];
  }, (u, t) => [u, uvY(t)], true);
}

/**
 * Sea whips: a handful of slender rods from one foot, the tallest one metre. uv.y runs from foot (0) to tip (1).
 */
export function whips(count: number, segs: number, radial: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 49979687 + 11);
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < count; k++) {
    const a = rnd() * 6.283;
    const lean = 0.08 + 0.3 * rnd();
    const h = 0.5 + 0.5 * rnd();
    const bend = (rnd() - 0.5) * 0.5;
    const fx = Math.cos(a) * 0.06 * rnd();
    const fz = Math.sin(a) * 0.06 * rnd();
    const thick = 0.011 + 0.006 * rnd();
    parts.push(tube((t) => [fx + Math.cos(a) * lean * h * t * t + Math.cos(a + 1.57) * bend * 0.2 * Math.sin(t * 3.1), h * t - 0.03, fz + Math.sin(a) * lean * h * t * t + Math.sin(a + 1.57) * bend * 0.2 * Math.sin(t * 3.1)], (t) => thick * (1 - 0.45 * t) * (t > 0.97 ? 0.4 : 1), segs, radial));
  }
  return finish(parts);
}

/**
 * A soft coral: a pale, half-clear trunk that forks into arms, each arm ending in bunches of polyps. One metre
 * tall. uv.y is 0 on trunk and arms and 1 on the bunches; uv.x runs along each.
 */
export function softTree(arms: number, bunchDetail: number, segs: number, radial: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 86028121 + 17);
  const parts: THREE.BufferGeometry[] = [];
  parts.push(tube((t) => [0.04 * Math.sin(t * 2.2), 0.5 * t - 0.04, 0.03 * Math.sin(t * 1.7 + 1)], (t) => 0.085 - 0.03 * t, segs, radial, () => 0));
  const bunch = new THREE.IcosahedronGeometry(1, bunchDetail);
  const buv = bunch.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < buv.count; i++) buv.setY(i, 1);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const put = (x: number, y: number, z: number, r: number) => {
    m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(new THREE.Euler(rnd() * 6.283, rnd() * 6.283, 0)), new THREE.Vector3(r * (0.85 + 0.3 * rnd()), r * (0.85 + 0.3 * rnd()), r * (0.85 + 0.3 * rnd())));
    parts.push(bunch.clone().applyMatrix4(m));
  };
  for (let k = 0; k < arms; k++) {
    const a = (k / arms) * 6.283 + rnd() * 0.7;
    const from = 0.2 + 0.28 * (k / arms) + 0.06 * rnd();
    const len = 0.28 + 0.22 * rnd();
    const rise = 0.55 + 0.4 * rnd();
    const at = (t: number): [number, number, number] => [Math.cos(a) * len * t * (1 - 0.2 * t) + 0.04 * Math.sin(from * 2.2), from + len * rise * (0.6 * t + 0.4 * t * t), Math.sin(a) * len * t * (1 - 0.2 * t)];
    parts.push(tube(at, (t) => 0.04 - 0.018 * t, Math.max(3, segs - 2), radial, () => 0));
    const tips = 4 + Math.floor(rnd() * 3);
    for (let i = 0; i < tips; i++) {
      const t = 0.55 + 0.45 * (i / (tips - 1));
      const [x, y, z] = at(t);
      const off = 0.05 + 0.05 * rnd();
      const b = rnd() * 6.283;
      put(x + Math.cos(b) * off, y + 0.03 + 0.05 * rnd(), z + Math.sin(b) * off, 0.05 + 0.03 * rnd());
    }
  }
  put(0.04 * Math.sin(2.2), 0.5, 0.03 * Math.sin(2.7), 0.075);
  return finish(parts);
}

/** A shape turned on a lathe, with a wall that may be ribbed. `profile` is (radius, height) from outside foot to inside floor. */
function lathe(profile: readonly [number, number][], radial: number, rib: (a: number, i: number, y: number) => number, bend: (y: number) => [number, number] = () => [0, 0], uvY?: (i: number) => number): THREE.BufferGeometry {
  const n = profile.length - 1;
  return grid(radial, n, (u, v) => {
    const i = Math.round(v * n);
    const [r0, y] = profile[i]!;
    const a = u * 2 * Math.PI;
    const r = r0 * rib(a, i, y);
    const [bx, bz] = bend(y);
    return [Math.cos(a) * r + bx, y, Math.sin(a) * r + bz];
  }, (u, v) => [u, uvY ? uvY(Math.round(v * n)) : v], true);
}

/**
 * A barrel sponge: a ribbed tub, thick-walled, open at the top. One metre tall.
 * uv.y under 0.6 is the outside, over it the lip and the dark inside.
 */
export function barrel(radial: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 32452843 + 19);
  const ribs = 9 + Math.floor(rnd() * 5);
  const ph = rnd() * 6.283;
  const base: [number, number][] = [[0.24, -0.05], [0.33, 0.06], [0.42, 0.22], [0.47, 0.42], [0.48, 0.62], [0.45, 0.8], [0.4, 0.93], [0.36, 0.99], [0.31, 1.0], [0.27, 0.96], [0.24, 0.8], [0.2, 0.55], [0.12, 0.34], [0.0, 0.28]];
  // (a wall with seven rings up it cannot be rough: the close shapes are given more, so the ridges can wander and
  // break into knobs as they climb)
  const rows = radial >= 40 ? 4 : radial >= 16 ? 2 : 1;
  const profile: [number, number][] = [];
  for (let i = 0; i < base.length - 1; i++) {
    for (let k = 0; k < rows; k++) {
      const t = k / rows;
      profile.push([base[i]![0] + (base[i + 1]![0] - base[i]![0]) * t, base[i]![1] + (base[i + 1]![1] - base[i]![1]) * t]);
    }
  }
  profile.push(base[base.length - 1]!);
  const outside = 7 * rows;
  // A giant barrel sponge is not a ribbed pot: its wall stands out in sharp-crested ridges a hand deep that wander,
  // fork and break into knobs, and between them it is pitted.
  const wall = (a: number, y: number): number => {
    const wander = noise3(Math.cos(a) * 1.5, y * 2.2, Math.sin(a) * 1.5, seed + 3) - 0.5;
    const crest = Math.pow(1 - Math.abs(Math.sin(a * ribs * 0.5 + ph + y * 1.4 + wander * 2.6)), 1.7);
    const knob = noise3(Math.cos(a) * 7, y * 9, Math.sin(a) * 7, seed + 5) - 0.5;
    const pit = noise3(Math.cos(a) * 17, y * 21, Math.sin(a) * 17, seed + 9) - 0.5;
    return 1 + (0.19 * crest - 0.06 + 0.13 * knob * (0.35 + crest) + 0.035 * pit) * Math.min(1, y * 4 + 0.25);
  };
  const g = lathe(profile, radial, (a, i, y) => (i <= outside ? wall(a, y) : 1 + 0.03 * Math.sin(a * ribs + ph)), () => [0, 0], (i) => (i <= outside ? (0.55 * i) / outside : 0.62 + (0.38 * (i - outside)) / (profile.length - 1 - outside)));
  return finish([g], true);
}

/**
 * Tube sponges: a cluster of open pipes from one foot, the tallest one metre.
 * uv.y under 0.6 is the outside, over it the lip and the dark inside.
 */
export function tubes(count: number, radial: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 67867967 + 23);
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < count; k++) {
    const a = rnd() * 6.283;
    const off = k === 0 ? 0 : 0.1 + 0.12 * rnd();
    const h = k === 0 ? 1 : 0.4 + 0.5 * rnd();
    const w = 0.07 + 0.04 * rnd();
    const lean = 0.12 + 0.22 * rnd();
    const profile: [number, number][] = [[w * 0.8, -0.04], [w * 0.92, h * 0.15], [w, h * 0.45], [w * 1.04, h * 0.8], [w * 1.1, h * 0.96], [w * 1.02, h], [w * 0.84, h * 0.99], [w * 0.76, h * 0.9], [w * 0.68, h * 0.55], [w * 0.5, h * 0.3], [0, h * 0.26]];
    const g = lathe(profile, radial, (b, i, y) => (i <= 5 ? 1 + 0.07 * (noise3(Math.cos(b) * 2.3 + k, y * 7, Math.sin(b) * 2.3, seed) - 0.5) : 1), (y) => [Math.cos(a) * (off + lean * y * y), Math.sin(a) * (off + lean * y * y)], (i) => (i <= 5 ? (0.55 * i) / 5 : 0.62 + (0.38 * (i - 5)) / 5));
    parts.push(g);
  }
  return finish(parts);
}

/** A tuft of sea grass: ribbon blades from one root, the tallest one metre. uv.y runs from root to tip, uv.x across. */
export function grassTuft(blades: number, segs: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 2750159 + 29);
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < blades; k++) {
    const a = rnd() * 6.283;
    const h = 0.45 + 0.55 * rnd();
    const w = 0.05 + 0.03 * rnd() + (segs < 2 ? 0.03 : 0);
    const lean = 0.1 + 0.35 * rnd();
    const fx = (rnd() - 0.5) * 0.95;
    const fz = (rnd() - 0.5) * 0.95;
    const twist = (rnd() - 0.5) * 1.2;
    parts.push(
      grid(1, segs, (u, t) => {
        const side = (u - 0.5) * w * (1 - 0.55 * t * t);
        const b = a + 1.571 + twist * t;
        return [fx + Math.cos(a) * lean * h * t * t + Math.cos(b) * side, h * t - 0.02, fz + Math.sin(a) * lean * h * t * t + Math.sin(b) * side];
      }, (u, t) => [u, t]),
    );
  }
  return finish(parts);
}
