// DIVE: the Well of Measure, the fourth historic place of the sea (19 December 2026, at the founder's word).
//
// What it is: a measuring well, DIVE's own, after the Nilometer on Rawda Island in Cairo: a square shaft lined
// with dressed limestone, a tunnel under a pointed arch by which the water came in, stairs that stand out of the
// wall, and in the middle an eight-sided marble column marked in cubits under a timber beam. Here the shaft stands
// in a block of masonry above the sea floor, with a flight of steps up its side, so a diver can go down inside it.
// Over the shaft's mouth stands a kiosk of four pointed arches, one fallen. On the block's top, north of the
// kiosk, is the relic: DIVE's own model, life-size, after the Balance of Wisdom that al-Khazini described in
// 1121-1122, with its beam, its fork and tongue, five pans and a sliding weight. It swings when the diver swims
// past (swing.ts), and its pans stay plumb.
//
// What it is not: no standing building or instrument is copied; nothing here is a place of worship; there is no
// writing and no imitation of writing (the column at Rawda carries an inscription; this one carries cuts only,
// with no numerals), and no figure of any living thing.
//
// Everything is drawn in the shader from where a point is; nothing is fetched. The plan is in plan.ts.
import * as THREE from "three/webgpu";
import { abs, atan, float, floor, fract, max, min, mix, mod, mx_fractal_noise_float, mx_noise_float, normalLocal, positionLocal, positionWorld, smoothstep, step, vec2, vec3 } from "three/tsl";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import { brass } from "../court/astrolabe";
import type { Medium } from "../optics";
import { seeded } from "../reef/rocks";
import { lumpMaterial, rod, timberMaterial } from "../noria/noria";
import { type G, type Laid, MORTAR, type N, archLine, archOut, band, box, finish, hash, join, marbleMaterial, sandMaterial, slab } from "../observatory/observatory";
import { BALANCE, BLOCK, CLIMB, COLUMN, COLUMN_TOP, CUBIT, DUSK, KIOSK, KIOSK_APEX, PLAQUES, SHAFT, STAIRS, TUNNEL, TUNNEL_APEX, floorOf, solidsOf, steps } from "./plan";
import { Swing, push } from "./swing";

const TAU = Math.PI * 2;
/** the warm limestone of Cairo, fresh and weathered */
const STONE = vec3(0.56, 0.5, 0.37);
const STONE_DEEP = vec3(0.43, 0.38, 0.28);

/**
 * Dressed limestone in courses half a metre high. Round each arch (the kiosk's four and the tunnel's) a ring of
 * wedge stones; round the block near its top a band of sunk squares set on their points; and the inside of the
 * shaft darker with the wet.
 */
