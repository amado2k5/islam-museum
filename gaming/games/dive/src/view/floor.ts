// The ocean floor the diver swims over: the same seamount the compiler stood the records on.
//
// The floor is drawn in squares of 200 metres, made as the diver nears them and let go as they fall behind. Every
// height comes from data/terrain.ts (Terrain.height), the function the compiler used, so a landmark stands on the
// ground that is drawn under it. Squares near the diver are finer than squares far away; each hangs a short skirt
// below its edge so that no gap shows where a fine square meets a coarse one.
import * as THREE from "three/webgpu";
import { attribute, cameraPosition, cross, dFdx, dFdy, dot, float, min, mix, mx_fractal_noise_float, mx_noise_float, normalize, normalWorld, positionWorld, sign, sin, smoothstep, texture, transformNormalToView, vec2, vec3, vertexColor } from "three/tsl";
import { CHUNK_SIZE } from "../data/compile";
import { crustShare, sunkAmong } from "./reef/crust";
import { type Terrain, WORLD_RADIUS, sectorAt } from "../data/terrain";
import type { Eco } from "../data/types";
import type { Media } from "./media";
import { luma, planar, reefGrowth, triplanar } from "./surfaces";
import type { F, V3 } from "./tsl";

/** The colour of the ground of each slope, before the water takes the red out of it. */
const GROUND: Record<Eco, readonly [number, number, number]> = {
  surface: [0.86, 0.81, 0.7],
  reef: [0.86, 0.81, 0.7],
  city: [0.74, 0.68, 0.56],
  inv: [0.62, 0.6, 0.54],
  lib: [0.44, 0.47, 0.5],
  abyss: [0.2, 0.21, 0.25],
  trade: [0.76, 0.64, 0.46],
};

/** A normal moved by a small height written in the shader: the gradient of the height across the surface. */
export function bumped(normal: V3, world: V3, height: F): V3 {
  const px = dFdx(world);
  const py = dFdy(world);
  const r1 = cross(py, normal);
  const r2 = cross(normal, px);
  const det = dot(px, r1);
  const grad = r1.mul(dFdx(height)).add(r2.mul(dFdy(height))).mul(det.sign());
  return normalize(normal.mul(det.abs()).sub(grad));
}

/** The photographs the ground is made of. */
export const GROUND_PHOTOGRAPHS = ["aerial_beach_01", "shell_floor_01", "coral_mud_01"] as const;

/**
 * The floor in photographs: coral sand with its ripples, a skirt of shell and rubble where sand meets rock, and old
 * reef limestone, pitted, with the pink crust of coralline algae and the olive turf that grow on it in the light.
 * Where the ground is rock comes from the reef's own shape (data/terrain.ts reefRock) and from how steep it is.
 */
