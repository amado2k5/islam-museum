// The Court of Patterns: the landmark of the Rosette Reef, where the record of Islamic geometric pattern lives.
//
// One tradition, kept to: the palace architecture of Nasrid Granada in the fourteenth century. A paved court with a
// star-shaped basin; on its far side a wall with a dado of cut tile, a crest of stepped battlements, carved plaster
// in a net of lozenges above, and a cornice of muqarnas; before it a portico of slender marble columns with ringed
// necks and carved capitals carrying stilted, scalloped arches under pierced plaster. It is a garden court and
// nothing else: no prayer niche, no tower, no dome, no figure, and no writing or imitation of writing anywhere on it.
//
// It has been under the sea a long time, and unevenly: tiles have fallen from the dado, the east end of the
// portico is down with its column lying where it fell, sand has drifted into the corners, and growth has taken
// the ledges and the foot of the walls while the glaze and the marble above are still clean.
//
// Everything is built here by rule, from measurements in metres; the stone is the pack's photographs where the
// pack is present and plain colour where it is not.
import * as THREE from "three/webgpu";
import { abs, attribute, cross, dot, float, max, mix, mx_fractal_noise_float, mx_noise_float, normalWorld, normalize, positionWorld, sin, smoothstep, step, texture, transformNormalToView, vec2, vec3 } from "three/tsl";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Terrain } from "../../data/terrain";
import type { Media, Pair } from "../media";
import { seeded } from "../reef/rocks";
import { reefGrowth, triplanar } from "../surfaces";
import type { F, V2, V3 } from "../tsl";
import { type Pattern, merlons, sebka, tilework } from "./patterns";

// ---------------------------------------------------------------------------------------------------------------
// The measurements (metres; x east, z south, y up from the paving)

const HALF_W = 8.6;
const HALF_D = 6.2;
/** the back wall's face and thickness */
const WALL_Z = 5.3;
const WALL_T = 0.62;
const WALL_H = 4.7;
const DADO = 1.3;
const CREST = 0.17;
const PANEL: readonly [number, number] = [1.85, 3.72];
/** the portico */
const PORTICO_Z = -4.4;
const PORTICO_T = 0.32;
const COLUMNS = [-6.7, -4.2, -1.7, 1.7, 4.2] as const;
const IMPOST_Y = 2.95;
const ARCADE_TOP = 5.95;
const PIERCED: readonly [number, number] = [4.86, 5.36];

// ---------------------------------------------------------------------------------------------------------------
// Surfaces

interface Lay {
  colour: V3;
  height: F;
  normal: V3;
  rough: F;
}
/** A pattern laid on a flat face: `uv` in repeats, the face's normal and its two directions in the world. */
function lay(p: Pattern, uv: V2, n: V3, t: V3, b: V3, strength = 1): Lay {
  const c = texture(p.c, uv);
  const d = texture(p.n, uv);
  const xy = vec2(d.x, d.y).mul(2).sub(1).mul(strength);
  return { colour: c.rgb, height: c.a, normal: normalize(n.add(t.mul(xy.x)).add(b.mul(xy.y))), rough: d.z };
}
const band = (v: F, a: number, b: number, soft = 0.008): F => smoothstep(a - soft, a + soft, v).mul(float(1).sub(smoothstep(b - soft, b + soft, v)));

/** What the sea has done, and only where it would: a film at the foot, growth and sand on what faces up. */
function sea(colour: V3, rough: F, p: V3, up: F, y: F, amount = 1): { colour: V3; rough: F } {
  const patch = smoothstep(0.42, 0.66, mx_noise_float(p.mul(0.42).add(vec3(3.1, 7.7, 1.9))));
  const foot = float(1).sub(smoothstep(0.0, 0.85, y)).mul(mx_noise_float(p.mul(1.3)).mul(0.5).add(0.6)).clamp(0, 1);
  let c: V3 = mix(colour, colour.mul(vec3(0.5, 0.62, 0.46)), foot.mul(0.75 * amount));
  const ledge = smoothstep(0.55, 0.9, up);
  c = mix(c, reefGrowth(c, p, up), ledge.mul(patch).mul(amount).add(foot.mul(0.5 * amount)).clamp(0, 1));
  const drift = ledge.mul(smoothstep(0.38, 0.62, mx_fractal_noise_float(p.mul(0.55), 3, 2, 0.5).mul(0.5).add(0.5)));
  c = mix(c, vec3(0.6, 0.55, 0.44), drift.mul(0.8 * amount));
  return { colour: c, rough: mix(rough, float(0.95), max(foot, drift).mul(amount)) };
}

