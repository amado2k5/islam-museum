// DIVE: the Mill of the Winds, the sixth historic place of the sea (19 December 2026, at the founder's word).
//
// What it is: DIVE's own, after the mills of Sistan, which al-Muqaddasi listed among the wonders of Khurasan. A
// long house of brick on a stone footing stands on a terrace built out from the reef's outer slope. Its upper
// storey is three bays open to the sky, and in each stands a wheel: six upright vanes of boards on an upright
// shaft. The southern wall is whole before the western half of each wheel and open, by one tall slot, before the
// eastern half, and a wing of wall leads the water to the slot; so the stream meets one side of the wheel only and
// turns it. Under each wheel, in the long room below, the shaft carries the upper millstone round on the lower.
// This is the relic: the machine at work. The wind here is the sea's current, which sets up the slope from the
// deep; it rises and falls, and the wheels answer it (flow.ts). The middle mill is broken and stands still.
//
// What it is not: no standing mill is copied. Nothing here is a place of worship; there is no writing, no
// imitation of writing and no figure of a living thing.
//
// Everything is drawn in the shader from where a point is; nothing is fetched. The plan is in plan.ts.
import * as THREE from "three/webgpu";
import { abs, atan, float, floor, fract, length, max, mix, mod, mx_fractal_noise_float, mx_noise_float, normalLocal, positionLocal, positionWorld, smoothstep, step, vec2, vec3 } from "three/tsl";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import type { Medium } from "../optics";
import { seeded } from "../reef/rocks";
import { jar, lumpMaterial, rod, timberMaterial } from "../noria/noria";
import { type G, type Laid, MORTAR, type N, archLine, archOut, band, box, finish, hash, join, sandMaterial, slab } from "../observatory/observatory";
import { BAY, DECK, DOOR, DUSK, END_DOOR, HOUSE, MILLS, PLAQUES, ROTOR, SLOT, STONES, TERRACE, floorOf, solidsOf, wing, STEPS, WING_BROKEN } from "./plan";
import { asWind, carried, current, settled, shut, step as turn, throat, tip, travel } from "./flow";

const TAU = Math.PI * 2;
/** the baked brick of the house, fresh and weathered, and the grey stone of its footing and of the terrace */
const BRICK = vec3(0.5, 0.31, 0.21);
const BRICK_DEEP = vec3(0.36, 0.22, 0.16);
const FOOTING = vec3(0.4, 0.38, 0.34);
const FOOTING_DEEP = vec3(0.28, 0.27, 0.25);
/** how high the stone footing stands under the brick */
const FOOT = 0.9;
/** specks of the stream to each mill */
const SPECKS = 150;

/**
 * Brick in courses on a footing of squared stone; round each door a ring of bricks on edge; and what looks up is
 * paving, with sand in drifts.
 */