function photographedFloor(media: Media): THREE.MeshStandardNodeMaterial | undefined {
  const sandP = media.pair("aerial_beach_01");
  const rubbleP = media.pair("shell_floor_01");
  const rockP = media.pair("coral_mud_01");
  if (!sandP || !rubbleP || !rockP) return undefined;
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld;
  const n = normalWorld;
  const near = smoothstep(46, 9, p.sub(cameraPosition).length());
  const fine = mx_noise_float(p.mul(0.37));
  const broad = mx_fractal_noise_float(p.mul(0.043), 3, 2, 0.5);
  // The ground is a field of heights a metre apart, and its normals are smoothed over two: across the lip of a
  // groove the smoothed normal still looks up while the face is already a wall. The true face is read from the
  // ground itself, and decides how steep the place is and from which side its photograph is laid.
  const across = cross(dFdx(p), dFdy(p));
  const face = normalize(across.mul(sign(across.y)));
  const facing = normalize(mix(n, face, 0.8));
  const raw = attribute("rock", "float").add(float(1).sub(min(n.y, face.y)).mul(2.4)).add(fine.mul(0.1)).add(broad.mul(0.08));
  const rock = smoothstep(0.4, 0.6, raw);
  // sand: the photograph for its grain, a far wider reading of the same photograph so no two metres are alike
  const s = planar(sandP, p.mul(0.52), n, 0.7);
  const wide = luma(texture(sandP.c, vec2(p.x, p.z).mul(0.037).add(vec2(0.31, 0.17))).rgb).div(0.45);
  const tint = vertexColor().rgb;
  let sand: V3 = s.colour.div(0.45).mul(tint).mul(mix(float(1), wide, 0.55)).mul(broad.mul(0.1).add(0.97));
  const rubble = planar(rubbleP, p.mul(0.61), n, 1);
  const skirt = smoothstep(0.16, 0.38, raw).mul(float(1).sub(rock)).mul(fine.mul(0.5).add(0.75)).clamp(0, 1);
  sand = mix(sand, rubble.colour.div(0.42).mul(tint).mul(0.78), skirt);
  // ripples the waves leave: long ones a pace apart, and a hand's breadth between the small ones seen from close
  const rows = sin(p.x.mul(5.6).add(p.z.mul(2.9)).add(broad.mul(7)).add(fine.mul(1.6))).mul(0.012);
  const small = sin(p.x.mul(31).add(p.z.mul(17)).add(fine.mul(5)).add(broad.mul(11))).mul(0.0016);
  const sandNormal = bumped(mix(s.normal, rubble.normal, skirt), p, rows.add(small).mul(near).mul(float(1).sub(skirt)));
  // rock
  const k = triplanar(rockP, p.mul(0.23), n, 1.15, 5, facing);
  const stone = reefGrowth(k.colour.mul(vec3(1.06, 1.02, 0.96)), p, k.normal.y);
  material.colorNode = mix(sand, stone, rock);
  material.roughnessNode = mix(mix(s.rough, rubble.rough, skirt).mul(0.2).add(0.78), k.rough.mul(0.3).add(0.62), rock);
  material.metalnessNode = float(0);
  material.normalNode = transformNormalToView(normalize(mix(sandNormal, k.normal, rock)));
  material.vertexColors = true;
  return material;
}

export function floorMaterial(media?: Media): THREE.MeshStandardNodeMaterial {
  const photographed = media ? photographedFloor(media) : undefined;
  if (photographed) return photographed;
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld;
  const steep = float(1).sub(normalWorld.y);
  const fine = mx_noise_float(p.mul(0.37));
  const broad = mx_fractal_noise_float(p.mul(0.043), 3, 2, 0.5);
  const rock = smoothstep(0.16, 0.4, steep.add(fine.mul(0.07)).add(broad.mul(0.05)));
  const sand = vertexColor().rgb.mul(broad.mul(0.16).add(0.9));
  const stone = vec3(0.3, 0.29, 0.275).mul(fine.mul(0.32).add(0.86));
  material.colorNode = mix(sand, stone, rock);
  material.roughnessNode = mix(float(0.94), float(0.82), rock);
  material.metalnessNode = float(0);
  // wind-rows in the sand, the grain of the rock; both fade with distance so far ground does not crawl
  const near = smoothstep(46, 9, positionWorld.sub(cameraPosition).length());
  const rows = sin(p.x.mul(5.6).add(p.z.mul(2.9)).add(broad.mul(7)).add(fine.mul(1.6))).mul(0.011);
  const grain = mx_noise_float(p.mul(2.3)).mul(0.03).add(mx_noise_float(p.mul(9.1)).mul(0.006));
  const relief = mix(rows.add(mx_noise_float(p.mul(11)).mul(0.0022)), grain, rock).mul(near);
  material.normalNode = transformNormalToView(bumped(normalWorld, p, relief));
  material.vertexColors = true;
  return material;
}

interface Square {
  mesh: THREE.Mesh;
  cells: number;
}

const key = (cx: number, cz: number) => `${cx},${cz}`;

