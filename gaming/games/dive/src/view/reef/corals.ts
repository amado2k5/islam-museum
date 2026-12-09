// What lives on the reef's rock: the corals, the sea fans and whips, the soft corals and the sponges; and on its
// sand, the sea grass.
//
// Two sources of shape. The scanned specimens of the media pack (real colonies from the Smithsonian's collection,
// each its own species with its own way of growing) and, for the families no scan in the pack covers, shapes grown
// by rule in view/reef/forms.ts. No family is another one recoloured: a staghorn, a brain coral, a table, a plate,
// a fan and a sponge differ in shape before they differ in colour.
//
// Where each grows is decided the way a reef decides it. A colony needs rock to stand on, so the places are points
// on the scanned rocks themselves (and on rocky ground): each with its height, its depth and the way it faces.
// Branching corals and tables take the sunlit tops in the shallows; domes and plates the middle depths; fans stand
// on the flanks, across the surge; sponges and soft corals take the deeper and shaded faces. A species that forms
// thickets claims the rock round its first colony. Which species has the upper hand changes from one stretch of
// reef to the next, so a diver passes from a staghorn garden into a field of domes. All of it from the seed.
import * as THREE from "three/webgpu";
import { abs, attribute, cameraPosition, cameraWorldMatrix, cos, dot, float, max, mix, mx_fractal_noise_float, mx_noise_float, mx_noise_vec3, mx_worley_noise_float, mx_worley_noise_float_2d, normalMap, normalWorld, positionGeometry, positionLocal, positionWorld, sin, smoothstep, sqrt, step, texture, transformDirection, transformNormalToView, uv, vec2, vec3 } from "three/tsl";
import { REEF, type Terrain } from "../../data/terrain";
import { bumped } from "../floor";
import type { Model } from "../media";
import type { Medium } from "../optics";
import { luma } from "../surfaces";
import type { F, V3, V4 } from "../tsl";
import { TURF_LEAN, barrel, fan, fanPicture, grassTuft, massive, noise3, plates, softTree, table, tubes, whips } from "./forms";
import { type RockPlacing, type RockSet, mixKey, seeded } from "./rocks";
import { type Item, type Kind, placing } from "./scatter";
import { colonyBody } from "./thicket";

type RGB = readonly [number, number, number];

// ---------------------------------------------------------------------------------------------------------------
// What every coral material reads of its own colony

/** seed, metres per unit of the shape, variant, phase of its swaying */
const aux = attribute("aux", "vec4") as unknown as V4;
/** the colour of the colony's living tissue */
const tone = attribute("tone", "vec3") as unknown as V3;
/** a point of the shape, in metres from its foot (so a pattern keeps its true size whatever the colony's) */
const own = (): V3 => (positionGeometry as unknown as V3).mul(aux.y);
const away = (): F => positionWorld.sub(cameraPosition).length();
/** 1 at arm's length, 0 beyond a few metres: the detail that is only there to be looked at closely */
const close = (): F => smoothstep(3.6, 0.9, away());
const rgb = (c: RGB): V3 => vec3(c[0], c[1], c[2]);

/** The slow rocking of soft things in the surge: a shift that grows with the square of the height above the foot. */
function sway(m: Medium, height: F, amount: number): V3 {
  const t = m.time;
  const a = sin(t.mul(0.9).add(aux.w)).mul(0.62).add(sin(t.mul(2.13).add(aux.w.mul(1.7))).mul(0.24));
  const b = cos(t.mul(0.74).add(aux.w.mul(1.3))).mul(0.4);
  const bend = height.mul(height).mul(amount);
  return vec3(a.mul(bend), a.mul(a).mul(bend).mul(-0.32), b.mul(bend));
}

export interface ScanLook {
  /** the colour its growing tips go toward */
  tip: RGB;
  tipShare: number;
  /** metres from one polyp to the next */
  polyp: number;
}
/**
 * A scanned specimen, alive. The scan is of a dry skeleton, so its photograph gives only light and shade (the
 * dark between branches); the colour is the colony's own tissue, paler at the tips where it is growing, and from
 * close the polyps are there: a dot of shadow for each mouth, and the tissue raised round it.
 */
export function scanMaterial(model: Model, look: ScanLook): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const photo = texture(model.pair.c, uv()).rgb;
  const data = texture(model.pair.n, uv()).rgb;
  const xy = vec2(data.x, data.y).mul(2).sub(1);
  const z = sqrt(max(float(1).sub(dot(xy, xy)), 0.04));
  const relief = transformDirection(normalMap(vec3(data.x, data.y, z.mul(0.5).add(0.5)), vec2(1.25, 1.25)), cameraWorldMatrix);
  const shade = smoothstep(0.02, 0.4, luma(photo)).mul(0.85).add(0.3);
  const g = positionGeometry as unknown as V3;
  const [bx, by, bz] = model.info.bbox_m;
  const tipness = smoothstep(0.7, 1.0, max(g.y.div(by), vec2(g.x, g.z).length().div(Math.max(bx, bz) * 0.5).mul(0.9)));
  let colour: V3 = mix(tone, rgb(look.tip), tipness.mul(look.tipShare)).mul(shade);
  const near = close();
  const mouth = smoothstep(0.42, 0.1, mx_worley_noise_float(own().div(look.polyp)));
  colour = mix(colour, colour.mul(vec3(0.5, 0.6, 0.46)), mouth.mul(near).mul(0.75));
  material.colorNode = colour;
  material.normalNode = transformNormalToView(bumped(relief, positionWorld, mouth.mul(near).mul(-0.0012)));
  material.roughnessNode = data.z.mul(0.2).add(0.5);
  material.metalnessNode = float(0);
  return material;
}

/**
 * The great domes. Two kinds in one material (the colony's variant says which): a brain coral, whose valleys
 * wander between ridges in a labyrinth, the valleys greener than the ridges; and a lobed boulder coral, smooth
 * from afar and from close a skin of pinhead polyps.
 */
export function massiveMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = own();
  const d = away();
  const fine = smoothstep(16, 4, d);
  const field = mx_noise_float(p.add(mx_noise_vec3(p.mul(7)).mul(0.09)).mul(15));
  const ridge = sin(field.mul(12)).mul(0.5).add(0.5);
  const valley = mix(tone, vec3(0.1, 0.36, 0.14), 0.6).mul(0.7);
  const brain = mix(mix(valley, tone, 0.5), mix(valley, tone.mul(1.15), smoothstep(0.2, 0.8, ridge)), fine);
  const pin = smoothstep(0.5, 0.2, mx_worley_noise_float(p.div(0.0042)));
  const blotch = mx_fractal_noise_float(p.mul(2.6), 3, 2, 0.5);
  // a boulder coral is seldom one colour: paler where it grows, a second tint in patches
  const boulder = tone.mul(blotch.mul(0.36).add(0.96)).mul(mix(float(1), float(0.8), pin.mul(close())));
  const which = step(0.5, aux.z);
  // dark in the creases between lobes and under the skirt, pale on the crowns
  const crown = uv().x;
  const lit = smoothstep(0.0, 0.75, crown).mul(0.8).add(0.34).mul(smoothstep(0.02, 0.36, uv().y).mul(0.6).add(0.4));
  // the crowns of the lobes are where it grows, and are paler
  const growing = mix(vec3(1, 1, 1), vec3(1.25, 1.2, 1.05), smoothstep(0.6, 1.0, crown).mul(which));
  material.colorNode = mix(brain, boulder, which).mul(lit).mul(growing);
  material.normalNode = transformNormalToView(bumped(normalWorld, positionWorld, mix(ridge.mul(0.0055).mul(fine), pin.mul(-0.0009).mul(close()), which)));
  material.roughnessNode = float(0.82);
  material.metalnessNode = float(0);
  return material;
}

