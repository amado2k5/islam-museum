// DIVE: the Wheel of Waters, the third historic place of the sea (19 December 2026, at the founder's word).
//
// What it is: a great water wheel and the aqueduct it fed, DIVE's own, after the norias of Hama on the Orontes: a
// timber wheel seventeen metres across standing in its race, a tower that took the water it lifted, an aqueduct of
// banded stone on pointed arches (one of them fallen), and at the aqueduct's foot an eight-sided basin with a pump on
// a pedestal. The pump is the relic: DIVE's own model after the pump with two cylinders that al-Jazari described in
// 1206. As the diver comes near, the wheel turns faster and the pump begins to work.
//
// What it is not: no real wheel, aqueduct or pump is copied; nothing here is a place of worship; there is no
// writing, no imitation of writing and no figure of any living thing. The banded stone (pale limestone and dark
// basalt in courses) is the masonry of medieval Syria.
//
// Everything is drawn in the shader from where a point is; nothing is fetched. The plan is in plan.ts.
import * as THREE from "three/webgpu";
import { abs, atan, dot, float, floor, fract, max, min, mix, mod, mx_fractal_noise_float, mx_noise_float, normalLocal, normalView, normalWorld, positionLocal, positionViewDirection, positionWorld, pow, smoothstep, step, vec2, vec3 } from "three/tsl";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import { brass } from "../court/astrolabe";
import { seen } from "../court/court";
import { bumped } from "../floor";
import { type Medium, daylight } from "../optics";
import { seeded } from "../reef/rocks";
import { type G, type Laid, MORTAR, type N, SAND, archLine, archOut, band, box, finish, hash, join, marbleMaterial, sandMaterial, slab } from "../observatory/observatory";
import { SPECKS, Stirred } from "./stir";
import { APEX, AQUEDUCT, BASIN, DUSK, FLUME, PARAPET, PIER, PLAQUES, PUMP, QUAY, RACE, TOWER, WHEEL, floorOf, piers, solidsOf } from "./plan";

const TAU = Math.PI * 2;
/** the pale limestone and the dark basalt of banded Syrian masonry, and old timber */
const LIME = vec3(0.5, 0.47, 0.38);
const LIME_DEEP = vec3(0.4, 0.37, 0.3);
const BASALT = vec3(0.115, 0.115, 0.125);
const CLAY = vec3(0.42, 0.25, 0.16);

// ---------------------------------------------------------------------------------------------------------------
// Surfaces

/**
 * Banded masonry: dressed blocks in courses, one course in three of dark basalt and the others of pale limestone.
 * With `arched`, the face of the aqueduct: round each arch a ring of wedge stones, dark and pale by turns.
 */
function ablaq(m: Medium, arched: boolean): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const nl = normalLocal as N;
  const y = pl.y;
  // (along the face: east and west on a face that looks north or south, north and south on one that looks east or west)
  const u = mix(pl.x, pl.z, step(0.5, abs(nl.x)));
  const course = y.div(0.42);
  const row = floor(course);
  const along = u.div(0.95).add(mod(row, 2).mul(0.5));
  const edge = (f: N, w: number): N => max(smoothstep(w, w * 0.4, f), smoothstep(1 - w, 1 - w * 0.4, f));
  let joint: N = max(edge(fract(course), 0.06), edge(fract(along), 0.035));
  const tone = hash(vec2(floor(along), row));
  const dark = float(1).sub(step(0.5, mod(row, 3)));
  const worn = mx_noise_float(vec3(u.mul(1.3), y.mul(1.3), 5.1)).mul(0.5).add(0.5);
  let stone: N = mix(mix(LIME, LIME_DEEP, tone), BASALT.mul(mix(float(0.94), float(1.1), tone)), dark);
  if (arched) {
    const o = AQUEDUCT.open;
    const span = AQUEDUCT.arches[1]! - AQUEDUCT.arches[0]!;
    const px = fract(pl.x.sub(AQUEDUCT.arches[0]!).div(span).add(0.5)).sub(0.5).mul(span);
    const d = archOut(px, y, -1, o.spring, o.half, o.apart);
    const ring = band(d, 0.0, 0.62, 0.01).mul(smoothstep(0.5, 0.9, abs(nl.z)));
    // (how far round the arch a point is, in metres: the wedge stones are counted by it)
    const round = min(y, float(o.spring)).add(atan(max(y.sub(o.spring), 0), abs(px).add(o.apart)).mul(o.half + o.apart + 0.3));
    const wedge = round.div(0.5);
    const wedgeDark = step(0.5, mod(floor(wedge), 2));
    const wedgeJoint = max(edge(fract(wedge), 0.07), band(d, 0.58, 0.66, 0.012));
    stone = mix(stone, mix(mix(LIME, LIME_DEEP, hash(vec2(floor(wedge), 7.7))), BASALT.mul(1.1), wedgeDark), ring);
    joint = mix(joint, wedgeJoint, ring);
  }
  // (what looks up is the top of a wall: its flags, pale)
  const top = smoothstep(0.6, 0.9, nl.y);
  const flag = max(edge(fract(pl.x.div(1.1)), 0.03), edge(fract(pl.z.div(0.7).add(floor(pl.x.div(1.1)).mul(0.5))), 0.04));
  const colour = mix(mix(stone.mul(mix(float(0.84), float(1.08), worn)), MORTAR.mul(0.7), joint), mix(LIME_DEEP.mul(mix(float(0.8), float(1.05), worn)), MORTAR.mul(0.6), flag), top);
  const laid: Laid = { colour, glazed: float(0), height: float(1).sub(mix(joint, flag, top)).mul(0.012).add(worn.mul(0.004)) };
  return finish(m, laid, y, 1.1);
}