/** Plaster or stone from a photograph, or a plain colour without the pack. */
function stone(pair: Pair | undefined, p: V3, n: V3, tiles: number, tint: readonly [number, number, number], plain: readonly [number, number, number]): { colour: V3; normal: V3; rough: F } {
  if (!pair) return { colour: vec3(plain[0], plain[1], plain[2]), normal: n, rough: float(0.85) };
  const s = triplanar(pair, p.mul(tiles), n, 0.9);
  return { colour: s.colour.mul(vec3(tint[0], tint[1], tint[2])), normal: s.normal, rough: s.rough };
}

/** what the plaster's photograph (a mid grey) is multiplied by to be the ivory of lime plaster */
const PLASTER: readonly [number, number, number] = [2.5, 2.36, 2.02];

interface Looks {
  plaster?: Pair;
  slabs?: Pair;
  blocks?: Pair;
  tiles: Pattern;
  border: Pattern;
  crest: Pattern;
  net: Pattern;
}

/**
 * A wall of the court. From the paving up: cut tile, the crest of battlements, plain plaster, carved plaster in its
 * panel, plain plaster. `pierce` gives the heights between which the carved plaster is cut right through.
 */
function wallMaterial(k: Looks, y0: number, dado: number, panel: readonly [number, number] | undefined, pierce?: readonly [number, number], inside?: readonly [number, number]): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld as unknown as V3;
  const n = normalWorld as unknown as V3;
  const y = p.y.sub(y0) as unknown as F;
  // a face that stands: across it and up it (and, where only the court's side of a wall is dressed, that side)
  const dressed = inside ? smoothstep(0.3, 0.6, n.x.mul(inside[0]).add(n.z.mul(inside[1]))) : float(1);
  const upright = float(1).sub(smoothstep(0.12, 0.3, abs(n.y))).mul(dressed);
  const t = normalize(cross(vec3(0, 1, 0), n).add(vec3(1e-4, 0, 0)));
  const b = vec3(0, 1, 0);
  const u = dot(p, t);
  const plain = stone(k.plaster, p, n, 0.45, PLASTER, [0.46, 0.43, 0.36]);
  let colour: V3 = plain.colour;
  let normal: V3 = plain.normal;
  let rough: F = plain.rough;
  let cut: F = float(1);
  if (panel) {
    const net = lay(k.net, vec2(u.div(1.5), y.sub(panel[0]).div(1.5)), n, t, b, 1.4);
    // the plaster's own grain over the drawn colour, dark in the deep of the carving where silt has settled
    const carved = net.colour.mul(plain.colour.div(0.44)).mul(smoothstep(0.0, 0.7, net.height).mul(0.45).add(0.6));
    const here = band(y, panel[0], panel[1]).mul(upright);
    colour = mix(colour, carved, here);
    normal = normalize(mix(normal, net.normal, here));
    rough = mix(rough, net.rough, here);
    // the frame of the panel: a plain fillet proud of the wall
    const fillet = band(y, panel[0] - 0.07, panel[0]).add(band(y, panel[1], panel[1] + 0.07)).mul(upright);
    colour = mix(colour, plain.colour.mul(1.08), fillet);
    if (pierce) cut = mix(float(1), net.height, band(y, pierce[0], pierce[1], 0.002).mul(upright).mul(step(0.9, abs(n.z))));
  }
  if (dado > 0) {
    const tile = lay(k.tiles, vec2(u.div(0.62), y.div(0.62)), n, t, b, 1);
    const inDado = band(y, 0.012, dado).mul(upright);
    colour = mix(colour, tile.colour, inDado);
    normal = normalize(mix(normal, tile.normal, inDado));
    rough = mix(rough, tile.rough, inDado);
    const crest = lay(k.crest, vec2(u.div(0.9), y.sub(dado).div(CREST)), n, t, b, 1);
    const inCrest = band(y, dado, dado + CREST, 0.003).mul(upright);
    colour = mix(colour, crest.colour, inCrest);
    normal = normalize(mix(normal, crest.normal, inCrest));
    rough = mix(rough, crest.rough, inCrest);
  }
  // glaze sheds growth; plaster and broken edges hold it
  const glazed = dado > 0 ? band(y, 0.3, dado + CREST) : float(0);
  const aged = sea(colour, rough, p, n.y, y, 1);
  material.colorNode = mix(aged.colour, colour, glazed.mul(0.8));
  material.roughnessNode = mix(aged.rough, rough, glazed.mul(0.8));
  material.normalNode = transformNormalToView(normal);
  material.metalnessNode = float(0);
  if (pierce) {
    material.opacityNode = cut;
    material.alphaTest = 0.3;
    material.side = THREE.DoubleSide;
  }
  return material;
}

