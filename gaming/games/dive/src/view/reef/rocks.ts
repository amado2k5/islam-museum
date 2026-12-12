// The rock of the reef: scanned boulders and cliffs set into the patch reefs, the spurs and the wall.
//
// The ground of data/terrain.ts gives the reef its large forms (a height field cannot overhang). The rock that a
// diver swims round, under and between is made of scanned stone: each patch reef is crowned with one great rock
// sunk into its mound, with lesser rocks down its flanks and rubble on its apron; the spurs of the fore-reef and
// the faces of the wall are built of them too. Every rock is half in the ground, so none sits on the sand like a
// thing put down. Where each stands comes from the seed and the place alone: the same reef on every machine.
import * as THREE from "three/webgpu";
import { abs, attribute, cameraPosition, cameraViewMatrix, cameraWorldMatrix, cross, dFdx, dFdy, dot, float, max, mix, mx_noise_float, mx_noise_vec3, mx_worley_noise_float, normalMap, normalize, normalWorld, positionWorld, pow, smoothstep, sqrt, texture, transformDirection, transformNormalToView, uv, vec2, vec3 } from "three/tsl";
import { REEF, type Terrain, patchReefsIn, reefShare } from "../../data/terrain";
import { bumped } from "../floor";
import type { Model, Pair } from "../media";
import { limeGrain, luma, reefGrowth, triplanar } from "../surfaces";
import type { F, V3 } from "../tsl";
import { type Item, placing } from "./scatter";

