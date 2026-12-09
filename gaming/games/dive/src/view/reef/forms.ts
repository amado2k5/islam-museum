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

const ramp = (a: number, b: number, x: number): number => fade(Math.max(0, Math.min(1, (x - a) / (b - a))));
/** One stretch of a sea fan's branch, in the square its picture is drawn in (x across, y up, both 0 to 1). */
interface Twig {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  /** its width at either end, in the same measure */
  wa: number;
  wb: number;
  /** which branch it is a stretch of (−1: a bridge between two branches) */
  branch: number;
}
/**
 * How a sea fan grows: in one plane, each branch forking and forking again and tapering as it goes, and where two
 * twigs come near they join, so that the whole is a net and not a tree. The same fan from the same seed, wherever
 * it is asked for: its picture and its solid branches are both made from this.
 */
function fanTree(seed: number): Twig[] {
  const rnd = seeded(seed * 15485863 + 3);
  const out: Twig[] = [];
  const ends: { x: number; y: number; branch: number; w: number }[] = [];
  let branches = 0;
  const grow = (x: number, y: number, angle: number, length: number, width: number, depth: number): void => {
    const id = branches++;
    const steps = 4;
    let px = x;
    let py = y;
    let a = angle;
    for (let s = 0; s < steps; s++) {
      a += (rnd() - 0.5) * 0.24;
      const nx = px + Math.sin(a) * (length / steps);
      const ny = py + Math.cos(a) * (length / steps);
      out.push({ ax: px, ay: py, bx: nx, by: ny, wa: width * (1 - (0.25 * s) / steps), wb: width * (1 - (0.25 * (s + 1)) / steps), branch: id });
      if (depth >= 5) ends.push({ x: nx, y: ny, branch: id, w: width });
      px = nx;
      py = ny;
    }
    if (depth >= 8 || width < 0.0026 || py > 0.965 || px < 0.035 || px > 0.965) return;
    const kids = depth < 2 ? 3 : rnd() < 0.8 ? 2 : 3;
    const spread = 0.34 + 0.3 * rnd();
    for (let k = 0; k < kids; k++) {
      const t = k / (kids - 1) - 0.5;
      grow(px, py, a + t * spread * 2 + (rnd() - 0.5) * 0.16, length * (0.7 + 0.16 * rnd()), width * (0.7 + 0.08 * rnd()), depth + 1);
    }
  };
  grow(0.5, 0.004, 0, 0.2, 0.03, 0);
  // the bridges: each fine twig's joint reaches for the nearest joint of another branch, if one is close by
  const cell = 0.024;
  const buckets = new Map<number, number[]>();
  const key = (x: number, y: number) => Math.floor(x / cell) * 4096 + Math.floor(y / cell);
  ends.forEach((e, i) => {
    const k = key(e.x, e.y);
    const list = buckets.get(k);
    if (list) list.push(i);
    else buckets.set(k, [i]);
  });
  const joined = new Set<number>();
  ends.forEach((e, i) => {
    if (joined.has(i)) return;
    let best = -1;
    let bestD = 0.023;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (const j of buckets.get(key(e.x + dx * cell, e.y + dy * cell)) ?? []) {
          const o = ends[j]!;
          if (o.branch === e.branch || joined.has(j)) continue;
          const dist = Math.hypot(o.x - e.x, o.y - e.y);
          if (dist > 0.007 && dist < bestD) {
            bestD = dist;
            best = j;
          }
        }
    if (best < 0) return;
    joined.add(i);
    joined.add(best);
    const o = ends[best]!;
    const w = Math.min(e.w, o.w) * 0.7;
    out.push({ ax: e.x, ay: e.y, bx: o.x, by: o.y, wa: w, wb: w, branch: -1 });
  });
  return out;
}

/** Where a point of the fan's picture stands: a sheet in the x-y plane, one metre tall, gently cupped. */
const fanAt = (u: number, v: number): [number, number, number] => [(u - 0.5) * 1.05, v, 0.1 * v * Math.sin(u * Math.PI) - 0.05 * v + 0.04 * Math.sin(v * 4.2) * (u - 0.5)];

/**
 * A sea fan. Its fine net is a picture on a sheet (fanPicture); its trunk and every branch at least `thick` wide
 * are solid, round and tapering, so that from beside it the fan has a body and from close its ribs stand out of
 * the net. One metre tall. uv covers the picture; on the solid branches 2 is added to uv.x (and the rest of the
 * uv is the place in the picture of the branch's own middle line).
 */
export function fan(n: number, seed: number, thick: number, radial: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [grid(n, n, fanAt, (u, v) => [u, v])];
  if (radial >= 3) {
    const twigs = fanTree(seed).filter((t) => t.branch >= 0);
    for (let i = 0; i < twigs.length; ) {
      let j = i;
      while (j < twigs.length && twigs[j]!.branch === twigs[i]!.branch) j++;
      const run = twigs.slice(i, j);
      i = j;
      if (run[0]!.wa < thick) continue;
      const pts: [number, number, number][] = [[run[0]!.ax, run[0]!.ay, run[0]!.wa], ...run.map((t): [number, number, number] => [t.bx, t.by, t.wb])];
      const segs = pts.length - 1;
      const at = (t: number) => pts[Math.min(segs, Math.round(t * segs))]!;
      const g = tube((t) => fanAt(at(t)[0], at(t)[1]), (t) => at(t)[2] * 0.56, segs, radial);
      const uvs = g.getAttribute("uv") as THREE.BufferAttribute;
      for (let row = 0; row <= segs; row++) for (let c = 0; c <= radial; c++) uvs.setXY(row * (radial + 1) + c, 2 + pts[row]![0], pts[row]![1]);
      parts.push(g);
    }
    // the holdfast: the fan's foot spread on the rock
    const foot: [number, number][] = [[0.062, -0.035], [0.04, -0.012], [0.022, 0.012], [0.015, 0.04]];
    parts.push(
      grid(Math.max(5, radial + 2), 3, (u, v) => {
        const [r0, y] = foot[Math.round(v * 3)]!;
        const a = u * 2 * Math.PI;
        const r = r0 * (0.8 + 0.4 * noise3(Math.cos(a) * 1.7, y * 9, Math.sin(a) * 1.7, seed + 11));
        const [x, , z] = fanAt(0.5, Math.max(0, y));
        return [x + Math.cos(a) * r, y, z + Math.sin(a) * r * 0.8];
      }, () => [2.5, 0.006], true),
    );
  }
  return finish(parts);
}