/** The quay: flags of pale stone on top with sand in drifts, dark rough courses on its sides; its sunk floors are in shade. */
function quayMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const pw = positionWorld as N;
  const top = smoothstep(0.6, 0.9, (normalLocal as N).y);
  const g: N = vec2(pl.x.div(1.35), pl.z.div(0.9).add(floor(pl.x.div(1.35)).mul(0.37)));
  const q: N = fract(g).sub(0.5);
  const joint = smoothstep(0.455, 0.49, max(abs(q.x), abs(q.y)));
  const tone = hash(floor(g));
  const flags = mix(mix(vec3(0.4, 0.39, 0.34), vec3(0.3, 0.3, 0.28), tone).mul(mix(float(0.84), float(1.06), mx_noise_float(pw.mul(2.1)).mul(0.5).add(0.5))), MORTAR.mul(0.55), joint);
  const drift = smoothstep(0.44, 0.68, mx_fractal_noise_float(pw.mul(0.4).add(vec3(1.7, 0, 5.2)), 3, 2, 0.5).mul(0.5).add(0.5).add(float(1).sub(step(-0.05, pl.y)).mul(0.26))).mul(top);
  const sand = SAND.mul(mix(float(0.66), float(0.92), mx_noise_float(pw.mul(24)).mul(0.5).add(0.5)));
  const course = smoothstep(0.1, 0.04, abs(fract(pl.y.div(0.5)).sub(0.5)).sub(0.5).abs());
  const side = mix(BASALT.mul(1.5), LIME_DEEP.mul(0.7), mx_fractal_noise_float(pw.mul(0.9), 3, 2, 0.5).mul(0.5).add(0.5)).mul(float(1).sub(course.mul(0.4)));
  const sunk = float(1).sub(step(-0.05, pl.y)).mul(0.38);
  const laid: Laid = {
    colour: mix(side, mix(flags, sand, drift.mul(0.92)), top).mul(float(1).sub(sunk)),
    glazed: float(0),
    height: float(1).sub(joint).mul(0.006).mul(float(1).sub(drift)).add(drift.mul(mx_noise_float(pw.mul(5)).mul(0.012))),
  };
  return finish(m, laid, pl.y.add(1), 0.8);
}

/** One stone, pale or dark or fired clay, with no courses: fallen blocks, posts and jars. */
export function lumpMaterial(m: Medium, colour: N, much = 1.2): THREE.MeshStandardNodeMaterial {
  const pw = positionWorld as N;
  const tone = mx_fractal_noise_float(pw.mul(2.6), 3, 2, 0.55).mul(0.5).add(0.5);
  const laid: Laid = { colour: (colour as N).mul(mix(float(0.7), float(1.12), tone)), glazed: float(0), height: tone.mul(0.014) };
  return finish(m, laid, (positionLocal as N).y.add(0.4), much);
}

/**
 * Old timber. Its grain, its weed and its crust are laid in the timber's own frame and not the sea's, so that they
 * turn with the wheel.
 */
export function timberMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const pl = positionLocal as N;
  const grain = mx_fractal_noise_float(vec3(pl.x.mul(9), pl.y.mul(5), pl.z.mul(5)), 3, 2.2, 0.55).mul(0.5).add(0.5);
  const weed = smoothstep(0.02, 0.34, mx_fractal_noise_float(pl.mul(0.8).add(vec3(3.3, 8.1, 1.2)), 3, 2, 0.5));
  const crust = smoothstep(0.3, 0.46, mx_fractal_noise_float(pl.mul(1.9).add(vec3(7.4, 2.2, 9.6)), 3, 2.1, 0.6));
  let colour: N = mix(vec3(0.2, 0.135, 0.085), vec3(0.085, 0.065, 0.055), grain);
  colour = mix(colour, mix(vec3(0.12, 0.17, 0.09), vec3(0.2, 0.22, 0.12), grain), weed.mul(0.7));
  colour = mix(colour, mix(vec3(0.27, 0.18, 0.2), vec3(0.36, 0.33, 0.3), grain), crust.mul(0.6));
  material.colorNode = colour;
  material.roughnessNode = float(0.93);
  material.metalnessNode = float(0);
  material.normalNode = seen(bumped(normalWorld as N, positionWorld as N, grain.mul(0.012).add(crust.mul(0.01))) as N);
  return material;
}

// ---------------------------------------------------------------------------------------------------------------
// Parts

/** A rod from `a` to `b`, `r` thick. */
export function rod(a: readonly [number, number, number], b: readonly [number, number, number], r: number, sides = 10): G {
  const from = new THREE.Vector3(...a);
  const to = new THREE.Vector3(...b);
  const g = new THREE.CylinderGeometry(r, r, from.distanceTo(to), sides);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
  return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}
/** A water jar of the wheel's kind: a belly, a neck and a lip, standing on y = 0, `high` tall. */
export function jar(high: number): G {
  const profile: [number, number][] = [[0.0, 0], [0.16, 0.02], [0.3, 0.2], [0.34, 0.42], [0.27, 0.66], [0.15, 0.8], [0.13, 0.9], [0.19, 1.0], [0.16, 1.0], [0.1, 0.9]];
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r * high, y * high)), 12);
}
/** A toothed wheel lying flat (its axle upright), a radius of `r`, `teeth` teeth. */
function gear(r: number, thick: number, teeth: number): G {
  const parts: G[] = [new THREE.CylinderGeometry(r, r, thick, 40), new THREE.CylinderGeometry(r * 0.28, r * 0.28, thick * 2.2, 16)];
  for (let k = 0; k < teeth; k++) parts.push(new THREE.BoxGeometry(r * 0.2, thick, r * 0.14).translate(r * 1.06, 0, 0).rotateY((k / teeth) * TAU));
  // (four round windows cut in it are shown as four studs: the wheel is solid brass)
  for (let k = 0; k < 4; k++) parts.push(new THREE.CylinderGeometry(r * 0.1, r * 0.1, thick * 1.3, 12).translate(r * 0.6, 0, 0).rotateY((k / 4) * TAU + 0.4));
  return join(parts);
}

/**
 * The pump: two cylinders lying end to end, a piston rod in each, an arm that swings between them on a pivot, a
 * toothed wheel lying flat whose pin drives the arm, an upright toothed wheel that turns it, and the two pipes that
 * rise from the cylinders and join in one. Built about the middle of its bed, a little over a metre and a half long.
 */