function brickwork(m: Medium): THREE.MeshStandardNodeMaterial {
  const pl = positionLocal as N;
  const nl = normalLocal as N;
  const pw = positionWorld as N;
  const y = pl.y;
  const east = step(0.5, abs(nl.x));
  const u = mix(pl.x, pl.z, east);
  const cut = (f: N, w: number): N => max(smoothstep(w, w * 0.4, f), smoothstep(1 - w, 1 - w * 0.4, f));
  // ---- brick: courses of 17 cm, bricks 46 cm long, each course set half a brick off the last
  const course = y.div(0.17);
  const row = floor(course);
  const along = u.div(0.46).add(mod(row, 2).mul(0.5));
  let joint: N = max(cut(fract(course), 0.1), cut(fract(along), 0.045)).mul(0.75);
  const tone = hash(vec2(floor(along), row));
  const worn = mx_noise_float(vec3(u.mul(1.1), y.mul(1.1), 2.7)).mul(0.5).add(0.5);
  let face: N = mix(BRICK, BRICK_DEEP, tone.mul(0.8));
  // ---- the footing, and the terrace's own walls: squared stone in courses of 45 cm
  const low = float(1).sub(smoothstep(FOOT - 0.02, FOOT + 0.02, y));
  const course2 = y.div(0.45);
  const row2 = floor(course2);
  const along2 = u.div(0.95).add(mod(row2, 2).mul(0.5)).add(hash(vec2(row2, 1.7)).mul(0.3));
  const joint2 = max(cut(fract(course2), 0.05), cut(fract(along2), 0.03));
  face = mix(face, mix(FOOTING, FOOTING_DEEP, hash(vec2(floor(along2), row2)).mul(0.85)), low);
  joint = mix(joint, joint2, low);
  // ---- the ring of bricks on edge round each door: the northern door, and the one in the western end
  const ringOf = (across: N, door: { half: number; spring: number; apart: number }, on: N): void => {
    const d = archOut(across, y, -1, door.spring, door.half, door.apart);
    const ring = band(d, 0, 0.36, 0.012).mul(on);
    // (how far round the arch a point is: up the jamb, then round the curve; the bricks on edge are counted by it)
    const wedge = y.min(door.spring).add(atan(max(y.sub(door.spring), 0), abs(across).add(0.3)).mul(door.half + 0.4)).div(0.17);
    face = mix(face, mix(BRICK.mul(1.15), BRICK_DEEP, step(0.5, mod(floor(wedge), 2)).mul(0.6)), ring);
    joint = mix(joint, max(cut(fract(wedge), 0.12), band(d, 0.33, 0.39, 0.01)), ring);
  };
  const lower = step(0.02, y).mul(float(1).sub(step(HOUSE.room, y)));
  ringOf(pl.x.sub(DOOR.x), DOOR, step(HOUSE.z0 - 0.05, pl.z).mul(float(1).sub(step(HOUSE.z0 + HOUSE.wall + 0.05, pl.z))).mul(step(0.5, abs(nl.z))).mul(lower));
  ringOf(pl.z.sub(END_DOOR.z), END_DOOR, step(HOUSE.x0 - 0.05, pl.x).mul(float(1).sub(step(HOUSE.x0 + HOUSE.wall + 0.05, pl.x))).mul(step(0.5, abs(nl.x))).mul(lower));
  // ---- what looks up is paving: flags, and sand in drifts
  const top = smoothstep(0.6, 0.9, nl.y);
  const g: N = vec2(pl.x.div(1.0), pl.z.div(0.7).add(floor(pl.x.div(1.0)).mul(0.41)));
  const q: N = fract(g).sub(0.5);
  const flag = smoothstep(0.45, 0.49, max(abs(q.x), abs(q.y)));
  const drift = smoothstep(0.44, 0.7, mx_fractal_noise_float(pw.mul(0.42).add(vec3(2.3, 0, 6.9)), 3, 2, 0.5).mul(0.5).add(0.5)).mul(top);
  const paving = mix(mix(FOOTING_DEEP.mul(mix(float(0.85), float(1.2), hash(floor(g)))), MORTAR.mul(0.5), flag), vec3(0.47, 0.42, 0.32).mul(mix(float(0.7), float(0.95), mx_noise_float(pw.mul(22)).mul(0.5).add(0.5))), drift.mul(0.9));
  const laid: Laid = {
    colour: mix(mix(face.mul(mix(float(0.8), float(1.1), worn)), MORTAR.mul(0.62), joint), paving, top),
    glazed: float(0),
    height: mix(float(1).sub(joint).mul(0.012).add(worn.mul(0.004)), float(1).sub(flag).mul(0.006), top),
  };
  return finish(m, laid, y, 0.9);
}

/**
 * A millstone, drawn from where a point is on the stone itself, so that its marks turn with it: grey speckled
 * stone, furrows on its flat faces in eight harps, an iron band about it, and one paler patch by which its turning
 * is told.
 */
function millstone(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const pl = positionLocal as N;
  const nl = normalLocal as N;
  const r = length(vec2(pl.x, pl.z));
  const a = atan(pl.z, pl.x);
  const flat = step(0.5, abs(nl.y));
  const speck = mx_noise_float(pl.mul(34)).mul(0.5).add(0.5);
  const cloud = mx_fractal_noise_float(pl.mul(2.1).add(vec3(4.1, 0.3, 7.7)), 3, 2, 0.5).mul(0.5).add(0.5);
  // (each harp: furrows that run aslant to the spoke that leads it)
  const harp = a.div(TAU / 8);
  const within = fract(harp);
  const furrow = smoothstep(0.32, 0.5, abs(fract(r.mul(7).add(within.mul(2.2))).sub(0.5))).mul(flat).mul(smoothstep(0.16, 0.24, r));
  const spoke = smoothstep(0.035, 0.0, abs(within.sub(0.5)).sub(0.47).abs()).mul(flat);
  let colour: N = mix(vec3(0.33, 0.33, 0.32), vec3(0.47, 0.46, 0.43), speck).mul(mix(float(0.8), float(1.1), cloud));
  colour = mix(colour, vec3(0.16, 0.16, 0.16), max(furrow.mul(0.55), spoke.mul(0.5)));
  // (the paler patch, to one side)
  colour = mix(colour, vec3(0.62, 0.58, 0.5), smoothstep(0.34, 0.1, length(vec2(pl.x.sub(0.45), pl.z.sub(0.1)))).mul(0.55));
  // (the iron band about its middle, rusted)
  const iron = band(abs(pl.y), 0, 0.045, 0.006).mul(float(1).sub(flat));
  colour = mix(colour, mix(vec3(0.2, 0.1, 0.06), vec3(0.34, 0.17, 0.08), speck), iron);
  material.colorNode = colour;
  material.roughnessNode = float(0.9);
  material.metalnessNode = float(0);
  return material;
}