/** How far one branchlet of a table stands from the next, metres; and its radius at the foot, in that measure. */
const TURF_PITCH = 0.0095;
const TURF_WIDE = 0.4;

/**
 * The tables. Above, a turf of branchlets: the shape lays thin sheets over the plate (forms.ts, table) and here
 * each sheet is cut down to the branchlets' cross-sections at its height (round, narrowing to a blunt end, some
 * taller than others, leaning outward), dark at the foot and pale at the tip, so that from any side they stand as
 * pegs of their true size. Far off, where a peg is smaller than a dot of the screen, the sheets are let go and the
 * plate itself carries the turf as pale points on shadow. Round the rim a fringe of real tips, pale, where the
 * table grows; below, the branches the plate is made of seen bare, as ribs, and the stalk.
 */
export function tableMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const part = uv().y;
  const u = uv().x;
  const g = positionGeometry as unknown as V3;
  const pale = mix(tone, vec3(0.62, 0.58, 0.66), 0.42);
  const tip = float(1).sub(smoothstep(0.02, 0.1, abs(part.sub(0.5))));
  const under = smoothstep(0.7, 0.8, part);
  const sheet = step(0.05, part).mul(step(part, 0.34));
  const h = part.sub(0.1).div(0.2).clamp(0, 1).mul(sheet);
  // the branches of the plate: streaks that run from the middle to the rim (a noise read round the circle, slowly
  // along the radius, so there is no seam where the angle would turn over)
  const from = vec2(g.x, g.z).length().add(1e-4);
  const round = vec2(g.x, g.z).div(from);
  const ray = mx_noise_float(vec3(round.x.mul(13), round.y.mul(13), from.mul(1.6)));
  const rib = smoothstep(-0.15, 0.3, mx_noise_float(vec3(round.x.mul(24), round.y.mul(24), from.mul(2.4))));
  // the branchlets: each stands where it stands on the plate, whatever sheet it is seen in
  const foot = vec2(own().x, own().z).div(h.mul(TURF_LEAN).add(1));
  // (how far this point is from the middle of the nearest branchlet, in pitches; and a number of that branchlet's own)
  const off = mx_worley_noise_float_2d(foot.div(TURF_PITCH));
  const its = mx_worley_noise_float_2d(foot.div(TURF_PITCH), 1, 1);
  const near = smoothstep(8, 4, away());
  // some stand taller than others; each keeps its width most of the way up and ends blunt
  const tall = its.mul(0.5).add(0.55).mul(near.max(0.001));
  const up = h.div(tall);
  const wide = float(TURF_WIDE).mul(float(1).sub(up.mul(up).mul(up)).max(0).sqrt());
  const peg = step(off, wide);
  const dome = float(1).sub(off.div(TURF_WIDE).pow(2)).max(0).sqrt();
  const standing = mix(tone.mul(0.34), pale, smoothstep(0.1, 1.0, up)).mul(ray.mul(0.22).add(0.94)).mul(its.mul(0.24).add(0.88));
  // the plate under the turf: shadow, and where the turf is not drawn the branchlets' ends as pale points
  const spot = smoothstep(TURF_WIDE, TURF_WIDE * 0.7, off);
  const floor = mix(tone.mul(0.22), mix(mix(tone, pale, 0.6), tone.mul(0.3), near), spot).mul(ray.mul(0.3).add(0.92));
  const top = mix(mix(floor, pale.mul(0.8), smoothstep(0.93, 1.0, u).mul(0.6)), standing, sheet);
  const growing = mix(tone.mul(0.55), pale, smoothstep(0.2, 1.0, u));
  // the underside gets little light and keeps little colour: pale ribs with shadow between them
  const below = mix(tone.mul(0.4), mix(tone, vec3(0.6, 0.56, 0.5), 0.35).mul(0.8), rib.mul(smoothstep(0.2, 0.5, u)));
  material.colorNode = mix(mix(top, growing, tip), below, under);
  material.opacityNode = mix(float(1), peg, sheet);
  material.alphaTest = 0.5;
  const fine = smoothstep(9, 2, away());
  const relief = mix(dome.mul(TURF_PITCH * 0.36).mul(float(1).sub(tip)), rib.mul(0.006), under);
  material.normalNode = transformNormalToView(bumped(normalWorld, positionWorld, relief.mul(fine)));
  material.roughnessNode = float(0.66);
  material.metalnessNode = float(0);
  material.side = THREE.DoubleSide;
  return material;
}

/**
 * The plates: a skin of small warts, mottled, in slow bands of growth from the foot to a pale rim; underneath
 * paler and plain, with the fine lines of its growth. Seen from both sides.
 */
export function plateMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const u = uv().x;
  const under = step(1.5, uv().y);
  const p = own();
  const fine = smoothstep(8, 2, away());
  const near = close();
  const mottle = mx_fractal_noise_float(p.mul(3.1), 3, 2, 0.5);
  // the bands of growth: broad, uneven, faint (a plate is not striped)
  const band = sin(u.mul(21).add(mx_noise_float(p.mul(4)).mul(4.5))).mul(0.5).add(0.5);
  const wart = smoothstep(0.46, 0.1, mx_worley_noise_float(p.div(0.0075)));
  const pale = mix(tone, vec3(0.7, 0.66, 0.56), 0.62);
  // darker toward the foot, where the plate above shades it
  const skin = tone.mul(mottle.mul(0.32).add(0.9)).mul(band.mul(0.14).add(0.9)).mul(u.mul(0.5).add(0.56));
  const top = mix(mix(skin, mix(skin, pale, 0.3), wart.mul(near).mul(0.6)), pale, smoothstep(0.87, 0.99, u).mul(0.85));
  const lines = sin(u.mul(60).add(mx_noise_float(p.mul(9)).mul(3))).mul(0.5).add(0.5);
  const below = mix(tone, vec3(0.62, 0.58, 0.5), 0.3).mul(0.72).mul(mix(float(1), lines.mul(0.1).add(0.93), near));
  material.colorNode = mix(top, below, under);
  material.normalNode = transformNormalToView(bumped(normalWorld, positionWorld, mix(wart.mul(0.0014).mul(near).add(band.mul(0.0012).mul(fine)), lines.mul(0.0007).mul(fine), under)));
  material.roughnessNode = float(0.64);
  material.metalnessNode = float(0);
  material.side = THREE.DoubleSide;
  return material;
}

/**
 * A sea fan: its fine net is the picture and the rest is water; its trunk and ribs are solid (their uv.x is over
 * 2, see forms.ts). The picture gives light and shade across each twig and, brightest, the polyps. It leans with
 * the surge. Far off, where a net this fine would thin away to nothing, more of it is kept.
 */
