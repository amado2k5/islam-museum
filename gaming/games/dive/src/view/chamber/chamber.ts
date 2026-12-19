// DIVE: the Dark Chamber, the fifth historic place of the sea (19 December 2026, at the founder's word).
//
// What it is: DIVE's own, after the dark room of Ibn al-Haytham's Book of Optics. A closed room of stone, plastered
// pale within, stands at the western end of a terrace built out from a steep slope. In its eastern wall is one small
// hole. Outside, on a marble bench, five lamps of coloured glass stand in a row at different heights: this is the
// relic, the experiment itself. Their lights meet in the hole and part again on the wall opposite, each in its own
// place, the row turned about: the northern lamp lights the south of the wall and the highest lamp the lowest
// place. Swim before a lamp and its light on the wall, and only its, goes out (rays.ts). Along the terrace's
// northern edge is a portico of four marble columns, two of them fallen.
//
// What it is not: no standing building is copied, and no instrument: Ibn al-Haytham's hole was smaller and his
// lights were flames, which the sea would not allow; these lamps are lit so that the experiment can be seen.
// Nothing here is a place of worship; there is no writing, no imitation of writing and no figure of a living thing.
//
// Everything is drawn in the shader from where a point is; nothing is fetched. The plan is in plan.ts.
import * as THREE from "three/webgpu";
import { abs, atan, dot, float, floor, fract, length, max, mix, mod, mx_fractal_noise_float, mx_noise_float, normalLocal, normalView, positionLocal, positionViewDirection, positionWorld, pow, smoothstep, step, uniform, vec2, vec3 } from "three/tsl";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import { brass } from "../court/astrolabe";
import type { Medium } from "../optics";
import { seeded } from "../reef/rocks";
import { lumpMaterial, rod } from "../noria/noria";
import { type G, type Laid, MORTAR, type N, archLine, archOut, band, box, finish, hash, join, marbleMaterial, sandMaterial, slab } from "../observatory/observatory";
import { BENCH, DOOR, DUSK, HOLE, LAMP, LAMPS, PLAQUES, PORTICO, ROOM, SCREEN, TERRACE, floorOf, solidsOf } from "./plan";
import { type P3, core, edge, lit, spot, strength } from "./rays";

const TAU = Math.PI * 2;
/** the brown stone of the walls, fresh and weathered, and the pale plaster within */
const STONE = vec3(0.46, 0.37, 0.28);
const STONE_DEEP = vec3(0.33, 0.27, 0.21);
const PLASTER = vec3(0.7, 0.68, 0.61);

/**
 * Small squared stone in courses a third of a metre high; inside the room a pale plaster, lost in patches; round
 * the door a ring of wedge stones; and what looks up is paving, with sand in drifts.
 */