export class Floor {
  readonly group = new THREE.Group();
  private readonly squares = new Map<string, Square>();
  private readonly material: THREE.MeshStandardNodeMaterial;
  /** where the reef's rock stands as a body over the ground (view/reef/crust.ts), the ground is sunk beneath it: all but where this says the rock is kept away */
  private under?: { clear(x: number, z: number): boolean };
  /** `reach` is how many metres from the diver the floor is drawn. */
  constructor(private readonly terrain: Terrain, private reach: number, media?: Media) {
    this.material = floorMaterial(media);
  }

  setReach(reach: number): void {
    this.reach = reach;
  }
  /** Sink the ground under the reef's built rock from now on (what is already made is made again). */
  setUnder(under: { clear(x: number, z: number): boolean } | undefined): void {
    this.under = under;
    for (const sq of this.squares.values()) {
      this.group.remove(sq.mesh);
      sq.mesh.geometry.dispose();
    }
    this.squares.clear();
  }
  /** Make at most one square a call (the nearest missing one), and let go of those out of reach. Returns true while work remains. */
  update(x: number, z: number): boolean {
    const span = Math.ceil(this.reach / CHUNK_SIZE);
    const cx0 = Math.floor(x / CHUNK_SIZE);
    const cz0 = Math.floor(z / CHUNK_SIZE);
    let best: { cx: number; cz: number; d: number; cells: number } | undefined;
    const wanted = new Set<string>();
    let pending = 0;
    for (let cx = cx0 - span; cx <= cx0 + span; cx++)
      for (let cz = cz0 - span; cz <= cz0 + span; cz++) {
        const mx = (cx + 0.5) * CHUNK_SIZE;
        const mz = (cz + 0.5) * CHUNK_SIZE;
        const d = Math.max(Math.abs(mx - x), Math.abs(mz - z)) - CHUNK_SIZE / 2;
        if (d > this.reach || Math.hypot(mx, mz) > WORLD_RADIUS + 420) continue;
        const k = key(cx, cz);
        wanted.add(k);
        // a metre between samples under the diver, where a patch reef's flank and a groove's edge are read from close
        const cells = d < 24 ? 200 : d < 90 ? 100 : d < 240 ? 50 : 25;
        const have = this.squares.get(k);
        if (have && have.cells >= cells) continue;
        pending++;
        if (!best || d < best.d) best = { cx, cz, d, cells };
      }
    for (const [k, sq] of this.squares)
      if (!wanted.has(k)) {
        this.group.remove(sq.mesh);
        sq.mesh.geometry.dispose();
        this.squares.delete(k);
      }
    if (best) {
      const k = key(best.cx, best.cz);
      const old = this.squares.get(k);
      if (old) {
        this.group.remove(old.mesh);
        old.mesh.geometry.dispose();
      }
      const mesh = new THREE.Mesh(this.build(best.cx, best.cz, best.cells), this.material);
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      this.group.add(mesh);
      this.squares.set(k, { mesh, cells: best.cells });
    }
    return pending > 1;
  }