export function fanMaterial(m: Medium, picture: THREE.Texture): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const solid = step(1.5, uv().x);
  const t = texture(picture, vec2(uv().x.sub(solid.mul(2)), uv().y));
  const net = mix(tone.mul(t.r.mul(1.5).clamp(0.5, 1.06)), vec3(0.96, 0.93, 0.86), smoothstep(0.76, 0.97, t.r).mul(0.8));
  // a rib: the colony's own colour, and from close the mouths of its polyps
  const mouth = smoothstep(0.42, 0.12, mx_worley_noise_float(own().div(0.0045)));
  const rib = mix(tone.mul(0.9), vec3(0.96, 0.93, 0.86), mouth.mul(close()).mul(0.5));
  material.colorNode = mix(net, rib, solid);
  material.opacityNode = max(t.a, solid);
  material.alphaTestNode = mix(float(0.4), float(0.12), smoothstep(2.5, 14, away()));
  material.normalNode = transformNormalToView(bumped(normalWorld, positionWorld, mouth.mul(0.0009).mul(close()).mul(solid)));
  material.roughnessNode = float(0.7);
  material.metalnessNode = float(0);
  material.side = THREE.DoubleSide;
  material.positionNode = positionLocal.add(sway(m, (positionGeometry as unknown as V3).y.clamp(0, 1), 0.07));
  return material;
}

/** Sea whips: rods knotted with the cups of their polyps, the polyps themselves a pale fur, bending far in the surge. */
export function whipMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const polyp = smoothstep(0.44, 0.12, mx_worley_noise_float(own().div(0.0055)));
  const along = mx_noise_float(own().mul(9)).mul(0.24).add(0.94);
  material.colorNode = mix(tone.mul(along), vec3(0.94, 0.9, 0.82), polyp.mul(close().mul(0.42).add(0.1)));
  material.normalNode = transformNormalToView(bumped(normalWorld, positionWorld, polyp.mul(0.0012).mul(close())));
  material.roughnessNode = float(0.66);
  material.metalnessNode = float(0);
  material.positionNode = positionLocal.add(sway(m, (positionGeometry as unknown as V3).y.clamp(0, 1), 0.2));
  return material;
}

/**
 * A soft coral: a pale, glassy trunk streaked with its needles, and heads of polyps in the colony's colour, each
 * polyp a dome (the shape says how far up its dome a point is): dark in the creases between polyps, pale on them.
 */
export function softMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const head = smoothstep(0.4, 0.6, uv().y);
  const needles = sin(uv().x.mul(140)).mul(0.5).add(0.5).mul(smoothstep(0.3, 0.9, mx_noise_float(own().mul(60))));
  // the trunk is fluted along its length: eight shallow grooves, darker in the grooves
  const flute = sin(uv().x.mul(6.2832 * 8)).mul(0.5).add(0.5);
  const trunk = mix(vec3(0.6, 0.54, 0.5), tone, 0.3).mul(flute.mul(0.3).add(0.74)).mul(mix(float(1), float(0.72), needles.mul(close())));
  const dome = uv().x;
  // from close each polyp has its ring of arms: a finer grain on the dome
  const arms = smoothstep(0.45, 0.1, mx_worley_noise_float(own().div(0.0034)));
  const polyps = mix(tone.mul(0.36), mix(tone, vec3(1, 0.95, 0.92), 0.2).mul(1.1), smoothstep(0.05, 0.85, dome)).mul(mix(float(1), arms.mul(0.3).add(0.82), close()));
  material.colorNode = mix(trunk, polyps, head);
  material.normalNode = transformNormalToView(bumped(normalWorld, positionWorld, mix(flute.mul(0.004).mul(smoothstep(7, 2, away())), arms.mul(0.0008).mul(close()), head)));
  material.roughnessNode = mix(float(0.5), float(0.62), head);
  material.metalnessNode = float(0);
  material.positionNode = positionLocal.add(sway(m, (positionGeometry as unknown as V3).y.clamp(0, 1), 0.085));
  return material;
}

/** Sponges: a skin of pores outside, dark within. */
export function spongeMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const inside = smoothstep(0.58, 0.66, uv().y);
  const p = own();
  const pores = smoothstep(0.34, 0.08, mx_worley_noise_float(p.div(0.013)));
  const blotch = mx_fractal_noise_float(p.mul(4.2), 3, 2, 0.5).mul(0.22).add(0.95);
  const fine = smoothstep(7, 1.5, away());
  material.colorNode = mix(tone.mul(blotch).mul(mix(float(1), float(0.5), pores.mul(fine))), tone.mul(0.16), inside);
  material.normalNode = transformNormalToView(bumped(normalWorld, positionWorld, pores.mul(-0.0028).mul(fine).mul(float(1).sub(inside))));
  material.roughnessNode = float(0.78);
  material.metalnessNode = float(0);
  material.side = THREE.DoubleSide;
  return material;
}

/** Sea grass: blades darker at the root, yellower and grown over toward the tip, all leaning together in the surge. */
export function grassMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const h = uv().y;
  const across = uv().x;
  const grown = smoothstep(0.45, 1.0, h).mul(mx_noise_float(own().mul(30)).mul(0.5).add(0.5));
  // A blade of turtle grass is a strap with veins running its length and a darker midrib; it is a deep green,
  // never a bright one; toward the tip it is dusted with the pale lime of what lives on it and ends brown.
  const near = smoothstep(5, 1.2, positionWorld.sub(cameraPosition).length());
  const veins = sin(across.mul(Math.PI * 14)).mul(0.5).add(0.5).mul(near);
  const midrib = float(1).sub(smoothstep(0.0, 0.14, across.sub(0.5).abs())).mul(near);
  let blade: V3 = mix(vec3(0.045, 0.12, 0.035), vec3(0.17, 0.3, 0.085), h);
  blade = blade.mul(float(1).sub(veins.mul(0.14)).sub(midrib.mul(0.2))) as unknown as V3;
  const dust = smoothstep(0.1, 0.55, mx_noise_float(own().mul(170)).add(mx_noise_float(own().mul(45)).mul(0.6))).mul(grown);
  blade = mix(blade, vec3(0.36, 0.33, 0.2), grown.mul(0.5));
  blade = mix(blade, vec3(0.5, 0.5, 0.42), dust.mul(0.5));
  blade = mix(blade, vec3(0.2, 0.15, 0.08), smoothstep(0.9, 1.0, h).mul(0.8));
  material.colorNode = blade.mul(tone);
  material.roughnessNode = float(0.62);
  material.metalnessNode = float(0);
  material.side = THREE.DoubleSide;
  material.positionNode = positionLocal.add(sway(m, (positionGeometry as unknown as V3).y.clamp(0, 1), 0.34));
  return material;
}

// ---------------------------------------------------------------------------------------------------------------
// The species

type Habit = "top" | "flank" | "any";
interface Species {
  name: string;
  /** index of its kind in the scatter */
  kind: number;
  /** metres: the height of a scanned colony, the radius or height of a grown one (as its shape says) */
  size: readonly [number, number];
  /** metres of the shape that `size` stands for */
  unit: number;
  /** how far it grows along the rock's face and not straight up: 0 up, 1 out */
  along: number;
  /** the share of its size that is in the rock */
  sink: number;
  /** how much of the eye its size fills, as a multiple of `size` */
  bulk: number;
  /** how much ground it takes, as a multiple of `size` */
  foot: number;
  palette: readonly RGB[];
  habit: Habit;
  /** how well it does in the shallows, the middle depths and the deep, 0..1 */
  zone: readonly [number, number, number];
  /** a thicket-former claims rock within this many metres of its first colony */
  patch?: readonly [number, number];
  /** stands across the surge (a fan) */
  across?: boolean;
  variants?: number;
}

