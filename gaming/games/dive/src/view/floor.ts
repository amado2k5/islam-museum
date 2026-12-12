// The ocean floor the diver swims over: the same seamount the compiler stood the records on.
//
// The floor is drawn in squares of 200 metres, made as the diver nears them and let go as they fall behind. Every
// height comes from data/terrain.ts (Terrain.height), the function the compiler used, so a landmark stands on the
// ground that is drawn under it. Squares near the diver are finer than squares far away; each hangs a short skirt
// below its edge so that no gap shows where a fine square meets a coarse one.
import * as THREE from "three/webgpu";
import { attribute, cameraPosition, cross, dFdx, dFdy, dot, float, fract, min, mix, mx_fractal_noise_float, mx_noise_float, normalize, normalWorld, positionWorld, sign, sin, smoothstep, texture, transformNormalToView, vec2, vec3, vertexColor } from "three/tsl";
import { CHUNK_SIZE } from "../data/compile";
import { type Terrain, WORLD_RADIUS } from "../data/terrain";
import { type FloorShape, cellsAt, floorShape } from "./floor-field";
import type { FloorAsk, FloorInit, FloorMade } from "./floor.worker";
import type { BoundsData } from "./reef/crust-field";
import type { Media } from "./media";
import { luma, planar, reefGrowth, triplanar } from "./surfaces";
import type { F, V3 } from "./tsl";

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
  // (the skirt of shell and rubble at the rock's foot is wider and more broken than it was: the reef's reference
  // board, R2 and R3, shows debris lying against every colony and wall, not a clean line of sand)
  const skirt = smoothstep(0.08, 0.36, raw.add(mx_noise_float(p.mul(1.3)).mul(0.08))).mul(float(1).sub(rock)).mul(fine.mul(0.5).add(0.75)).clamp(0, 1);
  sand = mix(sand, rubble.colour.div(0.42).mul(tint).mul(0.78), skirt);
  // Ripples the surge leaves: sharp crests and rounded troughs (the square of a saw), their crests across the groove,
  // long ones about seven tenths of a metre apart and seven centimetres high, short ones a hand's breadth apart and about one high
  // (a wave ripple stands about a seventh of its spacing), each row wavering. Debris settles in
  // the troughs, so they are a little darker and flecked. Package B (reference-board-reef-2026-12-09.md): the form is
  // the builder's, not yet checked against a photograph.
  // (the relief fades by thirty metres, where a crest seven tenths of a metre apart is under a few pixels and would
  // only shimmer)
  // (crests are not ruled lines: they bend over a couple of metres, fork and die out, and their height comes and goes)
  const bend = mx_fractal_noise_float(p.mul(0.45).add(vec3(3.1, 0, 7.7)), 2, 2, 0.5).mul(1.1);
  const along = p.x.mul(0.33).add(p.z).add(bend);
  const strength = smoothstep(-0.45, 0.3, mx_noise_float(p.mul(0.28).add(vec3(1.9, 0, 4.4))));
  const longPhase = fract(along.mul(1 / 0.72).add(broad.mul(2.2)).add(fine.mul(0.25)));
  const shortPhase = fract(along.mul(1 / 0.12).add(p.x.mul(3.4)).add(bend.mul(2.5)).add(broad.mul(6)).add(fine.mul(0.9)));
  const longRow = longPhase.mul(2).sub(1);
  const shortRow = shortPhase.mul(2).sub(1);
  const rows = longRow.mul(longRow).mul(0.07).mul(strength);
  const small = shortRow.mul(shortRow).mul(0.012).mul(smoothstep(14, 4, p.sub(cameraPosition).length()));
  const trough = smoothstep(0.35, 0.0, longRow.mul(longRow)).mul(strength).mul(float(1).sub(skirt));
  const flecks = smoothstep(0.55, 0.8, mx_noise_float(p.mul(23)));
  sand = sand.mul(float(1).sub(trough.mul(0.24))).mul(float(1).sub(flecks.mul(trough.mul(0.5).add(0.12)).mul(0.35)));
  const sandNormal = bumped(mix(s.normal, rubble.normal, skirt), p, rows.add(small).mul(smoothstep(32, 9, p.sub(cameraPosition).length())).mul(float(1).sub(skirt)));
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

/** A square's numbers as the thing that is drawn. */
function geometryOf(shape: FloorShape): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(shape.position, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(shape.normal, 3));
  g.setAttribute("color", new THREE.BufferAttribute(shape.colour, 3));
  g.setAttribute("rock", new THREE.BufferAttribute(shape.rock, 1));
  g.setIndex(new THREE.BufferAttribute(shape.index, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...shape.centre), shape.radius);
  return g;
}

export class Floor {
  readonly group = new THREE.Group();
  private readonly squares = new Map<string, Square>();
  private readonly material: THREE.MeshStandardNodeMaterial;
  /** where the reef's rock stands as a body over the ground (view/reef/crust.ts), the ground is sunk beneath it: all but where this says the rock is kept away */
  private under?: { clear(x: number, z: number): boolean };
  /** the same rule as plain numbers, for the worker */
  private data?: BoundsData;
  /** the worker that makes the squares off this thread, if there is one; what it was last asked for; what it has sent back */
  private worker?: Worker;
  private flying?: { id: number; key: string };
  private readonly asked = new Map<number, { key: string; cx: number; cz: number; cells: number; era: number }>();
  private readonly back: FloorMade[] = [];
  private nextId = 1;
  /** raised whenever the rule changes, so that a square asked for under the old rule is not taken */
  private era = 0;
  private made = 0;
  private madeByWorker = 0;
  private workerMs = 0;
  private thisThreadMs = 0;
  /** `reach` is how many metres from the diver the floor is drawn. */
  constructor(private readonly terrain: Terrain, private reach: number, media?: Media) {
    this.group.name = "seabed";
    this.material = floorMaterial(media);
  }