function ashlar(m: Medium): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const nl = normalLocal as N;
  const y = pl.y;
  const east = step(0.5, abs(nl.x));
  const u = mix(pl.x, pl.z, east);
  const course = y.div(0.5);
  const row = floor(course);
  const along = u.div(1.15).add(mod(row, 2).mul(0.5));
  const edge = (f: N, w: number): N => max(smoothstep(w, w * 0.4, f), smoothstep(1 - w, 1 - w * 0.4, f));
  let joint: N = max(edge(fract(course), 0.045), edge(fract(along), 0.022));
  const tone = hash(vec2(floor(along), row));
  const worn = mx_noise_float(vec3(u.mul(1.1), y.mul(1.1), 2.7)).mul(0.5).add(0.5);
  let stone: N = mix(STONE, STONE_DEEP, tone.mul(0.7));
  const upright = smoothstep(0.5, 0.9, abs(nl.x).add(abs(nl.z)));
  // ---- the rings of wedge stones: the kiosk's arches over the block's top, the tunnel's at the shaft's floor
  const ringOf = (d: N, along0: N, yFrom: N, spring: number, r: number, wide: number, mask: N): void => {
    const ring = band(d, 0, wide, 0.012).mul(mask).mul(upright);
    // (how far round the arch a point is, in metres: up the jamb, then round the curve; the wedge stones are counted by it)
    const round = min(yFrom, float(spring)).add(atan(max(yFrom.sub(spring), 0), abs(along0).add(0.3)).mul(r + 0.5));
    const wedge = round.div(0.46);
    stone = mix(stone, mix(STONE.mul(1.1), STONE_DEEP.mul(0.82), step(0.5, mod(floor(wedge), 2))), ring);
    joint = mix(joint, max(edge(fract(wedge), 0.06), band(d, wide - 0.05, wide + 0.03, 0.012)), ring);
  };
  ringOf(archOut(u, y, -1, KIOSK.spring, KIOSK.half, KIOSK.apart), u, y, KIOSK.spring, KIOSK.half, 0.6, step(0.02, y));
  const low = y.add(SHAFT.deep);
  ringOf(archOut(pl.z, low, -1, TUNNEL.spring, TUNNEL.half, TUNNEL.apart), pl.z, low, TUNNEL.spring, TUNNEL.half, 0.42, step(SHAFT.half - 0.05, pl.x).mul(east).mul(float(1).sub(step(0, y))));
  // ---- the band of sunk squares on the block's outer faces, a metre and a half under its top
  const outer = step(BLOCK.half - 0.2, max(abs(pl.x), abs(pl.z))).mul(upright);
  const inBand = band(y, -1.75, -1.05, 0.01).mul(outer);
  const cell = fract(u.div(0.7)).sub(0.5);
  const lozenge = abs(cell).add(abs(y.add(1.4).div(0.7)));
  const sunk = float(1).sub(smoothstep(0.3, 0.34, lozenge)).mul(inBand);
  const rim = band(lozenge, 0.34, 0.4, 0.008).mul(inBand);
  const moulding = max(band(y, -1.08, -1.0, 0.008), band(y, -1.8, -1.72, 0.008)).mul(outer);
  joint = joint.mul(float(1).sub(inBand));
  // ---- what looks up is paving: flags, and sand in drifts
  const top = smoothstep(0.6, 0.9, nl.y);
  const g: N = vec2(pl.x.div(1.2), pl.z.div(0.8).add(floor(pl.x.div(1.2)).mul(0.41)));
  const q: N = fract(g).sub(0.5);
  const flag = smoothstep(0.455, 0.49, max(abs(q.x), abs(q.y)));
  const pw = positionWorld as N;
  const drift = smoothstep(0.46, 0.7, mx_fractal_noise_float(pw.mul(0.45).add(vec3(4.1, 0, 2.3)), 3, 2, 0.5).mul(0.5).add(0.5)).mul(top);
  const paving = mix(mix(STONE_DEEP.mul(mix(float(0.78), float(1.0), hash(floor(g)))), MORTAR.mul(0.55), flag), vec3(0.5, 0.45, 0.33).mul(mix(float(0.7), float(0.95), mx_noise_float(pw.mul(22)).mul(0.5).add(0.5))), drift.mul(0.9));
  // (inside the shaft and the tunnel the stone is darker: little light and long wet)
  const inside = float(1).sub(step(SHAFT.half + 0.06, max(abs(pl.x), abs(pl.z)))).add(step(SHAFT.half, pl.x).mul(float(1).sub(step(TUNNEL.half + 0.05, abs(pl.z)))).mul(float(1).sub(step(-SHAFT.deep + TUNNEL_APEX + 0.3, y))).mul(float(1).sub(step(BLOCK.half - 0.05, pl.x)))).min(1).mul(float(1).sub(step(0.02, y)));
  const face = mix(stone.mul(mix(float(0.82), float(1.08), worn)), MORTAR.mul(0.66), joint).mul(float(1).sub(sunk.mul(0.5))).mul(float(1).add(rim.mul(0.16))).mul(float(1).sub(moulding.mul(0.28)));
  const colour = mix(face, paving, top).mul(float(1).sub(inside.mul(0.34)));
  const laid: Laid = {
    colour,
    glazed: float(0),
    height: mix(float(1).sub(joint).mul(0.012).add(worn.mul(0.004)).sub(sunk.mul(0.03)).add(rim.mul(0.01)).sub(moulding.mul(0.012)), float(1).sub(flag).mul(0.006), top),
  };
  return finish(m, laid, y.add(SHAFT.deep), 1.0);
}

/** A hemisphere bowl, `r` across its mouth's radius, hanging with its rim at y = 0. */
const bowl = (r: number, deep: number): G => new THREE.LatheGeometry([[0.001, -deep], [r * 0.5, -deep * 0.92], [r * 0.85, -deep * 0.55], [r, 0], [r * 1.04, 0.012], [r * 0.9, -deep * 0.5], [r * 0.5, -deep * 0.84], [0.001, -deep * 0.9]].map(([x, y]) => new THREE.Vector2(x!, y!)), 20);

/**
 * The balance: a stand of two posts and a crossbar; a fork hung from the crossbar, in which the beam turns on its
 * pivot with its tongue standing up between the fork's cheeks; a beam two metres long, cut along its top in equal
 * parts (no numerals); five pans (one at each end, a cone-shaped one for weighing in water hung under the western,
 * two that can be moved along the beam) and a sliding weight.
 */
