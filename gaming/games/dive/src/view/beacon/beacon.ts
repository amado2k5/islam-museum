// DIVE: the Light Tower, the seventh historic place of the sea (19 December 2026, at the founder's word: deeper
// than the sixth, in another direction, and in the pitch dark).
//
// What it is: DIVE's own, after the lighthouse of Alexandria as al-Idrisi described it: a tall tower of cut stone
// on the coast, with a fire at its top that burned night and day to guide ships. Here it stands on a terrace built
// out from the reef's outer slope, the deepest place of all, where the day does not reach: nothing is seen at its
// foot but what the diver's lamp lights. It rises in three stages, a square one, an eight-sided one and a round
// one, and on the round one is the lantern, open on all sides. This is the relic: in the lantern a fire burns in a
// bronze bowl, and behind it a round mirror of polished metal turns and throws the fire's light out as a beam that
// sweeps round the dark (beam.ts). The fire is at the top, twenty-odd metres above the terrace, so a diver who
// rises along the tower comes out of the black into dim water: the light comes back on the way up.
//
// What it is not: no standing tower is copied; its three stages, its turning mirror and its fire that burns under
// the sea are DIVE's own. Nothing here is a place of worship; there is no writing, no imitation of writing and no
// figure of a living thing.
//
// Everything is drawn in the shader from where a point is; nothing is fetched. The plan is in plan.ts.
import * as THREE from "three/webgpu";
import { abs, atan, dot, exp, float, floor, fract, frontFacing, length, max, mix, mod, mx_fractal_noise_float, mx_noise_float, normalLocal, normalWorld, positionLocal, positionWorld, sin, smoothstep, step, uniform, vec2, vec3 } from "three/tsl";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import type { Medium } from "../optics";
import { seeded } from "../reef/rocks";
import { jar, lumpMaterial } from "../noria/noria";
import { type G, type Laid, MORTAR, type N, archLine, archOut, band, box, finish, hash, join, sandMaterial, slab } from "../observatory/observatory";
import { BEAM, BODY, FLAME, SOURCE, TAKEN, aim, along, clear, lit, turned, wide } from "./beam";
import { BASE, DOOR, FALLEN, FIRE, LANTERN, MID, MIRROR, PLAQUES, PLINTH, STEPS, TERRACE, TOP, WALK, duskOf, floorOf, solidsOf } from "./plan";

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
/** the tower's pale cut stone, fresh and weathered */
const STONE = vec3(0.52, 0.5, 0.44);
const STONE_DEEP = vec3(0.34, 0.33, 0.3);
type U = N;

/** The fire's light on what stands near it, as the eye sees it (the exposure taken out): it falls with the square of the distance and the water takes its red first. */
function firelight(m: Medium, eye: U): N {
  const d = length((positionLocal as N).sub(vec3(SOURCE[0], SOURCE[1], SOURCE[2])));
  const flicker = sin(m.time.mul(7.3)).mul(0.06).add(sin(m.time.mul(11.9)).mul(0.04)).add(0.9);
  const fall = float(1).div(d.mul(d).mul(0.22).add(1));
  const through = vec3(exp(d.mul(-TAKEN[0])), exp(d.mul(-TAKEN[1])), exp(d.mul(-TAKEN[2])));
  return vec3(FLAME[0], FLAME[1], FLAME[2]).mul(through).mul(fall).mul(flicker).div(eye) as N;
}