/**
 * The boards of the vanes: old pale wood, drawn from where a point is on the wheel itself, so that the grain and
 * the weed on it turn with it.
 */
function boardsMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const pl = positionLocal as N;
  const grain = mx_fractal_noise_float(vec3(pl.x.mul(14), pl.y.mul(1.6), pl.z.mul(14)), 3, 2.2, 0.55).mul(0.5).add(0.5);
  const weed = smoothstep(0.1, 0.5, mx_fractal_noise_float(pl.mul(1.3).add(vec3(5.2, 1.1, 3.4)), 3, 2, 0.5));
  let colour: N = mix(vec3(0.66, 0.59, 0.46), vec3(0.4, 0.34, 0.26), grain);
  colour = mix(colour, vec3(0.2, 0.27, 0.17), weed.mul(0.4));
  material.colorNode = colour;
  material.roughnessNode = float(0.9);
  material.metalnessNode = float(0);
  return material;
}

/** One mill: its wheel and upper stone (which turn together), how fast they turn, and how far they have turned. */
interface Mill {
  x: number;
  works: boolean;
  wheel: THREE.Group;
  rate: number;
  turned: number;
  shut: number;
}

export class WindMill {
  readonly group = new THREE.Group();
  triangles = 0;
  /** the height of the terrace in the world */
  readonly floor: number;
  readonly x: number;
  readonly z: number;
  private readonly mills: Mill[] = [];
  private readonly lumps: [number, number, number][] = [];
  private readonly specks: THREE.InstancedMesh;
  private readonly speck = new THREE.Matrix4();
  private readonly seeds: Float32Array;
  private readonly at: number[] = [];
  private last = -1;
  private now = 0;

  /** The height of the terrace where it stands: a step over the highest ground under it. */
  static floorOver(terrain: Terrain, at: { x: number; z: number }): number {
    let high = -1e9;
    for (let x = TERRACE.x0; x <= TERRACE.x1; x += 1) for (let z = TERRACE.z0; z <= TERRACE.z1; z += 1) high = Math.max(high, terrain.height(at.x + x, at.z + z));
    return high + 0.4;
  }