function walling(m: Medium): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const nl = normalLocal as N;
  const pw = positionWorld as N;
  const y = pl.y;
  const east = step(0.5, abs(nl.x));
  const u = mix(pl.x, pl.z, east);
  const course = y.div(0.34);
  const row = floor(course);
  const along = u.div(0.74).add(mod(row, 2).mul(0.5)).add(hash(vec2(row, 3.1)).mul(0.3));
  const cut = (f: N, w: number): N => max(smoothstep(w, w * 0.4, f), smoothstep(1 - w, 1 - w * 0.4, f));
  let joint: N = max(cut(fract(course), 0.07), cut(fract(along), 0.035));
  const tone = hash(vec2(floor(along), row));
  const worn = mx_noise_float(vec3(u.mul(1.3), y.mul(1.3), 5.1)).mul(0.5).add(0.5);
  let stone: N = mix(STONE, STONE_DEEP, tone.mul(0.85));
  // ---- the ring of wedge stones round the door, on the southern wall's two faces
  const dx = pl.x.sub(DOOR.x);
  const d = archOut(dx, y, -1, DOOR.spring, DOOR.half, DOOR.apart);
  const southern = step(ROOM.z1 - ROOM.wall - 0.05, pl.z).mul(float(1).sub(step(ROOM.z1 + 0.05, pl.z))).mul(step(0.5, abs(nl.z))).mul(step(0.02, y));
  const ring = band(d, 0, 0.46, 0.012).mul(southern);
  // (how far round the arch a point is: up the jamb, then round the curve; the wedge stones are counted by it)
  const wedge = y.min(DOOR.spring).add(atan(max(y.sub(DOOR.spring), 0), abs(dx).add(0.3)).mul(DOOR.half + 0.5)).div(0.42);
  stone = mix(stone, mix(vec3(0.6, 0.55, 0.45), vec3(0.3, 0.27, 0.24), step(0.5, mod(floor(wedge), 2))), ring);
  joint = mix(joint, max(cut(fract(wedge), 0.07), band(d, 0.41, 0.49, 0.012)), ring);
  // ---- inside the room: plaster on the walls and under the roof, fallen away in patches near the floor
  const w = ROOM.wall - 0.05;
  const within = step(ROOM.x0 + w, pl.x).mul(float(1).sub(step(ROOM.x1 - w, pl.x))).mul(float(1).sub(step(ROOM.z1 - w, abs(pl.z)))).mul(step(0.02, y)).mul(float(1).sub(step(ROOM.high + 0.02, y)));
  const lost = smoothstep(0.62, 0.72, mx_fractal_noise_float(pl.mul(0.8).add(vec3(1.7, 0, 4.2)), 3, 2, 0.5).mul(0.5).add(0.5).add(smoothstep(1.6, 0.0, y).mul(0.28)));
  const plastered = within.mul(float(1).sub(lost));
  const plaster = PLASTER.mul(mix(float(0.86), float(1.04), mx_noise_float(pl.mul(2.3)).mul(0.5).add(0.5)));
  // ---- what looks up is paving: flags, and sand in drifts
  const top = smoothstep(0.6, 0.9, nl.y);
  const g: N = vec2(pl.x.div(1.1), pl.z.div(0.74).add(floor(pl.x.div(1.1)).mul(0.37)));
  const q: N = fract(g).sub(0.5);
  const flag = smoothstep(0.45, 0.49, max(abs(q.x), abs(q.y)));
  const drift = smoothstep(0.44, 0.7, mx_fractal_noise_float(pw.mul(0.42).add(vec3(8.3, 0, 1.9)), 3, 2, 0.5).mul(0.5).add(0.5)).mul(top);
  const paving = mix(mix(STONE_DEEP.mul(mix(float(0.85), float(1.15), hash(floor(g)))), MORTAR.mul(0.5), flag), vec3(0.47, 0.42, 0.32).mul(mix(float(0.7), float(0.95), mx_noise_float(pw.mul(22)).mul(0.5).add(0.5))), drift.mul(0.9));
  const face = mix(mix(stone.mul(mix(float(0.8), float(1.1), worn)), MORTAR.mul(0.6), joint), plaster, plastered);
  const laid: Laid = {
    colour: mix(face, paving, top),
    glazed: float(0),
    height: mix(mix(float(1).sub(joint).mul(0.014).add(worn.mul(0.005)), float(0.016), plastered), float(1).sub(flag).mul(0.006), top),
  };
  // (the sea has touched the plaster within less than the stone without)
  return finish(m, laid, y, mix(float(0.9), float(0.1), within));
}

/** A straight tube from one point to another, of one radius at its start and another at its end, open at both. */
function tube(a: P3, b: P3, ra: number, rb: number): G {
  const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(dx, dy, dz);
  const g = new THREE.CylinderGeometry(rb, ra, len, 20, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len)));
  return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}

/** One lamp's light: the lamp, where its light falls, and how much of it reaches the wall now. */
interface Light {
  lamp: P3;
  onWall: P3;
  level: { value: number };
}

export class DarkChamber {
  readonly group = new THREE.Group();
  triangles = 0;
  /** the height of the terrace in the world */
  readonly floor: number;
  readonly x: number;
  readonly z: number;
  private readonly lights: Light[] = [];
  private readonly lumps: [number, number, number][] = [];

  /** The height of the terrace where it stands: a step over the highest ground under it. */
  static floorOver(terrain: Terrain, at: { x: number; z: number }): number {
    let high = -1e9;
    for (let x = TERRACE.x0; x <= TERRACE.x1; x += 1) for (let z = TERRACE.z0; z <= TERRACE.z1; z += 1) high = Math.max(high, terrain.height(at.x + x, at.z + z));
    return high + 0.4;
  }