/** A small seeded generator: the same numbers for the same key. */
export function seeded(key: number): () => number {
  let a = (key >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const mixKey = (a: number, b: number, c = 0): number => (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791)) >>> 0;

const light = (photo: V3): F => smoothstep(0.015, 0.33, luma(photo)).mul(0.5).add(0.6);

/**
 * What crusts a living reef between its corals: sponge and crust-forming coral in patches a few hand-spans across,
 * orange, wine, violet and ochre. A patch is a thing with a body, not a stain: a centimetre thick, so its broken
 * edge catches the light, with a lumpy skin and the small dark mouths a sponge breathes out by. `amount` is how
 * much of it this rock carries here, `tone` the light and shade of the rock beneath (its cracks stay dark).
 * Past a few metres the relief is smaller than a pixel and is let go, so far rock does not glitter.
 */
function crusted(colour: V3, normal: V3, p: V3, amount: F, tone: F): { colour: V3; normal: V3 } {
  const warp = mx_noise_vec3(p.mul(2.3)).mul(0.35).add(mx_noise_vec3(p.mul(7.3)).mul(0.13));
  // (the edge of a patch is lobed and ragged: the same broken line at three sizes)
  const cells = mx_worley_noise_float(p.mul(1.7).add(warp)).add(mx_noise_float(p.mul(11)).mul(0.085)).add(mx_noise_float(p.mul(37)).mul(0.04));
  const which = mx_noise_float(p.mul(0.9).add(vec3(5.5, 1.2, 8.8)));
  const body = smoothstep(0.33, 0.14, cells).mul(amount).min(1);
  // thin at its margin, where the rock shows through it
  const cover = smoothstep(0.02, 0.4, body);
  const lumps = mx_noise_float(p.mul(29)).mul(0.5).add(0.5);
  const blotch = mx_noise_float(p.mul(5.3).add(vec3(8.1, 2.2, 6.7))).mul(0.5).add(0.5);
  const mouth = smoothstep(0.5, 0.72, mx_noise_float(p.mul(61).add(vec3(1.7, 3.1, 0.4)))).mul(cover);
  const near = smoothstep(11, 3.5, p.sub(cameraPosition).length());
  const height = body.mul(float(0.024).add(lumps.mul(0.014))).sub(mouth.mul(0.009)).mul(near);
  const pure = mix(mix(mix(vec3(0.5, 0.17, 0.04), vec3(0.32, 0.05, 0.1), smoothstep(-0.3, 0.1, which)), vec3(0.2, 0.1, 0.34), smoothstep(0.15, 0.5, which)), vec3(0.46, 0.33, 0.07), smoothstep(-0.42, -0.62, which));
  // (a living sponge is vivid, though not paint: a fifth of its colour is given up to grey, and no two hand-widths are one tone)
  const hue = mix(pure, vec3(luma(pure)), 0.2);
  const skin = hue.mul(lumps.mul(0.5).add(0.5)).mul(blotch.mul(0.6).add(0.62)).mul(float(1).sub(mouth.mul(0.66))).mul(tone);
  return { colour: mix(colour, skin, cover.mul(0.92)), normal: bumped(normal, p, height) };
}

/**
 * Scanned rock, as it is on a reef. The scans were made on land (granite, lichen, dry earth), so only two things
 * are kept from each: its shape with the relief of its own normal map, and the light and shade of its photograph
 * (the dark of its cracks). Its substance is the reef's own limestone, the same photographed stone as the rocky
 * ground, laid in the world's space at two scales so that it holds at arm's length and does not repeat across a
 * cliff; then the reef's growth is laid over it. A rock and the ground it stands in are therefore one material.
 */
export function rockMaterial(model: Model, stone: Pair): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const photo = texture(model.pair.c, uv()).rgb;
  const data = texture(model.pair.n, uv()).rgb;
  const xy = vec2(data.x, data.y).mul(2).sub(1);
  const z = sqrt(max(float(1).sub(dot(xy, xy)), 0.04));
  const relief = transformDirection(normalMap(vec3(data.x, data.y, z.mul(0.5).add(0.5)), vec2(1.2, 1.2)), cameraWorldMatrix);
  const p = positionWorld;
  // The stone is laid on from three sides, and which side is chosen by the way the face itself looks, not by the
  // scan's carved normal: a coarse face that stands upright while its carving says "up" was painted from above,
  // and the photograph ran down it in streaks (the first thing seen at arm's length).
  // (the true face, eased toward the shape's own smooth normal so that the choice does not jump at every edge of
  // a coarse scan and draw its triangles)
  const flat = normalize(cross(dFdx(p), dFdy(p)));
  const smooth = normalWorld as unknown as V3;
  const face = normalize(flat.mul(dot(flat, smooth).sign()).mul(0.45).add(smooth.mul(0.55)));
  const near = triplanar(stone, p.mul(0.61), relief, 1.1, 3, face);
  const far = triplanar(stone, p.mul(0.083).add(vec3(0.37, 0.11, 0.73)), relief, 0.5, 3, face);
  // (the scan's own photograph gives the rock its dark cracks and hollows; within arm's reach it is a blur of
  // large blots, so half of its say is given up there to the closer reading below)
  const armsReach = smoothstep(3.4, 0.9, p.sub(cameraPosition).length());
  const shade = mix(smoothstep(0.015, 0.33, luma(photo)).mul(0.62).add(0.5), float(0.88), armsReach.mul(0.5));
  // (the photograph is of broken shell and mud: taken whole it was a crackle of black and white on a rock a metre
  // away, so a third of its contrast is given up to its own mean)
  const grain = mix(near.colour, vec3(0.3, 0.285, 0.26), 0.42).max(vec3(0.1, 0.096, 0.088));
  // a third and closer reading of the same photograph for a diver within arm's reach, where the first has gone soft
  const arm = armsReach;
  const w0 = pow(abs(face), vec3(3, 3, 3));
  const w = w0.div(w0.x.add(w0.y).add(w0.z));
  const q = p.mul(2.3).add(vec3(0.61, 0.27, 0.43));
  const fine = luma(texture(stone.c, vec2(q.z, q.y)).rgb.mul(w.x).add(texture(stone.c, vec2(q.x, q.z)).rgb.mul(w.y)).add(texture(stone.c, vec2(q.x, q.y)).rgb.mul(w.z)));
  const closer = mix(float(1), fine.div(0.3).mul(0.62).add(0.38), arm);
  // (and nearer than any reading of the photograph holds, the stone's own grain and bore-holes)
  const lime = limeGrain(p, p.sub(cameraPosition).length() as unknown as F);
  const limestone: V3 = grain.mul(closer).mul(lime.shade).mul(luma(far.colour).div(0.3).mul(0.5).add(0.5)).mul(shade).mul(vec3(1.5, 1.42, 1.3));
  let colour = reefGrowth(limestone, p, relief.y);
  // sponge and crust in patches, where the rock carries life (the instance's own measure of it)
  const life = (attribute("aux", "vec4") as unknown as { y: F }).y;
  const where = smoothstep(0.1, 0.3, mx_noise_float(p.mul(0.37).add(vec3(2.2, 9.1, 4.4)))).mul(life);
  const grown = crusted(colour, normalize(mix(near.normal, far.normal, 0.25)), p, where, light(photo));
  colour = grown.colour;
  // sand settles on what faces straight up
  const settled = smoothstep(0.86, 0.98, relief.y).mul(smoothstep(-0.2, 0.5, mx_noise_float(p.mul(0.9))));
  colour = mix(colour, vec3(0.78, 0.74, 0.64), settled.mul(0.5));
  material.colorNode = colour;
  material.normalNode = transformNormalToView(bumped(grown.normal, p, lime.height));
  material.roughnessNode = near.rough.mul(0.3).add(0.64);
  material.metalnessNode = float(0);
  return material;
}