  constructor(terrain: Terrain, m: Medium, at: { x: number; z: number }, seed: number) {
    this.x = at.x;
    this.z = at.z;
    this.floor = WindMill.floorOver(terrain, at);
    this.group.name = "mill-of-winds";
    this.group.position.set(at.x, this.floor, at.z);
    const rnd = seeded(seed ^ 0x6d696c6c);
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
    const [T, H, w] = [TERRACE, HOUSE, HOUSE.wall];
    const [tw, td, tz] = [T.x1 - T.x0, T.z1 - T.z0, (T.z0 + T.z1) / 2];
    const top = DECK + H.high;
    const wall: G[] = [];
    // ---- the terrace: its body, two courses that stand out, buttresses on the three downhill faces, a kerb
    wall.push(box(tw, T.skirt, td, 0, -T.skirt, tz));
    // (its footing: two steps that stand out, so that it rises from the slope and is not a slab laid on it)
    for (const s of STEPS) wall.push(box(tw + s.out * 2, T.skirt - s.down, td + s.out * 2, 0, -T.skirt, tz));
    for (const [yy, out, h] of [[-0.45, 0.22, 0.45], [-3.2, 0.12, 0.34]] as const) {
      wall.push(box(tw + out * 2, h, out + 0.02, 0, yy, T.z0 - out / 2), box(tw + out * 2, h, out + 0.02, 0, yy, T.z1 + out / 2), box(out + 0.02, h, td, T.x0 - out / 2, yy, tz), box(out + 0.02, h, td, T.x1 + out / 2, yy, tz));
    }
    for (const x of [-8.5, 0, 8.5]) wall.push(box(2.2, T.skirt - 4, 1.5, x, -T.skirt, T.z1 + 0.75), box(1.7, 2.6, 0.9, x, -4, T.z1 + 0.45));
    for (const z of [-5.5, 0.5, 6.5]) for (const s of [-1, 1]) wall.push(box(1.5, T.skirt - 4, 2.2, s * (T.x1 + 0.75), -T.skirt, z), box(0.9, 2.6, 1.7, s * (T.x1 + 0.45), -4, z));
    wall.push(box(0.45, 0.5, td, T.x0 + 0.225, 0, tz), box(0.45, 0.5, td - 6, T.x1 - 0.225, 0, tz - 3), box(9, 0.5, 0.45, T.x0 + 4.5, 0, T.z1 - 0.225), box(7, 0.5, 0.45, T.x1 - 3.5, 0, T.z1 - 0.225));
    // ---- the stones' room: south and east walls whole, the north with its door, the west with its door
    const [hw, hd] = [H.x1 - H.x0, H.z1 - H.z0];
    wall.push(box(hw, H.room, w, 0, 0, H.z1 - w / 2), box(w, H.room, hd - w * 2, H.x1 - w / 2, 0, 0));
    const north: [number, number][] = [[H.x1, 0], [H.x1, H.room], [H.x0, H.room], [H.x0, 0], ...archLine(DOOR.x, DOOR.half, DOOR.spring, DOOR.apart).reverse()];
    wall.push(slab(north, w).translate(0, 0, H.z0));
    const half = hd / 2 - w;
    const west: [number, number][] = [[half, 0], [half, H.room], [-half, H.room], [-half, 0], ...archLine(END_DOOR.z, END_DOOR.half, END_DOOR.spring, END_DOOR.apart).reverse()];
    wall.push(slab(west, w).rotateY(Math.PI / 2).translate(H.x0, 0, 0));
    // (a step before each door, and the deck over the room, standing out a little as a course)
    wall.push(box(DOOR.half * 2 + 1.2, 0.16, 1.0, DOOR.x, 0, H.z0 - 0.5), box(1.0, 0.16, END_DOOR.half * 2 + 1.2, H.x0 - 0.5, 0, 0));
    wall.push(box(hw + 0.3, H.deck, hd + 0.3, 0, H.room, 0));
    // ---- the wheels' house: the walls that part the bays, the whole half of the southern wall, the wings, a sill
    MILLS.forEach((mill, i) => {
      const west0 = mill.x - BAY.wide / 2;
      // (the middle bay's walls have lost their tops)
      wall.push(box(BAY.wall, H.high - (i === 1 ? 0.9 : 0) - (i === 2 ? 0.4 : 0), hd, west0 - BAY.wall / 2, DECK, 0));
      wall.push(box(SLOT.from + BAY.wide / 2, mill.works ? H.high : H.high - 1.5, w, west0 + (SLOT.from + BAY.wide / 2) / 2, DECK, H.z1 - w / 2));
      const g = wing(mill.x);
      const long = Math.hypot(g.bx - g.ax, g.bz - g.az);
      const slant = Math.atan2(g.bx - g.ax, g.bz - g.az);
      if (mill.works) wall.push(box(SLOT.wing, top, long, (g.ax + g.bx) / 2, 0, (g.az + g.bz) / 2, slant));
      // (the broken mill's wing still joins the house, and has lost more of its height the further out it runs)
      else WING_BROKEN.forEach((high, k) => wall.push(box(SLOT.wing, high, long / 3 + 0.02, g.ax + ((g.bx - g.ax) * (k + 0.5)) / 3, 0, g.az + ((g.bz - g.az) * (k + 0.5)) / 3, slant)));
      wall.push(box(BAY.wide, 0.35, 0.4, mill.x, DECK, H.z0 + 0.2));
    });
    const last = MILLS[MILLS.length - 1]!;
    wall.push(box(BAY.wall, H.high, hd, last.x + BAY.wide / 2 + BAY.wall / 2, DECK, 0));
    // (under each wheel a plinth for the lower stone, and a trough before it for the meal)
    for (const mill of MILLS) wall.push(box(2.0, STONES.plinth, 2.0, mill.x, 0, 0), box(1.3, 0.3, 0.12, mill.x, 0, -1.55), box(1.3, 0.3, 0.12, mill.x, 0, -1.15), box(0.12, 0.3, 0.52, mill.x - 0.6, 0, -1.35), box(0.12, 0.3, 0.52, mill.x + 0.6, 0, -1.35));
    add(wall, brickwork(m), "mill-brickwork");

    // ---- the stones that do not turn: each lower stone, the broken mill's upper stone tipped off it, two spare
    const stone = millstone();
    const still: G[] = [];
    const bedY = STONES.plinth + 0.15;
    for (const mill of MILLS) still.push(new THREE.CylinderGeometry(STONES.bed, STONES.bed, 0.3, 44).translate(mill.x, bedY, 0));
    still.push(new THREE.CylinderGeometry(STONES.r, STONES.r, STONES.thick, 44).rotateX(1.12).translate(MILLS[1].x + 0.25, 0.7, 1.28));
    // (no two alike: one leans on the wall, a worn-down smaller one lies nearly flat in the sand before it)
    still.push(new THREE.CylinderGeometry(STONES.r, STONES.r, 0.24, 44).rotateX(Math.PI / 2 - 0.24).translate(-5.3, 0.6, H.z0 - 0.36));
    still.push(new THREE.CylinderGeometry(STONES.r * 0.8, STONES.r * 0.84, 0.17, 44).rotateX(0.16).rotateZ(-0.09).rotateY(0.7).translate(-3.1, 0.13, H.z0 - 1.5));
    add(still, stone, "mill-stones");

    // ---- timber that does not turn: the beam over each working wheel that holds its shaft's head, the fallen
    // beam of the broken one, the hoppers over the stones, and boards across the slots' feet
    const timber = timberMaterial();
    const fixed: G[] = [];
    for (const mill of MILLS) {
      if (mill.works) {
        fixed.push(box(BAY.wide + 0.5, 0.28, 0.3, mill.x, top - 0.28, 0));
        // (the hopper, hung from the room's ceiling beside the shaft, and its shoe that leads to the stone's eye)
        fixed.push(new THREE.CylinderGeometry(0.42, 0.1, 0.55, 4, 1, true).rotateY(Math.PI / 4).translate(mill.x - 0.5, 2.25, 0.32), rod([mill.x - 0.5, 1.98, 0.32], [mill.x - 0.2, 1.72, 0.12], 0.045, 6));
        for (const [dx, dz] of [[-0.78, 0.04], [-0.22, 0.6]] as const) fixed.push(rod([mill.x + dx, 2.5, dz], [mill.x + dx, H.room, dz], 0.025, 6));
      } else {
        // (its head beam has come down and lies across the bay's floor)
        fixed.push(rod([mill.x - 1.7, DECK + 0.16, -1.2], [mill.x + 1.6, DECK + 0.16, -0.5], 0.15, 8));
      }
      fixed.push(box(SLOT.to - SLOT.from, 0.14, 0.2, mill.x + (SLOT.from + SLOT.to) / 2, DECK, H.z1 - 0.3));
    }
    add(fixed, timber, "mill-timber");

    const boards = boardsMaterial();
    // ---- the wheels: shaft, vanes of boards on arms, and under the deck the upper stone and its iron
    const stoneY = bedY + 0.15 + 0.02 + STONES.thick / 2;
    for (const mill of MILLS) {
      const wheel = new THREE.Group();
      wheel.name = "mill-wheel";
      wheel.position.set(mill.x, 0, 0);
      const parts: G[] = [];
      const vanes: G[] = [];
      const collars: G[] = [];
      const shaftFrom = mill.works ? stoneY : DECK - 0.1;
      // (the broken wheel's shaft still stands its whole height, so the arms of the vanes it keeps hang on it and
      // nothing is left in the air; what it lost is its head beam, its other vanes and its stone)
      const shaftTo = mill.works ? top - 0.28 : DECK + ROTOR.foot + ROTOR.high + 0.15;
      parts.push(new THREE.CylinderGeometry(ROTOR.hub, ROTOR.hub, shaftTo - shaftFrom, 14).translate(0, (shaftFrom + shaftTo) / 2, 0));
      const [y0, wide] = [DECK + ROTOR.foot, ROTOR.r - ROTOR.inner];
      for (let k = 0; k < ROTOR.vanes; k++) {
        // (the broken wheel keeps two vanes, and those have lost boards)
        if (!mill.works && k !== 0 && k !== 2) continue;
        const a = (k / ROTOR.vanes) * TAU;
        const vane: G[] = [];
        for (const yy of [0.12, ROTOR.high * 0.5, ROTOR.high - 0.12]) vane.push(new THREE.BoxGeometry(ROTOR.r - ROTOR.hub * 0.5, 0.15, 0.15).translate((ROTOR.r + ROTOR.hub * 0.5) / 2, y0 + yy, 0));
        const boards = 7;
        for (let b = 0; b < boards; b++) {
          if (!mill.works && rnd() < 0.5) continue;
          const bw = wide / boards;
          const short = mill.works ? 0 : rnd() * 1.6;
          vanes.push(new THREE.BoxGeometry(bw - 0.035, ROTOR.high - short, 0.035).translate(ROTOR.inner + (b + 0.5) * bw, y0 + (ROTOR.high - short) / 2, 0.07).rotateY(a));
        }
        for (const g of vane) parts.push(g.rotateY(a));
      }
      // (two collars on the shaft, and the iron that carries the upper stone)
      // (collars on the shaft where the arms meet it and where it goes through the deck, so the eye follows one
      // shaft from the wheel down to the stone)
      for (const yy of [y0 + 0.12, y0 + ROTOR.high * 0.5, y0 + ROTOR.high - 0.12]) if (yy < shaftTo) collars.push(new THREE.CylinderGeometry(ROTOR.hub + 0.13, ROTOR.hub + 0.13, 0.24, 16).translate(0, yy, 0));
      if (mill.works) collars.push(new THREE.CylinderGeometry(ROTOR.hub + 0.1, ROTOR.hub + 0.1, 0.14, 16).translate(0, H.room - 0.09, 0), new THREE.CylinderGeometry(ROTOR.hub + 0.1, ROTOR.hub + 0.1, 0.14, 16).translate(0, DECK + 0.09, 0));
      if (mill.works) parts.push(new THREE.BoxGeometry(1.0, 0.05, 0.12).translate(0, stoneY + STONES.thick / 2 + 0.025, 0), new THREE.BoxGeometry(0.12, 0.05, 0.6).translate(0, stoneY + STONES.thick / 2 + 0.025, 0));
      wheel.add(mesh(parts, timber, "mill-wheel-timber"));
      if (vanes.length) wheel.add(mesh([...vanes, ...collars], boards, "mill-wheel-boards"));
      else if (collars.length) wheel.add(mesh(collars, boards, "mill-wheel-boards"));
      if (mill.works) wheel.add(mesh([new THREE.CylinderGeometry(STONES.r, STONES.r, STONES.thick, 44).translate(0, stoneY, 0)], stone, "mill-upper-stone"));
      const turned = mill.works ? rnd() * TAU : 0.7;
      wheel.rotation.y = turned;
      this.group.add(wheel);
      this.mills.push({ x: mill.x, works: mill.works, wheel, rate: 0, turned, shut: 0 });
    }

    // ---- jars for the grain by the door, of baked clay
    const jars: G[] = [];
    for (const [x, z, high, lean] of [[4.6, -4.2, 1.0, 0], [5.6, -4.5, 0.9, 0], [6.5, -4.1, 1.05, 0], [5.2, -5.4, 0.85, 0], [7.4, -5.2, 0.95, 1.35]] as const) {
      jars.push(jar(high).rotateZ(lean).translate(x, lean ? high * 0.3 : 0, z));
      this.lumps.push([x, lean ? high * 0.6 : high, z]);
    }
    add(jars, lumpMaterial(m, vec3(0.5, 0.29, 0.19), 0.9), "mill-jars");

    // ---- what fell: the middle bay's walls and its wing; sand in heaps that thin to nothing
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
    const lumpOf = (sw: number, sh: number, sd: number): G => {
      const g = new THREE.BoxGeometry(sw, sh, sd);
      const knock = Array.from({ length: 8 }, () => [(rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3] as const);
      const p = g.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const k = knock[(p.getX(i) > 0 ? 1 : 0) + (p.getY(i) > 0 ? 2 : 0) + (p.getZ(i) > 0 ? 4 : 0)]!;
        p.setXYZ(i, p.getX(i) * (1 + k[0]), p.getY(i) * (1 + k[1]), p.getZ(i) * (1 + k[2]));
      }
      const flat = g.toNonIndexed();
      flat.computeVertexNormals();
      return flat;
    };
    const strew = (count: number, cx: number, cz: number, sx: number, sz: number, big: number, y = 0): void => {
      for (let i = 0; i < count; i++) {
        const [x, z] = [cx + (rnd() - 0.5) * 2 * sx, cz + (rnd() - 0.5) * 2 * sz];
        if (floorOf(x, z) === null) continue;
        // (lengths of fallen brick courses: long, low and narrow, a few bricks each, and no two alike)
        const [sw, sh, sd] = [(0.3 + rnd() * rnd() * 0.9) * big, (0.1 + rnd() * 0.2) * big, (0.16 + rnd() * 0.3) * big];
        fallen.push(lumpOf(sw, sh, sd).rotateX((rnd() - 0.5) * 0.7).rotateY(rnd() * TAU).rotateZ((rnd() - 0.5) * 0.7).translate(x, y + sh * 0.25 + rnd() * rnd() * 0.3, z));
        if (y === 0 && rnd() < 0.8) heaps.push(heap(sw * (0.9 + rnd() * 0.5), 0.12 + rnd() * 0.1, sw * (0.8 + rnd() * 0.5), x, 0, z));
        if (y === 0 && sw > 0.75) this.lumps.push([x, sh, z]);
      }
    };
    strew(46, -1.2, 5.2, 1.6, 1.7, 1);
    strew(22, 0.2, -4.6, 1.9, 1.0, 0.9);
    strew(16, 0, 0.2, 1.4, 1.6, 0.7, DECK);
    strew(18, -10.6, 8.6, 1.5, 1.3, 0.9);
    add(fallen, lumpMaterial(m, BRICK.mul(0.95), 1.1), "mill-fallen");
    for (const [x, z] of [[9.6, 6.4], [-9.8, -6.4], [10.4, -7.2], [-3.2, 8.8], [8.4, -1.6], [-10.6, 1.4]] as const) drift(x, z, 1.0 + rnd() * 0.7, 0.15 + rnd() * 0.1);
    // (sand along the kerbs and in the terrace's corners, so that its edge is not a ruled line; and banked about
    // the two spare stones that lean by the wall, which have stood there long enough to be half buried)
    for (const [x, z] of [[T.x0 + 1.0, -7.5], [T.x0 + 0.9, -1.5], [T.x0 + 1.1, 4.5], [T.x1 - 1.0, 8.6], [T.x1 - 0.9, 2.5], [T.x1 - 1.1, -3.5], [-8.5, T.z1 - 1.0], [-2.5, T.z1 - 0.8], [3.5, T.z1 - 1.0], [9.5, T.z1 - 0.9], [-9, T.z0 + 0.9], [-1.5, T.z0 + 1.0], [6.5, T.z0 + 0.9], [T.x0 + 1.4, T.z0 + 1.4], [T.x1 - 1.4, T.z0 + 1.4]] as const) drift(x, z, 1.1 + rnd() * 0.9, 0.2 + rnd() * 0.16);
    heaps.push(heap(1.5, 0.42, 0.9, -5.3, 0, H.z0 - 0.75), heap(1.1, 0.16, 0.9, -3.7, 0, H.z0 - 1.9), heap(2.4, 0.14, 1.3, -4.3, 0, H.z0 - 1.4));
    // (outside the terrace, on the sea floor: sand banked against the footing all round and deepest at the
    // corners, and stones fallen from it, so that its edges and corners are not ruled lines on the slope)
    const ground = (x: number, z: number): number => terrain.height(at.x + x, at.z + z) - this.floor;
    const reach = STEPS[STEPS.length - 1]!.out;
    const bank = (x: number, z: number, size: number, high: number): void => {
      const y = ground(x, z);
      heaps.push(heap(size * (0.9 + rnd() * 0.5), high * (0.8 + rnd() * 0.5), size * (0.9 + rnd() * 0.5), x, y, z));
      const n = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) {
        const a = rnd() * TAU, d = size * (0.3 + rnd() * 0.9);
        const [lx, lz] = [x + Math.cos(a) * d, z + Math.sin(a) * d];
        if (lx > T.x0 - reach && lx < T.x1 + reach && lz > T.z0 - reach && lz < T.z1 + reach) continue;
        const [sw, sh, sd] = [0.4 + rnd() * 0.7, 0.25 + rnd() * 0.3, 0.3 + rnd() * 0.5];
        outside.push(lumpOf(sw, sh, sd).rotateX((rnd() - 0.5) * 0.9).rotateY(rnd() * TAU).rotateZ((rnd() - 0.5) * 0.9).translate(lx, ground(lx, lz) + sh * 0.2, lz));
      }
    };
    const outside: G[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const [cx, cz] = [sx < 0 ? T.x0 - reach : T.x1 + reach, sz < 0 ? T.z0 - reach : T.z1 + reach];
      bank(cx, cz, 2.6, 1.0);
      bank(cx - sx * 2.2, cz + sz * 0.5, 2.0, 0.7);
      bank(cx + sx * 0.5, cz - sz * 2.2, 2.0, 0.7);
    }
    for (let x = T.x0 + 2; x < T.x1 - 1; x += 3.4 + rnd() * 1.6) for (const z of [T.z0 - reach - 0.3, T.z1 + reach + 0.3]) bank(x + rnd(), z, 1.6 + rnd() * 0.8, 0.45);
    for (let z = T.z0 + 2; z < T.z1 - 1; z += 3.4 + rnd() * 1.6) for (const x of [T.x0 - reach - 0.3, T.x1 + reach + 0.3]) bank(x, z + rnd(), 1.6 + rnd() * 0.8, 0.45);
    add(outside, lumpMaterial(m, vec3(0.33, 0.35, 0.33), 1.0), "mill-footing-fallen");
    // (and a little within the stones' room, in its eastern corners)
    heaps.push(heap(1.2, 0.15, 0.9, H.x1 - w - 0.9, 0, H.z1 - w - 0.8), heap(1.0, 0.12, 1.0, H.x1 - w - 0.8, 0, H.z0 + w + 0.9));
    add(heaps, sandMaterial(m), "mill-sand");