/** Cut stone in courses; round the door a ring of wedge stones; what looks up is paving, with sand in drifts. The fire lights what is near it. */
function ashlar(m: Medium, eye: U): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const nl = normalLocal as N;
  const pw = positionWorld as N;
  const y = pl.y;
  const east = step(0.5, abs(nl.x));
  // (on the square stage and the terrace a face is measured along itself; on the stages above, round the tower)
  const round = step(BASE.y1 + 0.01, y);
  const u = mix(mix(pl.x, pl.z, east), atan(pl.z, pl.x).mul(MID.half), round);
  const cut = (f: N, w: number): N => max(smoothstep(w, w * 0.4, f), smoothstep(1 - w, 1 - w * 0.4, f));
  const course = y.div(0.5);
  const row = floor(course);
  const alongIt = u.div(1.05).add(mod(row, 2).mul(0.5)).add(hash(vec2(row, 3.1)).mul(0.25));
  let joint: N = max(cut(fract(course), 0.045), cut(fract(alongIt), 0.028));
  const tone = hash(vec2(floor(alongIt), row));
  const worn = mx_noise_float(vec3(u.mul(0.9), y.mul(0.9), 4.1)).mul(0.5).add(0.5);
  let face: N = mix(STONE, STONE_DEEP, tone.mul(0.7));
  // ---- the ring of wedge stones round the door, in the northern face
  const d = archOut(pl.x.sub(DOOR.x), y, -1, DOOR.spring, DOOR.half, DOOR.apart);
  const on = step(pl.z, -BASE.half + BASE.wall + 0.05).mul(step(-BASE.half - 0.05, pl.z)).mul(step(0.5, abs(nl.z))).mul(step(0.02, y)).mul(float(1).sub(step(BASE.room, y)));
  const ring = band(d, 0, 0.42, 0.012).mul(on);
  const wedge = y.min(DOOR.spring).add(atan(max(y.sub(DOOR.spring), 0), abs(pl.x.sub(DOOR.x)).add(0.3)).mul(DOOR.half + 0.4)).div(0.3);
  face = mix(face, mix(STONE.mul(1.12), STONE_DEEP.mul(0.9), step(0.5, mod(floor(wedge), 2)).mul(0.7)), ring);
  joint = mix(joint, max(cut(fract(wedge), 0.09), band(d, 0.39, 0.45, 0.01)), ring);
  // ---- what looks up is paving: flags, and sand in drifts
  const top = smoothstep(0.6, 0.9, nl.y);
  const g: N = vec2(pl.x.div(1.1), pl.z.div(0.8).add(floor(pl.x.div(1.1)).mul(0.37)));
  const q: N = fract(g).sub(0.5);
  const flag = smoothstep(0.45, 0.49, max(abs(q.x), abs(q.y)));
  const drift = smoothstep(0.42, 0.7, mx_fractal_noise_float(pw.mul(0.4).add(vec3(7.3, 0, 1.9)), 3, 2, 0.5).mul(0.5).add(0.5)).mul(top);
  const paving = mix(mix(STONE_DEEP.mul(mix(float(0.85), float(1.2), hash(floor(g)))), MORTAR.mul(0.5), flag), vec3(0.47, 0.43, 0.34).mul(mix(float(0.7), float(0.95), mx_noise_float(pw.mul(22)).mul(0.5).add(0.5))), drift.mul(0.9));
  const colour = mix(mix(face.mul(mix(float(0.78), float(1.1), worn)), MORTAR.mul(0.6), joint), paving, top);
  const laid: Laid = { colour, glazed: float(0), height: mix(float(1).sub(joint).mul(0.014).add(worn.mul(0.005)), float(1).sub(flag).mul(0.006), top) };
  const material = finish(m, laid, y, 0.9);
  material.emissiveNode = (material.emissiveNode as N).add(colour.mul(firelight(m, eye)).mul(0.55));
  return material;
}

/** Old bronze, lit by the fire beside it. */
function bronze(m: Medium, eye: U, bright = 0.5, faced = false): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const pl = positionLocal as N;
  const green = smoothstep(0.1, 0.6, mx_fractal_noise_float(pl.mul(3.1), 3, 2, 0.5).mul(0.5).add(0.5));
  const colour = mix(vec3(0.5, 0.34, 0.15), vec3(0.2, 0.34, 0.28), green.mul(0.55));
  material.colorNode = colour;
  material.roughnessNode = mix(float(0.4), float(0.8), green);
  material.metalnessNode = float(0.7);
  // (a mirror is polished on its face only: its back is dull, and takes little of the fire)
  const side: N = faced ? mix(float(0.12), float(1), float(frontFacing)) : float(1);
  material.emissiveNode = colour.mul(firelight(m, eye)).mul(side.mul(bright));
  return material;
}