  constructor(terrain: Terrain, m: Medium, at: { x: number; z: number }, seed: number) {
    this.x = at.x;
    this.z = at.z;
    this.floor = DarkChamber.floorOver(terrain, at);
    this.group.name = "dark-chamber";
    this.group.position.set(at.x, this.floor, at.z);
    const rnd = seeded(seed ^ 0x6c696768);
    const add = (parts: G[], material: THREE.Material, name: string, shadow = true): THREE.Mesh => {
      const g = join(parts);
      const mesh = new THREE.Mesh(g, material);
      mesh.name = name;
      mesh.castShadow = shadow;
      mesh.receiveShadow = shadow;
      this.group.add(mesh);
      this.triangles += g.getAttribute("position").count / 3;
      return mesh;
    };
    const [T, R, w] = [TERRACE, ROOM, ROOM.wall];
    const [tw, td] = [T.x1 - T.x0, T.z1 - T.z0];
    const stone: G[] = [];
    // ---- the terrace: its body, a course that stands out under its top, buttresses on the three downhill faces
    stone.push(box(tw, T.skirt, td, 0, -T.skirt, 0));
    for (const [yy, out, h] of [[-0.45, 0.22, 0.45], [-3.2, 0.12, 0.34]] as const) {
      stone.push(box(tw + out * 2, h, out + 0.02, 0, yy, T.z0 - out / 2), box(tw + out * 2, h, out + 0.02, 0, yy, T.z1 + out / 2), box(out + 0.02, h, td, T.x0 - out / 2, yy, 0), box(out + 0.02, h, td, T.x1 + out / 2, yy, 0));
    }
    for (const z of [-6.2, 0, 6.2]) stone.push(box(1.5, T.skirt - 4, 2.2, T.x0 - 0.75, -T.skirt, z), box(0.9, 2.6, 1.7, T.x0 - 0.45, -4, z));
    for (const x of [-8.5, 0, 8.5]) for (const s of [-1, 1]) stone.push(box(2.2, T.skirt - 4, 1.5, x, -T.skirt, s * (T.z1 + 0.75)), box(1.7, 2.6, 0.9, x, -4, s * (T.z1 + 0.45)));
    // (a kerb along the downhill edges, broken in two places)
    stone.push(box(0.45, 0.55, td, T.x0 + 0.225, 0, 0), box(tw - 0.45, 0.55, 0.45, 0.225, 0, T.z0 + 0.225), box(11, 0.55, 0.45, T.x0 + 5.5, 0, T.z1 - 0.225), box(6.5, 0.55, 0.45, T.x1 - 3.25, 0, T.z1 - 0.225));
    // ---- the room: north and west walls, the east in four parts about the hole, the south with its door
    const inner = R.z1 - R.z0 - w * 2;
    stone.push(box(R.x1 - R.x0, R.high, w, (R.x0 + R.x1) / 2, 0, R.z0 + w / 2), box(w, R.high, inner, R.x0 + w / 2, 0, 0));
    const h = HOLE.half;
    stone.push(box(w, HOLE.y - h, inner, HOLE.x, 0, 0), box(w, R.high - HOLE.y - h, inner, HOLE.x, HOLE.y + h, 0));
    for (const s of [-1, 1]) stone.push(box(w, h * 2, inner / 2 - h, HOLE.x, HOLE.y - h, s * (h + (inner / 2 - h) / 2)));
    const south: [number, number][] = [[R.x1, 0], [R.x1, R.high], [R.x0, R.high], [R.x0, 0], ...archLine(DOOR.x, DOOR.half, DOOR.spring, DOOR.apart).reverse()];
    stone.push(slab(south, w).translate(0, 0, R.z1 - w));
    // (the roof, a cornice under it, and a parapet whose south-eastern corner has gone)
    const [rx, rw, rd] = [(R.x0 + R.x1) / 2, R.x1 - R.x0, R.z1 - R.z0];
    stone.push(box(rw + 0.5, R.roof, rd + 0.5, rx, R.high, 0));
    const py = R.high + R.roof;
    stone.push(box(rw + 0.5, R.parapet, 0.35, rx, py, R.z0 - 0.075), box(rw - 3.2, R.parapet, 0.35, rx - 1.85, py, R.z1 + 0.075), box(0.35, R.parapet, rd, R.x0 - 0.075, py, 0), box(0.35, R.parapet, rd - 3.4, R.x1 + 0.075, py, -1.7));
    // (a step before the door)
    stone.push(box(DOOR.half * 2 + 1.2, 0.16, 1.0, DOOR.x, 0, R.z1 + 0.5));
    add(stone, walling(m), "chamber-walling");

    // ---- marble: a frame about the hole on each face of the wall, the lamps' bench, a table within, the portico
    const marble: G[] = [];
    for (const [x, t] of [[R.x1 + 0.03, 0.06], [R.x1 - w - 0.03, 0.06]] as const) {
      const [o, i] = [0.42, h];
      marble.push(box(t, o - i, o * 2, x, HOLE.y + i, 0), box(t, o - i, o * 2, x, HOLE.y - o, 0), box(t, i * 2, o - i, x, HOLE.y - i, -(i + (o - i) / 2)), box(t, i * 2, o - i, x, HOLE.y - i, i + (o - i) / 2));
    }
    marble.push(box(BENCH.wide + 0.6, 0.25, BENCH.z1 - BENCH.z0 + 0.5, BENCH.x, 0, 0), box(BENCH.wide, BENCH.high - 0.25, BENCH.z1 - BENCH.z0, BENCH.x, 0.25, 0));
    // (a pier under each lamp, each of its own height, so the row climbs like a stair: after a review of
    // 19 December 2026, in place of tall thin stands that read as garden lamps)
    for (const l of LAMPS) {
      const top = l.y - LAMP.foot;
      marble.push(box(LAMP.pier * 2, top - BENCH.high - 0.08, LAMP.pier * 2, LAMP.x, BENCH.high, l.z), box(LAMP.pier * 2 + 0.12, 0.08, LAMP.pier * 2 + 0.12, LAMP.x, top - 0.08, l.z));
    }
    // (the table within, against the southern wall east of the door, clear of every light)
    marble.push(box(1.3, 0.08, 0.6, -5.0, 0.72, 3.3), box(0.12, 0.72, 0.5, -5.5, 0, 3.3), box(0.12, 0.72, 0.5, -4.5, 0, 3.3));
    const shaft = PORTICO.high - 0.25 - 0.5;
    const drums: G[] = [];
    PORTICO.xs.forEach((x, i) => {
      marble.push(box(0.95, 0.25, 0.95, x, 0, PORTICO.z), new THREE.CylinderGeometry(0.38, 0.4, 0.14, 20).translate(x, 0.32, PORTICO.z));
      if (PORTICO.stands[i]) {
        marble.push(new THREE.CylinderGeometry(PORTICO.r * 0.88, PORTICO.r, shaft, 20).translate(x, 0.25 + shaft / 2, PORTICO.z), new THREE.CylinderGeometry(0.46, PORTICO.r * 0.9, 0.32, 20).translate(x, 0.25 + shaft + 0.16, PORTICO.z), box(1.0, 0.18, 1.0, x, 0.25 + shaft + 0.32, PORTICO.z));
      } else {
        // (a stump, and the rest of it lying in drums where it fell: along the portico, clear of the lamps' bench)
        marble.push(new THREE.CylinderGeometry(PORTICO.r * 0.97, PORTICO.r, 0.55, 20).translate(x, 0.25 + 0.275, PORTICO.z));
        const to = i === 1 ? 1 : -1;
        const dz = PORTICO.z + (i === 1 ? 1.05 : 2.15);
        let far = 0.9 + rnd() * 0.4;
        for (let k = 0; k < 3; k++) {
          const long = 0.7 + rnd() * 0.4;
          const dx = x + to * (far + long / 2);
          drums.push(new THREE.CylinderGeometry(PORTICO.r * 0.9, PORTICO.r * 0.94, long, 18).rotateZ(Math.PI / 2).rotateY((rnd() - 0.5) * 0.5).translate(dx, PORTICO.r * 0.8, dz + (rnd() - 0.5) * 0.3));
          this.lumps.push([dx, PORTICO.r * 1.7, dz]);
          far += long + 0.2 + rnd() * 0.3;
        }
        drums.push(new THREE.CylinderGeometry(0.46, PORTICO.r * 0.9, 0.32, 20).rotateZ(1.2 + rnd() * 0.5).rotateY(rnd() * TAU).translate(x + to * (far + 0.5), 0.24, dz + 0.4));
      }
    });
    add([...marble, ...drums], marbleMaterial(m, false), "chamber-marble");

    // ---- brass: each lamp's stand and cup, and on the table within a rule and a square
    const metal: G[] = [];
    for (const l of LAMPS) {
      const top = l.y - LAMP.foot;
      metal.push(new THREE.CylinderGeometry(0.1, 0.13, 0.05, 18).translate(LAMP.x, top + 0.025, l.z), new THREE.CylinderGeometry(0.03, 0.06, 0.06, 14).translate(LAMP.x, top + 0.08, l.z), new THREE.CylinderGeometry(0.085, 0.03, 0.1, 16).translate(LAMP.x, l.y - 0.14, l.z), new THREE.CylinderGeometry(0.035, 0.05, 0.05, 12).translate(LAMP.x, l.y + LAMP.r + 0.015, l.z), new THREE.TorusGeometry(0.022, 0.006, 6, 12).translate(LAMP.x, l.y + LAMP.r + 0.06, l.z));
    }
    metal.push(box(0.9, 0.012, 0.05, -5.0, 0.8, 3.2), box(0.34, 0.012, 0.04, -5.25, 0.8, 3.42), box(0.04, 0.012, 0.26, -5.4, 0.8, 3.33));
    add(metal, brass(m, undefined, undefined, 0.6), "chamber-brass");

    // ---- the lamps and their light: a globe, its glow, the two shafts of its light, and its patch on the wall
    const hole: P3 = [HOLE.x, HOLE.y, HOLE.z];
    const path = (lamp: P3, onWall: P3): number => Math.hypot(lamp[0] - hole[0], lamp[1] - hole[1], lamp[2] - hole[2]) + Math.hypot(onWall[0] - hole[0], onWall[1] - hole[1], onWall[2] - hole[2]);
    const mid = LAMPS[2];
    const midWall = spot([LAMP.x, mid.y, mid.z], hole, SCREEN);
    const best = strength(path([LAMP.x, mid.y, mid.z], [SCREEN, midWall.y, midWall.z]));
    const facing = abs(dot(normalView as N, positionViewDirection as N));
    for (const l of LAMPS) {
      const lamp: P3 = [LAMP.x, l.y, l.z];
      const s = spot(lamp, hole, SCREEN);
      const onWall: P3 = [SCREEN, s.y, s.z];
      const colour = vec3(l.colour[0], l.colour[1], l.colour[2]);
      const level = uniform(1);
      this.lights.push({ lamp, onWall, level });
      const globe = new THREE.MeshBasicNodeMaterial();
      globe.colorNode = colour.mul(mix(float(0.75), float(1.5), pow(facing, 1.5)));
      add([new THREE.SphereGeometry(LAMP.r, 24, 16).translate(lamp[0], lamp[1], lamp[2])], globe, "chamber-lamp", false);
      const additive = (): THREE.MeshBasicNodeMaterial => new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const glow = additive();
      glow.colorNode = colour;
      glow.opacityNode = pow(facing, 3).mul(0.34);
      add([new THREE.SphereGeometry(LAMP.r * 3.6, 20, 14).translate(lamp[0], lamp[1], lamp[2])], glow, "chamber-lamp-glow", false).renderOrder = 5;
      // (the shafts are seen because the sea is never quite clear: the light catches what hangs in the water)
      const far = edge(HOLE.half, LAMP.r, s.t);
      const shaftOf = (much: number): THREE.MeshBasicNodeMaterial => {
        const material = additive();
        material.colorNode = colour.mul(level);
        material.opacityNode = pow(facing, 1.6).mul(much);
        return material;
      };
      add([tube(lamp, hole, LAMP.r * 0.9, HOLE.half)], shaftOf(0.085), "chamber-light-shaft", false).renderOrder = 5;
      // (within, the shaft is fainter and no wider than the patch's wholly lit heart, so it does not wash over the
      // room: after a review of 19 December 2026)
      add([tube(hole, onWall, HOLE.half * 0.9, Math.max(HOLE.half, core(HOLE.half, LAMP.r, s.t)) * 1.1)], shaftOf(0.04), "chamber-light-shaft-within", false).renderOrder = 5;
      const patch = additive();
      // (the hole is square and the lamp round, so the patch is a square with round corners: wholly lit within the
      // square of half-side `core`, and fading by how far a place is outside it: rays.ts `share`)
      const heart = core(HOLE.half, LAMP.r, s.t);
      const out = length(max(abs(vec2((positionLocal as N).y.sub(s.y), (positionLocal as N).z.sub(s.z))).sub(heart), 0));
      patch.colorNode = colour.mul(level).mul((strength(path(lamp, onWall)) / best) * 1.7);
      patch.opacityNode = float(1).sub(smoothstep(0, far - heart, out)).mul(0.95);
      add([new THREE.PlaneGeometry(far * 2, far * 2).rotateY(Math.PI / 2).translate(SCREEN + 0.02, s.y, s.z)], patch, "chamber-light-patch", false).renderOrder = 5;
    }

    // ---- what fell: the parapet's corner and stones of the kerb; sand in heaps that thin to nothing
    const fallen: G[] = [];
    const heaps: G[] = [];
    const bell = Array.from({ length: 12 }, (_, i) => new THREE.Vector2(Math.max(0.001, i / 11), (Math.cos((i / 11) * Math.PI) + 1) / 2));
    const heap = (hx: number, hy: number, hz: number, x: number, y: number, z: number): G => new THREE.LatheGeometry(bell, 26).scale(hx * 1.25, hy * 1.2, hz * 1.25).rotateY(x * 1.7 + z).translate(x, y - 0.01, z);
    const drift = (x: number, z: number, size: number, high: number): void => {
      for (let k = 0; k < 4; k++) {
        const a = rnd() * TAU, off = k === 0 ? 0 : size * (0.45 + rnd() * 0.5);
        heaps.push(heap(size * (0.55 + rnd() * 0.7), high * (0.5 + rnd() * 0.6), size * (0.5 + rnd() * 0.6), x + Math.cos(a) * off, 0, z + Math.sin(a) * off));
      }
    };
    const stoneOf = (sw: number, sh: number, sd: number): G => {
      const g = new THREE.BoxGeometry(sw, sh, sd);
      const knock = Array.from({ length: 8 }, () => [(rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3] as const);
      const at2 = g.getAttribute("position");
      for (let i = 0; i < at2.count; i++) {
        const k = knock[(at2.getX(i) > 0 ? 1 : 0) + (at2.getY(i) > 0 ? 2 : 0) + (at2.getZ(i) > 0 ? 4 : 0)]!;
        at2.setXYZ(i, at2.getX(i) * (1 + k[0]), at2.getY(i) * (1 + k[1]), at2.getZ(i) * (1 + k[2]));
      }
      const flat = g.toNonIndexed();
      flat.computeVertexNormals();
      return flat;
    };
    const strew = (count: number, cx: number, cz: number, sx: number, sz: number, big: number): void => {
      for (let i = 0; i < count; i++) {
        const [x, z] = [cx + (rnd() - 0.5) * 2 * sx, cz + (rnd() - 0.5) * 2 * sz];
        if (floorOf(x, z) === null) continue;
        const [sw, sh, sd] = [(0.45 + rnd() * 0.5) * big, (0.3 + rnd() * 0.12) * big, (0.3 + rnd() * 0.3) * big];
        fallen.push(stoneOf(sw, sh, sd).rotateX((rnd() - 0.5) * 1.3).rotateY(rnd() * TAU).rotateZ((rnd() - 0.5) * 1.3).translate(x, sh * 0.2 + rnd() * 0.25, z));
        if (rnd() < 0.8) heaps.push(heap(sw * (0.9 + rnd() * 0.5), 0.12 + rnd() * 0.1, sw * (0.8 + rnd() * 0.5), x, 0, z));
        if (sw > 0.75) this.lumps.push([x, sh, z]);
      }
    };
    strew(22, R.x1 + 0.9, R.z1 + 1.6, 1.4, 1.5, 1);
    strew(9, 2.2, T.z1 - 1.2, 1.4, 0.8, 0.9);
    strew(8, 11.2, 5.5, 1.2, 1.6, 0.8);
    add(fallen, lumpMaterial(m, STONE.mul(1.05), 1.1), "chamber-fallen");
    for (const [x, z] of [[9.5, 2.2], [-0.2, -6.2], [1.0, 6.8], [11.4, -3.0], [6.6, -1.2]] as const) drift(x, z, 1.0 + rnd() * 0.7, 0.15 + rnd() * 0.1);
    // (and a little within, in the corners away from the door)
    heaps.push(heap(1.3, 0.16, 0.9, R.x0 + w + 0.9, 0, R.z0 + w + 0.8), heap(1.0, 0.12, 1.1, R.x1 - w - 0.8, 0, R.z0 + w + 0.9));
    add(heaps, sandMaterial(m), "chamber-sand");
  }

  /** Each frame: a diver in the way of a lamp's light puts that lamp's light out on the wall, and only that one. */
  update(_time: number, eye: { x: number; y: number; z: number }): void {
    const at: P3 = [eye.x - this.x, eye.y - this.floor, eye.z - this.z];
    const hole: P3 = [HOLE.x, HOLE.y, HOLE.z];
    for (const l of this.lights) l.level.value = lit(at, l.lamp, hole, l.onWall);
  }

  /** Where the museum's records are met here, in the world. */
  plaques(): { id: string; x: number; y: number; z: number; r: number; note: string; also: string[] }[] {
    return PLAQUES.map((p) => ({ id: p.id, x: this.x + p.x, y: this.floor + p.y, z: this.z + p.z, r: p.r, note: p.note, also: [...p.also] }));
  }

  /** Where a diver cannot pass, in the world. */
  solids(): Solid[] {
    return solidsOf().map((s) => ({ ...s, x: this.x + s.x, y: this.floor + s.y, z: this.z + s.z }));
  }

  /** The height of what the place gives a diver to swim over (the terrace), or nothing outside it. */
  floorAt(x: number, z: number): number | null {
    const h = floorOf(x - this.x, z - this.z);
    return h === null ? null : this.floor + h;
  }

  /** How far into the place's dusk a spot of the sea is, 0 to 1. */
  dusk(x: number, z: number): number {
    const t = Math.max(0, Math.min(1, (DUSK.far - Math.hypot(x - this.x, z - this.z)) / (DUSK.far - DUSK.near)));
    return t * t * (3 - 2 * t);
  }

  /** The sheltered water under the portico, where a shoal rests by day. */
  shelter(): { x: number; y: number; z: number; r: number; deep: number; count: number } {
    return { x: this.x + 6, y: this.floor + 2.3, z: this.z + PORTICO.z + 1.2, r: 1.4, deep: 1.4, count: 40 };
  }

  /** Points in the world with the way each faces, for whoever sets corals: on the roof's parapet, the fallen drums and stones, the terrace's kerb, and the ground uphill of it. */
  footings(seed: number): { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] {
    const rnd = seeded(seed + 1733);
    const out: { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] = [];
    const R = ROOM;
    for (let i = 0; i < 26; i++) {
      const side = Math.floor(rnd() * 3);
      const [x, z] = side === 0 ? [R.x0 + rnd() * (R.x1 - R.x0), R.z0 - 0.05] : side === 1 ? [R.x0 - 0.05, R.z0 + rnd() * (R.z1 - R.z0)] : [R.x0 + rnd() * (R.x1 - R.x0 - 3.4), R.z1 + 0.05];
      out.push({ x: this.x + x, y: this.floor + R.high + R.roof + R.parapet, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.7, most: 0.34 });
    }
    for (const [x, y, z] of this.lumps) out.push({ x: this.x + x, y: this.floor + y, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.8, most: 0.28 });
    for (let i = 0; i < 22; i++) {
      const north = rnd() < 0.5;
      const [x, z] = north ? [TERRACE.x0 + 0.5 + rnd() * 13, TERRACE.z0 + 0.22] : [TERRACE.x0 + 0.22, TERRACE.z0 + 0.5 + rnd() * 17];
      out.push({ x: this.x + x, y: this.floor + 0.55, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.75, most: 0.3 });
    }
    for (let i = 0; i < 60; i++) {
      // (the ground east of the terrace, where the slope comes up to it)
      out.push({ x: this.x + TERRACE.x1 + 1.2 + rnd() * 5, y: 1e9, z: this.z + (rnd() - 0.5) * 2 * (TERRACE.z1 + 3), nx: 0, ny: 1, nz: 0, cover: 0.85 });
    }
    return out;
  }

  info(): Record<string, unknown> {
    return { at: [this.x, Number(this.floor.toFixed(2)), this.z], triangles: Math.round(this.triangles), lights: this.lights.map((l) => Number(l.level.value.toFixed(2))), onWall: this.lights.map((l) => [Number(l.onWall[1].toFixed(2)), Number(l.onWall[2].toFixed(2))]) };
  }
}