/** The paving: stone slabs, a border of cut tile round the basin and round the court, and sand in drifts. */
function pavingMaterial(k: Looks, cx: number, cz: number): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld as unknown as V3;
  const n = normalWorld as unknown as V3;
  const flat = smoothstep(0.7, 0.95, n.y);
  const laid = stone(k.slabs, p, n, 0.42, [0.56, 0.535, 0.49], [0.4, 0.37, 0.33]);
  // the joints of the slabs: courses a little over half a metre deep, the slabs in each of uneven length
  const course = p.z.div(0.62);
  const along = p.x.div(1.24).add(course.floor().mul(0.37));
  const joint = float(1).sub(smoothstep(0.0, 0.012, abs(course.fract().sub(0.5)).sub(0.488).negate())).max(float(1).sub(smoothstep(0.0, 0.006, abs(along.fract().sub(0.5)).sub(0.494).negate())));
  const slabTone = mx_noise_float(vec3(along.floor().mul(7.7), course.floor().mul(3.1), 1.5)).mul(0.1).add(1);
  const slabs = { colour: laid.colour.mul(slabTone).mul(float(1).sub(joint.mul(0.6))), normal: laid.normal, rough: mix(laid.rough, float(0.95), joint) };
  const lx = abs(p.x.sub(cx));
  const lz = abs(p.z.sub(cz));
  const square = max(lx, lz) as unknown as F;
  const frame = max(lx.sub(HALF_W - 1.2), lz.sub(HALF_D - 3.1)) as unknown as F;
  const inBorder = band(square, 2.3, 2.72).add(band(frame, 0, 0.42)).clamp(0, 1).mul(flat);
  const tile = lay(k.border, vec2(p.x.div(0.7), p.z.negate().div(0.7)), vec3(0, 1, 0), vec3(1, 0, 0), vec3(0, 0, -1), 1);
  let colour: V3 = mix(slabs.colour, tile.colour, inBorder);
  let normal: V3 = normalize(mix(slabs.normal, tile.normal, inBorder));
  let rough: F = mix(slabs.rough.mul(0.8), tile.rough, inBorder);
  // sand: deep in the corners and against the walls, in tongues across the open floor
  const corner = smoothstep(0.55, 1.0, max(lx.div(HALF_W), lz.div(HALF_D)));
  const drift = smoothstep(0.47, 0.6, mx_fractal_noise_float(p.mul(0.33), 4, 2, 0.5).mul(0.5).add(0.5).add(corner.mul(0.2))).mul(flat);
  const sand = vec3(0.6, 0.55, 0.44).mul(mx_noise_float(p.mul(9)).mul(0.08).add(0.96));
  colour = mix(colour, sand, drift);
  normal = normalize(mix(normal, n, drift));
  rough = mix(rough, float(0.96), drift);
  const aged = sea(colour, rough, p, n.y, float(2), 0.3);
  material.colorNode = aged.colour;
  material.roughnessNode = aged.rough;
  material.normalNode = transformNormalToView(normal);
  material.metalnessNode = float(0);
  return material;
}

/** White marble of the columns and the basin: nearly clean, veined, greened at the foot and on its ledges. */
function marbleMaterial(y0: number): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld as unknown as V3;
  const n = normalWorld as unknown as V3;
  const y = p.y.sub(y0) as unknown as F;
  const warp = mx_fractal_noise_float(p.mul(1.7), 3, 2, 0.5);
  const vein = float(1).sub(smoothstep(0.0, 0.05, abs(sin(p.x.mul(3.1).add(p.y.mul(7.3)).add(p.z.mul(2.2)).add(warp.mul(5.5))))));
  const cloud = mx_noise_float(p.mul(2.4)).mul(0.06).add(0.97);
  // (the hollows of the carving hold silt and a film of green; the proud parts are rubbed clean)
  const hollow = attribute("cavity", "float") as unknown as F;
  const clean = mix(vec3(0.5, 0.48, 0.43).mul(cloud), vec3(0.3, 0.32, 0.34), vein.mul(0.5));
  const white = mix(clean, vec3(0.2, 0.22, 0.15), hollow.mul(0.8));
  const aged = sea(white, mix(float(0.34), float(0.9), hollow), p, n.y, y, 0.85);
  material.colorNode = aged.colour;
  material.roughnessNode = aged.rough;
  material.metalnessNode = float(0);
  return material;
}

/** Dressed blocks of the platform and the fallen masonry. */
function blockMaterial(k: Looks, y0: number): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld as unknown as V3;
  const n = normalWorld as unknown as V3;
  const s = stone(k.blocks, p, n, 0.5, [1.0, 0.97, 0.9], [0.6, 0.55, 0.46]);
  const aged = sea(s.colour, s.rough, p, n.y, p.y.sub(y0 - 1.0) as unknown as F, 1);
  material.colorNode = aged.colour;
  material.roughnessNode = aged.rough;
  material.normalNode = transformNormalToView(s.normal);
  material.metalnessNode = float(0);
  return material;
}