class Balance {
  readonly group = new THREE.Group();
  triangles = 0;
  readonly swing = new Swing();
  private readonly beam = new THREE.Group();
  private readonly pans: THREE.Group[] = [];
  private readonly middle = new THREE.Vector3();
  private readonly was = new THREE.Vector3();
  private placed = false;
  private last = -1;

  constructor(m: Medium) {
    this.group.name = "balance";
    const bright = brass(m, undefined, undefined, 0.42);
    const worn = brass(m, undefined, undefined, 0.78);
    const add = (parent: THREE.Object3D, parts: G[], material: THREE.Material, name: string): void => {
      const g = join(parts);
      const mesh = new THREE.Mesh(g, material);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      this.triangles += g.getAttribute("position").count / 3;
    };
    const B = BALANCE;
    // ---- the stand: one turned post under the pivot, on three feet, ending in the fork in which the beam turns
    // (after a review of 19 December 2026: two tall posts and a crossbar read as a gallows and hid the instrument)
    const stand: G[] = [];
    const neck = B.pivot - 0.16;
    stand.push(new THREE.CylinderGeometry(0.03, 0.045, neck - 0.1, 14).translate(0, 0.1 + (neck - 0.1) / 2, 0), new THREE.CylinderGeometry(0.1, 0.13, 0.1, 18).translate(0, 0.05, 0));
    for (const y of [0.34, neck * 0.55, neck - 0.04]) stand.push(new THREE.SphereGeometry(0.06, 14, 10).scale(1, 0.55, 1).translate(0, y, 0));
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + Math.PI / 2;
      stand.push(rod([0, 0.5, 0], [Math.cos(a) * 0.3, 0.015, Math.sin(a) * 0.42], 0.016, 8), new THREE.SphereGeometry(0.03, 8, 6).translate(Math.cos(a) * 0.3, 0.02, Math.sin(a) * 0.42));
    }
    // (the fork: a yoke on the post's head and two cheeks, either side of the beam and its tongue)
    stand.push(box(0.09, 0.05, 0.11, 0, neck, 0));
    for (const s of [-1, 1]) stand.push(box(0.05, 0.62, 0.012, 0, neck + 0.04, s * 0.045), new THREE.SphereGeometry(0.02, 8, 6).translate(0, neck + 0.68, s * 0.045));
    stand.push(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 10).rotateX(Math.PI / 2).translate(0, B.pivot, 0), rod([0, neck + 0.62, -0.045], [0, neck + 0.62, 0.045], 0.008, 6));
    add(this.group, stand, worn, "balance-stand");
    // ---- the beam, with its tongue, its cuts and its end hooks
    const beam: G[] = [box(B.beam, 0.04, 0.028, 0, -0.02, 0), new THREE.CylinderGeometry(0.004, 0.022, 0.36, 4).translate(0, 0.2, 0), new THREE.SphereGeometry(0.035, 12, 8)];
    for (let k = -24; k <= 24; k++) if (k !== 0) beam.push(box(0.004, k % 4 === 0 ? 0.014 : 0.008, 0.03, (k / 25) * (B.beam / 2), 0.02, 0));
    for (const s of [-1, 1]) beam.push(new THREE.TorusGeometry(0.022, 0.006, 6, 12).translate(s * (B.beam / 2 - 0.01), -0.03, 0));
    add(this.beam, beam, bright, "balance-beam");
    this.beam.position.set(0, B.pivot, 0);
    this.group.add(this.beam);
    // ---- the pans: each hangs from the beam by three chains and stays plumb
    const pan = (x: number, r: number, hang: number, kind: "bowl" | "cone" | "winged", under = 0): THREE.Group => {
      const g = new THREE.Group();
      const parts: G[] = [new THREE.TorusGeometry(0.018, 0.005, 6, 10).translate(0, -0.045, 0)];
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * TAU + 0.5;
        parts.push(rod([0, -0.06, 0], [Math.cos(a) * r * 0.96, -hang, Math.sin(a) * r * 0.96], 0.0035, 5));
      }
      const dish = kind === "cone" ? new THREE.ConeGeometry(r, r * 1.3, 20, 1, true).rotateX(Math.PI).translate(0, -r * 0.65, 0) : bowl(r, r * 0.5);
      if (kind === "winged") dish.scale(1.25, 1, 0.62);
      parts.push(dish.translate(0, -hang, 0));
      if (under > 0) {
        // (the pan for weighing in water hangs under this one, from its foot)
        parts.push(rod([0, -hang - r * 0.5, 0], [0, -hang - under + 0.03, 0], 0.0035, 5), new THREE.ConeGeometry(r * 0.85, r * 1.2, 20, 1, true).rotateX(Math.PI).translate(0, -hang - under - r * 0.6, 0));
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * TAU;
          parts.push(rod([0, -hang - under + 0.03, 0], [Math.cos(a) * r * 0.8, -hang - under, Math.sin(a) * r * 0.8], 0.003, 5));
        }
      }
      add(g, parts, bright, `balance-pan-${this.pans.length}`);
      g.position.set(x, -0.03, 0);
      this.beam.add(g);
      this.pans.push(g);
      return g;
    };
    pan(-(B.beam / 2 - 0.01), 0.15, 0.52, "bowl", 0.42);
    pan(B.beam / 2 - 0.01, 0.15, 0.52, "bowl");
    pan(-0.46, 0.12, 0.62, "winged");
    pan(0.34, 0.12, 0.74, "bowl");
    // (the sliding weight, on the eastern arm)
    const weight = new THREE.Group();
    add(weight, [new THREE.TorusGeometry(0.026, 0.006, 6, 12), rod([0, -0.03, 0], [0, -0.16, 0], 0.005, 6), new THREE.SphereGeometry(0.055, 14, 10).scale(1, 1.25, 1).translate(0, -0.22, 0), new THREE.SphereGeometry(0.016, 8, 6).translate(0, -0.3, 0)], worn, "balance-weight");
    weight.position.set(0.68, -0.02, 0);
    this.beam.add(weight);
    this.pans.push(weight);
    // ---- a set of weights on the plinth beside it: nine, each half the one before
    const set: G[] = [];
    for (let k = 0; k < 9; k++) {
      const r = 0.085 * 0.86 ** k;
      set.push(new THREE.CylinderGeometry(r * 0.82, r, r * 1.3, 8).translate(-1.0 + k * 0.17 + (k * k) * -0.004, r * 0.65, 0.36), new THREE.SphereGeometry(r * 0.3, 8, 6).translate(-1.0 + k * 0.17 + (k * k) * -0.004, r * 1.4, 0.36));
    }
    add(this.group, set, worn, "balance-weights");
    this.pose();
  }

  private pose(): void {
    this.beam.rotation.z = this.swing.theta;
    this.pans.forEach((p, i) => {
      // (plumb, less the lag of a hanging thing; the longer chains lag a little more)
      p.rotation.z = -this.swing.theta + this.swing.lag * (0.8 + i * 0.12);
    });
  }

  /** Each frame: `eye` is where the diver is, in the world. */
  update(time: number, eye: { x: number; y: number; z: number }): void {
    if (!this.placed) {
      this.group.updateWorldMatrix(true, false);
      this.middle.setFromMatrixPosition(this.group.matrixWorld);
      this.middle.y += BALANCE.pivot;
      this.was.set(eye.x, eye.y, eye.z);
      this.placed = true;
    }
    const dt = this.last < 0 ? 0 : Math.max(0, Math.min(0.1, time - this.last));
    this.last = time;
    const far = Math.hypot(eye.x - this.middle.x, eye.y - this.middle.y, eye.z - this.middle.z);
    const speed = dt > 0 ? Math.min(3, Math.hypot(eye.x - this.was.x, eye.y - this.was.y, eye.z - this.was.z) / dt) : 0;
    this.was.set(eye.x, eye.y, eye.z);
    this.swing.step(dt, push(eye.x - this.middle.x, far, speed, BALANCE.wakes), time);
    this.pose();
  }
}