export class LightTower {
  readonly group = new THREE.Group();
  /** the terrace's level, and where the place stands */
  readonly floor: number;
  readonly x: number;
  readonly z: number;
  private triangles = 0;
  private readonly turning = new THREE.Group();
  private readonly body = uniform(new THREE.Vector3(0, -1e3, 0));
  /** how much of the beam gets out between the lantern's piers just now */
  private readonly gate = uniform(1);
  /** the way the beam points, in the world */
  private readonly axis = uniform(new THREE.Vector3(1, 0, 0));
  private readonly lumps: [number, number, number][] = [];
  private now = 0;
  private inBeam = false;

  /** The height of the terrace where it stands: a step over the highest ground under it. */
  static floorOver(terrain: Terrain, at: { x: number; z: number }): number {
    let high = -1e9;
    for (let x = TERRACE.x0; x <= TERRACE.x1; x += 1) for (let z = TERRACE.z0; z <= TERRACE.z1; z += 1) high = Math.max(high, terrain.height(at.x + x, at.z + z));
    return high + 0.4;
  }

  /** `eye` is how far the eye has opened (`Stage.eye`): what gives its own light here is divided by it, so the fire looks the same in the dark as in the dim. Its colour far off is the water's doing: the red of it is lost on the way to the eye. */
  constructor(terrain: Terrain, m: Medium, at: { x: number; z: number }, seed: number, eye: U) {
    this.x = at.x;
    this.z = at.z;
    this.floor = LightTower.floorOver(terrain, at);
    this.group.name = "light-tower";
    this.group.position.set(at.x, this.floor, at.z);
    const rnd = seeded(seed ^ 0x6c697465);
    const mesh = (parts: G[], material: THREE.Material, name: string, shadow = true): THREE.Mesh => {
      const g = join(parts);
      const made = new THREE.Mesh(g, material);
      made.name = name;
      made.castShadow = shadow;
      made.receiveShadow = shadow;
      this.triangles += g.getAttribute("position").count / 3;
      return made;
    };
    const add = (parts: G[], material: THREE.Material, name: string, shadow = true): THREE.Mesh => {
      const made = mesh(parts, material, name, shadow);
      this.group.add(made);
      return made;
    };
    const T = TERRACE;
    const [tw, td] = [T.x1 - T.x0, T.z1 - T.z0];
    const wall: G[] = [];
    // ---- the terrace, its footing of two steps, and a kerb broken in places
    wall.push(box(tw, T.skirt, td, 0, -T.skirt, 0));
    for (const s of STEPS) wall.push(box(tw + s.out * 2, T.skirt - s.down, td + s.out * 2, 0, -T.skirt, 0));
    wall.push(box(0.45, 0.5, td - 5, T.x0 + 0.225, 0, 2.5), box(0.45, 0.5, td, T.x1 - 0.225, 0, 0), box(tw - 7, 0.5, 0.45, -3.5, 0, T.z1 - 0.225), box(6, 0.5, 0.45, T.x0 + 3, 0, T.z0 + 0.225), box(6, 0.5, 0.45, T.x1 - 3, 0, T.z0 + 0.225));
    // ---- the square stage: its room, the door in its northern face, solid above the room; a plinth and a cornice
    const [h, w] = [BASE.half, BASE.wall];
    wall.push(box(h * 2, BASE.room, w, 0, 0, h - w / 2), box(w, BASE.room, h * 2 - w * 2, -h + w / 2, 0, 0), box(w, BASE.room, h * 2 - w * 2, h - w / 2, 0, 0));
    const north: [number, number][] = [[h, 0], [h, BASE.room], [-h, BASE.room], [-h, 0], ...archLine(DOOR.x, DOOR.half, DOOR.spring, DOOR.apart).reverse()];
    wall.push(slab(north, w).translate(0, 0, -h));
    wall.push(box(h * 2, BASE.y1 - BASE.room, h * 2, 0, BASE.room, 0));
    wall.push(box(h * 2 + 0.5, PLINTH, h * 2 + 0.5, 0, 0, 0));
    wall.push(box(h * 2 + 0.36, 0.3, h * 2 + 0.36, 0, BASE.y1 - 0.3, 0), box(DOOR.half * 2 + 1.4, 0.18, 1.1, DOOR.x, 0, -h - 0.55));
    // (the plinth is cut away before the door)
    // ---- the walk round the next stage, with its low wall, broken on the south
    const [a, t] = [h, WALK.thick];
    wall.push(box(a * 2, WALK.wall, t, 0, BASE.y1, -a + t / 2), box(t, WALK.wall, a * 2, -a + t / 2, BASE.y1, 0), box(t, WALK.wall, a * 2, a - t / 2, BASE.y1, 0), box(a * 0.9, WALK.wall, t, -a * 0.55, BASE.y1, a - t / 2), box(a * 0.5, WALK.wall * 0.5, t, a * 0.6, BASE.y1, a - t / 2));
    // ---- the eight-sided stage and the round one, each with a cornice
    const prism = (r: number, y0: number, y1: number, sides: number): G => new THREE.CylinderGeometry(r, r, y1 - y0, sides, 1).rotateY(Math.PI / sides).translate(0, (y0 + y1) / 2, 0);
    const octR = MID.half / Math.cos(Math.PI / 8);
    wall.push(prism(octR, MID.y0, MID.y1, 8), prism(octR + 0.2, MID.y1 - 0.35, MID.y1, 8), prism(octR + 0.14, MID.y0, MID.y0 + 0.5, 8));
    wall.push(prism(TOP.half, TOP.y0, TOP.y1 - 0.3, 40), prism(TOP.half + 0.12, TOP.y0, TOP.y0 + 0.4, 40));
    // ---- the lantern: its floor, eight piers, a ring over them and a low eight-sided cap
    wall.push(prism(LANTERN.floor, LANTERN.y0 - 0.3, LANTERN.y0, 40));
    for (let k = 0; k < LANTERN.piers; k++) {
      const ang = ((k + 0.5) / LANTERN.piers) * TAU;
      // (one pier has fallen, on the south)
      if (k === FALLEN) continue;
      wall.push(box(LANTERN.pier, LANTERN.y1 - LANTERN.y0, LANTERN.pier, 0, LANTERN.y0, 0).rotateY(-ang).translate(Math.cos(ang) * LANTERN.at, 0, Math.sin(ang) * LANTERN.at));
    }
    wall.push(prism(LANTERN.floor - 0.1, LANTERN.y1, LANTERN.y1 + 0.3, 8));
    wall.push(new THREE.CylinderGeometry(0.25, LANTERN.floor - 0.05, LANTERN.cap - 0.3, 8, 1).rotateY(Math.PI / 8).translate(0, LANTERN.y1 + 0.3 + (LANTERN.cap - 0.3) / 2, 0));
    add(wall, ashlar(m, eye), "tower-stone");

    // ---- the relic: the bowl of the fire on its stand, the fire, and the mirror that turns behind it
    const metal = bronze(m, eye);
    const bowlLine = Array.from({ length: 12 }, (_, i) => new THREE.Vector2(Math.max(0.02, Math.sin((i / 11) * Math.PI * 0.5) * FIRE.bowl), -Math.cos((i / 11) * Math.PI * 0.5) * FIRE.bowl * 0.6));
    const still: G[] = [new THREE.LatheGeometry(bowlLine, 28).translate(0, FIRE.y - 0.12, 0), new THREE.CylinderGeometry(0.1, 0.2, FIRE.y - 0.42 - LANTERN.y0, 12).translate(0, (FIRE.y - 0.42 + LANTERN.y0) / 2, 0), new THREE.CylinderGeometry(0.34, 0.4, 0.1, 20).translate(0, LANTERN.y0 + 0.05, 0), new THREE.TorusGeometry(FIRE.bowl, 0.035, 8, 32).rotateX(Math.PI / 2).translate(0, FIRE.y - 0.12, 0)];
    add(still, metal, "tower-bowl");
    const additive = (): THREE.MeshBasicNodeMaterial => new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const flicker = sin(m.time.mul(7.3)).mul(0.08).add(sin(m.time.mul(11.9)).mul(0.05)).add(0.9);
    const flameMat = new THREE.MeshBasicNodeMaterial();
    const up = (positionLocal as N).y.sub(FIRE.y - 0.1).div(0.75);
    flameMat.colorNode = mix(vec3(1, 0.9, 0.6), vec3(1, 0.45, 0.1), smoothstep(0, 0.9, up)).mul(flicker).mul(float(2.2).div(eye));
    const flameLine = Array.from({ length: 10 }, (_, i) => new THREE.Vector2(Math.max(0.005, Math.sin((i / 9) * Math.PI) ** 0.7 * 0.3 * (1 - (i / 9) * 0.55)), (i / 9) * 0.75));
    const flame = add([new THREE.LatheGeometry(flameLine, 14).translate(0, FIRE.y - 0.1, 0)], flameMat, "tower-fire", false);
    flame.castShadow = false;
    const halo = additive();
    const facing = abs(dot((normalLocal as N).normalize(), (positionWorld as N).sub(m.eye).normalize()));
    halo.colorNode = vec3(FLAME[0], FLAME[1], FLAME[2]).mul(flicker).div(eye);
    halo.opacityNode = facing.mul(facing).mul(facing).mul(facing).mul(0.32);
    add([new THREE.SphereGeometry(1.15, 24, 16).translate(0, FIRE.y + 0.2, 0)], halo, "tower-fire-glow", false).renderOrder = 5;

    this.turning.position.set(SOURCE[0], SOURCE[1], SOURCE[2]);
    this.turning.rotation.order = "YZX";
    this.turning.rotation.z = -BEAM.dip * RAD;
    const mirrorLine = Array.from({ length: 8 }, (_, i) => new THREE.Vector2(Math.max(0.01, (i / 7) * MIRROR.r), ((i / 7) ** 2) * 0.16));
    const mirror: G[] = [new THREE.LatheGeometry(mirrorLine, 36).rotateZ(-Math.PI / 2).translate(-MIRROR.back, 0, 0), new THREE.TorusGeometry(MIRROR.r, 0.04, 8, 40).rotateY(Math.PI / 2).translate(-MIRROR.back + 0.16, 0, 0), new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8).translate(-MIRROR.back - 0.06, -0.6, 0)];
    const polished = bronze(m, eye, 2.2, true);
    polished.side = THREE.DoubleSide;
    this.turning.add(mesh(mirror, polished, "tower-mirror"));
    // ---- the beam: the cone of water the mirror's light crosses. Each point of it is as bright as the light
    // that reaches it (beam.ts: spread, and what the water takes of each colour), and dark where the diver's body
    // stands between it and the mirror.
    const cone = new THREE.CylinderGeometry(wide(BEAM.reach), MIRROR.r, BEAM.reach, 48, 40, true).translate(0, BEAM.reach / 2, 0).rotateZ(-Math.PI / 2);
    const beam = additive();
    const p = positionLocal as N;
    const far = p.x;
    const disc = float(MIRROR.r).add(far.mul(Math.tan(BEAM.half * RAD)));
    const thin = float(MIRROR.r).div(disc);
    const left = vec3(exp(far.mul(-TAKEN[0])), exp(far.mul(-TAKEN[1])), exp(far.mul(-TAKEN[2]))).mul(vec3(FLAME[0], FLAME[1], FLAME[2])).mul(thin.mul(thin));
    const body = this.body as unknown as N;
    const f = dot(body, p).div(max(dot(p, p), 1e-6));
    const miss = length(body.sub(p.mul(f)));
    const shade = float(1).sub(step(0, f).mul(step(f, 1)).mul(float(1).sub(smoothstep(BODY * 0.8, BODY * 1.5, miss))));
    beam.colorNode = left.mul(shade).mul(flicker).mul(this.gate).mul(float(1.2).div(eye));
    // (a shaft of lit water is seen through: deepest across its middle, thinning to nothing at its edges)
    const sight = (positionWorld as N).sub(m.eye).normalize();
    const through = abs(dot((normalWorld as N).normalize(), sight));
    // (and looked at along its own length, from before it or from behind, the eye looks through a great depth of
    // lit water: the shaft does not vanish then, as a bare skin seen edge-on would, but glows as a whole)
    const lengthwise = abs(dot(this.axis as unknown as N, sight));
    const depth = through.mul(through).add(lengthwise.mul(lengthwise).mul(lengthwise).mul(lengthwise).mul(0.6)).min(1);
    beam.opacityNode = float(1).sub(smoothstep(BEAM.reach * 0.25, BEAM.reach * 0.9, far)).mul(smoothstep(0, 0.6, far)).mul(depth).mul(0.55);
    const shaft = new THREE.Mesh(cone, beam);
    shaft.name = "tower-beam";
    shaft.frustumCulled = false;
    shaft.renderOrder = 6;
    this.triangles += cone.getAttribute("position").count / 3;
    this.turning.add(shaft);
    this.group.add(this.turning);