/** The muqarnas: plaster with what is left of its paint, a different colour held in each cell's hollow. */
function corniceMaterial(k: Looks, y0: number): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld as unknown as V3;
  const n = normalWorld as unknown as V3;
  const s = stone(k.plaster, p, n, 0.6, PLASTER, [0.46, 0.43, 0.36]);
  // each hollow kept some of its paint, blue or red or the ochre that carried the gilding, and silt lies in it;
  // the ribs between are rubbed back to the plaster
  const hollow = attribute("cavity", "float") as unknown as F;
  const which = mx_noise_float(vec3(p.x.mul(3.1), p.y.mul(4.2), 3.3));
  const paint = mix(mix(vec3(0.1, 0.19, 0.42), vec3(0.46, 0.12, 0.07), step(-0.1, which)), vec3(0.55, 0.38, 0.1), step(0.22, which));
  const held = smoothstep(0.25, 0.8, hollow).mul(mx_noise_float(p.mul(2.2)).mul(0.3).add(0.62));
  const depth = float(1).sub(hollow.mul(0.45));
  const aged = sea(mix(s.colour, paint, held).mul(depth), s.rough, p, n.y, p.y.sub(y0) as unknown as F, 0.8);
  material.colorNode = aged.colour;
  material.roughnessNode = aged.rough;
  material.normalNode = transformNormalToView(s.normal);
  material.metalnessNode = float(0);
  return material;
}

// ---------------------------------------------------------------------------------------------------------------
// Shapes