/**
 * The same reef rock on a shape that is not a scan (a span of rock built by rule, view/reef/arch.ts): its own
 * normal where a scan has its normal map, and the depth of its own hollows (the `cavity` its maker measured) where
 * a scan has the dark of its photographed cracks. `life` is how much of the reef's crust it carries; `silt` how
 * pale the fine sediment lies on what faces up (less on rock that runs on into the ground beside it).
 */
export function builtRockMaterial(stone: Pair, life: number, silt = 0.5): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const relief = normalWorld;
  const p = positionWorld;
  const cavity = attribute("cavity", "float") as unknown as F;
  // the ground's own recipe for rock (view/floor.ts), so a span and the spur it springs from are one stone;
  // a second, closer reading of the same photograph gives it grain at arm's length
  const k = triplanar(stone, p.mul(0.23), relief, 1.3);
  const close = triplanar(stone, p.mul(0.71).add(vec3(0.37, 0.11, 0.73)), relief, 1.1);
  // (a third reading, closer again, for a diver within arm's reach, as the scanned rocks have; and below what
  // any reading of the photograph holds, the stone's own grain and bore-holes)
  const reach = p.sub(cameraPosition).length() as unknown as F;
  const closest = triplanar(stone, p.mul(2.3).add(vec3(0.61, 0.27, 0.43)), relief, 1.0);
  const lime = limeGrain(p, reach);
  const grain = luma(close.colour).div(0.3).mul(0.45).add(0.55).mul(mix(float(1), luma(closest.colour).div(0.3).mul(0.55).add(0.45), smoothstep(3.4, 0.9, reach))).mul(lime.shade);
  // the hollows are dark, and what looks down sees no sky at all
  const under = smoothstep(0.3, -0.55, relief.y);
  const shade = float(1.08).sub(cavity.mul(0.6)).mul(mix(float(1), float(0.6), under));
  const limestone: V3 = k.colour.mul(vec3(1.06, 1.02, 0.96)).mul(grain).mul(shade);
  let colour = reefGrowth(limestone, p, relief.y);
  // sponge and crust in patches; thickest in the shade, where no coral crowds them out
  const where = smoothstep(0.1, 0.3, mx_noise_float(p.mul(0.37).add(vec3(2.2, 9.1, 4.4)))).mul(under.mul(0.5).add(0.55)).mul(life);
  const grown = crusted(colour, normalize(mix(mix(k.normal, close.normal, 0.4), closest.normal, smoothstep(2.4, 0.7, reach).mul(0.45))), p, where, grain.mul(0.7).add(0.3).mul(shade.mul(0.5).add(0.5)));
  colour = grown.colour;
  const settled = smoothstep(0.86, 0.98, relief.y).mul(smoothstep(-0.2, 0.5, mx_noise_float(p.mul(0.9))));
  colour = mix(colour, vec3(0.78, 0.74, 0.64), settled.mul(silt));
  material.colorNode = colour;
  material.normalNode = (cameraViewMatrix as unknown as { transformDirection(v: V3): V3 }).transformDirection(bumped(grown.normal, p, lime.height));
  material.roughnessNode = k.rough.mul(0.3).add(0.62);
  material.metalnessNode = float(0);
  return material;
}