  setReach(reach: number): void {
    this.reach = reach;
  }
  /**
   * Sink the ground under the reef's built rock from now on (what is already made is made again). `data` is the
   * same rule as plain numbers: without it a worker cannot ask it, and the squares are made on this thread.
   */
  setUnder(under: { clear(x: number, z: number): boolean } | undefined, data?: BoundsData): void {
    this.under = under;
    this.data = data;
    this.era++;
    for (const sq of this.squares.values()) {
      this.group.remove(sq.mesh);
      sq.mesh.geometry.dispose();
    }
    this.squares.clear();
    if (this.worker && under && !data) this.rest();
    else this.tell();
  }
  /** Have the squares made off this thread from now on, while the diver swims (a picture's are still made at once: `update(x, z, true)`). */
  work(start?: () => Worker): void {
    if (this.worker || (this.under && !this.data)) return;
    try {
      const w = start ? start() : new Worker(new URL("./floor.worker.ts", import.meta.url), { type: "module" });
      w.onmessage = (e: MessageEvent<FloorMade>) => this.back.push(e.data);
      // (a worker that cannot run: the squares are made here, as they were)
      w.onerror = () => this.rest();
      this.worker = w;
      this.tell();
    } catch {
      this.worker = undefined;
    }
  }
  private tell(): void {
    const init: FloorInit = { kind: "init", ground: this.terrain.seed, clusters: this.terrain.clusters, size: CHUNK_SIZE, bounds: this.under ? this.data : undefined };
    this.worker?.postMessage(init);
  }
  private rest(): void {
    this.worker?.terminate();
    this.worker = undefined;
    this.flying = undefined;
    this.asked.clear();
  }
  private put(k: string, shape: FloorShape, cells: number): void {
    const old = this.squares.get(k);
    if (old) {
      this.group.remove(old.mesh);
      old.mesh.geometry.dispose();
    }
    const mesh = new THREE.Mesh(geometryOf(shape), this.material);
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    this.group.add(mesh);
    this.squares.set(k, { mesh, cells });
    this.made++;
  }
  /**
   * Let go of the squares out of reach, take up what the worker has made, and see to the nearest square that is
   * missing or too coarse: it is asked of the worker, or, with `now` or no worker, made here at once (one a call).
   * Returns true while work remains.
   */
  update(x: number, z: number, now = false): boolean {
    const span = Math.ceil(this.reach / CHUNK_SIZE);
    const cx0 = Math.floor(x / CHUNK_SIZE);
    const cz0 = Math.floor(z / CHUNK_SIZE);
    const away = (cx: number, cz: number): number => Math.max(Math.abs((cx + 0.5) * CHUNK_SIZE - x), Math.abs((cz + 0.5) * CHUNK_SIZE - z)) - CHUNK_SIZE / 2;
    // what the worker has sent back: taken if it is still wanted and still finer than what is there
    while (this.back.length) {
      const m = this.back.shift()!;
      const ask = this.asked.get(m.id);
      this.asked.delete(m.id);
      if (this.flying?.id === m.id) this.flying = undefined;
      this.workerMs += m.ms;
      if (!ask || ask.era !== this.era || away(ask.cx, ask.cz) > this.reach) continue;
      const have = this.squares.get(ask.key);
      if (have && have.cells >= ask.cells) continue;
      this.put(ask.key, m.shape, ask.cells);
      this.madeByWorker++;
    }
    let best: { cx: number; cz: number; d: number; cells: number } | undefined;
    const wanted = new Set<string>();
    let pending = 0;
    for (let cx = cx0 - span; cx <= cx0 + span; cx++)
      for (let cz = cz0 - span; cz <= cz0 + span; cz++) {
        const d = away(cx, cz);
        if (d > this.reach || Math.hypot((cx + 0.5) * CHUNK_SIZE, (cz + 0.5) * CHUNK_SIZE) > WORLD_RADIUS + 420) continue;
        const k = key(cx, cz);
        wanted.add(k);
        const cells = cellsAt(d);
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
    if (!best) return false;
    const k = key(best.cx, best.cz);
    if (now || !this.worker) {
      const t0 = performance.now();
      this.put(k, floorShape(this.terrain, CHUNK_SIZE, best.cx, best.cz, best.cells, this.under), best.cells);
      this.thisThreadMs += performance.now() - t0;
      return pending > 1;
    }
    if (!this.flying) {
      const id = this.nextId++;
      this.asked.set(id, { key: k, cx: best.cx, cz: best.cz, cells: best.cells, era: this.era });
      this.flying = { id, key: k };
      const ask: FloorAsk = { kind: "make", id, cx: best.cx, cz: best.cz, cells: best.cells };
      this.worker.postMessage(ask);
    }
    return true;
  }

  /** True while a square is with the worker. */
  get waiting(): boolean {
    return !!this.flying;
  }

  info(): Record<string, unknown> {
    let triangles = 0;
    for (const sq of this.squares.values()) triangles += (sq.mesh.geometry.index?.count ?? 0) / 3;
    return { squares: this.squares.size, triangles, made: this.made, worker: !!this.worker, madeByWorker: this.madeByWorker, workerMs: Math.round(this.workerMs), thisThreadMs: Math.round(this.thisThreadMs) };
  }

  dispose(): void {
    this.rest();
    for (const sq of this.squares.values()) sq.mesh.geometry.dispose();
    this.squares.clear();
    this.material.dispose();
  }
}