const bare = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
  const out = g.index ? g.toNonIndexed() : g;
  for (const name of Object.keys(out.attributes)) if (name !== "position" && name !== "normal" && name !== "cavity") out.deleteAttribute(name);
  if (!out.getAttribute("cavity")) out.setAttribute("cavity", new THREE.Float32BufferAttribute(new Float32Array(out.getAttribute("position").count), 1));
  return out;
};
const join = (parts: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(parts.map(bare), false)!;
function box(w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry {
  return new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
}

/** A solid turned on an axis whose section may be round, square or anything between, and carved. */
function turned(rings: number, around: number, y: (t: number) => number, r: (t: number) => number, square: (t: number) => number, carve: (a: number, t: number) => number): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const cut: number[] = [];
  let deepest = 1e-6;
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    for (let i = 0; i <= around; i++) {
      const a = (i / around) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const sq = 1 / Math.max(Math.abs(c), Math.abs(s));
      const q = square(t);
      const carved = carve(a, t);
      const rr = r(t) * (1 + (sq - 1) * q) + carved;
      pos.push(c * rr, y(t), s * rr);
      cut.push(carved);
      deepest = Math.max(deepest, Math.abs(carved));
    }
  }
  const row = around + 1;
  for (let j = 0; j < rings; j++)
    for (let i = 0; i < around; i++) {
      const a = j * row + i;
      idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  // how far each point is cut below the plain surface, 0 to 1: the hollows of the carving
  g.setAttribute("cavity", new THREE.Float32BufferAttribute(cut.map((v) => Math.max(0, Math.min(1, (-v / deepest) * 1.6))), 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const ramp = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ease = (t: number): number => t * t * (3 - 2 * t);

/**
 * A Nasrid column, 2.95 m to the top of its impost: a square plinth, a low base, a slender shaft, the rings at its
 * neck, a capital that is a cylinder of upright leaves below and a carved cube above, and the impost block.
 */
function column(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [box(0.36, 0.09, 0.36, 0, 0, 0)];
  // base and shaft and rings, one turning
  parts.push(
    turned(150, 40, (t) => 0.09 + t * 2.03, (t) => {
      const yy = t * 2.03;
      if (yy < 0.16) return 0.155 - 0.05 * ease(ramp(yy, 0.02, 0.16)) + 0.018 * Math.sin(ramp(yy, 0, 0.16) * Math.PI * 3);
      let rr = lerp(0.094, 0.084, ramp(yy, 0.16, 1.8));
      // the rings of the neck: four, close together, each a small round moulding
      for (const at of [1.78, 1.84, 1.9, 1.96]) rr += 0.013 * Math.exp(-(((yy - at) / 0.013) ** 2));
      return rr;
    }, () => 0, () => 0),
  );
  // the capital: leaves below, a carved cube above, a moulded edge at the top
  parts.push(
    turned(200, 96, (t) => 2.12 + t * 0.58, (t) => {
      if (t < 0.4) return lerp(0.09, 0.118, ease(t / 0.4));
      return lerp(0.118, 0.19, Math.pow(ramp(t, 0.4, 0.92), 0.75)) + (t > 0.92 ? 0.012 : 0);
    }, (t) => ease(ramp(t, 0.36, 0.62)), (a, t) => {
      if (t < 0.4) {
        // a ring of upright leaves, each folded along its middle and curling out at its tip
        const leaf = Math.abs(Math.sin(a * 6));
        return (0.022 * Math.pow(leaf, 0.6) - 0.008) * Math.sin(Math.PI * Math.min(1, t / 0.4)) + 0.02 * Math.pow(leaf, 3) * ramp(t, 0.28, 0.4);
      }
      if (t > 0.92) return 0;
      // scrolls and split leaves in low relief on each face of the cube
      const v = ramp(t, 0.4, 0.92);
      const f = Math.sin(a * 4 + 3.2 * Math.sin(v * Math.PI * 2.5)) * Math.sin(v * Math.PI * 3.5 + Math.cos(a * 8));
      return 0.015 * Math.tanh(f * 3.2) * Math.pow(Math.sin(v * Math.PI), 0.5);
    }),
  );
  parts.push(box(0.4, 0.04, 0.4, 0, 2.7, 0), box(0.35, 0.17, 0.35, 0, 2.74, 0), box(0.39, 0.04, 0.39, 0, 2.91, 0));
  return join(parts);
}

/** The outline of one arch's opening from its left springing to its right: stilted, round, its edge cut into lobes. */
function archLine(x0: number, x1: number, spring: number, stilt: number, lobes: number): [number, number][] {
  const r = (x1 - x0) / 2;
  const cx = (x0 + x1) / 2;
  const out: [number, number][] = [[x0, spring]];
  const n = lobes * 10;
  for (let i = 0; i <= n; i++) {
    const phi = Math.PI * (1 - i / n);
    const rr = r * (0.93 + 0.07 * Math.abs(Math.sin((phi * lobes) / 1)));
    out.push([cx + Math.cos(phi) * rr, spring + stilt + Math.sin(phi) * rr]);
  }
  out.push([x1, spring]);
  return out;
}

/** A wall cut from its outline in elevation and given its thickness. The outline is in x and y; the wall faces north at z. */
function slab(outline: [number, number][], z: number, thick: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, z);
  return g;
}

/** A broken edge of masonry from one point to another: it goes by courses, a stone along and a stone up or down. */
function stair(x0: number, y0: number, x1: number, y1: number, seed: number): [number, number][] {
  const rnd = seeded(seed);
  const out: [number, number][] = [];
  // courses of about fourteen centimetres; the break wanders, here taking three courses at once, there running level
  const n = Math.max(4, Math.round(Math.abs(y1 - y0) / 0.14));
  const runs: number[] = [];
  const rises: number[] = [];
  let runSum = 0;
  let riseSum = 0;
  for (let i = 0; i < n; i++) {
    const run = rnd() < 0.3 ? 0.15 + 0.3 * rnd() : 0.6 + 2.4 * rnd() * rnd();
    const rise = rnd() < 0.22 ? -0.4 * rnd() : 0.3 + 2.2 * rnd() * rnd();
    runs.push(run);
    rises.push(rise);
    runSum += run;
    riseSum += rise;
  }
  let x = x0;
  let y = y0;
  for (let i = 0; i < n; i++) {
    x += ((x1 - x0) * runs[i]!) / runSum;
    out.push([x, y]);
    y += ((y1 - y0) * rises[i]!) / riseSum;
    out.push([x, y]);
  }
  out[out.length - 1] = [x1, y1];
  return out;
}

/** The top of a wall that has lost its upper courses: from x0 to x1 it runs near one level, a stone higher here, a gap there. */
function ragged(x0: number, x1: number, level: number, seed: number): [number, number][] {
  const rnd = seeded(seed);
  const out: [number, number][] = [[x0, level]];
  const dir = Math.sign(x1 - x0);
  let x = x0;
  let y = level;
  while ((x1 - x) * dir > 0.9) {
    x += dir * (0.5 + 2.2 * rnd() * rnd());
    out.push([x, y]);
    const r = rnd();
    y = r < 0.1 ? level - 0.42 - 0.4 * rnd() : level + Math.round((rnd() - 0.5) * 2.4) * 0.14;
    out.push([x, y]);
  }
  out.push([x1, y]);
  return out;
}

/**
 * A cornice of muqarnas along x from 0 to `length`, hanging from y = 0 down... built upward: `tiers` rows of small
 * niches, each row standing farther out than the one below and half a niche aside, so that every niche springs
 * from between two beneath it. It faces north (toward -z) from the wall face at z = 0.
 */
function muqarnas(length: number, tiers: number, cell: number, rise: number, out: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const hollow: number[] = [];
  const NU = 14;
  const NV = 10;
  for (let t = 0; t < tiers; t++) {
    const shift = t % 2 === 0 ? 0 : 0.5;
    const count = Math.ceil(length / cell) + 1;
    for (let i = -1; i < count; i++) {
      const x0 = (i + shift) * cell;
      const base = pos.length / 3;
      for (let b = 0; b <= NV; b++)
        for (let a = 0; a <= NU; a++) {
          const u = a / NU;
          const s = b / NV;
          const x = Math.max(0, Math.min(length, x0 + u * cell));
          // A niche: hollow in its middle at the foot, its hood curving forward to the front of its row at a pointed
          // crown; its two edges are the ribs it shares with its neighbours, and they stand at the front all the way up.
          const across = Math.pow(Math.max(0, 1 - Math.abs(2 * u - 1) ** 1.5), 0.6);
          const recess = across * Math.pow(Math.max(0, 1 - Math.pow(s * (1 + 0.25 * (1 - across)), 1.7)), 0.6);
          pos.push(x, t * rise + s * rise, -(t * out + out * (1 - 0.9 * recess)));
          hollow.push(recess);
        }
      for (let b = 0; b < NV; b++)
        for (let a = 0; a < NU; a++) {
          const k = base + b * (NU + 1) + a;
          // (wound to face out from the wall, toward -z)
          idx.push(k, k + NU + 1, k + 1, k + 1, k + NU + 1, k + NU + 2);
        }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("cavity", new THREE.Float32BufferAttribute(hollow, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the plain moulding that the rows carry, and the foot they spring from
  return join([g, box(length, 0.12, tiers * out + 0.07, length / 2, tiers * rise, -(tiers * out + 0.07) / 2), box(length, 0.05, 0.05, length / 2, -0.05, -0.025)]);
}

/** An eight-pointed star in plan (two squares crossed), for the basin. */
function starPlan(radius: number): THREE.Vector2[] {
  const inner = radius * (Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8));
  const out: THREE.Vector2[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const r = i % 2 === 0 ? radius : inner;
    out.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------

export interface CourtSolid {
  x: number;
  y: number;
  z: number;
  r: number;
}

export class Court {
  readonly group = new THREE.Group();
  /** the height of the paving in the world */
  readonly floor: number;
  triangles = 0;

  private constructor(readonly x: number, readonly z: number, floor: number) {
    this.floor = floor;
    this.group.name = "court";
    this.group.position.set(x, floor, z);
    // built facing north; turned half round so that its carved faces look south, into the sun and toward the reef crest
    this.group.rotation.y = Math.PI;
  }

  static async create(terrain: Terrain, media: Media | undefined, at: { x: number; z: number }, seed: number, textureSize = 2048): Promise<Court> {
    let high = -1e9;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) high = Math.max(high, terrain.height(at.x + (i / 4) * (HALF_W + 1), at.z + (j / 4) * (HALF_D + 1)));
    const court = new Court(at.x, at.z, high + 0.35);
    const y0 = court.floor;
    await media?.loadPairs(["white_plaster_02", "marble_01", "sandstone_blocks_05"]);
    const looks: Looks = {
      plaster: media?.pair("white_plaster_02"),
      slabs: media?.pair("marble_01"),
      blocks: media?.pair("sandstone_blocks_05"),
      tiles: tilework(textureSize, 4, (67.5 * Math.PI) / 180, seed + 1, 0.05),
      border: tilework(textureSize / 2, 4, (58 * Math.PI) / 180, seed + 2, 0.08),
      crest: merlons(textureSize / 4, 8, seed + 3),
      net: sebka(textureSize, 6, 6, seed + 4),
    };
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, name: string): THREE.Mesh => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      court.group.add(mesh);
      court.triangles += (geometry.index ? geometry.index.count : geometry.getAttribute("position").count) / 3;
      return mesh;
    };
    const rnd = seeded(seed + 77);
    const blocks = blockMaterial(looks, y0);
    const marble = marbleMaterial(y0);

    // ---- the platform, its steps toward the north, and the paving
    const platform: THREE.BufferGeometry[] = [box(HALF_W * 2 + 1.0, 3.0, HALF_D * 2 + 1.0, 0, -3.06, 0)];
    for (let s = 0; s < 4; s++) platform.push(box(7 + s * 0.9, 0.2, 0.42, 0, -0.26 - s * 0.2, -HALF_D - 0.71 - s * 0.42));
    add(join(platform), blocks, "platform");
    add(box(HALF_W * 2 + 1.0, 0.06, HALF_D * 2 + 1.0, 0, -0.06, 0), pavingMaterial(looks, at.x, at.z), "paving");

    // ---- the basin: a star of two crossed squares, a low kerb, a bowl on a stem in the middle
    const kerb = new THREE.Shape(starPlan(1.62));
    kerb.holes.push(new THREE.Path(starPlan(1.42).reverse()));
    const kerbG = new THREE.ExtrudeGeometry(kerb, { depth: 0.3, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 1 }).rotateX(-Math.PI / 2);
    const bowl = turned(90, 64, (t) => t * 0.86, (t) => {
      const yy = t * 0.86;
      if (yy < 0.08) return 0.26 - 0.06 * ease(yy / 0.08);
      if (yy < 0.56) return 0.085 + 0.03 * Math.sin(ramp(yy, 0.08, 0.56) * Math.PI) + 0.02 * Math.exp(-(((yy - 0.3) / 0.03) ** 2));
      return lerp(0.1, 0.62, Math.pow(ramp(yy, 0.56, 0.84), 0.55)) - (yy > 0.84 ? (yy - 0.84) * 8 * 0.05 : 0);
    }, () => 0, (a, t) => (t > 0.66 ? 0.012 * Math.sin(a * 12) * ramp(t, 0.66, 0.9) : 0));
    const dish = turned(12, 64, (t) => 0.86 - 0.11 * Math.sin(t * Math.PI * 0.5), (t) => 0.6 * (1 - t) + 0.001, () => 0, () => 0);
    add(join([kerbG, bowl, dish]), marble, "basin");

    // ---- the far wall: its doorway in the middle, its west end broken down
    const door = archLine(-0.9, 0.9, 2.05, 0.42, 9).reverse();
    const wall: [number, number][] = [[HALF_W, -0.1], [0.9, -0.1], ...door, [-0.9, -0.1], [-HALF_W, -0.1], ...ragged(-HALF_W, -6.4, 2.1, seed + 4), ...stair(-6.4, 2.1, -5.1, WALL_H, seed + 5), [HALF_W, WALL_H]];
    // (the court is turned half round in the world, so its inner faces look toward +z there)
    add(slab(wall, WALL_Z, WALL_T), wallMaterial(looks, y0, DADO, PANEL, undefined, [0, 1]), "far-wall");
    const cornice = corniceMaterial(looks, y0);
    add(muqarnas(HALF_W + 5.0, 4, 0.36, 0.22, 0.17).translate(-5.0, WALL_H - 0.88, WALL_Z), cornice, "far-cornice");

    // ---- the low side walls, tile to the crest and broken above it
    for (const side of [-1, 1]) {
      const north = -HALF_D + 1.4;
      const outline: [number, number][] = [[north, -0.1], [WALL_Z, -0.1], ...ragged(WALL_Z, north, side < 0 ? 1.75 : 2.3, seed + 9 + side)];
      const g = slab(outline, 0, 0.5).rotateY(-Math.PI / 2).translate(side > 0 ? HALF_W + 0.5 : -HALF_W, 0, 0);
      add(g, wallMaterial(looks, y0, DADO, undefined, undefined, [side, 0]), side < 0 ? "west-wall" : "east-wall");
    }

    // ---- the portico: columns, and over them the arcade under its pierced plaster. The east bay is down.
    const col = column();
    const standing = COLUMNS.map((cx) => col.clone().translate(cx, 0, PORTICO_Z));
    // the fallen one: lying where the east bay stood, its foot toward the platform's edge
    const fallen = col.clone().rotateZ(-Math.PI / 2 + 0.05).rotateY(0.5).translate(5.4, 0.12, PORTICO_Z + 1.5);
    add(join([...standing, fallen]), marble, "columns");
    const west = COLUMNS[0] - 0.2;
    const east = COLUMNS[COLUMNS.length - 1]! + 0.2;
    const arcade: [number, number][] = [[west, IMPOST_Y]];
    for (let i = 0; i < COLUMNS.length - 1; i++) {
      const centre = i === 2;
      arcade.push(...archLine(COLUMNS[i]! + 0.19, COLUMNS[i + 1]! - 0.19, IMPOST_Y, centre ? 0.35 : 0.55, centre ? 13 : 9));
    }
    // east of the last column the springing of the fallen arch still juts out; above it the wall is broken back
    arcade.push([east, IMPOST_Y], [east + 0.45, IMPOST_Y + 0.3], ...stair(east + 0.45, IMPOST_Y + 0.3, east - 0.7, ARCADE_TOP, seed + 21), [west, ARCADE_TOP]);
    add(slab(arcade, PORTICO_Z - PORTICO_T / 2, PORTICO_T), wallMaterial(looks, y0, 0, [3.05, PIERCED[1]], PIERCED), "arcade");
    add(muqarnas(east - 0.7 - west, 3, 0.32, 0.18, 0.14).translate(west, ARCADE_TOP - 0.54, PORTICO_Z - PORTICO_T / 2), cornice, "arcade-cornice");

    // ---- what fell: blocks of the east bay on the paving and over the platform's edge
    const rubble: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 38; i++) {
      const w = 0.22 + 0.5 * rnd();
      const g = new THREE.BoxGeometry(w, 0.16 + 0.26 * rnd(), 0.2 + 0.3 * rnd());
      g.rotateX((rnd() - 0.5) * 0.7).rotateY(rnd() * 6.28).rotateZ((rnd() - 0.5) * 0.5);
      const far = rnd();
      const x = 5.2 + (rnd() - 0.3) * 4.4;
      const z = PORTICO_Z + (rnd() - 0.6) * 4.2 * (0.4 + far);
      const outside = Math.abs(z) > HALF_D + 0.5 || x > HALF_W + 0.5;
      g.translate(x, outside ? terrain.height(at.x - x, at.z - z) - y0 + 0.08 : 0.08 + 0.2 * rnd() * (1 - far), z);
      rubble.push(g);
    }
    add(join(rubble), blocks, "rubble");
    return court;
  }

  /** Where a diver cannot pass: balls that hold the standing masonry, in the world. */
  solids(): CourtSolid[] {
    const out: CourtSolid[] = [];
    const y = this.floor;
    for (const cx of COLUMNS) for (let h = 0.2; h < 3; h += 0.5) out.push({ x: this.x - cx, y: y + h, z: this.z - PORTICO_Z, r: 0.26 });
    for (let x = -HALF_W; x <= HALF_W; x += 0.6) {
      if (Math.abs(x) < 1.0) continue;
      for (let h = 0.3; h < WALL_H; h += 0.6) out.push({ x: this.x - x, y: y + h, z: this.z - WALL_Z - WALL_T / 2, r: 0.5 });
    }
    return out;
  }

  /**
   * Where the reef has a footing on the court: the tops of its walls, the fallen blocks, the foot of the platform.
   * Points in the world with the way each faces, for whoever sets corals (the glaze, the marble and the paving are
   * left clean: nothing settles on them so readily).
   */
  footings(seed: number): { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number }[] {
    const rnd = seeded(seed + 311);
    const out: { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number }[] = [];
    const put = (lx: number, ly: number, lz: number, cover: number, ny = 1, nx = 0, nz = 0): void => {
      out.push({ x: this.x - lx, y: this.floor + ly, z: this.z - lz, nx: -nx, ny, nz: -nz, cover });
    };
    for (let i = 0; i < 46; i++) put(-5 + rnd() * (HALF_W + 5), WALL_H + 0.12, WALL_Z - 0.5 + rnd() * (WALL_T + 0.5), 0.75);
    for (let i = 0; i < 30; i++) put(COLUMNS[0] + rnd() * (COLUMNS[4] - COLUMNS[0]), ARCADE_TOP + 0.12, PORTICO_Z - 0.4 + rnd() * 0.6, 0.7);
    for (const side of [-1, 1]) for (let i = 0; i < 14; i++) put(side > 0 ? HALF_W + 0.25 : -HALF_W - 0.25, (side < 0 ? 1.75 : 2.3) + 0.1, -HALF_D + 1.6 + rnd() * (HALF_D + WALL_Z - 1.8), 0.6);
    for (let i = 0; i < 18; i++) put(5.2 + (rnd() - 0.3) * 4, 0.3 + 0.2 * rnd(), PORTICO_Z + (rnd() - 0.6) * 3, 0.7);
    // round the foot of the platform, thickest behind the far wall and at the corners
    for (let i = 0; i < 150; i++) {
      const a = rnd() * 6.283;
      const far = 0.4 + 1.6 * rnd();
      const lx = Math.max(-1, Math.min(1, Math.cos(a) * 1.5)) * (HALF_W + 0.5 + far);
      const lz = Math.max(-1, Math.min(1, Math.sin(a) * 1.5)) * (HALF_D + 0.5 + far);
      // (the steps and the way in from the reef side are kept open)
      if (lz < -HALF_D && Math.abs(lx) < 5.5) continue;
      out.push({ x: this.x - lx, y: 1e9, z: this.z - lz, nx: 0, ny: 1, nz: 0, cover: 0.85 });
    }
    return out;
  }

  info(): Record<string, unknown> {
    return { at: [this.x, Number(this.floor.toFixed(2)), this.z], triangles: Math.round(this.triangles) };
  }
}