/** Which way an open shape faces: a ground patch faces up, a cliff face out. For closed shapes, nearly nothing. */
export function facing(geometry: THREE.BufferGeometry): THREE.Vector3 {
  const pos = geometry.getAttribute("position");
  const index = geometry.getIndex();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const sum = new THREE.Vector3();
  let area = 0;
  const n = index ? index.count : pos.count;
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(pos, index ? index.getX(i) : i);
    b.fromBufferAttribute(pos, index ? index.getX(i + 1) : i + 1);
    c.fromBufferAttribute(pos, index ? index.getX(i + 2) : i + 2);
    b.sub(a);
    c.sub(a);
    b.cross(c);
    sum.add(b);
    area += b.length();
  }
  return sum.divideScalar(Math.max(area, 1e-9));
}

export type Role = "crag" | "boulder" | "slab" | "cliff" | "stones" | "apron";
/**
 * What each scan is good for, judged from the scan itself (gaming/media/dive/_preview/rocks.jpg): a crag is a
 * broken, knobbly mass fit to crown a reef; a boulder a single stone; a slab a flat rock; a cliff a face many
 * metres long; stones a handful of loose rocks in one scan; an apron a patch of stony ground.
 */
const ROLES: Record<string, Role> = {
  boulder_01: "crag",
  coast_rocks_05: "crag",
  namaqualand_cliff_02: "crag",
  namaqualand_boulder_02: "boulder",
  rock_09: "slab",
  coastal_cliff_02: "cliff",
  coastal_cliff_04: "cliff",
  rock_moss_set_01: "stones",
  rock_moss_set_02: "stones",
  sand_rocks_small_01: "apron",
  coast_land_rocks_03: "apron",
  coast_land_rocks_04: "apron",
  coast_rocks_03: "apron",
};
export const roleOf = (m: Model): Role => ROLES[m.id] ?? "boulder";

/** What is known of a scan's shape, measured from the scan. */
export interface Shape {
  min: THREE.Vector3;
  size: THREE.Vector3;
  /** for an open shape, the side it shows (see `facing`) */
  face: THREE.Vector3;
}
export interface RockSet {
  models: readonly Model[];
  shapes: readonly Shape[];
  by: Record<Role, number[]>;
}
export function rockSet(models: readonly Model[]): RockSet {
  const by: Record<Role, number[]> = { crag: [], boulder: [], slab: [], cliff: [], stones: [], apron: [] };
  const shapes = models.map((m, i) => {
    by[roleOf(m)].push(i);
    const coarse = m.lods[m.lods.length - 1]!;
    coarse.computeBoundingBox();
    const box = coarse.boundingBox!;
    return { min: box.min.clone(), size: box.getSize(new THREE.Vector3()), face: facing(coarse) };
  });
  return { models, shapes, by };
}

export interface RockPlacing {
  item: Item;
  model: number;
  /** world matrix, for whoever plants on it */
  matrix: THREE.Matrix4;
  /** how much life it carries: 1 the crown of a patch reef, less for rubble */
  cover: number;
  /** its width on the ground, metres */
  wide: number;
  /** the height of its top, metres */
  top: number;
  /** where on the reef it stands */
  kind: "head" | "spur" | "wall" | "sand";
}
export interface RockContext {
  terrain: Terrain;
  seed: number;
  set: RockSet;
  /** true where nothing may stand: a landmark's court, a path kept open */
  keepClear(x: number, z: number, r: number): boolean;
  /**
   * Heads of reef that stand where they are told to, on level ground the terrain made no mound for: the ones that
   * have grown up beside a ruin. Each is built as a patch reef is, by the same rule.
   */
  bommies?: readonly { x: number; z: number; r: number; h: number }[];
  /**
   * Rock that has grown against a ruin: each stands where it is told to, the clearing notwithstanding, as wide as
   * it is told and with its top at the height it is told (a height in the world).
   */
  against?: readonly { x: number; z: number; wide: number; top: number; yaw: number }[];
}

const UP = new THREE.Vector3(0, 1, 0);
const q = new THREE.Quaternion();
const tilt = new THREE.Quaternion();
const axis = new THREE.Vector3();
const off = new THREE.Vector3();

interface How {
  /** width on the ground, metres */
  wide: number;
  /** height as a share of the scan's own proportion */
  tall?: number;
  /** never taller than this, metres */
  cap?: number;
  /** the share of its height that is in the ground at its middle */
  sunk: number;
  yaw: number;
  /** how far it leans with the ground it stands in: 0 upright, 1 lying on the slope */
  lean?: number;
  cover: number;
  tint: number;
  /**
   * For a face of cliff set in a slope: the direction (radians, as atan2(x, z)) its face looks. Its foot is then
   * set where the slope is under its face, and its back is left in the hill.
   */
  faces?: number;
  kind?: "head" | "spur" | "wall" | "sand";
}

