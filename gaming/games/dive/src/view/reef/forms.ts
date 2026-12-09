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

const ramp = (a: number, b: number, x: number): number => fade(Math.max(0, Math.min(1, (x - a) / (b - a))));
const Y_AXIS = new THREE.Vector3(0, 1, 0);

/**
 * A short blunt finger, one unit tall and one unit in radius at its foot, standing on y = 0 with a rounded end:
 * a branchlet of a table. uv.x runs from its foot (0) to its tip (1); uv.y is whatever the shape it stands on asks.
 */
function finger(sides: number, part: number): THREE.BufferGeometry {
  const profile: [number, number][] = sides >= 5 ? [[1, 0], [0.86, 0.55], [0.6, 0.88], [0, 1]] : [[1, 0], [0.68, 0.8], [0, 1]];
  const n = profile.length - 1;
  return grid(sides, n, (u, v) => {
    const [r, y] = profile[Math.round(v * n)]!;
    const a = u * 2 * Math.PI;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  }, (_u, v) => [profile[Math.round(v * n)]![1], part], true);
}

/** How tall the turf of a table stands above its plate, in the shape's own measure (a table one metre in radius). */
const TURF = 0.017;
/** How much farther out the top of the turf stands than its foot: the branchlets lean outward, most at the rim. */
export const TURF_LEAN = 0.014;

/**
 * A table coral: a plate spread from a stalk, thin and uneven at the rim, its top a turf of short blunt branchlets.
 * The branchlets of a real table stand a finger's width apart, tens of thousands of them: far too many to build
 * one by one, and a few thousand big ones look like a bed of nails. So the turf is drawn in `layers` thin sheets
 * laid one over another above the plate, and the material cuts each sheet down to the branchlets' own
 * cross-sections at that height (corals.ts, tableMaterial): from any side they stand as solid pegs, at their true
 * size and number. Round the rim, `fringe` real tips reach out past the edge, so that the edge is a fringe of
 * growing ends and not a line. Radius one metre, the top near y = 0, the stalk going down to −0.45.
 * uv.y says which part: 0 the plate's top, 1 the underside and stalk, 0.5 a tip of the fringe (whose uv.x runs
 * from foot to end), and from 0.1 to 0.3 a sheet of the turf (0.1 at the plate, 0.3 at the branchlets' ends); on
 * all but the fringe uv.x runs from the middle (0) to the rim (1).
 */