/** The scans the reef uses, with how each lives. A scan the pack lacks is left out; one it gains later is added here. */
const SCANS: Record<string, { look: ScanLook; species: Omit<Species, "kind" | "unit" | "name"> }> = {
  "acropora-cervicornis": {
    look: { tip: [0.86, 0.82, 0.72], tipShare: 0.8, polyp: 0.011 },
    species: { size: [0.4, 1.1], along: 0.3, sink: 0.08, bulk: 1.3, foot: 0.55, palette: [[0.5, 0.36, 0.16], [0.42, 0.33, 0.15], [0.3, 0.3, 0.52], [0.28, 0.44, 0.3], [0.55, 0.36, 0.33]], habit: "top", zone: [1, 0.55, 0.05], patch: [0.6, 1.7] },
  },
  "acropora-pagoensis": {
    look: { tip: [0.8, 0.84, 0.92], tipShare: 0.75, polyp: 0.012 },
    species: { size: [0.25, 0.5], along: 0.35, sink: 0.1, bulk: 0.9, foot: 0.4, palette: [[0.3, 0.34, 0.5], [0.4, 0.3, 0.46], [0.46, 0.36, 0.2]], habit: "top", zone: [0.8, 0.5, 0.05], patch: [0.35, 0.8] },
  },
  "acropora-tutuilensis": {
    look: { tip: [0.86, 0.8, 0.7], tipShare: 0.6, polyp: 0.012 },
    species: { size: [0.3, 0.6], along: 0.5, sink: 0.14, bulk: 1, foot: 0.6, palette: [[0.44, 0.34, 0.18], [0.3, 0.42, 0.26], [0.5, 0.33, 0.3]], habit: "any", zone: [0.7, 0.6, 0.15] },
  },
  "seriatopora-hystrix": {
    look: { tip: [0.95, 0.9, 0.85], tipShare: 0.7, polyp: 0.008 },
    species: { size: [0.25, 0.52], along: 0.4, sink: 0.07, bulk: 1.2, foot: 0.9, palette: [[0.6, 0.5, 0.26], [0.6, 0.32, 0.38], [0.5, 0.44, 0.3]], habit: "any", zone: [0.7, 0.8, 0.2] },
  },
  "pocillopora-danae": {
    look: { tip: [0.92, 0.78, 0.8], tipShare: 0.65, polyp: 0.008 },
    species: { size: [0.26, 0.58], along: 0.55, sink: 0.1, bulk: 1.15, foot: 0.95, palette: [[0.54, 0.27, 0.32], [0.42, 0.26, 0.22], [0.42, 0.42, 0.25], [0.4, 0.3, 0.5]], habit: "any", zone: [1, 0.7, 0.15] },
  },
  "pocillopora-nobilis": {
    look: { tip: [0.8, 0.78, 0.62], tipShare: 0.5, polyp: 0.009 },
    species: { size: [0.32, 0.85], along: 0.75, sink: 0.14, bulk: 1.2, foot: 1.05, palette: [[0.3, 0.33, 0.14], [0.42, 0.31, 0.13], [0.4, 0.33, 0.45], [0.22, 0.37, 0.22]], habit: "any", zone: [0.6, 0.9, 0.4] },
  },
  "madracis-auretenra": {
    look: { tip: [0.95, 0.9, 0.5], tipShare: 0.6, polyp: 0.009 },
    species: { size: [0.22, 0.36], along: 0.25, sink: 0.12, bulk: 0.7, foot: 0.32, palette: [[0.64, 0.53, 0.12], [0.58, 0.5, 0.16]], habit: "top", zone: [0.5, 0.8, 0.3], patch: [0.4, 1.1] },
  },
  "millepora-alcicornis": {
    look: { tip: [0.96, 0.94, 0.86], tipShare: 0.9, polyp: 0.014 },
    species: { size: [0.4, 0.95], along: 0.35, sink: 0.08, bulk: 1.5, foot: 1.1, palette: [[0.58, 0.44, 0.13], [0.52, 0.4, 0.16]], habit: "any", zone: [1, 0.5, 0.05] },
  },
  // ---- the second gathering of specimens (8 December 2026): the domes, the brains, the leaves and the small
  // things that the first eight lacked. A dome is given as its height, and is wider than it is tall.
  "porites-andrewsi": {
    look: { tip: [0.9, 0.86, 0.7], tipShare: 0.55, polyp: 0.004 },
    species: { size: [0.28, 0.6], along: 0.35, sink: 0.12, bulk: 1.2, foot: 0.8, palette: [[0.5, 0.46, 0.2], [0.42, 0.36, 0.5], [0.5, 0.4, 0.24]], habit: "top", zone: [0.8, 0.6, 0.1], patch: [0.5, 1.4] },
  },
  "porites-evermanni": {
    look: { tip: [0.82, 0.8, 0.6], tipShare: 0.3, polyp: 0.004 },
    species: { size: [0.35, 1.25], along: 0.7, sink: 0.2, bulk: 1.5, foot: 1.3, palette: [[0.5, 0.42, 0.2], [0.46, 0.4, 0.5], [0.36, 0.4, 0.24], [0.55, 0.46, 0.3]], habit: "any", zone: [0.55, 0.8, 0.45] },
  },
  "diploria-labyrinthiformis": {
    look: { tip: [0.72, 0.74, 0.4], tipShare: 0.2, polyp: 0.02 },
    species: { size: [0.3, 0.95], along: 0.8, sink: 0.24, bulk: 1.5, foot: 1.35, palette: [[0.5, 0.42, 0.16], [0.36, 0.42, 0.2], [0.5, 0.36, 0.22], [0.42, 0.4, 0.3]], habit: "any", zone: [0.5, 0.75, 0.3] },
  },
  "meandrina-meandrites": {
    look: { tip: [0.85, 0.8, 0.62], tipShare: 0.25, polyp: 0.03 },
    species: { size: [0.3, 0.8], along: 0.8, sink: 0.2, bulk: 1.5, foot: 1.45, palette: [[0.56, 0.47, 0.26], [0.5, 0.4, 0.2], [0.4, 0.42, 0.26]], habit: "any", zone: [0.35, 0.7, 0.45] },
  },
  // (Lobophyllia wellsi is in the pack and is left out: the specimen is a fragment, and grown to a colony's size
  // it showed as a sheaf of flat blades)
  "favia-matthaii": {
    look: { tip: [0.7, 0.78, 0.5], tipShare: 0.25, polyp: 0.012 },
    species: { size: [0.2, 0.55], along: 0.85, sink: 0.3, bulk: 1.4, foot: 1.5, palette: [[0.42, 0.4, 0.18], [0.3, 0.42, 0.26], [0.5, 0.38, 0.2]], habit: "any", zone: [0.5, 0.6, 0.3] },
  },
  "goniastrea-favulus": {
    look: { tip: [0.74, 0.74, 0.5], tipShare: 0.2, polyp: 0.008 },
    species: { size: [0.1, 0.3], along: 0.9, sink: 0.25, bulk: 2.2, foot: 2.6, palette: [[0.46, 0.4, 0.2], [0.34, 0.42, 0.3], [0.46, 0.34, 0.4]], habit: "any", zone: [0.6, 0.5, 0.2] },
  },
  "astreopora-tabulata": {
    look: { tip: [0.8, 0.76, 0.7], tipShare: 0.25, polyp: 0.01 },
    species: { size: [0.2, 0.6], along: 0.85, sink: 0.22, bulk: 1.4, foot: 1.5, palette: [[0.5, 0.4, 0.36], [0.4, 0.36, 0.5], [0.46, 0.42, 0.24]], habit: "any", zone: [0.4, 0.6, 0.4] },
  },
  "agaricia-lamarcki": {
    look: { tip: [0.9, 0.86, 0.7], tipShare: 0.5, polyp: 0.01 },
    species: { size: [0.1, 0.3], along: 0.6, sink: 0.1, bulk: 2.6, foot: 2.4, palette: [[0.5, 0.36, 0.2], [0.42, 0.32, 0.22], [0.36, 0.34, 0.42]], habit: "any", zone: [0, 0.25, 0.9] },
  },
  "pavona-cactus": {
    look: { tip: [0.9, 0.86, 0.66], tipShare: 0.6, polyp: 0.006 },
    species: { size: [0.25, 0.6], along: 0.3, sink: 0.1, bulk: 1.3, foot: 1.2, palette: [[0.5, 0.42, 0.24], [0.4, 0.44, 0.26], [0.54, 0.44, 0.34]], habit: "any", zone: [0.5, 0.8, 0.35], patch: [0.5, 1.6] },
  },
  "echinopora-reflexa": {
    look: { tip: [0.84, 0.8, 0.7], tipShare: 0.4, polyp: 0.008 },
    species: { size: [0.25, 0.6], along: 0.5, sink: 0.14, bulk: 1.2, foot: 1.0, palette: [[0.46, 0.36, 0.3], [0.4, 0.4, 0.26], [0.5, 0.36, 0.4]], habit: "any", zone: [0.2, 0.6, 0.6] },
  },
  "merulina-rigida": {
    look: { tip: [0.92, 0.86, 0.8], tipShare: 0.6, polyp: 0.008 },
    species: { size: [0.25, 0.55], along: 0.35, sink: 0.08, bulk: 1.4, foot: 1.5, palette: [[0.56, 0.4, 0.36], [0.5, 0.44, 0.26], [0.44, 0.36, 0.5]], habit: "any", zone: [0.5, 0.7, 0.3] },
  },
  "pachyseris-torresiana": {
    look: { tip: [0.86, 0.8, 0.64], tipShare: 0.4, polyp: 0.012 },
    species: { size: [0.2, 0.5], along: 0.55, sink: 0.12, bulk: 1.4, foot: 1.3, palette: [[0.44, 0.36, 0.22], [0.36, 0.38, 0.28], [0.5, 0.4, 0.3]], habit: "any", zone: [0.05, 0.4, 0.8] },
  },
  "montipora-danae": {
    look: { tip: [0.82, 0.74, 0.86], tipShare: 0.45, polyp: 0.005 },
    species: { size: [0.14, 0.4], along: 0.9, sink: 0.18, bulk: 1.8, foot: 1.8, palette: [[0.4, 0.34, 0.5], [0.46, 0.36, 0.26], [0.34, 0.42, 0.34], [0.5, 0.36, 0.44]], habit: "any", zone: [0.7, 0.6, 0.25] },
  },
  // (the mushroom corals are not fixed to the reef: they lie loose on it, each the size it was in life)
  "fungia-crassa": {
    look: { tip: [0.8, 0.7, 0.5], tipShare: 0.2, polyp: 0.05 },
    species: { size: [0.09, 0.17], along: 1, sink: 0.12, bulk: 1.7, foot: 1.7, palette: [[0.5, 0.38, 0.22], [0.42, 0.4, 0.3], [0.5, 0.3, 0.36], [0.36, 0.44, 0.3]], habit: "top", zone: [0.12, 0.16, 0.1] },
  },
  "fungia-papillosa": {
    look: { tip: [0.82, 0.74, 0.56], tipShare: 0.2, polyp: 0.05 },
    species: { size: [0.04, 0.075], along: 1, sink: 0.1, bulk: 3, foot: 3, palette: [[0.52, 0.4, 0.24], [0.4, 0.42, 0.3], [0.5, 0.32, 0.4]], habit: "top", zone: [0.06, 0.09, 0.06] },
  },
  "goniopora-columna": {
    look: { tip: [0.86, 0.82, 0.74], tipShare: 0.35, polyp: 0.012 },
    species: { size: [0.3, 0.75], along: 0.25, sink: 0.12, bulk: 1.2, foot: 0.85, palette: [[0.5, 0.42, 0.3], [0.44, 0.4, 0.5], [0.4, 0.44, 0.3]], habit: "top", zone: [0.4, 0.8, 0.4], patch: [0.4, 1.0] },
  },
  // (the organ-pipe coral's skeleton is red, and shows at its rim; alive it is covered by grey-green polyps)
  "tubipora-musica": {
    look: { tip: [0.6, 0.13, 0.1], tipShare: 0.35, polyp: 0.006 },
    species: { size: [0.14, 0.34], along: 0.8, sink: 0.15, bulk: 1.9, foot: 1.9, palette: [[0.46, 0.5, 0.36], [0.52, 0.46, 0.4]], habit: "any", zone: [0.6, 0.5, 0.15] },
  },
  "mussa-costata": {
    look: { tip: [0.6, 0.8, 0.6], tipShare: 0.4, polyp: 0.04 },
    species: { size: [0.2, 0.5], along: 0.6, sink: 0.14, bulk: 1.3, foot: 1.2, palette: [[0.36, 0.46, 0.34], [0.5, 0.3, 0.3], [0.42, 0.36, 0.5], [0.5, 0.42, 0.24]], habit: "any", zone: [0.15, 0.5, 0.7] },
  },
};