/**
 * One rock: a scan turned, leaned to the ground it stands in, scaled, and sunk. It is sunk by a share of its
 * height at its middle, and further wherever the ground falls away under its rim, so that no rock shows its
 * underside: every one grows out of the reef.
 */
export function rock(ctx: RockContext, model: number, x: number, z: number, how: How): RockPlacing {
  const shape = ctx.set.shapes[model]!;
  const s = how.wide / Math.max(shape.size.x, shape.size.z);
  let height = shape.size.y * s * (how.tall ?? 1);
  if (how.cap !== undefined) height = Math.min(height, how.cap);
  const sy = height / shape.size.y;
  const ground = ctx.terrain.height(x, z);
  let base = ground - height * how.sunk;
  if (how.faces !== undefined) {
    const out = Math.min(shape.size.x, shape.size.z) * s * 0.5;
    base = Math.min(base, ctx.terrain.height(x + Math.sin(how.faces) * out, z + Math.cos(how.faces) * out) - height * 0.07);
  } else {
    const rim = how.wide * 0.36;
    for (let k = 0; k < 6; k++) {
      const a = how.yaw + (k * Math.PI) / 3;
      base = Math.min(base, ctx.terrain.height(x + Math.cos(a) * rim, z + Math.sin(a) * rim) - height * 0.08);
    }
  }
  // nothing breaks the surface
  base = Math.min(base, -3.4 - height);
  q.setFromAxisAngle(UP, how.yaw);
  const lean = how.lean ?? 0;
  if (lean > 0) {
    const n = ctx.terrain.normal(x, z, Math.max(1.2, how.wide * 0.3));
    axis.set(n[2], 0, -n[0]);
    const steep = Math.min(1, axis.length());
    if (steep > 1e-4) {
      tilt.setFromAxisAngle(axis.normalize(), Math.asin(steep) * lean);
      q.premultiply(tilt);
    }
  }
  // the scan's own middle is set on the spot, whatever point the scan was measured from
  off.set((shape.min.x + shape.size.x / 2) * s, shape.min.y * sy, (shape.min.z + shape.size.z / 2) * s).applyQuaternion(q);
  const px = x - off.x;
  const py = base - off.y;
  const pz = z - off.z;
  const matrix = new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), q.clone(), new THREE.Vector3(s, sy, s));
  const shade = 0.92 + 0.16 * how.tint;
  return {
    model,
    matrix,
    cover: how.cover,
    wide: how.wide,
    top: base + height,
    kind: how.kind ?? "head",
    item: { kind: model, matrix: placing(px, py, pz, q, s, sy, s), x, y: base + height * 0.6, z, size: Math.max(how.wide, height), colour: [shade, shade * (0.985 + 0.03 * how.tint), shade * (0.97 + 0.05 * how.tint)], aux: [how.tint, how.cover, 0, 0] },
  };
}

export const ROCK_CELL = 48;
const TAU = Math.PI * 2;