    // ---- in the room at the tower's foot: jars for the oil, and sand in the corners
    const jars: G[] = [];
    for (const [x, z, high, lean] of [[-1.7, 1.6, 1.0, 0], [-0.8, 1.9, 0.9, 0], [1.6, 1.7, 1.05, 0], [1.9, 0.6, 0.85, 0], [-1.8, -0.4, 0.95, 1.35], [4.8, -5.4, 1.0, 0], [5.7, -5.0, 0.9, 1.3]] as const) {
      // (within the room they stand on its floor, which is the plinth's top; a jar that lies, lies on its belly)
      const on = Math.abs(x) < BASE.half && Math.abs(z) < BASE.half ? PLINTH : 0;
      jars.push(jar(high).rotateZ(lean).translate(x, on + (lean ? high * 0.3 : 0), z));
      if (Math.abs(x) > BASE.half) this.lumps.push([x, lean ? high * 0.6 : high, z]);
    }
    add(jars, lumpMaterial(m, vec3(0.46, 0.28, 0.19), 0.9), "tower-jars");
    // ---- what fell, and sand: blocks from the walk's wall and the lantern's pier, on the terrace's south; sand
    // along the kerbs; and outside, on the sea floor, sand and fallen stones banked against the footing
    const fallen: G[] = [];
    const heaps: G[] = [];
    const bell = Array.from({ length: 12 }, (_, i) => new THREE.Vector2(Math.max(0.001, i / 11), (Math.cos((i / 11) * Math.PI) + 1) / 2));
    const heap = (hx: number, hy: number, hz: number, x: number, y: number, z: number): G => new THREE.LatheGeometry(bell, 26).scale(hx * 1.25, hy * 1.2, hz * 1.25).rotateY(x * 1.7 + z).translate(x, y - 0.01, z);
    const lumpOf = (sw: number, sh: number, sd: number): G => {
      const g = new THREE.BoxGeometry(sw, sh, sd);
      const knock = Array.from({ length: 8 }, () => [(rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3] as const);
      const pos = g.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        const k = knock[(pos.getX(i) > 0 ? 1 : 0) + (pos.getY(i) > 0 ? 2 : 0) + (pos.getZ(i) > 0 ? 4 : 0)]!;
        pos.setXYZ(i, pos.getX(i) * (1 + k[0]), pos.getY(i) * (1 + k[1]), pos.getZ(i) * (1 + k[2]));
      }
      const flat = g.toNonIndexed();
      flat.computeVertexNormals();
      return flat;
    };
    for (let i = 0; i < 26; i++) {
      const [x, z] = [(rnd() - 0.5) * 9, BASE.half + 0.8 + rnd() * 5.5];
      const [sw, sh, sd] = [0.4 + rnd() * 0.9, 0.3 + rnd() * 0.25, 0.3 + rnd() * 0.5];
      fallen.push(lumpOf(sw, sh, sd).rotateX((rnd() - 0.5) * 0.8).rotateY(rnd() * TAU).rotateZ((rnd() - 0.5) * 0.8).translate(x, sh * 0.25 + rnd() * rnd() * 0.3, z));
      if (rnd() < 0.7) heaps.push(heap(sw * (0.9 + rnd() * 0.5), 0.12 + rnd() * 0.1, sw * (0.8 + rnd() * 0.5), x, 0, z));
      if (sw > 0.9) this.lumps.push([x, sh, z]);
    }
    const ground = (x: number, z: number): number => terrain.height(at.x + x, at.z + z) - this.floor;
    const reach = STEPS[STEPS.length - 1]!.out;
    const bank = (x: number, z: number, size: number, high: number): void => {
      heaps.push(heap(size * (0.9 + rnd() * 0.5), high * (0.8 + rnd() * 0.5), size * (0.9 + rnd() * 0.5), x, ground(x, z), z));
      const n = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) {
        const ang = rnd() * TAU, far2 = size * (0.3 + rnd() * 0.9);
        const [lx, lz] = [x + Math.cos(ang) * far2, z + Math.sin(ang) * far2];
        if (lx > T.x0 - reach && lx < T.x1 + reach && lz > T.z0 - reach && lz < T.z1 + reach) continue;
        const [sw, sh, sd] = [0.4 + rnd() * 0.7, 0.25 + rnd() * 0.3, 0.3 + rnd() * 0.5];
        fallen.push(lumpOf(sw, sh, sd).rotateX((rnd() - 0.5) * 0.9).rotateY(rnd() * TAU).rotateZ((rnd() - 0.5) * 0.9).translate(lx, ground(lx, lz) + sh * 0.2, lz));
      }
    };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const [cx, cz] = [sx < 0 ? T.x0 - reach : T.x1 + reach, sz < 0 ? T.z0 - reach : T.z1 + reach];
      bank(cx, cz, 2.6, 1.0);
      bank(cx - sx * 2.2, cz + sz * 0.5, 2.0, 0.7);
      bank(cx + sx * 0.5, cz - sz * 2.2, 2.0, 0.7);
    }
    for (let x = T.x0 + 2; x < T.x1 - 1; x += 3.4 + rnd() * 1.6) for (const z of [T.z0 - reach - 0.3, T.z1 + reach + 0.3]) bank(x + rnd(), z, 1.6 + rnd() * 0.8, 0.45);
    for (let z = T.z0 + 2; z < T.z1 - 1; z += 3.4 + rnd() * 1.6) for (const x of [T.x0 - reach - 0.3, T.x1 + reach + 0.3]) bank(x, z + rnd(), 1.6 + rnd() * 0.8, 0.45);
    for (const [x, z] of [[T.x0 + 1.0, -6], [T.x0 + 1.1, 4], [T.x1 - 1.0, 7], [T.x1 - 1.0, -2], [-6, T.z1 - 1.0], [5, T.z1 - 0.9], [-7, T.z0 + 1.0], [7.5, T.z0 + 1.0]] as const) {
      for (let k = 0; k < 3; k++) heaps.push(heap(1.0 + rnd() * 0.9, 0.14 + rnd() * 0.14, 0.9 + rnd() * 0.8, x + (rnd() - 0.5) * 1.6, 0, z + (rnd() - 0.5) * 1.6));
    }
    heaps.push(heap(1.1, 0.14, 0.9, BASE.half - BASE.wall - 0.8, PLINTH, BASE.half - BASE.wall - 0.8), heap(1.0, 0.12, 1.0, -BASE.half + BASE.wall + 0.8, PLINTH, -BASE.half + BASE.wall + 0.9));
    // (and a little sand has gathered about the foot of each jar that stands in the room)
    for (const [x, z] of [[-1.7, 1.6], [-0.8, 1.9], [1.6, 1.7], [1.9, 0.6]] as const) heaps.push(heap(0.5, 0.07, 0.5, x, PLINTH, z));
    add(fallen, lumpMaterial(m, vec3(0.4, 0.39, 0.35), 1.0), "tower-fallen");
    add(heaps, sandMaterial(m), "tower-sand");
    this.update(0, { x: 0, y: 1e3, z: 0 });
  }

  /** Each frame: the mirror turns, and the diver's place is told to the beam, which is dark behind the diver. */
  update(time: number, eye: { x: number; y: number; z: number }): void {
    this.now = time;
    const a = turned(time);
    this.turning.rotation.y = -a;
    this.gate.value = clear(a);
    // the diver in the beam's own frame: its axis is x, from the mirror out
    const at = [eye.x - this.x, eye.y - this.floor, eye.z - this.z] as const;
    const u = aim(time);
    this.axis.value.set(u[0], u[1], u[2]);
    const { d } = along(at, time);
    const v = [at[0] - SOURCE[0], at[1] - SOURCE[1], at[2] - SOURCE[2]] as const;
    // (two axes across the beam: the level one, and the one that with it and the beam makes a right-handed frame)
    const side = [-Math.sin(a), 0, Math.cos(a)] as const;
    const upv = [side[1] * u[2] - side[2] * u[1], side[2] * u[0] - side[0] * u[2], side[0] * u[1] - side[1] * u[0]] as const;
    this.body.value.set(d, v[0] * upv[0] + v[1] * upv[1] + v[2] * upv[2], v[0] * side[0] + v[1] * side[1] + v[2] * side[2]);
    this.inBeam = lit(at, time);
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

  /**
   * How far into the place's dark a point of the sea is: `DUSK.deep`, the pitch dark, at the tower's foot; less
   * with distance from it, and less with height, so that the fire at its top is met in dim water (plan.ts).
   */
  dusk(x: number, z: number, y: number): number {
    return duskOf(Math.hypot(x - this.x, z - this.z), -y);
  }

  /** Points in the world with the way each faces, for whoever sets corals: few, for little grows in the dark; on the fallen stones and the ground uphill. */
  footings(seed: number): { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] {
    const rnd = seeded(seed + 3301);
    const out: { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] = [];
    for (const [x, y, z] of this.lumps) out.push({ x: this.x + x, y: this.floor + y, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.5, most: 0.22 });
    for (let i = 0; i < 24; i++) out.push({ x: this.x + (rnd() - 0.5) * 2 * (TERRACE.x1 + 3), y: 1e9, z: this.z + TERRACE.z0 - 3.6 - rnd() * 5, nx: 0, ny: 1, nz: 0, cover: 0.6 });
    return out;
  }

  info(): Record<string, unknown> {
    const u = aim(this.now);
    return { at: [this.x, Number(this.floor.toFixed(2)), this.z], triangles: Math.round(this.triangles), fire: Number((this.floor + FIRE.y).toFixed(2)), aim: u.map((v) => Number(v.toFixed(3))), turned: Number((turned(this.now) % TAU).toFixed(3)), inBeam: this.inBeam, clear: Number(this.gate.value.toFixed(3)) };
  }
}