export interface CoralSet {
  kinds: Kind[];
  species: Species[];
  /** the kind and the look of the sea grass, which grows on sand and not on rock */
  grass: number;
}

/**
 * A palette is written as the eye would name the colour. Living tissue is darker and deeper than that (the algae
 * in it take most of the light): measured in the first photographs, colours as light as these names came out as
 * pastel plastic. So each is deepened here: its colourfulness raised and its lightness brought down.
 */
function tissue(c: RGB, k = 1.4, d = 0.52): RGB {
  const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  return [Math.max(0.012, (l + (c[0] - l) * k) * d), Math.max(0.012, (l + (c[1] - l) * k) * d), Math.max(0.012, (l + (c[2] - l) * k) * d)];
}
/** Fans, soft corals and sponges have no such algae and keep their pigment bright. */
const vivid = (c: RGB): RGB => tissue(c, 1.25, 0.8);

/** Make every kind of coral this page can draw: the scans it was given and the grown shapes. */
export function coralSet(scans: readonly Model[], m: Medium, seed: number): CoralSet {
  const kinds: Kind[] = [];
  const species: Species[] = [];
  for (const model of scans) {
    const s = SCANS[model.id];
    if (!s) continue;
    // a pack built before the fourth fineness existed has three: then the third must do for the whole distance
    const four = model.lods.length > 3;
    kinds.push({ name: `coral:${model.id}`, lods: model.lods, material: scanMaterial(model, s.look), capacity: four ? [6, 60, 420, 7000] : [6, 70, 1200], near: four ? [2.3, 8, 24, 1e3] : [2.3, 8, 70], shadow: [true, true, false, false] });
    species.push({ ...s.species, palette: s.species.palette.map((c) => tissue(c)), name: model.info.scientific_name ?? model.id, kind: kinds.length - 1, unit: model.info.height_m });
  }
  // A shape grown by rule stands in for a kind of coral only while the pack has no specimen of that kind: where
  // the scanned domes, brains and leaves are present, the grown dome and the grown plate are nearly gone.
  const have = (...ids: string[]): boolean => ids.some((id) => scans.some((m) => m.id === id && SCANS[id]));
  const yield_: Record<string, number> = {
    massive: have("diploria-labyrinthiformis", "meandrina-meandrites", "porites-evermanni") ? 0.06 : 1,
    plate: have("agaricia-lamarcki", "pachyseris-torresiana") ? 0.12 : 1,
  };
  const grown = (name: string, lods: THREE.BufferGeometry[], material: THREE.Material, capacity: number[], near: number[], colour: (c: RGB) => RGB, sp: Omit<Species, "kind" | "name" | "unit">): void => {
    kinds.push({ name: `coral:${name}`, lods, material, capacity, near, shadow: [true, true, false, false] });
    const share = yield_[name] ?? 1;
    species.push({ ...sp, zone: [sp.zone[0] * share, sp.zone[1] * share, sp.zone[2] * share], palette: sp.palette.map(colour), name, kind: kinds.length - 1, unit: 1 });
  };
  grown("massive", [massive(48, seed + 1), massive(14, seed + 1), massive(5, seed + 1), massive(2, seed + 1)], massiveMaterial(), [10, 60, 400, 5000], [3.5, 12, 30, 1e3], (c) => tissue(c, 1.25, 0.55), {
    size: [0.2, 0.85], along: 0.8, sink: 0.26, bulk: 1.9, foot: 1.75, palette: [[0.46, 0.36, 0.17], [0.4, 0.3, 0.2], [0.4, 0.35, 0.42], [0.33, 0.36, 0.2], [0.5, 0.4, 0.24]], habit: "any", zone: [0.22, 0.5, 0.4], variants: 2,
  });
  grown("table", [table(28, 72, 14, 420, seed + 2), table(10, 40, 0, 90, seed + 2), table(6, 18, 0, 0, seed + 2)], tableMaterial(), [6, 40, 4000], [3, 10, 1e3], (c) => tissue(c), {
    size: [0.45, 1.3], along: 0.12, sink: 0.3, bulk: 2, foot: 0.5, palette: [[0.46, 0.36, 0.24], [0.26, 0.4, 0.25], [0.34, 0.36, 0.5], [0.5, 0.4, 0.3]], habit: "top", zone: [1, 0.6, 0.05],
  });
  grown("plate", [plates(9, 16, 36, seed + 3), plates(9, 5, 12, seed + 3), plates(6, 2, 6, seed + 3)], plateMaterial(), [8, 50, 4000], [3, 10, 1e3], (c) => tissue(c), {
    size: [0.3, 0.75], along: 0.55, sink: 0.05, bulk: 1.6, foot: 1.2, palette: [[0.38, 0.28, 0.18], [0.28, 0.36, 0.26], [0.36, 0.27, 0.42], [0.46, 0.38, 0.2]], habit: "any", zone: [0, 0.1, 0.9],
  });
  grown("fan", [fan(14, seed + 4, 0.0045, 6), fan(6, seed + 4, 0.011, 4), fan(2, seed + 4, 1, 0)], fanMaterial(m, fanPicture(seed + 4)), [12, 60, 2500], [4, 14, 1e3], vivid, {
    size: [0.45, 1.5], along: 0.3, sink: 0.03, bulk: 1, foot: 0.25, palette: [[0.62, 0.11, 0.08], [0.74, 0.33, 0.07], [0.4, 0.17, 0.48], [0.7, 0.55, 0.1]], habit: "flank", zone: [0.04, 0.6, 1], across: true,
  });
  grown("whips", [whips(12, 96, 8, seed + 5), whips(12, 10, 4, seed + 5), whips(7, 3, 3, seed + 5)], whipMaterial(m), [10, 50, 2500], [3, 10, 1e3], vivid, {
    size: [0.5, 1.2], along: 0.4, sink: 0.03, bulk: 1, foot: 0.3, palette: [[0.4, 0.2, 0.42], [0.46, 0.3, 0.18], [0.6, 0.24, 0.12]], habit: "any", zone: [0.03, 0.5, 1],
  });
  grown("soft", [softTree(7, 2, 8, 10, seed + 6), softTree(7, 1, 4, 5, seed + 6), softTree(5, 0, 2, 3, seed + 6)], softMaterial(m), [10, 60, 2500], [3, 10, 1e3], (c) => tissue(c, 1.1, 0.7), {
    size: [0.22, 0.6], along: 0.55, sink: 0.04, bulk: 1, foot: 0.6, palette: [[0.74, 0.25, 0.38], [0.8, 0.36, 0.14], [0.46, 0.2, 0.55], [0.82, 0.62, 0.66]], habit: "flank", zone: [0.05, 0.5, 1],
  });
  grown("barrel", [barrel(96, seed + 7), barrel(28, seed + 7), barrel(9, seed + 7)], spongeMaterial(), [6, 30, 1500], [3, 10, 1e3], (c) => tissue(c, 1.2, 0.7), {
    size: [0.35, 1.15], along: 0.25, sink: 0.06, bulk: 1, foot: 0.9, palette: [[0.36, 0.19, 0.14], [0.4, 0.25, 0.2], [0.3, 0.2, 0.22]], habit: "any", zone: [0.01, 0.12, 0.22],
  });
  grown("tubes", [tubes(5, 22, seed + 8), tubes(5, 10, seed + 8), tubes(3, 5, seed + 8)], spongeMaterial(), [8, 40, 2500], [3, 10, 1e3], (c) => tissue(c, 1.15, 0.62), {
    size: [0.28, 0.85], along: 0.45, sink: 0.05, bulk: 1, foot: 0.55, palette: [[0.7, 0.58, 0.12], [0.38, 0.22, 0.52], [0.16, 0.36, 0.62], [0.62, 0.26, 0.12]], habit: "any", zone: [0.02, 0.4, 0.9],
  });
  kinds.push({ name: "grass", lods: [grassTuft(26, 6, seed + 9), grassTuft(18, 3, seed + 9), grassTuft(12, 1, seed + 9)], material: grassMaterial(m), capacity: [200, 3000, 60000], near: [5, 22, 1e3], shadow: [false, false, false] });
  return { kinds, species, grass: kinds.length - 1 };
}