export class MeasuringWell {
  readonly group = new THREE.Group();
  triangles = 0;
  /** the height of the block's top in the world */
  readonly floor: number;
  readonly x: number;
  readonly z: number;
  private readonly balance: Balance;
  private readonly lumps: [number, number, number][] = [];

  /** The height of the block's top where it stands: the shaft's floor is a step over the highest ground under the shaft. */
  static floorOver(terrain: Terrain, at: { x: number; z: number }): number {
    let high = -1e9;
    for (let x = -SHAFT.half - 1; x <= BLOCK.half; x += 1) for (let z = -SHAFT.half - 1; z <= SHAFT.half + 1; z += 1) high = Math.max(high, terrain.height(at.x + x, at.z + z));
    return high + 0.4 + SHAFT.deep;
  }

  constructor(terrain: Terrain, m: Medium, at: { x: number; z: number }, seed: number) {
    this.x = at.x;
    this.z = at.z;
    this.floor = MeasuringWell.floorOver(terrain, at);
    this.group.name = "measuring-well";
    this.group.position.set(at.x, this.floor, at.z);
    const rnd = seeded(seed ^ 0x6d656173);
    const add = (parts: G[], material: THREE.Material, name: string): void => {
      const g = join(parts);
      const mesh = new THREE.Mesh(g, material);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      this.triangles += g.getAttribute("position").count / 3;
    };
    const [B, S, D] = [BLOCK.half, SHAFT.half, BLOCK.skirt];
    const stone: G[] = [];
    // ---- the block about the shaft: three plain walls, and the eastern with the tunnel through it
    stone.push(box(B * 2, D, B - S, 0, -D, -(B + S) / 2), box(B * 2, D, B - S, 0, -D, (B + S) / 2), box(B - S, D, S * 2, -(B + S) / 2, -D, 0));
    const T = TUNNEL;
    const eastWall: [number, number][] = [[S, 0], [S, SHAFT.deep], [-S, SHAFT.deep], [-S, 0], ...archLine(0, T.half, T.spring, T.apart).reverse()];
    stone.push(slab(eastWall, B - S).rotateY(Math.PI / 2).translate(S, -SHAFT.deep, 0));
    // (what is under the shaft's floor and the tunnel's)
    stone.push(box(B + S, D - SHAFT.deep, S * 2, (B - S) / 2, -D, 0));
    // (a course that stands out round the block's top, and one at the foot of the band)
    for (const [y, out, h] of [[-0.42, 0.22, 0.42], [-2.3, 0.12, 0.3]] as const) {
      stone.push(box(B * 2 + out * 2, h, out + 0.02, 0, y, -B - out / 2), box(B * 2 + out * 2, h, out + 0.02, 0, y, B + out / 2), box(out + 0.02, h, B * 2, -B - out / 2, y, 0), box(out + 0.02, h, B * 2, B + out / 2, y, 0));
    }
    // (a buttress at each corner and in the middle of the north and west faces, in two stages)
    for (const [x, z] of [[-B, -B], [B, -B], [-B, B], [B, B]] as const) stone.push(box(2.2, D - 3, 2.2, x, -D, z), box(1.7, 2.2, 1.7, x, -3, z));
    stone.push(box(2.4, D - 4.2, 0.9, 0, -D, -B - 0.45), box(0.9, D - 4.2, 2.4, -B - 0.45, -D, 0));
    // ---- the stairs inside the shaft: slabs standing out of the wall
    // (each is bonded into the wall and borne on a corbel of two stones under it, after a review of 19 December
    // 2026: bare slabs looked stuck on the wall)
    for (const s of steps()) {
      const [T, W, K] = [STAIRS.tread + 0.02, STAIRS.wide, STAIRS.thick];
      if (s.along === "x") {
        const to = Math.sign(s.z);
        stone.push(box(T, K, W, s.x, s.y - K, s.z), box(T, 0.24, W * 0.62, s.x, s.y - K - 0.24, to * (SHAFT.half - W * 0.31)), box(T, 0.26, W * 0.3, s.x, s.y - K - 0.5, to * (SHAFT.half - W * 0.15)));
      } else {
        stone.push(box(W, K, T, s.x, s.y - K, s.z), box(W * 0.62, 0.24, T, SHAFT.half - W * 0.31, s.y - K - 0.24, s.z), box(W * 0.3, 0.26, T, SHAFT.half - W * 0.15, s.y - K - 0.5, s.z));
      }
    }
    // ---- the flight up the southern face
    const c = CLIMB;
    for (let i = 0; i < c.steps; i++) {
      const top = -c.rise * (c.steps - 1 - i);
      stone.push(box(c.tread + 0.01, top + D, c.wide, c.x0 + c.tread * (i + 0.5), -D, B + c.wide / 2));
    }
    // ---- the kiosk over the shaft's mouth: north, south and east walls, each one arch; of the western, two stumps
    const K = KIOSK;
    const arch = archLine(0, K.half, K.spring, K.apart).reverse();
    const wall: [number, number][] = [[K.end, 0], [K.end, K.high], [-K.end, K.high], [-K.end, 0], ...arch];
    for (const side of [-1, 1]) stone.push(slab(wall, K.thick).translate(0, 0, side * K.at - K.thick / 2));
    stone.push(slab(wall, K.thick).rotateY(Math.PI / 2).translate(K.at - K.thick / 2, 0, 0));
    // (a cornice on the three that stand)
    stone.push(box(K.end * 2 + 0.3, 0.3, K.thick + 0.3, 0, K.high, -K.at), box(K.end * 2 + 0.3, 0.3, K.thick + 0.3, 0, K.high, K.at), box(K.thick + 0.3, 0.3, K.end * 2 + 0.3, K.at, K.high, 0));
    // (the western wall's two piers, broken down in steps)
    for (const [z0, tall] of [[-K.end, 2.2], [K.half, 3.1]] as const) {
      const long = K.end - K.half;
      stone.push(box(K.thick, tall, long, -K.at, 0, z0 + long / 2), box(K.thick, 0.5, long * 0.6, -K.at, tall, z0 + long * (z0 < 0 ? 0.3 : 0.7)), box(K.thick * 0.7, 0.5, long * 0.3, -K.at, tall + 0.5, z0 + long * (z0 < 0 ? 0.15 : 0.85)));
    }
    add(stone, ashlar(m), "well-masonry");

    // ---- the column: a base, sixteen cubits of eight-sided marble each parted from the next by a cut, a capital
    const marble: G[] = [];
    const foot = -SHAFT.deep;
    marble.push(new THREE.CylinderGeometry(0.62, 0.7, COLUMN.base * 0.55, 8).rotateY(Math.PI / 8).translate(0, foot + COLUMN.base * 0.275, 0), new THREE.CylinderGeometry(0.42, 0.55, COLUMN.base * 0.45, 8).rotateY(Math.PI / 8).translate(0, foot + COLUMN.base * 0.775, 0));
    for (let k = 0; k < COLUMN.cubits; k++) {
      const y0 = foot + COLUMN.base + k * CUBIT;
      marble.push(new THREE.CylinderGeometry(COLUMN.r, COLUMN.r, CUBIT - 0.03, 8).rotateY(Math.PI / 8).translate(0, y0 + (CUBIT - 0.03) / 2, 0), new THREE.CylinderGeometry(COLUMN.r - 0.03, COLUMN.r - 0.03, 0.03, 8).rotateY(Math.PI / 8).translate(0, y0 + CUBIT - 0.015, 0));
      // (each cubit is cut again in six on one face and in two on the next: short cuts, no numerals)
      for (let j = 1; j < 6; j++) marble.push(box(0.11, 0.008, 0.012, 0, y0 + (j / 6) * CUBIT, COLUMN.r * Math.cos(Math.PI / 8) + 0.004));
      marble.push(box(0.012, 0.008, 0.14, COLUMN.r * Math.cos(Math.PI / 8) + 0.004, y0 + CUBIT / 2, 0));
    }
    const head = COLUMN_TOP - COLUMN.capital;
    marble.push(new THREE.CylinderGeometry(0.3, COLUMN.r, 0.08, 8).rotateY(Math.PI / 8).translate(0, head + 0.04, 0), new THREE.CylinderGeometry(0.46, 0.28, COLUMN.capital - 0.26, 8).rotateY(Math.PI / 8).translate(0, head + 0.08 + (COLUMN.capital - 0.26) / 2, 0), box(1.0, 0.18, 1.0, 0, COLUMN_TOP - 0.18, 0));
    // (the plinth of the balance, and a kerb round the shaft's mouth, one stone of it gone)
    marble.push(box(3.0, BALANCE.plinth, 1.1, BALANCE.x, 0, BALANCE.z));
    for (const [x, z, w, d] of [[0, -S - 0.2, S * 2 + 0.8, 0.4], [0, S + 0.2, S * 2 + 0.8, 0.4], [S + 0.2, 0, 0.4, S * 2], [-S - 0.2, 1.3, 0.4, S * 2 - 2.6]] as const) marble.push(box(w, 0.32, d, x, 0, z));
    add(marble, marbleMaterial(m, false), "well-marble");

    // ---- timber: the beam over the column, spanning the shaft, with two ties to the walls
    add([box(COLUMN.beam, COLUMN.beam, S * 2 + 1.2, 0, COLUMN_TOP, 0), box(S * 2 + 1.2, 0.2, 0.2, 0, COLUMN_TOP + COLUMN.beam, 0)], timberMaterial(), "well-beam");

    // ---- what fell: the western wall of the kiosk, on the block's top and in the shaft; sand in drifts
    const fallen: G[] = [];
    const heaps: G[] = [];
    // (a heap of sand is a bell that thins to nothing at its edge, never a disc with a lip; a drift is several,
    // of different sizes, run together: after a review of 19 December 2026)
    const bell = Array.from({ length: 12 }, (_, i) => new THREE.Vector2(Math.max(0.001, i / 11), (Math.cos((i / 11) * Math.PI) + 1) / 2));
    const dome = (rx: number, ry: number, rz: number, x: number, y: number, z: number): G => new THREE.LatheGeometry(bell, 26).scale(rx * 1.25, ry * 1.2, rz * 1.25).rotateY(x * 1.7 + z).translate(x, y - 0.01, z);
    const drift = (x: number, y: number, z: number, size: number, high: number): void => {
      for (let k = 0; k < 4; k++) {
        const a = rnd() * TAU, off = k === 0 ? 0 : size * (0.45 + rnd() * 0.5);
        heaps.push(dome(size * (0.55 + rnd() * 0.7), high * (0.5 + rnd() * 0.6), size * (0.5 + rnd() * 0.6), x + Math.cos(a) * off, y, z + Math.sin(a) * off));
      }
    };
    /** A fallen stone: a block whose eight corners are each knocked a little out of true, so no two are alike. */
    const stoneOf = (w: number, h: number, d: number): G => {
      const g = new THREE.BoxGeometry(w, h, d);
      const knock = Array.from({ length: 8 }, () => [(rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3] as const);
      const at = g.getAttribute("position");
      for (let i = 0; i < at.count; i++) {
        const k = knock[(at.getX(i) > 0 ? 1 : 0) + (at.getY(i) > 0 ? 2 : 0) + (at.getZ(i) > 0 ? 4 : 0)]!;
        at.setXYZ(i, at.getX(i) * (1 + k[0]), at.getY(i) * (1 + k[1]), at.getZ(i) * (1 + k[2]));
      }
      const flat = g.toNonIndexed();
      flat.computeVertexNormals();
      return flat;
    };
    const strew = (count: number, cx: number, cz: number, sx: number, sz: number, big: number): void => {
      for (let i = 0; i < count; i++) {
        const [x, z] = [cx + (rnd() - 0.5) * 2 * sx, cz + (rnd() - 0.5) * 2 * sz];
        const ground = floorOf(x, z);
        if (ground === null || Math.hypot(x, z) < 0.9) continue;
        const [w, h, d] = [(0.55 + rnd() * 0.6) * big, (0.4 + rnd() * 0.15) * big, (0.4 + rnd() * 0.35) * big];
        const lift = ground < 0 ? rnd() * 0.5 : Math.max(0, 1 - Math.abs(x - cx) / sx) * rnd() * 0.7;
        // (each lies part sunk in the silt that has gathered about it)
        fallen.push(stoneOf(w, h, d).rotateX((rnd() - 0.5) * 1.3).rotateY(rnd() * TAU).rotateZ((rnd() - 0.5) * 1.3).translate(x, ground + h * 0.18 + lift, z));
        if (rnd() < 0.8) heaps.push(dome(w * (0.9 + rnd() * 0.5), 0.14 + rnd() * 0.12, w * (0.8 + rnd() * 0.5), x + (rnd() - 0.5) * 0.4, ground, z + (rnd() - 0.5) * 0.4));
        if (w > 0.95) this.lumps.push([x, ground + h * 0.8 + lift, z]);
      }
    };
    strew(46, -K.at - 0.6, 0, 2.2, 4.6, 1);
    strew(16, -1.6, 0.4, 1.3, 2.4, 0.9);
    strew(8, 6.6, 6.6, 1.6, 1.6, 0.8);
    add(fallen, lumpMaterial(m, STONE.mul(0.95), 1.1), "well-fallen");
    for (let k = 0; k < 7; k++) heaps.push(dome(1.0 + rnd(), 0.22 + rnd() * 0.25, 1.0 + rnd(), (rnd() - 0.5) * 4.6, -SHAFT.deep - 0.03, (rnd() - 0.5) * 4.6));
    // (silt along the tunnel's floor, thinning to nothing well inside its mouth)
    heaps.push(dome(2.0, 0.22, 0.62, S + 2.6, -SHAFT.deep, 0.15), dome(1.2, 0.14, 0.5, S + 0.6, -SHAFT.deep, -0.2));
    for (const [x, z] of [[-7.2, -7.0], [7.0, -2.6], [-6.6, 6.4], [2.6, 7.2], [7.2, 3.4]] as const) drift(x, 0, z, 1.0 + rnd() * 0.6, 0.16 + rnd() * 0.1);
    add(heaps, sandMaterial(m), "well-sand");

    // ---- the balance, on its plinth
    this.balance = new Balance(m);
    this.balance.group.position.set(BALANCE.x, BALANCE.plinth, BALANCE.z);
    this.group.add(this.balance.group);
    this.triangles += this.balance.triangles;
  }

  /** Each frame: the balance answers the water the diver moves. */
  update(time: number, eye: { x: number; y: number; z: number }): void {
    this.balance.update(time, eye);
  }

  /** Where the museum's records are met here, in the world. */
  plaques(): { id: string; x: number; y: number; z: number; r: number; note: string; also: string[] }[] {
    return PLAQUES.map((p) => ({ id: p.id, x: this.x + p.x, y: this.floor + p.y, z: this.z + p.z, r: p.r, note: p.note, also: [...p.also] }));
  }

  /** Where a diver cannot pass, in the world. */
  solids(): Solid[] {
    return solidsOf().map((s) => ({ ...s, x: this.x + s.x, y: this.floor + s.y, z: this.z + s.z }));
  }

  /** The height of what the place gives a diver to swim over (the block's top, the shaft's floor, the tunnel's), or nothing outside it. */
  floorAt(x: number, z: number): number | null {
    const h = floorOf(x - this.x, z - this.z);
    return h === null ? null : this.floor + h;
  }

  /** How far into the place's dusk a spot of the sea is, 0 to 1. */
  dusk(x: number, z: number): number {
    const t = Math.max(0, Math.min(1, (DUSK.far - Math.hypot(x - this.x, z - this.z)) / (DUSK.far - DUSK.near)));
    return t * t * (3 - 2 * t);
  }

  /** The sheltered water inside the shaft, about the column half-way down, where a shoal rests by day. */
  shelter(): { x: number; y: number; z: number; r: number; deep: number; count: number } {
    return { x: this.x - 1.2, y: this.floor - SHAFT.deep * 0.45, z: this.z - 1.0, r: 1.3, deep: 1.6, count: 44 };
  }

  /** Points in the world with the way each faces, for whoever sets corals: on the kiosk's walls, the larger fallen stones, the block's top by its edge, and the ground at its foot. */
  footings(seed: number): { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] {
    const rnd = seeded(seed + 1291);
    const out: { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] = [];
    const K = KIOSK;
    for (let i = 0; i < 30; i++) {
      const along = (rnd() - 0.5) * 2 * K.end;
      const side = Math.floor(rnd() * 3);
      const [x, z] = side === 0 ? [along, -K.at] : side === 1 ? [along, K.at] : [K.at, along];
      out.push({ x: this.x + x, y: this.floor + K.high + 0.3, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.7, most: 0.36 });
    }
    for (const [x, y, z] of this.lumps) out.push({ x: this.x + x, y: this.floor + y, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.8, most: 0.3 });
    for (let i = 0; i < 26; i++) {
      const along = (rnd() - 0.5) * 2 * (BLOCK.half - 0.6);
      const edge = Math.floor(rnd() * 3);
      // (the north, east and west edges; the south has the steps, and the balance's plinth is kept clear)
      const [x, z] = edge === 0 ? [along, -BLOCK.half + 0.5] : edge === 1 ? [BLOCK.half - 0.5, along] : [-BLOCK.half + 0.5, along];
      if (edge === 0 && Math.abs(x - BALANCE.x) < 2.4) continue;
      if (edge === 1 && Math.abs(z) < 1.6) continue;
      out.push({ x: this.x + x, y: this.floor, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.75, most: 0.34 });
    }
    for (let i = 0; i < 70; i++) {
      const along = (rnd() - 0.5) * 2 * (BLOCK.half + 2);
      const edge = Math.floor(rnd() * 3);
      const off = BLOCK.half + 1.4 + rnd() * 2.6;
      const [x, z] = edge === 0 ? [along, -off] : edge === 1 ? [-off, along] : [off, along];
      // (the tunnel's mouth is kept clear)
      if (edge === 2 && Math.abs(z) < 2.2) continue;
      out.push({ x: this.x + x, y: 1e9, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.85 });
    }
    return out;
  }

  info(): Record<string, unknown> {
    const s = this.balance.swing;
    return { at: [this.x, Number(this.floor.toFixed(2)), this.z], shaftFloor: Number((this.floor - SHAFT.deep).toFixed(2)), triangles: Math.round(this.triangles), columnTop: Number((this.floor + COLUMN_TOP).toFixed(2)), kioskApex: Number((this.floor + KIOSK_APEX).toFixed(2)), balance: { theta: Number(s.theta.toFixed(4)), lag: Number(s.lag.toFixed(4)) } };
  }
}