    // ---- the stream: specks of what hangs in the water, carried by it (flow.ts)
    const streak = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    streak.colorNode = vec3(0.45, 0.66, 0.72);
    streak.opacityNode = float(0.34);
    const count = SPECKS * MILLS.length;
    this.specks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), streak, count);
    this.specks.name = "mill-stream";
    this.specks.frustumCulled = false;
    this.specks.renderOrder = 5;
    this.seeds = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) this.seeds[i] = rnd();
    this.speck.makeScale(0, 0, 0);
    for (let i = 0; i < count; i++) this.specks.setMatrixAt(i, this.speck);
    this.group.add(this.specks);
  }

  /** Each frame: the current rises and falls, each wheel answers it, and a diver in a slot's mouth shuts part of it. */
  update(time: number, eye: { x: number; y: number; z: number }): void {
    const first = this.last < 0;
    const dt = first ? 0 : Math.max(0, Math.min(0.1, time - this.last));
    this.last = time;
    this.now = time;
    const u = current(time);
    const at = [eye.x - this.x, eye.y - this.floor, eye.z - this.z] as const;
    for (const mill of this.mills) {
      if (!mill.works) continue;
      mill.shut = shut(at, mill.x);
      const v = throat(u, mill.shut);
      // (found turning as the current has it turn, not starting from rest)
      mill.rate = first ? settled(v) : turn(mill.rate, v, dt);
      mill.turned = (mill.turned + dt * mill.rate) % TAU;
      mill.wheel.rotation.y = mill.turned;
    }
    const gone = travel(time);
    const e = this.speck.elements;
    const p = this.at;
    this.mills.forEach((mill, k) => {
      for (let i = 0; i < SPECKS; i++) {
        const n = (k * SPECKS + i) * 3;
        carried(this.seeds[n]!, this.seeds[n + 1]!, this.seeds[n + 2]!, gone, mill.x, p);
        // (small in the open water, largest where the stream is fastest: in the slot)
        const size = 0.009 * p[4]! * (0.5 + 5 * Math.max(0, p[3]! - 1));
        e[0] = e[5] = size;
        // (drawn out along the stream by its speed, as a thing moving is seen)
        e[10] = size * (2 + 9 * p[3]! * (u / 0.7));
        e[12] = p[0]!;
        e[13] = p[1]!;
        e[14] = p[2]!;
        this.specks.setMatrixAt(k * SPECKS + i, this.speck);
      }
    });
    this.specks.instanceMatrix.needsUpdate = true;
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

  /** How far into the place's dusk a spot of the sea is: 0 outside it, `DUSK.deep` (more than the other places' whole dusk) at its middle. */
  dusk(x: number, z: number): number {
    const t = Math.max(0, Math.min(1, (DUSK.far - Math.hypot(x - this.x, z - this.z)) / (DUSK.far - DUSK.near)));
    return t * t * (3 - 2 * t) * DUSK.deep;
  }

  /** The sheltered water in the lee of the house, where a shoal rests by day. */
  shelter(): { x: number; y: number; z: number; r: number; deep: number; count: number } {
    return { x: this.x - 4.2, y: this.floor + 2.0, z: this.z + HOUSE.z0 - 3.2, r: 1.5, deep: 1.4, count: 44 };
  }

  /** Points in the world with the way each faces, for whoever sets corals: on the tops of the walls that part the bays, the fallen stones and the jars, the terrace's kerb, and the ground uphill of it. */
  footings(seed: number): { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] {
    const rnd = seeded(seed + 2161);
    const out: { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] = [];
    const top = DECK + HOUSE.high;
    for (let i = 0; i < 28; i++) {
      const k = Math.floor(rnd() * 4);
      const x = k < 3 ? MILLS[k]!.x - BAY.wide / 2 - BAY.wall / 2 : MILLS[2].x + BAY.wide / 2 + BAY.wall / 2;
      out.push({ x: this.x + x, y: this.floor + top - (k === 1 ? 0.9 : k === 2 ? 0.4 : 0), z: this.z + HOUSE.z0 + 0.2 + rnd() * (HOUSE.z1 - HOUSE.z0 - 0.4), nx: 0, ny: 1, nz: 0, cover: 0.7, most: 0.34 });
    }
    for (const [x, y, z] of this.lumps) out.push({ x: this.x + x, y: this.floor + y, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.8, most: 0.28 });
    for (let i = 0; i < 22; i++) {
      const west = rnd() < 0.5;
      const [x, z] = west ? [TERRACE.x0 + 0.22, TERRACE.z0 + 0.5 + rnd() * 20] : [TERRACE.x0 + 0.5 + rnd() * 8.5, TERRACE.z1 - 0.22];
      out.push({ x: this.x + x, y: this.floor + 0.5, z: this.z + z, nx: 0, ny: 1, nz: 0, cover: 0.75, most: 0.3 });
    }
    for (let i = 0; i < 60; i++) {
      // (the ground north of the terrace, where the slope comes down to it)
      out.push({ x: this.x + (rnd() - 0.5) * 2 * (TERRACE.x1 + 3), y: 1e9, z: this.z + TERRACE.z0 - 1.2 - rnd() * 5, nx: 0, ny: 1, nz: 0, cover: 0.85 });
    }
    return out;
  }

  info(): Record<string, unknown> {
    const u = current(this.now);
    return {
      at: [this.x, Number(this.floor.toFixed(2)), this.z],
      triangles: Math.round(this.triangles),
      current: Number(u.toFixed(3)),
      asWind: Number(asWind(u).toFixed(1)),
      mills: this.mills.map((mill) => ({ works: mill.works, rate: Number(mill.rate.toFixed(3)), tip: Number(tip(mill.rate, throat(u, mill.shut)).toFixed(2)), shut: Number(mill.shut.toFixed(2)) })),
    };
  }
}