// ---------------------------------------------------------------------------------------------------------------
// Where they grow

/** Points on a scan's surface with the way the surface faces there, spread evenly over its area. Model space. */
export interface Samples {
  p: Float32Array;
  n: Float32Array;
  count: number;
}
export function samplesOf(geometry: THREE.BufferGeometry, count: number, seed: number): Samples {
  const pos = geometry.getAttribute("position");
  const index = geometry.getIndex();
  const tris = (index ? index.count : pos.count) / 3;
  const at = (t: number, k: number) => (index ? index.getX(t * 3 + k) : t * 3 + k);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const n = new THREE.Vector3();
  const sums = new Float64Array(tris);
  let total = 0;
  for (let t = 0; t < tris; t++) {
    a.fromBufferAttribute(pos, at(t, 0));
    b.fromBufferAttribute(pos, at(t, 1)).sub(a);
    c.fromBufferAttribute(pos, at(t, 2)).sub(a);
    total += b.cross(c).length() * 0.5;
    sums[t] = total;
  }
  const rnd = seeded(seed);
  const out: Samples = { p: new Float32Array(count * 3), n: new Float32Array(count * 3), count };
  for (let i = 0; i < count; i++) {
    const want = rnd() * total;
    let lo = 0;
    let hi = tris - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (sums[mid]! < want) lo = mid + 1;
      else hi = mid;
    }
    a.fromBufferAttribute(pos, at(lo, 0));
    b.fromBufferAttribute(pos, at(lo, 1));
    c.fromBufferAttribute(pos, at(lo, 2));
    let u = rnd();
    let v = rnd();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    n.copy(b).sub(a).cross(new THREE.Vector3().copy(c).sub(a)).normalize();
    out.p[i * 3] = a.x + (b.x - a.x) * u + (c.x - a.x) * v;
    out.p[i * 3 + 1] = a.y + (b.y - a.y) * u + (c.y - a.y) * v;
    out.p[i * 3 + 2] = a.z + (b.z - a.z) * u + (c.z - a.z) * v;
    out.n.set([n.x, n.y, n.z], i * 3);
  }
  return out;
}