/** The rocks of one square of the reef. */
export function rocksOfCell(ctx: RockContext, cx: number, cz: number): RockPlacing[] {
  const out: RockPlacing[] = [];
  const x0 = cx * ROCK_CELL;
  const z0 = cz * ROCK_CELL;
  const mid = ROCK_CELL / 2;
  if (reefShare(x0 + mid, z0 + mid) <= 0.02 && reefShare(x0, z0) <= 0.02 && reefShare(x0 + ROCK_CELL, z0 + ROCK_CELL) <= 0.02) return out;
  const { by, shapes } = ctx.set;
  const crags = by.crag.length ? by.crag : by.boulder;
  // loose rock on a reef is broken reef: mostly the same knobbly stone as the crowns, made small
  const boulders = [...crags, ...by.boulder];
  const stones = by.stones.length ? by.stones : boulders;
  if (!crags.length) return out;
  const pick = (list: readonly number[], r: number) => list[Math.min(list.length - 1, Math.floor(r * list.length))]!;
  const put = (model: number, x: number, z: number, how: How) => {
    if (!ctx.keepClear(x, z, how.wide * 0.5)) out.push(rock(ctx, model, x, z, how));
  };

  // ---- rock told to stand against a ruin: one head each, three tenths of it in the ground
  for (const a of (ctx.against ?? []).filter((m) => m.x >= x0 && m.x < x0 + ROCK_CELL && m.z >= z0 && m.z < z0 + ROCK_CELL)) {
    const rnd = seeded(mixKey(Math.round(a.x * 10), Math.round(a.z * 10), ctx.seed + 5));
    const high = Math.max(0.5, (a.top - ctx.terrain.height(a.x, a.z)) / 0.7);
    out.push(rock(ctx, pick(crags, rnd()), a.x, a.z, { wide: a.wide, tall: 3, cap: high, sunk: 0.3, yaw: a.yaw, lean: 0, cover: 1, tint: rnd() }));
  }

  // ---- patch reefs: a crown of broken rock, buttresses leaning on it, boulders and loose stones round its foot
  const told = (ctx.bommies ?? []).filter((m) => m.x >= x0 && m.x < x0 + ROCK_CELL && m.z >= z0 && m.z < z0 + ROCK_CELL);
  for (const mound of [...patchReefsIn(x0, z0, x0 + ROCK_CELL, z0 + ROCK_CELL, ctx.seed), ...told]) {
    if (ctx.keepClear(mound.x, mound.z, mound.r)) continue;
    const rnd = seeded(mixKey(Math.round(mound.x * 10), Math.round(mound.z * 10), ctx.seed));
    put(pick(crags, rnd()), mound.x, mound.z, { wide: mound.r * (1.5 + 0.5 * rnd()), tall: 1 + 0.7 * rnd(), cap: 1.6 + mound.h * 1.05, sunk: 0.3, yaw: rnd() * TAU, lean: 0.2, cover: 1, tint: rnd() });
    const buttresses = 2 + Math.floor(rnd() * 2.5 + mound.r / 4);
    const turn = rnd() * TAU;
    for (let k = 0; k < buttresses; k++) {
      const a = turn + ((k + 0.7 * rnd()) / buttresses) * TAU;
      const d = mound.r * (0.42 + 0.42 * rnd());
      put(pick(rnd() < 0.75 ? crags : boulders, rnd()), mound.x + Math.cos(a) * d, mound.z + Math.sin(a) * d, { wide: mound.r * (0.6 + 0.7 * rnd()), tall: 0.8 + 0.7 * rnd(), cap: 1.2 + mound.h * 0.85, sunk: 0.32, yaw: rnd() * TAU, lean: 0.5, cover: 0.9, tint: rnd() });
    }
    const loose = 2 + Math.floor(rnd() * 4);
    for (let k = 0; k < loose; k++) {
      const a = rnd() * TAU;
      const d = mound.r * (0.9 + 0.75 * rnd());
      const w = 0.7 + 2.3 * rnd() * rnd();
      put(pick(rnd() < 0.6 ? boulders : crags, rnd()), mound.x + Math.cos(a) * d, mound.z + Math.sin(a) * d, { wide: w, tall: 0.8 + 0.4 * rnd(), sunk: 0.34, yaw: rnd() * TAU, lean: 0.9, cover: 0.55, tint: rnd() });
    }
    const heaps = 1 + Math.floor(rnd() * 2.4);
    for (let k = 0; k < heaps; k++) {
      const a = rnd() * TAU;
      const d = mound.r * (1.0 + 0.6 * rnd());
      put(pick(stones, rnd()), mound.x + Math.cos(a) * d, mound.z + Math.sin(a) * d, { wide: 2.2 + 3.2 * rnd(), tall: 0.9 + 0.3 * rnd(), sunk: 0.24, yaw: rnd() * TAU, lean: 1, cover: 0.3, tint: rnd() });
    }
    // a patch of stony ground at its foot, where the ground is level enough to take one
    if (by.apron.length && rnd() < 0.7) {
      const a = rnd() * TAU;
      const d = mound.r * (1.15 + 0.5 * rnd());
      const x = mound.x + Math.cos(a) * d;
      const z = mound.z + Math.sin(a) * d;
      const model = pick(by.apron, rnd());
      const wide = Math.min(shapes[model]!.size.x, 5 + 5 * rnd());
      const h = ctx.terrain.height(x, z);
      let level = ctx.terrain.normal(x, z, wide * 0.3)[1] > 0.985;
      for (let k = 0; k < 4 && level; k++) level = Math.abs(ctx.terrain.height(x + Math.cos(k * 1.571) * wide * 0.4, z + Math.sin(k * 1.571) * wide * 0.4) - h) < 0.22;
      if (level) put(model, x, z, { wide, sunk: 0.3, yaw: rnd() * TAU, lean: 1, cover: 0.2, tint: rnd() });
    }
  }

  // ---- the spurs of the fore-reef (so thick with rock that the rock is their surface), the odd stone on the
  // sand, the fallen rock at the wall's foot
  const n = 10;
  const G = ROCK_CELL / n;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const rnd = seeded(mixKey(cx * n + i, cz * n + j, ctx.seed + 17));
      const x = x0 + (i + 0.1 + 0.8 * rnd()) * G;
      const z = z0 + (j + 0.1 + 0.8 * rnd()) * G;
      const r = Math.hypot(x, z);
      if (reefShare(x, z) < 0.5) continue;
      const rockiness = ctx.terrain.rock(x, z);
      const radial = Math.atan2(x, z);
      if (r > REEF.crest - 70 && r < REEF.wall - 8) {
        if (rockiness >= 0.45) {
          const u = rnd();
          if (u < 0.55) put(pick(crags, rnd()), x, z, { wide: 3 + 5 * rnd(), tall: 0.6 + 0.6 * rnd(), cap: 4.2, sunk: 0.38, yaw: radial + (rnd() - 0.5) * 1.4, lean: 0.8, cover: 0.95, tint: rnd(), kind: "spur" });
          else if (u < 0.85) put(pick(boulders, rnd()), x, z, { wide: 0.9 + 2.2 * rnd(), tall: 0.8 + 0.4 * rnd(), sunk: 0.34, yaw: rnd() * TAU, lean: 0.9, cover: 0.6, tint: rnd() });
        } else if (rockiness < 0.2 && rnd() < 0.1) put(pick(stones, rnd()), x, z, { wide: 2 + 3 * rnd(), sunk: 0.26, yaw: rnd() * TAU, lean: 1, cover: 0.25, tint: rnd() });
      } else if (r >= REEF.foot - 6 && r < REEF.foot + 70) {
        if (rnd() < 0.12 * (1 - smoothStep(REEF.foot + 10, REEF.foot + 70, r)) + 0.015) put(pick(boulders, rnd()), x, z, { wide: 1.2 + 4.5 * rnd() * rnd(), tall: 0.8 + 0.4 * rnd(), sunk: 0.36, yaw: rnd() * TAU, lean: 0.8, cover: 0.4, tint: rnd() });
      } else if (r <= REEF.crest - 70 && rockiness < 0.04 && rnd() < 0.022) {
        put(pick(rnd() < 0.5 ? stones : boulders, rnd()), x, z, { wide: 0.6 + 1.6 * rnd() * rnd(), sunk: 0.36, yaw: rnd() * TAU, lean: 1, cover: 0.35, tint: rnd() });
      }
    }

  // ---- the wall: great crags leaning out of the slope, ledge above ledge. (The scanned cliff faces are shells:
  // on a slope that is steep but not sheer they stood free and showed their backs, so they are not used here.)
  const W = 5;
  for (let i = 0; i < W; i++)
    for (let j = 0; j < W; j++) {
      const rnd = seeded(mixKey(cx * W + i, cz * W + j, ctx.seed + 41));
      const x = x0 + (i + 0.15 + 0.7 * rnd()) * (ROCK_CELL / W);
      const z = z0 + (j + 0.15 + 0.7 * rnd()) * (ROCK_CELL / W);
      const r = Math.hypot(x, z);
      if (r < REEF.wall - 12 || r > REEF.foot + 2 || reefShare(x, z) < 0.5) continue;
      const radial = Math.atan2(x, z);
      const great = rnd() < 0.6;
      put(pick(crags, rnd()), x, z, { wide: great ? 9 + 9 * rnd() : 4 + 5 * rnd(), tall: 1 + 0.8 * rnd(), cap: great ? 11 : 6, sunk: 0.36, yaw: radial + (rnd() - 0.5) * 1.6, lean: 0.55, cover: 0.9, tint: rnd(), kind: "wall" });
    }
  return out;
}
const smoothStep = (a: number, b: number, v: number): number => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