  private build(cx: number, cz: number, cells: number): THREE.BufferGeometry {
    const step = CHUNK_SIZE / cells;
    const x0 = cx * CHUNK_SIZE;
    const z0 = cz * CHUNK_SIZE;
    const n = cells + 1;
    // heights one sample past every edge, for the normals
    const w = n + 2;
    const h = new Float32Array(w * w);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) h[j * w + i] = this.terrain.height(x0 + (i - 1) * step, z0 + (j - 1) * step);
    const ring = 4 * cells;
    const under = this.under;
    // the rock's share of every point, one past every edge as the heights are (asked for only where the ground is
    // rock, and then for the four places the steepness is read from), and the ground's rock itself
    const height = (x: number, z: number): number => this.terrain.height(x, z);
    const rocks = new Float32Array(w * w);
    const share = under ? new Float32Array(w * w) : undefined;
    for (let j = 0; j < w; j++)
      for (let i = 0; i < w; i++) {
        const x = x0 + (i - 1) * step;
        const z = z0 + (j - 1) * step;
        const rocky = this.terrain.rock(x, z);
        rocks[j * w + i] = rocky;
        if (share && under && rocky > 0.3 && !under.clear(x, z)) share[j * w + i] = crustShare(height, rocky, x, z);
      }
    const positions = new Float32Array((n * n + ring) * 3);
    const normals = new Float32Array((n * n + ring) * 3);
    const colours = new Float32Array((n * n + ring) * 3);
    const rock = new Float32Array(n * n + ring);
    let min = Infinity;
    let max = -Infinity;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const o = (j * n + i) * 3;
        const x = x0 + i * step;
        const z = z0 + j * step;
        let y = h[(j + 1) * w + i + 1]!;
        const rocky = rocks[(j + 1) * w + i + 1]!;
        if (share) y -= sunkAmong(share, w, i + 1, j + 1);
        positions[o] = x;
        positions[o + 1] = y;
        positions[o + 2] = z;
        min = Math.min(min, y);
        max = Math.max(max, y);
        const dx = h[(j + 1) * w + i + 2]! - h[(j + 1) * w + i]!;
        const dz = h[(j + 2) * w + i + 1]! - h[j * w + i + 1]!;
        const l = Math.hypot(dx, 2 * step, dz);
        normals[o] = -dx / l;
        normals[o + 1] = (2 * step) / l;
        normals[o + 2] = -dz / l;
        rock[j * n + i] = rocky;
        const s = sectorAt(x, z);
        const a = Math.hypot(x, z) < 150 ? GROUND.surface : GROUND[s.main.eco];
        const b = GROUND[s.other.eco];
        const t = Math.hypot(x, z) < 150 ? 0 : s.blend;
        colours[o] = a[0] + (b[0] - a[0]) * t;
        colours[o + 1] = a[1] + (b[1] - a[1]) * t;
        colours[o + 2] = a[2] + (b[2] - a[2]) * t;
      }
    const index: number[] = [];
    for (let j = 0; j < cells; j++)
      for (let i = 0; i < cells; i++) {
        const a = j * n + i;
        index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
      }
    // the skirt: the edge again, a few metres lower, joined to the edge
    const edge: number[] = [];
    for (let i = 0; i < cells; i++) edge.push(i);
    for (let j = 0; j < cells; j++) edge.push(j * n + cells);
    for (let i = cells; i > 0; i--) edge.push(cells * n + i);
    for (let j = cells; j > 0; j--) edge.push(j * n);
    const drop = step * 1.6 + 1;
    edge.forEach((v, e) => {
      const o = (n * n + e) * 3;
      positions[o] = positions[v * 3]!;
      positions[o + 1] = positions[v * 3 + 1]! - drop;
      positions[o + 2] = positions[v * 3 + 2]!;
      normals.set(normals.subarray(v * 3, v * 3 + 3), o);
      colours.set(colours.subarray(v * 3, v * 3 + 3), o);
      rock[n * n + e] = rock[v]!;
    });
    for (let e = 0; e < ring; e++) {
      const a = edge[e]!;
      const b = edge[(e + 1) % ring]!;
      const c = n * n + e;
      const d = n * n + ((e + 1) % ring);
      index.push(a, b, c, b, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colours, 3));
    g.setAttribute("rock", new THREE.BufferAttribute(rock, 1));
    g.setIndex(index);
    const centre = new THREE.Vector3(x0 + CHUNK_SIZE / 2, (min + max) / 2 - drop / 2, z0 + CHUNK_SIZE / 2);
    g.boundingSphere = new THREE.Sphere(centre, Math.hypot(CHUNK_SIZE * 0.71, (max - min) / 2 + drop));
    return g;
  }

  dispose(): void {
    for (const sq of this.squares.values()) sq.mesh.geometry.dispose();
    this.squares.clear();
    this.material.dispose();
  }
}