export function table(rings: number, spokes: number, layers: number, fringe: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 7919 + 13);
  const ph = [rnd() * 6.283, rnd() * 6.283, rnd() * 6.283, rnd() * 6.283];
  // (the fine scallops of the rim only where there are spokes enough to draw them: on a coarse shape they would
  // come out as the points of a star)
  const fineRim = spokes >= 40 ? 1 : 0;
  const outline = (a: number) => 1 + 0.11 * Math.sin(3 * a + ph[0]!) + 0.06 * Math.sin(5 * a + ph[1]!) + fineRim * (0.04 * Math.sin(9 * a + ph[2]!) + 0.025 * Math.sin(17 * a + ph[3]!));
  const topY = (u: number, a: number) => 0.05 * u * u * Math.sin(2 * a + ph[1]!) + 0.035 * u * Math.sin(4 * a + ph[2]!) - 0.03 * u * u;
  const sheet = (h: number, part: number, nu: number, nv: number): THREE.BufferGeometry =>
    grid(nu, nv, (s, u) => {
      const a = s * 2 * Math.PI;
      const r = u * outline(a) * (1 + TURF_LEAN * h);
      return [Math.cos(a) * r, topY(u, a) + TURF * h, Math.sin(a) * r];
    }, (_s, u) => [u, part], true);
  const top = sheet(0, 0, spokes, rings);
  // the underside: thick at the middle, a finger's width at the rim, drawn down into a stalk
  const under = grid(spokes, rings, (s, u) => {
    const a = -s * 2 * Math.PI;
    const r = u * outline(a);
    const thick = 0.009 + 0.17 * Math.pow(1 - u, 1.4) + 0.3 * Math.pow(Math.max(0, 1 - u / 0.34), 2);
    const pinch = u < 0.3 ? 0.55 + 0.45 * (u / 0.3) : 1;
    return [Math.cos(a) * r * pinch, topY(u, a) - thick, Math.sin(a) * r * pinch];
  }, (_s, u) => [u, 1], true);
  const parts = [top, under];
  for (let k = 1; k <= layers; k++) parts.push(sheet(k / layers, 0.1 + (0.2 * k) / layers, Math.max(12, Math.round(spokes * 0.75)), Math.max(4, Math.round(rings * 0.55))));
  if (fringe > 0) {
    const tip = finger(5, 0.5);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const d = new THREE.Vector3();
    for (let k = 0; k < fringe; k++) {
      const a = ((k + rnd() * 0.8) / fringe) * 2 * Math.PI;
      const u = 0.95 + 0.045 * rnd();
      const r = u * outline(a);
      // lying nearly flat, pointing out and a little up, each a little its own way
      const tilt = 1.05 + 0.4 * rnd();
      const ja = a + (rnd() - 0.5) * 0.7;
      d.set(Math.cos(ja) * Math.sin(tilt), Math.cos(tilt), Math.sin(ja) * Math.sin(tilt)).normalize();
      const w = 0.004 + 0.0022 * rnd();
      m.compose(new THREE.Vector3(Math.cos(a) * r, topY(u, a) + TURF * 0.2, Math.sin(a) * r), q.setFromUnitVectors(Y_AXIS, d), new THREE.Vector3(w, 0.028 + 0.03 * rnd(), w));
      parts.push(tip.clone().applyMatrix4(m));
    }
  }
  return finish(parts);
}

/**
 * A plating coral: shelves that grow out and a little up from one foot, tier over tier in a whorl, the lower ones
 * the widest. Each is a rounded lobe with a body of its own (a thumb thick at the foot, a few millimetres at the
 * rim, the rim a rounded lip) and a ruffled edge. About one metre across.
 * uv.x runs from the foot of a plate (0) to its rim (1); uv.y across it, with 2 added on the underside.
 */
export function plates(count: number, nu: number, nv: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 104729 + 5);
  const parts: THREE.BufferGeometry[] = [];
  const rows = 2 * nu + 2;
  for (let k = 0; k < count; k++) {
    const tier = k / Math.max(1, count - 1);
    const facing = k * 2.4 + rnd() * 0.6;
    const span = 2.1 + rnd() * 0.9;
    const reach = (0.5 + 0.38 * rnd()) * (1 - 0.5 * tier);
    const tilt = 0.08 + 0.62 * tier + 0.1 * rnd();
    const lift = 0.02 + 0.27 * tier;
    const p1 = rnd() * 6.283;
    const p2 = rnd() * 6.283;
    const p3 = rnd() * 6.283;
    const topAt = (u: number, w: number): [number, number, number] => {
      // a fan, narrow where it leaves the foot, its outline a rounded lobe with smaller lobes on it
      const a = facing + ((w * span) / 2) * (0.3 + 0.7 * u);
      const edge = 1 - 0.52 * Math.abs(w) ** 3;
      const lobes = 1 + u * (0.075 * Math.sin(w * 5 + p1) + 0.04 * Math.sin(w * 11 + p2));
      const r = reach * (0.05 + 0.95 * u) * edge * lobes;
      // rising with its tier, cupped toward the rim, and the rim ruffled
      const y = lift + Math.sin(tilt) * r * 0.8 + 0.1 * reach * u * u + u * u * (0.04 * Math.sin(w * 7 + p1) + 0.022 * u * Math.sin(w * 15 + p3)) - 0.05 * (1 - u);
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    };
    const thick = (u: number, w: number): number => (0.006 + 0.034 * (1 - u) ** 1.5) * (1 - Math.abs(w) ** 6);
    parts.push(
      grid(nv, rows, (v, s) => {
        const j = Math.round(s * rows);
        const w = v * 2 - 1;
        if (j <= nu) return topAt(j / nu, w);
        if (j === nu + 1) {
          // the lip: the rim carried a little outward, half-way down its own thickness
          const [x, y, z] = topAt(1, w);
          const push = 1 + 0.005 / reach;
          return [x * push, y - thick(1, w) * 0.5, z * push];
        }
        const u = 1 - (j - nu - 2) / nu;
        const [x, y, z] = topAt(u, w);
        return [x, y - thick(u, w), z];
      }, (v, s) => {
        const j = Math.round(s * rows);
        return j <= nu ? [j / nu, v] : j === nu + 1 ? [1, v] : [1 - (j - nu - 2) / nu, v + 2];
      }),
    );
  }
  // the foot they all grow from
  const footRows = 4;
  const foot: [number, number][] = [[0.17, -0.07], [0.15, 0.02], [0.11, 0.12], [0.07, 0.24], [0.0, 0.32]];
  parts.push(
    grid(Math.max(6, Math.round(nv / 3)), footRows, (u, v) => {
      const [r0, y] = foot[Math.round(v * footRows)]!;
      const a = u * 2 * Math.PI;
      const r = r0 * (0.85 + 0.3 * noise3(Math.cos(a) * 1.3, y * 5, Math.sin(a) * 1.3, seed + 3));
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    }, () => [0.12, 0.5], true),
  );
  return finish(parts);
}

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