/**
 * The picture of a sea fan's net: every branch of the fan drawn in its true width, darker at its edges than along
 * its middle (it is round), and the fine twigs fringed on both sides with polyps. Red carries the light and shade
 * (and, brightest, the polyps); alpha is where the fan is.
 */
export function fanPicture(seed: number, size = 2048): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!;
  c.clearRect(0, 0, size, size);
  c.lineCap = "round";
  const rnd = seeded(seed * 32452867 + 7);
  const twigs = fanTree(seed);
  const X = (x: number) => x * size;
  const Y = (y: number) => (1 - y) * size;
  const least = 0.0024;
  const stroke = (t: Twig, share: number, shade: number): void => {
    c.strokeStyle = `rgb(${shade},${shade},${shade})`;
    c.lineWidth = Math.max(1.4, Math.max(least, (t.wa + t.wb) / 2) * share * size);
    c.beginPath();
    c.moveTo(X(t.ax), Y(t.ay));
    c.lineTo(X(t.bx), Y(t.by));
    c.stroke();
  };
  // the fine ones first, so that a rib lies over the twigs that leave it
  const order = [...twigs].sort((a, b) => a.wa - b.wa);
  for (const t of order) stroke(t, 1, 104);
  for (const t of order) stroke(t, 0.52, 172);
  // the polyps: pale points standing off both sides of the fine twigs
  c.fillStyle = "rgb(255,255,255)";
  for (const t of twigs) {
    const w = Math.max(least, (t.wa + t.wb) / 2);
    if (w > 0.0075) continue;
    const len = Math.hypot(t.bx - t.ax, t.by - t.ay);
    if (len < 1e-5) continue;
    const nx = -(t.by - t.ay) / len;
    const ny = (t.bx - t.ax) / len;
    const count = Math.max(1, Math.round(len / 0.0042));
    for (let i = 0; i < count; i++) {
      if (rnd() < 0.3) continue;
      const along = (i + 0.2 + 0.6 * rnd()) / count;
      const side = (i % 2 ? 1 : -1) * (w / 2 + 0.0009 + 0.0008 * rnd());
      c.beginPath();
      c.arc(X(t.ax + (t.bx - t.ax) * along + nx * side), Y(t.ay + (t.by - t.ay) * along + ny * side), size * (0.0009 + 0.0004 * rnd()), 0, 6.283);
      c.fill();
    }
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/** A tube along a bending path: rings of `radial` points. `r(t, u)` is its radius (u the way round); uv is (round, along). */
function tube(path: (t: number) => [number, number, number], r: (t: number, u: number) => number, segs: number, radial: number, uvY: (t: number) => number = (t) => t): THREE.BufferGeometry {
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
    const rad = r(t, u);
    const p = pts[i]!;
    return [p.x + (a.x * Math.cos(ang) + b.x * Math.sin(ang)) * rad, p.y + (a.y * Math.cos(ang) + b.y * Math.sin(ang)) * rad, p.z + (a.z * Math.cos(ang) + b.z * Math.sin(ang)) * rad];
  }, (u, t) => [u, uvY(t)], true);
}

/**
 * Sea whips: a sheaf of slender rods from one foot, the tallest one metre, each a little crooked, blunt at its end
 * and (in the close shape) knotted all along with the cups its polyps sit in. uv.y runs from foot (0) to tip (1).
 */
export function whips(count: number, segs: number, radial: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 49979687 + 11);
  const parts: THREE.BufferGeometry[] = [];
  const knotted = segs >= 48;
  for (let k = 0; k < count; k++) {
    const a = rnd() * 6.283;
    const lean = 0.06 + 0.3 * rnd();
    const h = k === 0 ? 1 : 0.42 + 0.58 * rnd();
    const bend = (rnd() - 0.5) * 0.5;
    const wave = rnd() * 6.283;
    const fx = Math.cos(a) * 0.07 * rnd();
    const fz = Math.sin(a) * 0.07 * rnd();
    const thick = 0.0085 + 0.004 * rnd();
    parts.push(
      tube(
        (t) => {
          const out = lean * h * t * t;
          const side = bend * 0.2 * Math.sin(t * 3.1) + 0.012 * Math.sin(t * 9 * h + wave);
          return [fx + Math.cos(a) * out + Math.cos(a + 1.57) * side, h * t - 0.03, fz + Math.sin(a) * out + Math.sin(a + 1.57) * side];
        },
        (t, u) => {
          const taper = (1 - 0.38 * t) * (t > 0.992 ? 0.5 : 1);
          if (!knotted) return thick * taper;
          const b = u * 2 * Math.PI;
          const knot = noise3(Math.cos(b) * 1.4 + k * 7.3, t * h * 120, Math.sin(b) * 1.4, seed + 5) - 0.5;
          return thick * taper * (1 + 0.34 * knot);
        },
        segs,
        radial,
      ),
    );
  }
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