export interface CoralContext {
  terrain: Terrain;
  seed: number;
  rocks: RockSet;
  samples: readonly Samples[];
  set: CoralSet;
  keepClear(x: number, z: number, r: number): boolean;
  /** places that are not rock of the reef but hold coral all the same (masonry); a height of 1e9 means "on the ground here" */
  footings?: readonly { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[];
  /** the rock of the walls as a body of its own (crust.ts): where it stands, colonies take hold of its surface and not of the ground under it */
  crust?: { covers(x: number, z: number): boolean; spots(x0: number, z0: number, x1: number, z1: number): readonly { x: number; y: number; z: number; nx: number; ny: number; nz: number }[] };
}

interface Spot {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  /** how much life the rock under it carries */
  cover: number;
  taken: boolean;
  /** the largest colony this footing can carry, metres (masonry ledges are narrow) */
  most?: number;
  /** which way a colony grows from it, where that is not straight out of the rock: on a sheer face a colony leans
   * out and up toward the light, it does not stand flat against the wall */
  grow?: [number, number, number];
}
const Y = new THREE.Vector3(0, 1, 0);
const q = new THREE.Quaternion();
const spin = new THREE.Quaternion();
const up = new THREE.Vector3();
const v = new THREE.Vector3();

const smooth = (a: number, b: number, t: number): number => {
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** One colony set on a spot. */
function colony(sp: Species, s: Spot, size: number, colour: RGB, rnd: () => number, variant: number): Item {
  const g = s.grow ?? [s.nx, s.ny, s.nz];
  up.set(g[0] * sp.along, g[1] * sp.along + (1 - sp.along), g[2] * sp.along).normalize();
  q.setFromUnitVectors(Y, up);
  // a fan stands across the surge, which runs up and down the reef's slope
  const turn = sp.across ? Math.atan2(s.x, s.z) + (rnd() - 0.5) * 0.7 : rnd() * Math.PI * 2;
  q.multiply(spin.setFromAxisAngle(Y, turn));
  const scale = size / sp.unit;
  const x = s.x - up.x * size * sp.sink;
  const y = s.y - up.y * size * sp.sink;
  const z = s.z - up.z * size * sp.sink;
  // each colony its own shade of its colour, and a little its own proportions
  const j = 0.86 + 0.28 * rnd();
  const wide = 0.88 + 0.26 * rnd();
  const tall = 0.9 + 0.24 * rnd();
  return { kind: sp.kind, matrix: placing(x, y, z, q, scale * wide, scale * tall, scale * wide), x: s.x, y: s.y, z: s.z, size: size * sp.bulk, body: colonyBody(x, y, z, up.x, up.y, up.z, size * tall, sp.foot, size * sp.bulk), tone: [colour[0] * j, colour[1] * j * (0.97 + 0.06 * rnd()), colour[2] * j * (0.95 + 0.1 * rnd())], aux: [rnd(), scale, variant, rnd() * 6.283] };
}

/**
 * Everything that grows in one square of the reef, given the rocks that stand in it.
 */
export function coralsOfCell(ctx: CoralContext, cx: number, cz: number, cell: number, rocks: readonly RockPlacing[]): Item[] {
  const out: Item[] = [];
  const { species } = ctx.set;
  if (!species.length) return out;
  const rnd = seeded(mixKey(cx, cz, ctx.seed + 271));
  const spots: Spot[] = [];

  // ---- the places: points on the rocks that are in the open, and points of rocky ground between them
  const inverse = rocks.map((r) => r.matrix.clone().invert());
  const inside = (x: number, y: number, z: number, skip: number): boolean => {
    for (let k = 0; k < rocks.length; k++) {
      if (k === skip) continue;
      const r = rocks[k]!;
      if (Math.abs(r.item.x - x) > r.wide * 0.6 || Math.abs(r.item.z - z) > r.wide * 0.6) continue;
      const sh = ctx.rocks.shapes[r.model]!;
      v.set(x, y, z).applyMatrix4(inverse[k]!);
      const ex = (v.x - (sh.min.x + sh.size.x / 2)) / (sh.size.x / 2);
      const ey = (v.y - (sh.min.y + sh.size.y / 2)) / (sh.size.y / 2);
      const ez = (v.z - (sh.min.z + sh.size.z / 2)) / (sh.size.z / 2);
      if (ex * ex + ey * ey + ez * ez < 0.5) return true;
    }
    return false;
  };
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  rocks.forEach((r, k) => {
    const sm = ctx.samples[r.model]!;
    const want = Math.min(sm.count, Math.round(r.cover * Math.min(r.wide * r.wide, 200) * 22));
    if (want < 1) return;
    r.matrix.decompose(pos, quat, scl);
    // each rock starts at its own place in the list of points, so two rocks of one scan do not grow alike
    const start = Math.floor(seeded(mixKey(Math.round(r.item.x * 7), Math.round(r.item.z * 7), 5))() * sm.count);
    for (let i = 0; i < want; i++) {
      const j = ((start + i) % sm.count) * 3;
      v.set(sm.p[j]!, sm.p[j + 1]!, sm.p[j + 2]!).applyMatrix4(r.matrix);
      const x = v.x;
      const y = v.y;
      const z = v.z;
      v.set(sm.n[j]! / scl.x, sm.n[j + 1]! / scl.y, sm.n[j + 2]! / scl.z).applyQuaternion(quat).normalize();
      if (v.y < -0.25) continue;
      if (y < ctx.terrain.height(x, z) + 0.05 || y > -3.6) continue;
      if (inside(x, y, z, k)) continue;
      spots.push({ x, y, z, nx: v.x, ny: v.y, nz: v.z, cover: r.cover, taken: false });
    }
  });
  const x0 = cx * cell;
  const z0 = cz * cell;
  const G = 0.9;
  const n = Math.round(cell / G);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = x0 + (i + rnd()) * (cell / n);
      const z = z0 + (j + rnd()) * (cell / n);
      const rockiness = ctx.terrain.rock(x, z);
      if (rockiness < 0.5 || rnd() > rockiness * 0.8 || ctx.keepClear(x, z, 0.5)) continue;
      const y = ctx.terrain.height(x, z);
      if (y > -3.6 || inside(x, y + 0.1, z, -1)) continue;
      if (ctx.crust?.covers(x, z)) continue;
      const nn = ctx.terrain.normal(x, z, 0.8);
      spots.push({ x, y, z, nx: nn[0], ny: nn[1], nz: nn[2], cover: 0.8, taken: false });
    }
  // the walls: their rock stands as a body over the ground, and a colony takes hold of that (two in five of its points)
  for (const s of ctx.crust?.spots(x0, z0, x0 + cell, z0 + cell) ?? []) {
    if (rnd() > 0.4 || s.ny < -0.25 || s.y > -3.6 || ctx.keepClear(s.x, s.z, 0.5) || inside(s.x, s.y + 0.1, s.z, -1)) continue;
    // (out of a sheer face a colony grows up and outward, and no great one hangs there)
    const l = Math.hypot(s.nx, s.ny + 0.8, s.nz);
    spots.push({ x: s.x, y: s.y, z: s.z, nx: s.nx, ny: s.ny, nz: s.nz, cover: 0.8, taken: false, grow: [s.nx / l, (s.ny + 0.8) / l, s.nz / l], most: s.ny < 0.35 ? 0.8 : undefined });
  }

  for (const f of ctx.footings ?? []) {
    if (f.x < x0 || f.x >= x0 + cell || f.z < z0 || f.z >= z0 + cell) continue;
    spots.push({ x: f.x, y: f.y > 1e8 ? ctx.terrain.height(f.x, f.z) : f.y, z: f.z, nx: f.nx, ny: f.ny, nz: f.nz, cover: f.cover, taken: false, most: f.most });
  }

  // ---- the colonies. Each spot in turn: which species wins it, how large it has grown, what it claims round it.
  // (two grids of one-and-a-half-metre boxes, one of the spots and one of the colonies set, so that neither
  // question is asked of the whole square)
  const BOX = 1.5;
  const boxOf = (x: number, z: number): number => Math.floor(x / BOX) * 4099 + Math.floor(z / BOX);
  const spotBoxes = new Map<number, Spot[]>();
  for (const s of spots) {
    const key = boxOf(s.x, s.z);
    const box = spotBoxes.get(key);
    if (box) box.push(s);
    else spotBoxes.set(key, [s]);
  }
  const setBoxes = new Map<number, { x: number; y: number; z: number; r: number }[]>();
  const crowded = (s: Spot, r: number): boolean => {
    const bx = Math.floor(s.x / BOX);
    const bz = Math.floor(s.z / BOX);
    for (let i = bx - 1; i <= bx + 1; i++)
      for (let j = bz - 1; j <= bz + 1; j++) {
        const box = setBoxes.get(i * 4099 + j);
        if (!box) continue;
        for (const p of box) {
          const d = r + p.r;
          const dx = p.x - s.x;
          const dy = p.y - s.y;
          const dz = p.z - s.z;
          if (dx * dx + dy * dy + dz * dz < d * d) return true;
        }
      }
    return false;
  };
  const set = (s: Spot, r: number): void => {
    s.taken = true;
    const key = boxOf(s.x, s.z);
    const box = setBoxes.get(key);
    // (a colony's claim is never wider than a box, so the nine boxes round a spot hold every one that could touch it)
    const claim = { x: s.x, y: s.y, z: s.z, r: Math.min(r, BOX * 0.5) };
    if (box) box.push(claim);
    else setBoxes.set(key, [claim]);
  };
  const weights = new Float64Array(species.length);
  for (const s of spots) {
    if (s.taken) continue;
    const depth = -s.y;
    const shallow = 1 - smooth(8, 11.5, depth);
    const deep = smooth(13.5, 19, depth);
    const middle = Math.max(0, 1 - shallow - deep);
    // bare rock is part of a reef too
    if (rnd() > s.cover * 0.9) continue;
    let total = 0;
    for (let k = 0; k < species.length; k++) {
      const sp = species[k]!;
      let w = sp.zone[0] * shallow + sp.zone[1] * middle + sp.zone[2] * deep;
      if (sp.habit === "top") w *= smooth(0.35, 0.75, s.ny);
      else if (sp.habit === "flank") w *= 1 - smooth(0.3, 0.62, s.ny);
      // one species has the upper hand over a stretch of reef, another over the next
      const here = noise3(s.x * 0.06, k * 7.31, s.z * 0.06, ctx.seed + k * 13);
      w *= 0.12 + 2.6 * here * here * here;
      weights[k] = w;
      total += w;
    }
    if (total <= 0) continue;
    let pick = rnd() * total;
    let k = 0;
    while (k < species.length - 1 && pick > weights[k]!) pick -= weights[k++]!;
    const sp = species[k]!;
    // most colonies on a reef are young: a fifth are small recruits, a few have grown old and great
    const grownTo = rnd();
    const young = rnd() < 0.2;
    const grown = young ? sp.size[0] * (0.5 + 0.4 * rnd()) : sp.size[0] + (sp.size[1] - sp.size[0]) * Math.pow(grownTo, 1.6);
    if (s.most !== undefined && sp.size[0] > s.most) continue;
    const size = Math.min(grown, s.most ?? 1e9);
    const claim = size * sp.foot * 0.36;
    if (crowded(s, claim)) continue;
    const colour = sp.palette[Math.floor(rnd() * sp.palette.length)]!;
    const variant = sp.variants ? Math.floor(rnd() * sp.variants) / sp.variants + 0.01 : rnd();
    out.push(colony(sp, s, size, colour, rnd, variant));
    set(s, claim);
    if (sp.patch) {
      const reach = sp.patch[0] + (sp.patch[1] - sp.patch[0]) * rnd();
      const bx = Math.floor(s.x / BOX);
      const bz = Math.floor(s.z / BOX);
      const span = Math.ceil(reach / BOX);
      for (let i = bx - span; i <= bx + span; i++)
        for (let j = bz - span; j <= bz + span; j++)
          for (const o of spotBoxes.get(i * 4099 + j) ?? []) {
            if (o.taken || o.ny < 0.15) continue;
            const d = Math.hypot(o.x - s.x, o.y - s.y, o.z - s.z);
            if (d > reach) continue;
            const sub = size * (0.62 + 0.5 * rnd()) * (1 - 0.3 * (d / reach));
            if (crowded(o, sub * sp.foot * 0.26)) continue;
            out.push(colony(sp, o, sub, colour, rnd, variant));
            set(o, sub * sp.foot * 0.26);
          }
    }
  }

  // ---- sea grass on the sand of the back reef and the flat, in meadows with open sand between
  const grass = ctx.set.grass;
  const M = 0.5;
  const gn = Math.round(cell / M);
  for (let i = 0; i < gn; i++)
    for (let j = 0; j < gn; j++) {
      const x = x0 + (i + rnd()) * (cell / gn);
      const z = z0 + (j + rnd()) * (cell / gn);
      const r = Math.hypot(x, z);
      if (r > REEF.crest - 60 || r < 150) continue;
      const meadow = noise3(x * 0.035, 3.3, z * 0.035, ctx.seed + 91) * 0.7 + noise3(x * 0.13, 7.7, z * 0.13, ctx.seed + 93) * 0.3;
      if (meadow < 0.5 || rnd() > smooth(0.5, 0.58, meadow)) continue;
      if (ctx.terrain.rock(x, z) > 0.06 || ctx.keepClear(x, z, 1)) continue;
      const y = ctx.terrain.height(x, z);
      if (y > -6 || inside(x, y + 0.15, z, -1)) continue;
      const h = 0.16 + 0.22 * rnd() * smooth(0.5, 0.75, meadow) + 0.08 * rnd();
      const across = 0.5 + 0.25 * rnd();
      q.setFromAxisAngle(Y, rnd() * 6.283);
      const shade = 0.8 + 0.4 * rnd();
      out.push({ kind: grass, matrix: placing(x, y, z, q, across, h, across), x, y, z, size: across, tone: [shade, shade, shade * 0.9], aux: [rnd(), h, 0, x * 0.35 + z * 0.21] });
    }
  return out;
}