/**
 * A bunch of polyps: a ball of small domes pressed together, each dome one polyp, as a head of cauliflower is made.
 * Radius one. uv.x is how far up its dome a point is (0 in the crease between two, 1 on the crown); uv.y is 1.
 */
function bunchOf(detail: number, domes: number, seed: number): THREE.BufferGeometry {
  const ico = new THREE.IcosahedronGeometry(1, detail);
  ico.deleteAttribute("normal");
  ico.deleteAttribute("uv");
  const g = mergeVertices(ico, 1e-5);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  const rnd = seeded(seed * 2654435 + 41);
  const centres: [number, number, number][] = [];
  for (let i = 0; i < domes; i++) {
    // spread evenly on the ball, then each nudged
    const y = 1 - (2 * (i + 0.5)) / domes;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963 + (rnd() - 0.5) * 0.5;
    const v = new THREE.Vector3(Math.cos(a) * r, y + (rnd() - 0.5) * 0.25, Math.sin(a) * r).normalize();
    centres.push([v.x, v.y, v.z]);
  }
  // the angle a dome spans, from the share of the ball that is its own
  const reach = Math.acos(1 - 2 / Math.max(2, domes)) * 1.12;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    let near = -1;
    for (const c of centres) near = Math.max(near, x * c[0] + y * c[1] + z * c[2]);
    const off = Math.acos(Math.min(1, near)) / reach;
    const dome = domes > 0 ? Math.sqrt(Math.max(0, 1 - off * off)) : 0.6;
    const r = 0.82 + 0.24 * dome;
    p.setXYZ(i, x * r, y * r, z * r);
    uv[i * 2] = dome;
    uv[i * 2 + 1] = 1;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

/**
 * A soft coral of the cauliflower kind: a pale, fluted trunk, half clear, that forks into arms and the arms into
 * twigs, each twig and each arm ending in a head of polyps, with smaller heads along the arms. One metre tall.
 * uv.y is 0 on trunk, arms and twigs (uv.x running round them) and 1 on the heads (uv.x as in bunchOf).
 */
export function softTree(arms: number, bunchDetail: number, segs: number, radial: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 86028121 + 17);
  const parts: THREE.BufferGeometry[] = [];
  parts.push(tube((t) => [0.04 * Math.sin(t * 2.2), 0.5 * t - 0.04, 0.03 * Math.sin(t * 1.7 + 1)], (t) => 0.088 - 0.036 * t, segs, radial, () => 0));
  const fine = bunchDetail >= 2;
  // (a few heads of their own make, so that no two side by side are the same head turned)
  const heads = [0, 1, 2].map((i) => bunchOf(bunchDetail, fine ? 13 + i * 3 : bunchDetail === 1 ? 7 : 0, seed + i * 13));
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const one = (x: number, y: number, z: number, r: number): void => {
    m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(new THREE.Euler(rnd() * 6.283, rnd() * 6.283, 0)), new THREE.Vector3(r * (0.85 + 0.3 * rnd()), r * (0.8 + 0.3 * rnd()), r * (0.85 + 0.3 * rnd())));
    parts.push(heads[Math.floor(rnd() * heads.length)]!.clone().applyMatrix4(m));
  };
  // A head is not one ball: it is a crowd of small ones (in the close shape; from farther off one stands for all).
  const put = (x: number, y: number, z: number, r: number): void => {
    if (!fine) return one(x, y, z, r);
    one(x, y, z, r * 0.7);
    const crowd = 3 + Math.floor(rnd() * 2);
    for (let i = 0; i < crowd; i++) {
      const b = rnd() * 6.283;
      const e = (rnd() - 0.3) * 1.5;
      const d = r * 0.72;
      one(x + Math.cos(b) * Math.cos(e) * d, y + Math.sin(e) * d * 0.8, z + Math.sin(b) * Math.cos(e) * d, r * (0.4 + 0.2 * rnd()));
    }
  };
  for (let k = 0; k < arms; k++) {
    const a = (k / arms) * 6.283 + rnd() * 0.7;
    const from = 0.2 + 0.28 * (k / arms) + 0.06 * rnd();
    const len = 0.26 + 0.22 * rnd();
    const rise = 0.55 + 0.4 * rnd();
    const at = (t: number): [number, number, number] => [Math.cos(a) * len * t * (1 - 0.2 * t) + 0.04 * Math.sin(from * 2.2), from + len * rise * (0.6 * t + 0.4 * t * t), Math.sin(a) * len * t * (1 - 0.2 * t)];
    parts.push(tube(at, (t) => 0.04 - 0.02 * t, Math.max(3, segs - 2), radial, () => 0));
    // twigs off the arm, each ending in a head
    const twigs = fine ? 3 : 2;
    for (let i = 0; i < twigs; i++) {
      const t0 = 0.38 + (0.5 * (i + rnd() * 0.6)) / twigs;
      const [x, y, z] = at(t0);
      const b = a + (i % 2 ? 1 : -1) * (0.9 + 0.7 * rnd());
      const reach = 0.07 + 0.06 * rnd();
      const up = 0.04 + 0.06 * rnd();
      const end: [number, number, number] = [x + Math.cos(b) * reach, y + up, z + Math.sin(b) * reach];
      if (fine) parts.push(tube((t) => [x + (end[0] - x) * t, y + (end[1] - y) * (0.4 * t + 0.6 * t * t), z + (end[2] - z) * t], (t) => 0.017 - 0.006 * t, 3, Math.max(4, radial - 4), () => 0));
      put(end[0], end[1] + 0.015, end[2], 0.042 + 0.022 * rnd());
    }
    // smaller heads standing along the outer arm, and one at its end
    const along = fine ? 2 : 1;
    for (let i = 0; i < along; i++) {
      const [x, y, z] = at(0.55 + (0.4 * (i + rnd())) / along);
      const b = rnd() * 6.283;
      put(x + Math.cos(b) * 0.035, y + 0.025 + 0.02 * rnd(), z + Math.sin(b) * 0.035, 0.028 + 0.014 * rnd());
    }
    const [ex, ey, ez] = at(1);
    put(ex, ey + 0.02, ez, 0.05 + 0.025 * rnd());
  }
  put(0.04 * Math.sin(2.2), 0.5, 0.03 * Math.sin(2.7), 0.07);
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
 * Tube sponges: a cluster of open pipes on one foot, the tallest one metre. None is a pipe from a shop: each is a
 * little oval, swells and narrows as it climbs, and ends in a thick, uneven mouth.
 * uv.y under 0.6 is the outside, over it the lip and the dark inside.
 */