class Pump {
  readonly group = new THREE.Group();
  triangles = 0;
  /** how hard it works, 0 to 1 */
  work = 0;
  /** radians a second: how fast its flat wheel turns now */
  rate = 0;
  /** radians: how far its flat wheel has turned */
  phase = 0.6;
  private last = -1;
  private readonly flat = new THREE.Group();
  private readonly upright = new THREE.Group();
  private readonly arm = new THREE.Group();
  private readonly rods: THREE.Mesh[] = [];
  private readonly middle = new THREE.Vector3();
  private placed = false;

  constructor(m: Medium) {
    this.group.name = "pump";
    const bright = brass(m, undefined, undefined, 0.45);
    const worn = brass(m, undefined, undefined, 0.8);
    const add = (parent: THREE.Object3D, g: G, material: THREE.Material, name: string): THREE.Mesh => {
      const mesh = new THREE.Mesh(g, material);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      this.triangles += g.getAttribute("position").count / 3;
      return mesh;
    };
    // ---- what stands still: the bed, the two cylinders in their saddles, the pivot, the posts, the pipes
    const still: G[] = [new THREE.BoxGeometry(1.62, 0.07, 0.72).translate(0, 0.035, 0)];
    for (const s of [-1, 1]) {
      still.push(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 28).rotateZ(Math.PI / 2).translate(s * 0.53, 0.3, 0));
      for (const x of [0.27, 0.53, 0.79]) still.push(new THREE.CylinderGeometry(0.185, 0.185, 0.035, 28).rotateZ(Math.PI / 2).translate(s * x, 0.3, 0));
      still.push(new THREE.BoxGeometry(0.12, 0.17, 0.34).translate(s * 0.4, 0.15, 0), new THREE.BoxGeometry(0.12, 0.17, 0.34).translate(s * 0.66, 0.15, 0));
      // (the delivery pipe: up from the cylinder, over, and into the one that rises in the middle)
      still.push(rod([s * 0.62, 0.42, 0], [s * 0.62, 0.74, 0], 0.045), rod([s * 0.62, 0.74, 0], [s * 0.06, 1.0, -0.2], 0.045), new THREE.SphereGeometry(0.06, 12, 8).translate(s * 0.62, 0.74, 0));
      // (and the valve box where the water came in, under the cylinder's end)
      still.push(new THREE.BoxGeometry(0.16, 0.14, 0.16).translate(s * 0.74, 0.14, 0.2));
    }
    still.push(rod([0, 0.07, -0.2], [0, 1.42, -0.2], 0.06, 14), new THREE.CylinderGeometry(0.085, 0.085, 0.05, 16).translate(0, 1.38, -0.2), new THREE.CylinderGeometry(0.042, 0.06, 0.13, 16).translate(0, 1.47, -0.2), new THREE.TorusGeometry(0.048, 0.012, 6, 16).rotateX(Math.PI / 2).translate(0, 1.53, -0.2), new THREE.SphereGeometry(0.085, 14, 10).translate(0, 1.0, -0.2));
    still.push(rod([0, 0.07, -0.3], [0, 0.34, -0.3], 0.035), rod([0, 0.07, 0.16], [0, 0.5, 0.16], 0.03));
    // (the stand of the upright wheel and its shaft)
    still.push(new THREE.BoxGeometry(0.1, 0.72, 0.1).translate(0.3, 0.43, 0.46), new THREE.BoxGeometry(0.1, 0.72, 0.1).translate(-0.3, 0.43, 0.46));
    add(this.group, join(still), worn, "pump-bed");
    // ---- the toothed wheel that lies flat, with the pin that drives the arm
    add(this.flat, join([gear(0.24, 0.045, 20), rod([0.15, -0.2, 0], [0.15, 0.02, 0], 0.022)]), bright, "pump-wheel");
    this.flat.position.set(0, 0.52, 0.16);
    this.group.add(this.flat);
    // ---- the upright wheel that turns it, on its shaft
    add(this.upright, join([gear(0.2, 0.04, 16).rotateZ(Math.PI / 2), rod([-0.38, 0, 0], [0.38, 0, 0], 0.025)]), bright, "pump-drive");
    this.upright.position.set(0, 0.765, 0.46);
    this.group.add(this.upright);
    // ---- the arm: it swings on its pivot, and carries the two piston rods with it
    add(this.arm, join([new THREE.BoxGeometry(0.05, 0.035, 0.72).translate(0, 0, 0.36), new THREE.CylinderGeometry(0.05, 0.05, 0.07, 14)]), bright, "pump-arm");
    this.arm.position.set(0, 0.3, -0.3);
    this.group.add(this.arm);
    for (const s of [-1, 1]) {
      const mesh = add(this.group, join([new THREE.CylinderGeometry(0.03, 0.03, 0.34, 12).rotateZ(Math.PI / 2), new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12).rotateZ(Math.PI / 2).translate(-s * 0.16, 0, 0)]), bright, `pump-rod-${s < 0 ? "west" : "east"}`);
      mesh.position.set(s * 0.16, 0.3, 0);
      this.rods.push(mesh);
    }
    this.set(this.phase);
  }

  /** Stand it with the flat wheel turned by `phase` radians. */
  set(phase: number): void {
    this.flat.rotation.y = phase;
    this.upright.rotation.x = -phase * (20 / 16);
    // (the pin on the wheel holds the arm: the arm points from its pivot to the pin)
    const pinX = 0.15 * Math.cos(phase);
    const pinZ = 0.16 - 0.15 * Math.sin(phase);
    const swing = Math.atan2(pinX, pinZ + 0.3);
    this.arm.rotation.y = swing;
    const push = Math.tan(swing) * 0.3;
    this.rods[0]!.position.x = -0.16 + push;
    this.rods[1]!.position.x = 0.16 + push;
  }

  /** Each frame: `eye` is where the diver is, in the world. */
  update(time: number, eye: { x: number; y: number; z: number }): void {
    if (!this.placed) {
      this.group.updateWorldMatrix(true, false);
      this.group.getWorldPosition(this.middle);
      this.placed = true;
    }
    const far = Math.hypot(eye.x - this.middle.x, eye.y - this.middle.y, eye.z - this.middle.z);
    const t = Math.max(0, Math.min(1, (PUMP.wakes - far) / (PUMP.wakes - PUMP.works)));
    this.work = t * t * (3 - 2 * t);
    const dt = this.last < 0 ? 0 : Math.max(0, Math.min(0.1, time - this.last));
    this.last = time;
    this.rate = this.work * 1.5;
    this.phase = (this.phase + dt * this.rate) % TAU;
    this.set(this.phase);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The place

export class Noria {
  readonly group = new THREE.Group();
  triangles = 0;
  /** the height of its quay in the world */
  readonly floor: number;
  readonly x: number;
  readonly z: number;
  private readonly wheel = new THREE.Group();
  private readonly pump: Pump;
  private readonly lumps: [number, number, number][] = [];
  /** the silt the machinery stirs up (stir.ts), and the specks that show it */
  private readonly stirred: Stirred;
  private readonly specks: THREE.InstancedMesh;
  private readonly speck = new THREE.Matrix4();
  /** the soft cloud about every other speck */
  private readonly puffs: THREE.InstancedMesh;
  private turned = 0.3;
  private last = -1;
  /** how fast the wheel turns now, radians a second */
  speed: number = WHEEL.slow;

  /** The height of the quay where it stands: a step over the highest ground under it. */
  static floorOver(terrain: Terrain, at: { x: number; z: number }): number {
    let high = -1e9;
    for (let x = QUAY.x0; x <= QUAY.x1; x += 2) for (let z = QUAY.z0; z <= QUAY.z1; z += 2) high = Math.max(high, terrain.height(at.x + x, at.z + z));
    return high + 0.3;
  }

  constructor(terrain: Terrain, m: Medium, at: { x: number; z: number }, seed: number) {
    this.x = at.x;
    this.z = at.z;
    this.floor = Noria.floorOver(terrain, at);
    this.group.name = "noria";
    this.group.position.set(at.x, this.floor, at.z);
    const rnd = seeded(seed ^ 0x6e6f7269);
    const add = (parts: G[], material: THREE.Material, name: string, parent: THREE.Object3D = this.group): void => {
      const g = join(parts);
      const mesh = new THREE.Mesh(g, material);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      this.triangles += g.getAttribute("position").count / 3;
    };
    const stone = ablaq(m, false);
    const pale = lumpMaterial(m, LIME);
    const dark = lumpMaterial(m, BASALT.mul(1.5));
    const clay = lumpMaterial(m, CLAY, 0.9);
    const timber = timberMaterial();
    const dome = (rx: number, ry: number, rz: number, x: number, y: number, z: number): G => new THREE.SphereGeometry(1, 22, 6, 0, TAU, 0, Math.PI / 2).scale(rx, ry * 1.5, rz).rotateY(x * 1.7 + z).translate(x, y - ry * 0.5, z);

    // ---- the quay: a stone embankment in two parts with the race between them, the basin cut in the western one
    const rect = (x0: number, x1: number): THREE.Shape => new THREE.Shape([new THREE.Vector2(x0, QUAY.z0), new THREE.Vector2(x1, QUAY.z0), new THREE.Vector2(x1, QUAY.z1), new THREE.Vector2(x0, QUAY.z1)]);
    const west = rect(QUAY.x0, RACE.x0);
    const hole: THREE.Vector2[] = [];
    for (let k = 0; k < 8; k++) hole.push(new THREE.Vector2(BASIN.x + Math.cos(Math.PI / 8 + (k * TAU) / 8) * (BASIN.r - BASIN.kerb), BASIN.z + Math.sin(Math.PI / 8 + (k * TAU) / 8) * (BASIN.r - BASIN.kerb)));
    west.holes.push(new THREE.Path(hole));
    const down = { depth: QUAY.skirt, bevelEnabled: false };
    add(
      [
        new THREE.ExtrudeGeometry(west, down).rotateX(Math.PI / 2),
        new THREE.ExtrudeGeometry(rect(RACE.x1, QUAY.x1), down).rotateX(Math.PI / 2),
        box(RACE.x1 - RACE.x0, QUAY.skirt - RACE.deep, QUAY.z1 - QUAY.z0, (RACE.x0 + RACE.x1) / 2, -QUAY.skirt, (QUAY.z0 + QUAY.z1) / 2),
        new THREE.CylinderGeometry(BASIN.r - BASIN.kerb + 0.05, BASIN.r - BASIN.kerb + 0.05, 1, 8).rotateY(Math.PI / 8).translate(BASIN.x, -BASIN.deep - 0.5, BASIN.z),
        // (a flight of steps down from the quay on its southern side, where the water was reached)
        ...[0, 1, 2, 3, 4, 5, 6].map((k) => box(6, 0.4, 0.62, -5, -0.4 * (k + 1), QUAY.z1 + 0.31 + 0.62 * k)),
        // (a course that stands out of the wall below the deck, on either side of the race)
        box(RACE.x0 - QUAY.x0 + 0.3, 0.4, QUAY.z1 - QUAY.z0 + 0.6, (RACE.x0 + QUAY.x0 - 0.3) / 2, -1.9, (QUAY.z0 + QUAY.z1) / 2),
        box(QUAY.x1 - RACE.x1 + 0.3, 0.4, QUAY.z1 - QUAY.z0 + 0.6, (RACE.x1 + QUAY.x1 + 0.3) / 2, -1.9, (QUAY.z0 + QUAY.z1) / 2),
        // (buttresses against the wall on both its long sides, in two stages; none before the steps or the race)
        ...[-32, -24.5, -17, 4, 10.5, 20.5].flatMap((x) => [QUAY.z0, QUAY.z1].flatMap((z) => {
          const out = z < 0 ? -1 : 1;
          return [box(1.5, QUAY.skirt - 1.9, 1.0, x, -QUAY.skirt, z + out * 0.5), box(1.15, 1.3, 0.6, x, -1.9, z + out * 0.3)];
        })),
        // (and at the two ends)
        ...[-6, 5].flatMap((z) => [QUAY.x0, QUAY.x1].flatMap((x) => {
          const out = x < 0 ? -1 : 1;
          return [box(1.0, QUAY.skirt - 1.9, 1.5, x + out * 0.5, -QUAY.skirt, z), box(0.6, 1.3, 1.15, x + out * 0.3, -1.9, z)];
        })),
      ],
      quayMaterial(m),
      "noria-quay",
    );

    // ---- the aqueduct: two lengths of wall with the fallen arch between them, the channel's two sides on top
    const a = AQUEDUCT;
    const arch = (c: number): [number, number][] => archLine(c, a.open.half, a.open.spring, a.open.apart).reverse();
    // (the broken ends go up in steps, course by course, as fallen masonry leaves them: `inner` says which side the wall is on)
    const steps = (line: [number, number][], rising: boolean): [number, number][] => line.flatMap(([x, y], i) => (i === 0 ? [[x, y]] : rising ? [[x, line[i - 1]![1]], [x, y]] : [[line[i - 1]![0], y], [x, y]]) as [number, number][]);
    const westBreak = steps([[a.gap[0], 4.9], [a.gap[0] - 0.45, 5.74], [a.gap[0] - 0.8, 6.58], [a.gap[0] - 1.5, 7.0], [a.gap[0] - 1.8, 7.84], [a.gap[0] - 2.5, 8.68], [a.gap[0] - 2.9, a.high]], true);
    const eastBreak = steps([[a.gap[1] + 4.2, a.high], [a.gap[1] + 3.6, 8.68], [a.gap[1] + 2.7, 8.26], [a.gap[1] + 2.2, 7.42], [a.gap[1] + 1.3, 6.58], [a.gap[1] + 0.9, 5.74], [a.gap[1] + 0.4, 5.32], [a.gap[1], 4.48]], false);
    const westWall: [number, number][] = [[a.gap[0], 0], ...westBreak, [a.x0, a.high], [a.x0, 0], ...arch(a.arches[0])];
    const eastWall: [number, number][] = [[a.x1, 0], [a.x1, a.high], ...eastBreak, [a.gap[1], 0], ...arch(a.arches[2]), ...arch(a.arches[3]), ...arch(a.arches[4])];
    const walls: G[] = [slab(westWall, a.half * 2).translate(0, 0, -a.half), slab(eastWall, a.half * 2).translate(0, 0, -a.half)];
    for (const s of [-1, 1]) {
      walls.push(box(a.gap[0] - 3.1 - a.x0, a.trough, 0.3, (a.x0 + a.gap[0] - 3.1) / 2, a.high, s * (a.half - 0.15)));
      walls.push(box(a.x1 - a.gap[1] - 4.4, a.trough, 0.3, (a.x1 + a.gap[1] + 4.4) / 2, a.high, s * (a.half - 0.15)));
    }
    // (a string course of dark stone under the channel, standing a hand's breadth out of the wall)
    walls.push(box(a.gap[0] - 3.4 - a.x0, 0.3, a.half * 2 + 0.24, (a.x0 + a.gap[0] - 3.4) / 2, a.high - 1.0, 0), box(a.x1 - a.gap[1] - 4.8, 0.3, a.half * 2 + 0.24, (a.x1 + a.gap[1] + 4.8) / 2, a.high - 1.0, 0));
    // (the spout at its western end, over the basin)
    walls.push(box(0.9, 0.3, 1.0, a.x0 - 0.45, a.high - 0.1, 0));
    add(walls, ablaq(m, true), "noria-aqueduct");

    // ---- the tower at its head and the stepped pier beyond the wheel
    const t = TOWER;
    const tw = t.x1 - t.x0;
    const towers: G[] = [box(tw, t.high, t.half * 2, (t.x0 + t.x1) / 2, 0, 0)];
    // (its top is a tank with a low wall, broken down on the north; a corbel course under it)
    towers.push(box(tw + 0.4, 0.35, t.half * 2 + 0.4, (t.x0 + t.x1) / 2, t.high - 1.3, 0));
    towers.push(box(tw, 0.7, 0.35, (t.x0 + t.x1) / 2, t.high, t.half - 0.18), box(0.35, 0.7, t.half * 2, t.x0 + 0.18, t.high, 0), box(tw * 0.45, 0.4, 0.35, t.x0 + tw * 0.25, t.high, -t.half + 0.18));
    // (the flume on its side toward the wheel, on corbels: a floor, an outer wall and two ends)
    const f = FLUME;
    towers.push(box(f.wide, 0.22, f.long, t.x1 + f.wide / 2, f.y, 0), box(0.16, 0.6, f.long, t.x1 + f.wide - 0.08, f.y + 0.22, 0));
    for (const e of [-1, 1]) towers.push(box(f.wide, 0.6, 0.16, t.x1 + f.wide / 2, f.y + 0.22, (e * (f.long - 0.16)) / 2));
    for (const z of [-2.4, -0.8, 0.8, 2.4]) towers.push(box(f.wide * 0.8, 0.3, 0.34, t.x1 + f.wide * 0.4, f.y - 0.3, z), box(f.wide * 0.45, 0.3, 0.34, t.x1 + f.wide * 0.22, f.y - 0.6, z));
    // (and a notch in the tower's wall where the flume's water went in, shown as a dark sill)
    towers.push(box(0.3, 0.12, 1.4, t.x1 - 0.1, f.y + 0.22, 0));
    // (what still stands of the parapet along the northern edge, its ends broken down in steps)
    for (const [x0, x1] of PARAPET.runs) {
      towers.push(box(x1 - x0 - 1.6, PARAPET.high, PARAPET.thick, (x0 + x1) / 2, 0, PARAPET.z));
      for (const e of [x0, x1]) towers.push(box(0.8, PARAPET.high * (0.35 + rnd() * 0.3), PARAPET.thick, e + (e === x0 ? 0.4 : -0.4), 0, PARAPET.z));
    }
    const p = PIER;
    const pw = p.x1 - p.x0;
    towers.push(box(pw, 3.2, p.half * 2, (p.x0 + p.x1) / 2, 0, 0), box(pw - 0.6, 2.9, p.half * 2 - 0.6, (p.x0 + p.x1) / 2 - 0.3, 3.2, 0), box(pw - 1.2, p.high - 6.1, p.half * 2 - 1.2, (p.x0 + p.x1) / 2 - 0.6, 6.1, 0));
    add(towers, stone, "noria-towers");

    // ---- the basin's kerb, the pedestal in it, and the posts along the quay's southern edge
    const marble: G[] = [];
    for (let k = 0; k < 8; k++) {
      const mid = (k * TAU) / 8;
      const long = 2 * (BASIN.r - BASIN.kerb / 2) * Math.tan(Math.PI / 8);
      // (one stone of the kerb is gone, on the side toward the aqueduct's foot)
      if (k === 0) continue;
      marble.push(new THREE.BoxGeometry(BASIN.kerb, 0.42, long + 0.1).translate(BASIN.r - BASIN.kerb / 2, 0.21 - 0.1, 0).rotateY(-mid).translate(BASIN.x, 0, BASIN.z));
    }
const pedestal: G[] = [new THREE.CylinderGeometry(1.25, 1.4, 0.5, 8).rotateY(Math.PI / 8).translate(PUMP.x, -BASIN.deep + 0.25, PUMP.z), new THREE.CylinderGeometry(0.95, 1.1, PUMP.y + BASIN.deep - 0.72, 8).rotateY(Math.PI / 8).translate(PUMP.x, (PUMP.y - BASIN.deep + 0.28) / 2, PUMP.z), new THREE.BoxGeometry(2.7, 0.22, 1.35).translate(PUMP.x, PUMP.y - 0.11, PUMP.z)];
    add(marble, marbleMaterial(m, false), "noria-marble");
    const posts: G[] = [...pedestal];
    // (three troughs of dark stone on the deck, where water was drawn)
    for (const [x, z, turn] of [[-3, -6.4, 0.1], [7.2, 6.6, 1.5], [-19.5, 7.4, -0.2]] as const) {
      const trough: G[] = [box(2.4, 0.2, 1.0, 0, 0, 0), box(2.4, 0.5, 0.14, 0, 0.2, -0.43), box(2.4, 0.5, 0.14, 0, 0.2, 0.43), box(0.14, 0.5, 1.0, -1.13, 0.2, 0), box(0.14, 0.5, 1.0, 1.13, 0.2, 0)];
      for (const g of trough) posts.push(g.rotateY(turn).translate(x, 0, z));
    }
    for (const x of [-30, -22, -14, 2, 9]) posts.push(new THREE.CylinderGeometry(0.26, 0.32, 1.05, 12).translate(x, 0.52, QUAY.z1 - 0.7), new THREE.CylinderGeometry(0.36, 0.3, 0.16, 12).translate(x, 1.1, QUAY.z1 - 0.7));
    // (and the two blocks the axle rides in)
    posts.push(box(1.0, 0.9, 1.3, t.x1 - 0.5, WHEEL.y - 0.6, 0), box(1.0, 0.9, 1.3, p.x0 + 0.2, WHEEL.y - 0.6, 0));
    add(posts, dark, "noria-posts");

    // ---- what fell: the stones of the fallen arch, pale and dark, heaped in the gap and bedded in sand
    const heaps: G[] = [];
    const paleLumps: G[] = [];
    const darkLumps: G[] = [];
    const strew = (count: number, cx: number, cz: number, sx: number, sz: number, big = 1, high = 1.1): void => {
      for (let i = 0; i < count; i++) {
        const x = cx + (rnd() - 0.5) * 2 * sx;
        const z = cz + (rnd() - 0.5) * 2 * sz * (0.3 + rnd());
        const [w, h, d] = [(0.6 + rnd() * 0.7) * big, (0.36 + rnd() * 0.2) * big, (0.45 + rnd() * 0.4) * big];
        const ground = floorOf(x, z);
        if (ground === null) continue;
        // (higher in the middle of the heap, where stone lies on stone)
        const lift = Math.max(0, 1 - Math.hypot((x - cx) / sx, z / (sz * 0.6))) * high * (0.25 + 0.75 * rnd());
        const g = new THREE.BoxGeometry(w, h, d).toNonIndexed().rotateX((rnd() - 0.5) * 0.9).rotateY(rnd() * TAU).rotateZ((rnd() - 0.5) * 0.9).translate(x, ground + h * 0.3 + lift, z);
        (rnd() < 0.34 ? darkLumps : paleLumps).push(g);
        if (rnd() < 0.5) heaps.push(dome(w * 0.8, 0.14 + rnd() * 0.12, w * 0.8, x, ground - 0.02, z));
        if (w > 1) this.lumps.push([x, ground + h * 0.8 + lift, z]);
      }
    };
    strew(130, (a.gap[0] + a.gap[1]) / 2, 0, 3.9, 5.6, 1.3, 2.6);
    strew(14, QUAY.x0 + 14, PARAPET.z + 1.2, 6, 1.2, 0.8, 0.2);
    strew(8, t.x0 + 1, -3.4, 2.2, 1.6);
    strew(7, -24, 6, 4, 2.4);
    add(paleLumps, pale, "noria-fallen-pale");
    add(darkLumps, dark, "noria-fallen-dark");

    // ---- water jars left on the quay and in the race, standing and fallen
    const jars: G[] = [];
    for (let i = 0; i < 40; i++) {
      const x = i < 16 ? RACE.x0 - 6 + rnd() * 11 : -32 + rnd() * 40;
      const z = (i % 2 ? 1 : -1) * (2.6 + rnd() * 6.4);
      const ground = floorOf(x, z);
      if (ground === null || Math.hypot(x - BASIN.x, z - BASIN.z) < BASIN.r + 0.6) continue;
      const high = 0.55 + rnd() * 0.3;
      const lying = rnd() < 0.6;
      const g = jar(high);
      if (lying) g.translate(0, -high * 0.42, 0).rotateZ(Math.PI / 2 + (rnd() - 0.5) * 0.5).rotateY(rnd() * TAU).translate(x, ground + high * 0.26, z);
      else g.translate(x, ground - high * 0.06, z);
      jars.push(g);
      heaps.push(dome(high * 0.7, 0.1 + rnd() * 0.08, high * 0.7, x, ground - 0.02, z));
    }
    add(jars, clay, "noria-jars");
    // (sand in the race and in the basin, and against the foot of the piers)
    for (let i = 0; i < 9; i++) heaps.push(dome(1.2 + rnd(), 0.25 + rnd() * 0.3, 1.6 + rnd() * 1.6, RACE.x0 + 0.6 + rnd() * (RACE.x1 - RACE.x0 - 1.2), -RACE.deep - 0.03, QUAY.z0 + 1 + rnd() * (QUAY.z1 - QUAY.z0 - 2)));
    for (let k = 0; k < 6; k++) heaps.push(dome(1.3 + rnd(), 0.2 + rnd() * 0.2, 1 + rnd(), BASIN.x + Math.cos(k * 1.1 + 0.5) * 3.4, -BASIN.deep - 0.03, BASIN.z + Math.sin(k * 1.1 + 0.5) * 3.4));
    for (const pr of piers()) heaps.push(dome((pr.x1 - pr.x0) * 0.8 + 0.6, 0.22 + rnd() * 0.2, 0.9 + rnd() * 0.5, (pr.x0 + pr.x1) / 2, -0.03, (rnd() < 0.5 ? -1 : 1) * (a.half + 0.2)));
    add(heaps, sandMaterial(m), "noria-sand");

    // ---- the wheel: two rims, an inner ring to each, spokes, paddles across the rim and a box beside each to lift the water
    const w = WHEEL;
    const side = w.wide / 2 - 0.1;
    const frame: G[] = [];
    for (const s of [-1, 1]) {
      frame.push(new THREE.TorusGeometry(w.r, 0.15, 6, 72).rotateY(Math.PI / 2).translate(s * side, 0, 0));
      frame.push(new THREE.TorusGeometry(w.r * 0.6, 0.1, 6, 56).rotateY(Math.PI / 2).translate(s * side, 0, 0));
      for (let k = 0; k < w.spokes; k++) {
        // (a few spokes are gone)
        if (rnd() < 0.08) continue;
        frame.push(new THREE.BoxGeometry(0.15, w.r - 0.45, 0.2).translate(s * side, (w.r + 0.45) / 2, 0).rotateX((k / w.spokes) * TAU + (s > 0 ? 0.06 : 0)));
      }
      // (the braces that hold the spokes: a square of timbers about the hub, as the wheels of Hama have)
      for (let k = 0; k < 4; k++) frame.push(new THREE.BoxGeometry(0.17, 0.2, w.r * 0.86).translate(s * side, w.r * 0.3, 0).rotateX((k / 4) * TAU + 0.39));
    }
    frame.push(new THREE.CylinderGeometry(0.62, 0.62, w.wide + 0.5, 16).rotateZ(Math.PI / 2));
    frame.push(new THREE.CylinderGeometry(0.24, 0.24, PIER.x0 + 0.6 - (TOWER.x1 - 0.6), 12).rotateZ(Math.PI / 2).translate((PIER.x0 + TOWER.x1) / 2 - w.x, 0, 0));
    const lashed: G[] = [];
    for (let k = 0; k < w.paddles; k++) {
      const turn = (k / w.paddles) * TAU;
      // (and one paddle in eight)
      if (rnd() > 0.13) frame.push(new THREE.BoxGeometry(w.wide + 0.3, 0.95, 0.07).translate(0, w.r + 0.3, 0).rotateX(turn));
      // (the ties between the two rims)
      frame.push(new THREE.BoxGeometry(w.wide, 0.12, 0.12).translate(0, w.r - 0.02, 0).rotateX(turn + TAU / w.paddles / 2));
      // (the box that lifted the water, open toward the way the wheel turns; some are gone)
      if (rnd() > 0.25) lashed.push(new THREE.BoxGeometry(0.42, 0.34, 0.74).translate(-side - 0.34, w.r - 0.28, 0.3).rotateX(turn));
    }
    add(frame, timber, "noria-wheel", this.wheel);
    add(lashed, timber, "noria-wheel-boxes", this.wheel);
    this.wheel.position.set(w.x, w.y, w.z);
    this.wheel.rotation.x = this.turned;
    this.group.add(this.wheel);
    // (a broken length of rim and three spokes of an older wheel, lying on the quay north of the tower)
    const old: G[] = [new THREE.TorusGeometry(5.5, 0.14, 6, 30, 1.9).rotateX(Math.PI / 2).translate(4, 0.12, -5.5)];
    for (let k = 0; k < 3; k++) old.push(new THREE.BoxGeometry(0.15, 0.18, 4.2).translate(0, 0.1, 2.6).rotateY(0.35 + k * 0.5).translate(4, 0, -5.5));
    add(old, timber, "noria-old-wheel");

    // ---- the pump, on its pedestal in the basin
    this.pump = new Pump(m);
    this.pump.group.scale.setScalar(PUMP.size);
    this.pump.group.position.set(PUMP.x, PUMP.y, PUMP.z);
    this.group.add(this.pump.group);
    this.triangles += this.pump.triangles;

    // ---- the water about the machinery: specks of stirred silt, moved by stir.ts
    this.stirred = new Stirred(SPECKS, seed);
    this.specks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), lumpMaterial(m, vec3(0.62, 0.57, 0.46), 0), SPECKS);
    this.specks.name = "noria-stirred-silt";
    this.specks.frustumCulled = false;
    this.speck.makeScale(0, 0, 0);
    for (let i = 0; i < SPECKS; i++) this.specks.setMatrixAt(i, this.speck);
    this.group.add(this.specks);
    // (and the cloud itself: a soft ball of lit silt about every other speck, thin at its edge and never solid,
    // lit by the day as it reaches that depth)
    const cloud = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    const facing = max(dot(normalView as N, positionViewDirection as N), 0);
    cloud.opacityNode = pow(facing, 2.6).mul(0.085);
    const depth = max((positionWorld as N).y.negate(), 0);
    cloud.colorNode = vec3(0.6, 0.56, 0.46).mul(mix(m.skyZenith as N, m.skyHorizon as N, 0.4)).mul(2.2).mul(daylight(m, depth)).mul(1.5);
    this.puffs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 6), cloud, Math.ceil(SPECKS / 2));
    this.puffs.name = "noria-stirred-cloud";
    this.puffs.frustumCulled = false;
    this.puffs.renderOrder = 4;
    for (let i = 0; i < this.puffs.count; i++) this.puffs.setMatrixAt(i, this.speck);
    this.group.add(this.puffs);
  }

  /** Each frame: the wheel turns, faster as the diver comes to it, and the pump works when the diver is at it. */
  update(time: number, eye: { x: number; y: number; z: number }): void {
    const far = Math.hypot(eye.x - (this.x + WHEEL.x), eye.y - (this.floor + WHEEL.y), eye.z - (this.z + WHEEL.z));
    const t = Math.max(0, Math.min(1, (30 - far) / 18));
    this.speed = WHEEL.slow + (WHEEL.quick - WHEEL.slow) * t * t * (3 - 2 * t);
    const dt = this.last < 0 ? 0 : Math.max(0, Math.min(0.1, time - this.last));
    this.last = time;
    this.turned = (this.turned + dt * this.speed) % TAU;
    this.wheel.rotation.x = this.turned;
    this.pump.update(time, eye);
    // (the water answers the machinery: silt lifted by the paddles, swirled by the pump's wheel, driven from its pipe)
    const s = this.stirred;
    s.step(dt, { wheel: this.speed, pump: this.pump.rate, phase: this.pump.phase });
    const e = this.speck.elements;
    for (let i = 0; i < SPECKS; i++) {
      const size = s.size[i]!;
      e[0] = e[5] = e[10] = size;
      e[12] = s.x[i]!;
      e[13] = s.y[i]!;
      e[14] = s.z[i]!;
      this.specks.setMatrixAt(i, this.speck);
      if (i % 2 === 0) {
        e[0] = e[5] = e[10] = s.spread[i]!;
        this.puffs.setMatrixAt(i / 2, this.speck);
      }
    }
    this.specks.instanceMatrix.needsUpdate = true;
    this.puffs.instanceMatrix.needsUpdate = true;
  }

  /** Where the museum's records are met here, in the world. */
  plaques(): { id: string; x: number; y: number; z: number; r: number; note: string; also: string[] }[] {
    return PLAQUES.map((p) => ({ id: p.id, x: this.x + p.x, y: this.floor + p.y, z: this.z + p.z, r: p.r, note: p.note, also: [...p.also] }));
  }

  /** Where a diver cannot pass, in the world. */
  solids(): Solid[] {
    return solidsOf().map((s) => ({ ...s, x: this.x + s.x, y: this.floor + s.y, z: this.z + s.z }));
  }

  /** The height of what the place gives a diver to swim over (its quay, race and basin), or nothing outside it. */
  floorAt(x: number, z: number): number | null {
    const h = floorOf(x - this.x, z - this.z);
    return h === null ? null : this.floor + h;
  }

  /** How far into the place's dusk a spot of the sea is, 0 to 1. */
  dusk(x: number, z: number): number {
    const t = Math.max(0, Math.min(1, (DUSK.far - Math.hypot(x - this.x, z - this.z)) / (DUSK.far - DUSK.near)));
    return t * t * (3 - 2 * t);
  }

  /** The sheltered water under the aqueduct's middle arch, where a shoal rests by day. */
  shelter(): { x: number; y: number; z: number; r: number; deep: number; count: number } {
    return { x: this.x + AQUEDUCT.arches[3]!, y: this.floor + APEX - 2.6, z: this.z, r: 1.4, deep: 1.2, count: 54 };
  }

  /** Points in the world with the way each faces, for whoever sets corals: along the aqueduct's top and the tower's, on the larger fallen stones, and on the ground at the quay's foot. */
  footings(seed: number): { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] {
    const rnd = seeded(seed + 977);
    const out: { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] = [];
    const a = AQUEDUCT;
    for (let i = 0; i < 46; i++) {
      const x = a.x0 + rnd() * (a.x1 - a.x0);
      const s = rnd() < 0.5 ? -1 : 1;
      if (x > a.gap[0] - 3.2 && x < a.gap[1] + 4.5) continue;
      out.push({ x: this.x + x, y: this.floor + a.high + a.trough - 0.02, z: this.z + s * (a.half - 0.15), nx: 0, ny: 1, nz: 0, cover: 0.7, most: 0.34 });
    }
    for (let i = 0; i < 8; i++) out.push({ x: this.x + TOWER.x0 + 0.4 + rnd() * (TOWER.x1 - TOWER.x0 - 0.8), y: this.floor + TOWER.high + 0.68, z: this.z + TOWER.half - 0.18, nx: 0, ny: 1, nz: 0, cover: 0.7, most: 0.34 });
    for (const [x, y, z] of this.lumps) out.push({ x: this.x + x, y: this.floor + y, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.8, most: 0.32 });
    for (let i = 0; i < 80; i++) {
      const along = rnd();
      const edge = Math.floor(rnd() * 4);
      const off = 0.8 + rnd() * 2.2;
      const [x, z] = edge === 0 ? [QUAY.x0 + along * (QUAY.x1 - QUAY.x0), QUAY.z0 - off] : edge === 1 ? [QUAY.x0 + along * (QUAY.x1 - QUAY.x0), QUAY.z1 + off] : edge === 2 ? [QUAY.x0 - off, QUAY.z0 + along * (QUAY.z1 - QUAY.z0)] : [QUAY.x1 + off, QUAY.z0 + along * (QUAY.z1 - QUAY.z0)];
      // (the steps and the two mouths of the race are kept clear)
      if ((edge === 1 && x > -9 && x < -1) || (edge < 2 && x > RACE.x0 - 1 && x < RACE.x1 + 1)) continue;
      out.push({ x: this.x + x, y: 1e9, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.85 });
    }
    return out;
  }

  info(): Record<string, unknown> {
    return { at: [this.x, Number(this.floor.toFixed(2)), this.z], triangles: Math.round(this.triangles), wheel: { at: [this.x + WHEEL.x, Number((this.floor + WHEEL.y).toFixed(2)), this.z + WHEEL.z], speed: Number(this.speed.toFixed(3)) }, pump: { at: [this.x + PUMP.x, Number((this.floor + PUMP.y).toFixed(2)), this.z + PUMP.z], work: Number(this.pump.work.toFixed(2)) }, stirred: this.stirred.alive, apex: Number((this.floor + APEX).toFixed(2)) };
  }
}