export function tubes(count: number, radial: number, seed: number): THREE.BufferGeometry {
  const rnd = seeded(seed * 67867967 + 23);
  const parts: THREE.BufferGeometry[] = [];
  const rows = radial >= 16 ? 4 : radial >= 8 ? 2 : 1;
  for (let k = 0; k < count; k++) {
    const a = rnd() * 6.283;
    const off = k === 0 ? 0 : 0.1 + 0.12 * rnd();
    const h = k === 0 ? 1 : 0.32 + 0.56 * rnd();
    const w = 0.07 + 0.04 * rnd();
    const lean = 0.12 + 0.22 * rnd();
    const lobes = 2 + Math.floor(rnd() * 2);
    const lph = rnd() * 6.283;
    const mph = rnd() * 6.283;
    const base: [number, number][] = [[w * 0.86, -0.05], [w * 0.92, h * 0.15], [w, h * 0.45], [w * 1.04, h * 0.8], [w * 1.1, h * 0.96], [w * 1.0, h], [w * 0.8, h * 0.985], [w * 0.72, h * 0.9], [w * 0.64, h * 0.55], [w * 0.48, h * 0.3], [0, h * 0.26]];
    const profile: [number, number][] = [];
    for (let i = 0; i < base.length - 1; i++)
      for (let r = 0; r < rows; r++) {
        const t = r / rows;
        profile.push([base[i]![0] + (base[i + 1]![0] - base[i]![0]) * t, base[i]![1] + (base[i + 1]![1] - base[i]![1]) * t]);
      }
    profile.push(base[base.length - 1]!);
    const outside = 5 * rows;
    const n = profile.length - 1;
    parts.push(
      grid(radial, n, (u, v) => {
        const i = Math.round(v * n);
        const [r0, y0] = profile[i]!;
        const b = u * 2 * Math.PI;
        const up = Math.max(0, y0 / h);
        const skin = i <= outside ? 1 : 0.35;
        const swell = 1 + 0.09 * Math.sin(up * 5.5 + k * 2.1) + 0.2 * skin * (noise3(Math.cos(b) * 1.6 + k * 3.7, y0 * 6, Math.sin(b) * 1.6, seed) - 0.5);
        const oval = 1 + 0.11 * Math.cos(lobes * b + lph) * (0.35 + 0.65 * up);
        const r = r0 * swell * oval;
        // the mouth is not cut level
        const y = y0 + ramp(0.7, 1, up) * h * (0.035 * Math.sin(2 * b + mph) + 0.02 * Math.sin(5 * b + lph));
        const out = off + lean * y0 * y0;
        return [Math.cos(b) * r + Math.cos(a) * out, y, Math.sin(b) * r + Math.sin(a) * out];
      }, (u, v) => {
        const i = Math.round(v * n);
        return [u, i <= outside ? (0.55 * i) / outside : 0.62 + (0.38 * (i - outside)) / (n - outside)];
      }, true),
    );
  }
  // the crust they stand on
  const crust: [number, number][] = [[0.3, -0.06], [0.26, 0.0], [0.17, 0.045], [0.0, 0.06]];
  parts.push(
    grid(Math.max(6, radial), 3, (u, v) => {
      const [r0, y] = crust[Math.round(v * 3)]!;
      const b = u * 2 * Math.PI;
      const r = r0 * (0.7 + 0.6 * noise3(Math.cos(b) * 1.2, 0.5, Math.sin(b) * 1.2, seed + 17));
      return [Math.cos(b) * r, y, Math.sin(b) * r];
    }, (u, v) => [u, 0.3 * v], true),
  );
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
