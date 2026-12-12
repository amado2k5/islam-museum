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
import { abs, attribute, cameraPosition, cameraViewMatrix, cross, dot, float, fract, length, max, min, mix, mx_fractal_noise_float, mx_noise_float, mx_noise_vec3, mx_worley_noise_float, normalize, normalWorld, positionWorld, sin, smoothstep, step, texture, vec2, vec3 } from "three/tsl";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import { bumped } from "../floor";
import { type Medium, seaAround, wet } from "../optics";
import type { Media, Pair } from "../media";
import { fbm3 } from "../reef/forms";
import { builtRockMaterial, seeded } from "../reef/rocks";
import { reefGrowth, triplanar } from "../surfaces";
import type { F, V2, V3 } from "../tsl";
import { Astrolabe, brass } from "./astrolabe";
import { goldMaterial } from "./hoard";
import { GLAZE, type Pattern, REPEAT_CODE, diaper, merlons, piercedWork, tilework } from "./patterns";
import { CAPITAL, type Carving, WIDE, capitalCarving, capitalProfile, capitalSquare, carvingPlace } from "./capital";
import { muqarnasRun, reach } from "./muqarnas";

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
// The arcade is set out by Owen Jones's elevation of the side arcade of the Court of the Lions ("The Alhambra Court
// in the Crystal Palace", London, 1854, p. 72), measured in heights of a column to the top of its capital: a side
// bay 0.63 from column to column, of which the arch's opening is 0.40 and the pier 0.24; the middle bay 1.3; the
// arches springing 0.21 above the capitals; the whole 2.14 tall. The column here is 2.61 m.
export const COLUMNS = [-6.65, -5.0, -3.35, -1.7, 1.7, 3.35, 5.0] as const;
/** How wide a pier is where the arches spring from it, and the height at which they spring. */
const PIER = 0.62;
const SPRING = 3.16;
const ARCADE_TOP = 5.6;
/** The arcade's measures, for what checks them against the document. */
export const ARCADE = { pier: PIER, spring: SPRING, top: ARCADE_TOP } as const;
/** The plain band over the pierced work, under the cornice: its foot and its top. */
const FRIEZE: readonly [number, number] = [4.86, 5.02];
/** The shape of an arch of the arcade, as shares of its opening: how far it stands upright before it turns, and how far to either side of its middle its two centres lie. */
export const ARCH = { side: { stilt: 0.26, apart: 0.06 }, middle: { stilt: 0.036, apart: 0.05 } } as const;
/** where the astrolabe stands (x, z) and the way its face looks (x, z) */
const ASTROLABE: readonly [number, number, number, number] = [5.0, 1.6, -0.6, -0.8];

// ---------------------------------------------------------------------------------------------------------------
// Surfaces

/**
 * A normal worked out in the world, handed to the material as it wants it: in the eye's frame. (Not
 * transformNormalToView: that takes a normal in the mesh's own frame, and the court is turned half round in the
 * world, so its walls would be lit as though they faced the other way. They were, until this was found.)
 */
export const seen = (n: V3): V3 => (cameraViewMatrix as unknown as { transformDirection(v: V3): V3 }).transformDirection(n);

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

/** The sand the sea has laid on the court: in the range of the seabed's own, which is what the eye is set by. */
const SAND = vec3(0.27, 0.245, 0.2);

/** What the sea has done, and only where it would: a film at the foot, growth and sand on what faces up. */
/** A place in the world turned off the world's axes, so that a noise read there shows none of its lattice along a wall. */
const askew = (p: V3): V3 =>
  vec3(p.x.mul(0.82).add(p.y.mul(0.41)).add(p.z.mul(0.39)), p.y.mul(0.83).sub(p.x.mul(0.47)).add(p.z.mul(0.3)), p.z.mul(0.86).sub(p.x.mul(0.32)).sub(p.y.mul(0.39))) as unknown as V3;

function sea(colour: V3, rough: F, p: V3, up: F, y: F, amount = 1, grown: F | number = 0, footed: F | number = 1): { colour: V3; rough: F } {
  const patch = smoothstep(0.42, 0.66, mx_noise_float(p.mul(0.42).add(vec3(3.1, 7.7, 1.9))));
  // (`footed`: whether the level `y` is measured from is a floor the face stands on; the back of a wall has none there)
  const foot = float(1).sub(smoothstep(0.0, 0.85, y)).mul(mx_noise_float(p.mul(1.3)).mul(0.5).add(0.6)).clamp(0, 1).mul(footed);
  let c: V3 = mix(colour, colour.mul(vec3(0.5, 0.62, 0.46)), foot.mul(0.75 * amount));
  const ledge = smoothstep(0.55, 0.9, up);
  c = mix(c, reefGrowth(c, p, up), ledge.mul(patch).mul(amount).add(foot.mul(0.5 * amount)).clamp(0, 1));
  const drift = ledge.mul(smoothstep(0.38, 0.62, mx_fractal_noise_float(p.mul(0.55), 3, 2, 0.5).mul(0.5).add(0.5)));
  c = mix(c, SAND, drift.mul(0.8 * amount));
  const sunk = mix(rough, float(0.95), max(foot, drift).mul(amount)) as unknown as F;
  if (grown === 0) return { colour: c, rough: sunk };
  // What takes hold of a face that stands (review of 8 December 2026, D08: "little silt or growth"): a film of
  // algae that lies thicker in runs down the wall, and coralline crust in ragged islands. `grown` is how much of
  // it a surface holds: the bare render of a wall's back holds all of it, dressed plaster a third.
  const stands = float(1).sub(smoothstep(0.35, 0.75, abs(up)));
  const q = askew(p);
  const run = mx_noise_float(vec3(p.x.mul(8), p.y.mul(0.6), p.z.mul(8))).mul(0.5).add(0.5);
  const spread = mx_fractal_noise_float(q.mul(0.7).add(vec3(1.9, 6.4, 3.3)), 4, 2, 0.55).mul(0.5).add(0.5);
  const film = smoothstep(0.32, 0.6, spread.add(run.sub(0.5).mul(0.32))).mul(stands).mul(grown);
  // (and the whole of such a face is dulled a little: nothing under the sea for centuries is the colour it was made)
  c = c.mul(mix(vec3(1, 1, 1), vec3(0.8, 0.84, 0.76), stands.mul(grown))) as unknown as V3;
  c = mix(c, c.mul(mix(vec3(0.5, 0.56, 0.3), vec3(0.36, 0.44, 0.3), run)), film.mul(0.82));
  const isle = mx_fractal_noise_float(q.mul(1.7).add(vec3(5.9, 0.4, 8.1)), 4, 2.1, 0.6).add(mx_noise_float(q.mul(31)).mul(0.06));
  const crust = smoothstep(0.36, 0.52, isle).mul(stands).mul(grown);
  c = mix(c, mix(vec3(0.22, 0.14, 0.155), vec3(0.3, 0.21, 0.22), mx_noise_float(q.mul(29)).mul(0.5).add(0.5)), crust.mul(0.7));
  return { colour: c, rough: mix(sunk, float(0.95), max(film, crust)) as unknown as F };
}

/** Plaster or stone from a photograph, or a plain colour without the pack. */
function stone(pair: Pair | undefined, p: V3, n: V3, tiles: number, tint: readonly [number, number, number], plain: readonly [number, number, number]): { colour: V3; normal: V3; rough: F } {
  if (!pair) return { colour: vec3(plain[0], plain[1], plain[2]), normal: n, rough: float(0.85) };
  const s = triplanar(pair, p.mul(tiles), n, 0.9);
  return { colour: s.colour.mul(vec3(tint[0], tint[1], tint[2])), normal: s.normal, rough: s.rough };
}

/** How many stars of the dado's pattern lie across one repeat of its picture (the repeat is 0.62 m on the wall). */
const TILE_PERIODS = 4;
/** How many merlons stand in one repeat of the crest's picture (the repeat is 0.9 m on the wall). */
const MERLONS = 8;
/**
 * How the dado's pieces are lost: between `from` and `to` of a broad noise a piece's chance of being gone rises from
 * none to all; the foot of the wall and the band under its crest lose more, and anywhere on the wall a piece in
 * thirty is gone by itself.
 */
export const LOSS = { from: 0.22, to: 0.72, foot: 0.22, crest: 0.18, anywhere: 0.035 } as const;

/** what the plaster's photograph (a mid grey) is multiplied by to be the ivory of lime plaster */
const PLASTER: readonly [number, number, number] = [2.5, 2.36, 2.02];

interface Looks {
  /** the water, for what a glaze gives back of it */
  medium?: Medium;
  plaster?: Pair;
  blocks?: Pair;
  tiles: Pattern;
  border: Pattern;
  crest: Pattern;
  net: Pattern;
  pierced: Pattern;
}

/**
 * What a glaze gives back of its surroundings (review of 8 December 2026, D12: "glazed tile does not shine as
 * itself"). A glaze is glass: it mirrors what is about it, faintly seen square on and strongly seen along the wall,
 * and that mirror is what the eye knows it by. Under water the glass and the water are nearly alike to light, so
 * far less comes back than in air (the true share seen square on is under half of one in a hundred; it is set at two
 * here, which is a liberty, taken so that the glaze can be told from the plaster in a picture). `gloss` is where the
 * glaze is and how whole.
 */
function sheen(m: Medium, normal: V3, gloss: F): V3 {
  const p = positionWorld as unknown as V3;
  const view = normalize(p.sub(cameraPosition as unknown as V3));
  const square = max(dot(normal, view.negate()), 0);
  const least = mix(float(0.045), float(0.02), wet(m));
  const share = least.add(float(1).sub(least).mul(float(1).sub(square).pow(5)));
  const back = view.sub(normal.mul(dot(view, normal).mul(2)));
  return seaAround(m, back as unknown as V3, max(p.y.negate(), 0) as unknown as F).mul(share).mul(gloss) as unknown as V3;
}

/**
 * A wall of the court. From the paving up: cut tile, the crest of battlements, plain plaster, carved plaster in its
 * panel, plain plaster. `pierce` gives the heights between which the carved plaster is cut right through.
 */
function wallMaterial(k: Looks, y0: number, dado: number, panel: readonly [number, number] | undefined, pierce?: readonly [number, number], inside?: readonly [number, number], carving: Pattern = k.net): THREE.MeshStandardNodeMaterial {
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
  let lost: F = float(0);
  if (panel) {
    const net = lay(carving, vec2(u.div(1.5), y.sub(panel[0]).div(1.5)), n, t, b, 1.4);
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
    // ---- Five centuries under the sea (review of 8 December 2026, D08: "perfect tiles"). Cut tile falls piece by
    // piece and in patches, and a gap ends along the pieces' own edges: the pattern's picture says which piece
    // each point belongs to, and each piece is whole or gone. More are gone toward the foot, where sand scours,
    // and under the crest, where the wall above came down.
    const tiled = max(inDado, inCrest) as unknown as F;
    // (which way the wall faces, as a whole number: it goes into a lot that must not waver across the face)
    const face = n.x.mul(2).add(0.5).floor().mul(7).add(n.z.mul(2).add(0.5).floor().mul(3));
    const lot = (piece: F, rx: F, ry: F): F => fract(sin(piece.mul(12.9898).add(rx.mul(78.233)).add(ry.mul(37.719)).add(face.mul(17.7))).mul(43758.5453)) as unknown as F;
    // (far off a piece is smaller than a pixel, and the wall shows the share that is gone and not which)
    const farOff = smoothstep(10, 22, p.sub(cameraPosition).length());
    // (`rise`: the same question asked a little way up the wall, metres)
    const gone = (rise: number): F => {
      const yy = y.add(rise) as unknown as F;
      const patch = mx_fractal_noise_float(vec3(u.mul(0.85), yy.mul(0.85), face), 3, 2, 0.5);
      const low = float(1).sub(smoothstep(0.0, 0.5, yy));
      const high = smoothstep(dado - 0.25, dado + CREST, yy);
      const chance = smoothstep(LOSS.from, LOSS.to, patch.add(low.mul(LOSS.foot)).add(high.mul(LOSS.crest))).mul(0.98).max(LOSS.anywhere);
      // in the dado, the piece of cut tile the point falls in, in whichever repeat of the pattern; in the crest, the merlon
      const at = vec2(u.div(0.62), yy.div(0.62));
      const read = texture(k.tiles.id!, at);
      const piece = read.r.mul(255) as unknown as F;
      // (a piece that lies across the picture's edge is counted in one repeat: the picture says which)
      const code = read.g.mul(255 / REPEAT_CODE).add(0.5).floor();
      const along = code.div(3).floor();
      const inWall = lot(piece, at.x.floor().add(along).sub(1) as unknown as F, at.y.floor().add(code.sub(along.mul(3))).sub(1) as unknown as F);
      const onCrest = lot(u.div(0.9).mul(MERLONS).floor() as unknown as F, float(3), float(7));
      const drawn = mix(inWall, onCrest, step(dado, yy));
      return mix(step(drawn, chance), chance, farOff) as unknown as F;
    };
    lost = gone(0).mul(tiled) as unknown as F;
    // the bed the pieces were set in: lime mortar, pocked, a finger's breadth back from the face (the piece above a
    // gap throws its shadow into it)
    // (it keeps the print of the pieces that were pressed into it, and algae has taken to it as it cannot to glaze)
    const print = tile.height.mul(0.34).add(0.78);
    const greened = smoothstep(-0.2, 0.5, mx_fractal_noise_float(askew(p).mul(2.1).add(vec3(8.2, 1.4, 3.9)), 3, 2, 0.5));
    let bed: V3 = vec3(0.36, 0.32, 0.26).mul(mx_noise_float(p.mul(23)).mul(0.16).add(0.86)).mul(mx_fractal_noise_float(askew(p).mul(3.1), 3, 2, 0.5).mul(0.22).add(0.88)).mul(print) as unknown as V3;
    bed = mix(bed, bed.mul(vec3(0.5, 0.62, 0.38)), greened.mul(0.6));
    const lip = lost.mul(float(1).sub(gone(0.012)));
    colour = mix(colour, bed.mul(float(1).sub(lip.mul(0.55))), lost);
    normal = normalize(mix(normal, normalize(mix(bumped(n, p, mx_noise_float(p.mul(60)).mul(0.0012) as unknown as F), tile.normal, 0.35)), lost));
    rough = mix(rough, float(0.93), lost);
    // a veil of silt on the glaze that is left: thick at the foot, and in broad stains higher up
    const whole = tiled.mul(float(1).sub(lost));
    const stain = smoothstep(0.1, 0.55, mx_fractal_noise_float(askew(p).mul(1.2).add(vec3(2.2, 9.4, 4.1)), 3, 2, 0.5));
    const veil = float(1).sub(smoothstep(0.0, 0.6, y)).mul(0.6).add(stain.mul(0.34)).clamp(0, 1).mul(whole);
    colour = mix(colour, SAND.mul(0.92), veil.mul(0.5));
    rough = mix(rough, float(0.86), veil.mul(0.75));
    // and coralline crust on it in ragged islands, more of it low down
    const q = askew(p);
    const isle = mx_fractal_noise_float(q.mul(2.3).add(vec3(5.9, 0.4, 8.1)), 4, 2.1, 0.6).add(mx_noise_float(q.mul(33)).mul(0.07));
    const crusted = smoothstep(0.4, 0.52, isle.add(float(1).sub(smoothstep(0.0, 0.8, y)).mul(0.12))).mul(whole);
    colour = mix(colour, mix(vec3(0.22, 0.14, 0.155), vec3(0.3, 0.21, 0.22), mx_noise_float(p.mul(31)).mul(0.5).add(0.5)), crusted.mul(0.62));
    rough = mix(rough, float(0.9), crusted);
  }
  // glaze sheds growth; plaster, broken edges and the bed of a fallen piece hold it
  // (and only the court's own faces are tiled: the back of a wall was counted as glazed too, and shed all growth)
  const glazed = dado > 0 ? band(y, 0.3, dado + CREST).mul(float(1).sub(lost)).mul(dressed) : float(0);
  const aged = sea(colour, rough, p, n.y, y, 1, mix(float(1), float(0.3), dressed) as unknown as F, inside ? (dressed as unknown as F) : 1);
  material.colorNode = mix(aged.colour, colour, glazed.mul(0.8));
  const roughness = mix(aged.rough, rough, glazed.mul(0.8));
  material.roughnessNode = roughness;
  material.normalNode = seen(normal);
  material.metalnessNode = float(0);
  // (the glaze mirrors the water and the sky; a lost tile, its mortar and the plaster do not)
  if (dado > 0 && k.medium) material.emissiveNode = sheen(k.medium, normal, glazed.mul(upright).mul(float(1).sub(smoothstep(0.25, 0.6, roughness))) as unknown as F);
  if (pierce) {
    material.opacityNode = cut;
    material.alphaTest = 0.3;
    material.side = THREE.DoubleSide;
  }
  return material;
}

/**
 * The paving: fired tiles laid on the diagonal with their corners cut away for small glazed ones, a border of cut
 * tile round the basin and round the court, and sand in drifts.
 */
function pavingMaterial(k: Looks, cx: number, cz: number): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld as unknown as V3;
  const n = normalWorld as unknown as V3;
  const flat = smoothstep(0.7, 0.95, n.y);
  const TILE = 0.29;
  const ox = p.x.sub(cx);
  const oz = p.z.sub(cz);
  const d = vec2(ox.add(oz), ox.sub(oz)).mul(0.70711 / TILE);
  const cell = d.floor();
  const f = d.fract();
  // (how far from the tile's edge, and from its nearest corner, in tiles)
  const edge = min(min(f.x, float(1).sub(f.x)), min(f.y, float(1).sub(f.y))) as unknown as F;
  const g = float(0.5).sub(abs(f.sub(0.5)));
  const corner = g.x.add(g.y) as unknown as F;
  const INSET = 0.21;
  const inset = float(1).sub(smoothstep(INSET - 0.012, INSET, corner));
  const joint = float(1).sub(smoothstep(0.008, 0.028, min(edge, abs(corner.sub(INSET + 0.014)).add(0.006)) as unknown as F)).mul(float(1).sub(inset));
  // each tile fired a little differently; some paler with lime, a few lost with the bed showing
  const id = vec3(cell.x.mul(7.31), cell.y.mul(3.77), 2.2);
  const fired = mx_noise_float(id);
  const lime = smoothstep(0.1, 0.7, mx_fractal_noise_float(p.mul(1.3), 3, 2, 0.5));
  const lost = step(0.78, mx_noise_float(id.add(vec3(11.1, 5.3, 8.8))));
  let clay: V3 = mix(vec3(0.43, 0.24, 0.15), vec3(0.5, 0.33, 0.2), fired.mul(0.5).add(0.5));
  clay = clay.mul(mx_noise_float(p.mul(55)).mul(0.07).add(0.97)) as unknown as V3;
  clay = mix(clay, vec3(0.52, 0.47, 0.39), lime.mul(0.38));
  const bed = vec3(0.4, 0.38, 0.32).mul(mx_noise_float(p.mul(21)).mul(0.14).add(0.92));
  clay = mix(clay, bed, lost);
  // the small glazed tile in each cut corner, in the colours of the dado
  const cid = d.add(0.5).floor();
  const pick = mx_noise_float(vec3(cid.x.mul(5.13), cid.y.mul(9.71), 6.6)).mul(0.5).add(0.5);
  let glaze: V3 = vec3(GLAZE.blue[0], GLAZE.blue[1], GLAZE.blue[2]);
  glaze = mix(glaze, vec3(GLAZE.green[0], GLAZE.green[1], GLAZE.green[2]), step(0.42, pick));
  glaze = mix(glaze, vec3(GLAZE.white[0], GLAZE.white[1], GLAZE.white[2]).mul(0.8), step(0.55, pick));
  glaze = mix(glaze, vec3(GLAZE.honey[0], GLAZE.honey[1], GLAZE.honey[2]), step(0.68, pick));
  const insetLost = step(0.8, mx_noise_float(vec3(cid.x.mul(3.3), cid.y.mul(4.1), 1.7)));
  glaze = mix(glaze, bed, insetLost);
  let colour: V3 = mix(mix(clay, glaze, inset), vec3(0.3, 0.29, 0.25), joint.mul(0.85));
  let rough: F = mix(mix(float(0.88), mix(float(0.42), float(0.9), insetLost), inset), float(0.95), joint);
  const height = joint.mul(-0.004).add(lost.mul(float(1).sub(inset)).mul(-0.009)).add(insetLost.mul(inset).mul(-0.006));
  let normal: V3 = bumped(n, p, height as unknown as F);
  const lx = abs(ox);
  const lz = abs(oz);
  const square = max(lx, lz) as unknown as F;
  const frame = max(lx.sub(HALF_W - 1.2), lz.sub(HALF_D - 3.1)) as unknown as F;
  const inBorder = band(square, 2.3, 2.72).add(band(frame, 0, 0.42)).clamp(0, 1).mul(flat);
  const tile = lay(k.border, vec2(p.x.div(0.7), p.z.negate().div(0.7)), vec3(0, 1, 0), vec3(1, 0, 0), vec3(0, 0, -1), 1);
  colour = mix(colour, tile.colour, inBorder);
  normal = normalize(mix(normal, tile.normal, inBorder));
  rough = mix(rough, tile.rough.max(0.4), inBorder);
  // sand: deep in the corners and against the walls, in tongues across the open floor, and filling the basin
  const edgeward = smoothstep(0.55, 1.0, max(lx.div(HALF_W), lz.div(HALF_D)));
  const pool = float(1).sub(smoothstep(1.3, 1.5, length(vec2(ox, oz))));
  const drift = smoothstep(0.55, 0.66, mx_fractal_noise_float(p.mul(0.33), 4, 2, 0.5).mul(0.5).add(0.5).add(edgeward.mul(0.22))).max(pool).mul(flat);
  // (sand is never a flat colour: it lies in small rows, coarse grains and shell among the fine)
  const rows = sin(p.x.mul(21).add(p.z.mul(9)).add(mx_noise_float(p.mul(1.7)).mul(5))).mul(0.5).add(0.5);
  const sand = SAND.div(0.58).mul(mx_noise_float(p.mul(38)).mul(0.14).add(0.93)).mul(mx_fractal_noise_float(p.mul(2.3), 3, 2, 0.5).mul(0.16).add(0.92)).mul(rows.mul(0.1).add(0.92));
  colour = mix(colour, sand, drift);
  normal = normalize(mix(normal, bumped(n, p, rows.mul(0.006).add(mx_noise_float(p.mul(38)).mul(0.0015)) as unknown as F), drift));
  rough = mix(rough, float(0.96), drift);
  // (a floor lies open to the whole sun and its caustics: it is kept in the range of the sand beside it, which is
  // what the eye is set by, or it burns out to white)
  const aged = sea(colour.mul(0.58), rough, p, n.y, float(2), 0.3);
  material.colorNode = aged.colour;
  material.roughnessNode = aged.rough;
  material.normalNode = seen(normal);
  material.metalnessNode = float(0);
  // (the small glazed tiles and the cut-tile border give back the window of sky to an eye that looks along the floor)
  if (k.medium) material.emissiveNode = sheen(k.medium, normal, flat.mul(float(1).sub(drift)).mul(float(1).sub(smoothstep(0.3, 0.62, aged.rough))) as unknown as F);
  return material;
}

/**
 * White marble of the columns and the basin: nearly clean, veined, greened at the foot and on its ledges. Where a
 * shape carries a carving (a capital: its `carve` attribute says where each point falls in the carving's picture,
 * or −1 where there is none), the picture gives the edges of the cut that the shape's mesh cannot hold.
 */
function marbleMaterial(y0: number, carving?: THREE.Texture): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld as unknown as V3;
  const n = normalWorld as unknown as V3;
  const y = p.y.sub(y0) as unknown as F;
  const warp = mx_fractal_noise_float(p.mul(1.7), 3, 2, 0.5);
  const vein = float(1).sub(smoothstep(0.0, 0.05, abs(sin(p.x.mul(3.1).add(p.y.mul(7.3)).add(p.z.mul(2.2)).add(warp.mul(5.5))))));
  const cloud = mx_noise_float(p.mul(2.4)).mul(0.06).add(0.97);
  // (the hollows of the carving hold silt and a film of green; the proud parts are rubbed clean)
  const cut = attribute("cavity", "float") as unknown as F;
  const place = attribute("carve", "vec2") as unknown as V2;
  const carved = carving ? step(0, place.x) : float(0);
  const face = carving ? (texture(carving, place).r as unknown as F) : float(1);
  const hollow = (carving ? max(cut, carved.mul(float(1).sub(face))) : cut) as unknown as F;
  // (a skin of lime and a warm stain here and there: marble long under the sea has no polish left)
  const stain = smoothstep(-0.1, 0.5, mx_fractal_noise_float(p.mul(0.9).add(vec3(4.4, 1.1, 7.7)), 3, 2, 0.5));
  // (what faces up takes the whole sun: it is held a little darker, as a film of silt would hold it)
  const open = float(1).sub(smoothstep(0.5, 0.95, n.y).mul(0.3));
  const vein2 = float(1).sub(smoothstep(0.0, 0.035, abs(sin(p.x.mul(8.3).sub(p.y.mul(4.1)).add(p.z.mul(9.7)).add(warp.mul(9)))))).mul(0.5);
  const clean = mix(mix(vec3(0.4, 0.385, 0.35).mul(cloud), vec3(0.37, 0.32, 0.24), stain.mul(0.4)), vec3(0.25, 0.27, 0.29), max(vein, vein2).mul(0.6)).mul(open);
  let white: V3 = mix(clean, vec3(0.17, 0.19, 0.13), hollow.mul(0.85));
  // ---- What the years under the sea have done to the upright faces too. A diver at arm's length of a shaft sees
  // no polished stone: the skin is etched and granular, pitted in colonies by the sponges and worms that bore
  // into lime, filmed with algae that lies thicker in runs down the stone, and crusted here and there with the
  // pale pink of coralline algae. (The small things are drawn only as near as a pixel can hold them.)
  const near = smoothstep(8, 2.2, p.sub(cameraPosition).length());
  const grain = mx_noise_float(p.mul(46)).mul(0.6).add(mx_noise_float(p.mul(120)).mul(0.4)).mul(near);
  const colony = smoothstep(0.0, 0.42, mx_fractal_noise_float(p.mul(1.9).add(vec3(7.3, 2.2, 5.1)), 3, 2, 0.5));
  const pit = smoothstep(0.21, 0.09, mx_worley_noise_float(p.mul(64).add(mx_noise_vec3(p.mul(9)).mul(0.6)))).mul(colony).mul(near);
  const run = mx_noise_float(vec3(p.x.mul(11), p.y.mul(0.8), p.z.mul(11))).mul(0.5).add(0.5);
  const spread = mx_fractal_noise_float(p.mul(1.15).add(vec3(1.9, 6.4, 3.3)), 4, 2, 0.55).mul(0.5).add(0.5);
  const film = smoothstep(0.45, 0.6, spread.add(run.sub(0.5).mul(0.3)).add(grain.mul(0.05)));
  // (coralline crust: ragged-edged patches, mottled, never round; it keeps to the shade more than to the sun)
  // (read askew of the world's axes, and its finest part only as near as a pixel can hold it: read along the axes
  // and at every distance, the crust's edge showed as steps a few metres off)
  const pa = askew(p);
  const ragged = mx_fractal_noise_float(pa.mul(2.6).add(vec3(5.9, 0.4, 8.1)), 5, 2.1, 0.62).add(mx_noise_float(pa.mul(37)).mul(0.07).mul(near));
  // (broken up by a finer grain, so that it ends in a ragged fringe of small islands and not in a drawn line)
  const fringe = mx_noise_float(pa.mul(58)).mul(0.5).add(mx_noise_float(pa.mul(140)).mul(0.3)).mul(smoothstep(4.5, 1.6, p.sub(cameraPosition).length()));
  const crust = smoothstep(0.34, 0.5, ragged.add(fringe.mul(0.09))).mul(float(1).sub(smoothstep(0.3, 0.9, n.y)));
  // (no two stones of a court weather alike: the tone wanders from block to block of the sea's own making)
  const tone = mx_fractal_noise_float(p.mul(0.55).add(vec3(3.3, 9.1, 0.7)), 3, 2, 0.5).mul(0.16).add(0.95);
  const streak = smoothstep(0.56, 0.9, run).mul(smoothstep(0.2, 0.75, spread)).mul(0.26);
  white = white.mul(grain.mul(0.075).add(1)).mul(tone).mul(float(1).sub(streak)) as unknown as V3;
  white = mix(white, mix(vec3(0.17, 0.165, 0.09), vec3(0.115, 0.135, 0.08), run), film.mul(0.68));
  const mottle = mx_noise_float(p.mul(31)).mul(0.5).add(0.5);
  // (dull and dusty: a grey rose that sits in the stone's own tone, never a bright patch on it)
  white = mix(white, mix(vec3(0.2, 0.135, 0.145), vec3(0.27, 0.2, 0.2), mottle).mul(tone), crust.mul(0.66));
  white = mix(white, vec3(0.1, 0.1, 0.085), pit.mul(float(1).sub(crust)).mul(0.82));
  const relief = grain.mul(0.0007).sub(pit.mul(0.0035)).add(crust.mul(near).mul(0.0026)).sub(film.mul(near).mul(0.0006)).add(carved.mul(face).mul(0.0045).mul(smoothstep(14, 5, p.sub(cameraPosition).length())));
  const aged = sea(white, mix(float(0.62), float(0.92), hollow).add(film.mul(0.2)).add(crust.mul(0.1)).min(0.95), p, n.y, y, 0.85);
  material.colorNode = aged.colour;
  material.normalNode = cameraViewMatrix.transformDirection(bumped(n, p, relief as unknown as F));
  material.roughnessNode = aged.rough;
  material.metalnessNode = float(0);
  return material;
}

/** Sand the sea has banked against the walls: the paving's own drifts, with a shape. */
function sandMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld as unknown as V3;
  const n = normalWorld as unknown as V3;
  const rows = sin(p.x.mul(21).add(p.z.mul(9)).add(mx_noise_float(p.mul(1.7)).mul(5))).mul(0.5).add(0.5);
  const sand = SAND.mul(mx_noise_float(p.mul(38)).mul(0.14).add(0.93)).mul(mx_fractal_noise_float(p.mul(2.3), 3, 2, 0.5).mul(0.16).add(0.92)).mul(rows.mul(0.1).add(0.92));
  material.colorNode = sea(sand as unknown as V3, float(0.96), p, n.y, float(2), 0.3).colour;
  material.normalNode = seen(bumped(n, p, rows.mul(0.006).add(mx_noise_float(p.mul(38)).mul(0.0015)) as unknown as F));
  material.roughnessNode = float(0.96);
  material.metalnessNode = float(0);
  return material;
}

/** Dressed blocks of the platform and the fallen masonry. */
function blockMaterial(k: Looks, y0: number): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld as unknown as V3;
  const n = normalWorld as unknown as V3;
  const s = stone(k.blocks, p, n, 0.5, [1.0, 0.97, 0.9], [0.6, 0.55, 0.46]);
  // (no film at a foot: these stones lie at every level, and the platform's flank has no floor a metre down it)
  const aged = sea(s.colour, s.rough, p, n.y, p.y.sub(y0 - 1.0) as unknown as F, 1, 0.8, 0);
  material.colorNode = aged.colour;
  material.roughnessNode = aged.rough;
  material.normalNode = seen(s.normal);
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
  const which = mx_noise_float(vec3(p.x.mul(1.4), p.y.mul(2.1), 3.3));
  const paint = mix(mix(vec3(0.1, 0.19, 0.42), vec3(0.46, 0.12, 0.07), step(-0.1, which)), vec3(0.55, 0.38, 0.1), step(0.22, which));
  // (traces: most of the paint is gone, and what is left lies deep in the hollows in patches, not cell by cell)
  const held = smoothstep(0.55, 0.95, hollow).mul(smoothstep(-0.25, 0.35, mx_noise_float(p.mul(1.3).add(vec3(2.4, 7.7, 1.9))))).mul(0.42);
  // (a niche is a hollow: little of the sea's light reaches its back, and it is by that shade that a row of
  // niches is read as cut into the wall and not as swelling out of it)
  const depth = float(1).sub(smoothstep(0.08, 0.95, hollow).mul(0.74));
  const aged = sea(mix(s.colour, paint, held).mul(depth), s.rough, p, n.y, p.y.sub(y0) as unknown as F, 0.8);
  material.colorNode = aged.colour;
  material.roughnessNode = aged.rough;
  material.normalNode = seen(s.normal);
  material.metalnessNode = float(0);
  return material;
}

// ---------------------------------------------------------------------------------------------------------------
// Shapes

const bare = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
  const out = g.index ? g.toNonIndexed() : g;
  for (const name of Object.keys(out.attributes)) if (name !== "position" && name !== "normal" && name !== "cavity" && name !== "carve") out.deleteAttribute(name);
  if (!out.getAttribute("cavity")) out.setAttribute("cavity", new THREE.Float32BufferAttribute(new Float32Array(out.getAttribute("position").count), 1));
  // (where a point falls in the picture of a carving; −1 for what carries none)
  if (!out.getAttribute("carve")) out.setAttribute("carve", new THREE.Float32BufferAttribute(new Float32Array(out.getAttribute("position").count * 2).fill(-1), 2));
  return out;
};
const join = (parts: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(parts.map(bare), false)!;
function box(w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry {
  return new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
}

/**
 * A solid turned on an axis whose section may be round, square or anything between, and carved. `place`, if given,
 * says where each point falls in the picture its carving was cut from (kept as the attribute `carve`); `turn`, if
 * given, sets the angle of each point of a ring (from its share of the way round, and the ring's height), for a
 * shape whose points are better not spaced evenly by angle.
 */
function turned(rings: number, around: number, y: (t: number) => number, r: (t: number) => number, square: (t: number) => number, carve: (a: number, t: number) => number, silt?: (t: number) => number, place?: (a: number, t: number) => [number, number], turn?: (s: number, t: number) => number): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const cut: number[] = [];
  const where: number[] = [];
  let deepest = 1e-6;
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    for (let i = 0; i <= around; i++) {
      const a = turn ? turn(i / around, t) : (i / around) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const sq = 1 / Math.max(Math.abs(c), Math.abs(s));
      const q = square(t);
      const carved = carve(a, t);
      const rr = r(t) * (1 + (sq - 1) * q) + carved;
      pos.push(c * rr, y(t), s * rr);
      cut.push(carved);
      if (place) where.push(...place(a, t));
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
  g.setAttribute("cavity", new THREE.Float32BufferAttribute(cut.map((v, i) => Math.max(silt ? silt(Math.floor(i / (around + 1)) / rings) : 0, Math.max(0, Math.min(1, (-v / deepest) * 1.6)))), 1));
  if (place) g.setAttribute("carve", new THREE.Float32BufferAttribute(where, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const ramp = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ease = (t: number): number => t * t * (3 - 2 * t);

/**
 * The way in: what is left of a paved walk from the foot of the steps out toward the gap in the reef that the
 * diver comes through. It is DIVE's own invention, as the court is. In the court's own measure: where the walk's
 * middle lies at a share `t` of its length (0 at the steps, 1 at its far end, where it is lost under the sand).
 */
export const WAY = { from: HALF_D + 2.5, to: 23.5, wide: 2.5 } as const;
export const wayAt = (t: number): [number, number] => [0.3 + 2.1 * t * t + 0.35 * Math.sin(t * 5.2), -(WAY.from + t * (WAY.to - WAY.from))];
/** A column that fell beside the walk, far from the others: where its middle lies, and how it is turned. */
const FAR_COLUMN = { x: -2.9, z: -16.2, turn: -0.95 } as const;

/** The shaft's diameter at its neck: the measure the capital is set out by (capital.ts). */
const NECK = 0.196;
/** Where the capital stands on the shaft, and where it ends: two and a half diameters higher. */
const CAPITAL_FOOT = 2.12;
export const CAPITAL_TOP = CAPITAL_FOOT + WIDE.high * NECK;
/** The top of the slab the capital carries, on which the pier of the arcade stands. */
const COLUMN_TOP = CAPITAL_TOP + 0.045;

/**
 * A column of the Nasrid kind, 2.61 m to the top of its capital: a square plinth, a low base, a slender shaft, the
 * rings at its neck, and the capital, whose form and proportions are those Owen Jones drew in the Court of the
 * Lions (capital.ts, where the document is named): a ring, a drum with a ribbon bent round it in loops, a square
 * block that grows out of the drum, a round moulding and a hollow one; then a plain slab.
 */
function column(carving?: Carving): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [box(0.4, 0.09, 0.4, 0, 0, 0)];
  // base and shaft and rings, one turning
  parts.push(
    turned(150, 40, (t) => 0.09 + t * 2.03, (t) => {
      const yy = t * 2.03;
      if (yy < 0.16) return 0.172 - 0.056 * ease(ramp(yy, 0.02, 0.16)) + 0.018 * Math.sin(ramp(yy, 0, 0.16) * Math.PI * 3);
      let rr = lerp(0.107, NECK / 2, ramp(yy, 0.16, 1.8));
      // the rings of the neck: four, close together, each a small round moulding
      for (const at of [1.78, 1.84, 1.9, 1.96]) rr += 0.013 * Math.exp(-(((yy - at) / 0.013) ** 2));
      return rr;
    }, () => 0, () => 0),
  );
  const C = CAPITAL;
  const AROUND = 288;
  const RINGS = 176;
  parts.push(
    turned(RINGS, AROUND, (t) => CAPITAL_FOOT + t * (CAPITAL_TOP - CAPITAL_FOOT), (t) => capitalProfile(t) * NECK, capitalSquare, (a, t) => {
      const deep = t > C.neck && t < C.drum ? 0.008 : t > C.drum && t < C.block ? 0.011 : 0;
      if (!deep || !carving) return 0;
      // The shape takes the cut softly, read over a facet and a half each way: a mesh cannot hold an edge finer
      // than its own facets, and a cut it half holds comes out as a saw. The edge itself is the marble's to draw.
      const [u, v] = carvingPlace(a, t);
      const du = 0.75 / AROUND;
      const dv = 0.75 / RINGS;
      let face = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) face += carving.at(u + i * du, v + j * dv) * (i === 0 ? 2 : 1) * (j === 0 ? 2 : 1);
      return -deep * (1 - face / 16);
    }, undefined, carvingPlace, (s, t) => {
      // round the drum the points are even by angle; along each flat face of the block they are even by length
      // (even by angle, they would lie twice as far apart toward a corner as at the middle of a face)
      const even = -Math.PI / 4 + s * Math.PI * 2;
      const k = Math.min(3, Math.floor(s * 4));
      const flat = (k * Math.PI) / 2 + Math.atan((s * 4 - k) * 2 - 1);
      return lerp(even, flat, capitalSquare(t));
    }),
  );
  parts.push(box(0.37, COLUMN_TOP - CAPITAL_TOP, 0.37, 0, CAPITAL_TOP, 0));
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

/**
 * The line of an arch of the arcade from its left springing to its right: upright for `stilt`, then struck from two
 * centres, each `apart` beyond the middle (Jones 1854, p. 72: the side arches of the Court of the Lions are "stilted
 * and struck from two centres, yet so slightly pointed" that they are only just not round). `out` sets the line
 * that far outside the opening, for the band that runs round an arch.
 */
export function stiltedArch(x0: number, x1: number, spring: number, stilt: number, apart: number, out = 0): [number, number][] {
  const cx = (x0 + x1) / 2;
  const r = (x1 - x0) / 2 + apart + out;
  const turn = spring + stilt;
  // each side is an arc about the centre beyond the middle, from the level of the centres up to the point
  const point = Math.acos(apart / r);
  const pts: [number, number][] = [[x0 - out, spring]];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const a = (point * i) / n;
    pts.push([cx + apart - r * Math.cos(a), turn + r * Math.sin(a)]);
  }
  for (let i = n - 1; i >= 0; i--) {
    const a = (point * i) / n;
    pts.push([cx - apart + r * Math.cos(a), turn + r * Math.sin(a)]);
  }
  pts.push([x1 + out, spring]);
  return pts;
}

/** How high an arch of the arcade rises above its springing. */
export const archRise = (wide: number, stilt: number, apart: number): number => stilt + Math.sqrt((wide / 2 + apart) ** 2 - apart ** 2);

/**
 * What is left of the wall over an arch, between the band round it and the frieze, and between the two piers: the
 * place of the pierced work. One figure, or two where the arch's crown reaches the frieze.
 */
function spandrels(x0: number, x1: number, spring: number, stilt: number, apart: number, band: number, margin: number, top: number): [number, number][][] {
  const cx = (x0 + x1) / 2;
  const r = (x1 - x0) / 2 + apart + band;
  const over = (x: number): number => spring + stilt + Math.sqrt(Math.max(0, r * r - (Math.abs(x - cx) + apart) ** 2));
  const out: [number, number][][] = [];
  let run: [number, number][] = [];
  const close = (): void => {
    if (run.length > 2) out.push([...run, [run[run.length - 1]![0], top], [run[0]![0], top]]);
    run = [];
  };
  const n = 80;
  for (let i = 0; i <= n; i++) {
    const x = x0 + margin + ((x1 - x0 - 2 * margin) * i) / n;
    if (over(x) < top - 0.07) run.push([x, over(x)]);
    else close();
  }
  close();
  return out;
}

/**
 * A block of masonry that has fallen: dressed once, now with its arrises knocked off, a corner or two gone and its
 * faces roughened. (Every copy of a point on an edge is moved alike, so the block stays closed.)
 */
function chipped(w: number, h: number, d: number, key: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d, 7, 4, 5);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const e = [Math.abs(x) / (w / 2), Math.abs(y) / (h / 2), Math.abs(z) / (d / 2)].sort((a, b) => b - a);
    // on an arris two of the three are at their full; at a corner all three
    const edge = Math.max(0, e[1]! - 0.5) / 0.5;
    const corner = Math.max(0, e[2]! - 0.5) / 0.5;
    const knocked = Math.max(0, fbm3(x * 5.5 + key, y * 5.5, z * 5.5, key, 2) - 0.42) * 2.4;
    const rough = fbm3(x * 14, y * 14 + key, z * 14, key + 5, 3) - 0.5;
    const pull = 1 - edge * edge * (0.04 + 0.2 * knocked) - corner * corner * (0.06 + 0.34 * knocked) + rough * 0.035;
    p.setXYZ(i, x * pull, y * pull, z * pull);
  }
  g.computeVertexNormals();
  return g;
}

/** A wall cut from its outline in elevation and given its thickness. The outline is in x and y; the wall faces north at z. */
function slab(outline: [number, number][], z: number, thick: number, openings: [number, number][][] = []): THREE.BufferGeometry {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const o of openings) shape.holes.push(new THREE.Path(o.map(([x, y]) => new THREE.Vector2(x, y))));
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

/** How high an outline stands at `x`: its highest edge over that place (none: the outline does not reach there). */
export function topOf(outline: readonly (readonly [number, number])[], x: number): number | undefined {
  let top: number | undefined;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [ax, ay] = outline[j]!;
    const [bx, by] = outline[i]!;
    if (ax === bx || x < Math.min(ax, bx) || x > Math.max(ax, bx)) continue;
    const y = ay + ((by - ay) * (x - ax)) / (bx - ax);
    if (top === undefined || y > top) top = y;
  }
  return top;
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
 * A cornice of muqarnas for a wall: the run of prisms (muqarnas.ts, where its document is named), the fillet and
 * coping it carries, and the bead it springs from. Local frame: x along the wall from 0, y up from the foot of the
 * lowest row, standing out toward -z. `high` is the height of the prisms.
 */
function cornice(length: number, a: number, rows: number): { geometry: THREE.BufferGeometry; high: number } {
  const rise = 1.5 * a;
  const high = rows * rise + 1.4 * a;
  const out = reach(a, rows);
  return {
    geometry: join([muqarnasRun(length, a, rows, rise, high), box(length, 0.035, out + 0.03, length / 2, high, -(out + 0.03) / 2), box(length, 0.085, out + 0.08, length / 2, high + 0.035, -(out + 0.08) / 2), box(length, 0.05, 0.05, length / 2, -0.05, -0.025)]),
    high,
  };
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

/**
 * The arcade over a row of columns standing at `columns` along x, its middle plane at `z`: the piers on the
 * capitals, the arches between them, the pierced work in the spandrels, the frieze and the cornice of muqarnas
 * (the document for each is named where it is built: the measures above, `stiltedArch`, patterns.ts, muqarnas.ts).
 * `broken`, if given, is the seed of a broken east end: the springing of a fallen arch juts out there and the wall
 * above it is broken back. Returned: the wall (with the lights for the pierced work cut in it), the screens that
 * stand in those lights, the trim (the bands round the arches, the fillets of the frieze, the cornice), and the
 * wall's outline in elevation.
 */
function arcadeOver(columns: readonly number[], z: number, broken?: number): { wall: THREE.BufferGeometry; screens: THREE.BufferGeometry; trim: THREE.BufferGeometry; outline: [number, number][] } {
  const west = columns[0]! - PIER / 2;
  const east = columns[columns.length - 1]! + PIER / 2;
  // The foot of a pier on its column: as wide as the capital's slab, then a hollow bracket to either side that
  // carries the springing out over the opening.
  const hollow = (cx: number, s: number): [number, number][] => {
    const pts: [number, number][] = [];
    const high = SPRING - 0.14 - (COLUMN_TOP + 0.1);
    for (let k = 0; k <= 8; k++) {
      const a = (k / 8) * (Math.PI / 2);
      pts.push([cx + s * (PIER / 2 - (PIER / 2 - 0.18) * Math.sin(a)), SPRING - 0.14 - high * (1 - Math.cos(a))]);
    }
    return pts;
  };
  const pierFoot = (cx: number): [number, number][] => [[cx - PIER / 2, SPRING], ...hollow(cx, -1), [cx - 0.18, COLUMN_TOP], [cx + 0.18, COLUMN_TOP], ...hollow(cx, 1).reverse(), [cx + PIER / 2, SPRING]];
  const BAND = 0.08;
  const bays: { x0: number; x1: number; stilt: number; apart: number }[] = [];
  const outline: [number, number][] = [];
  for (let i = 0; i < columns.length; i++) {
    outline.push(...pierFoot(columns[i]!));
    if (i === columns.length - 1) break;
    const x0 = columns[i]! + PIER / 2;
    const x1 = columns[i + 1]! - PIER / 2;
    const form = x1 - x0 > 2 ? ARCH.middle : ARCH.side;
    const bay = { x0, x1, stilt: form.stilt * (x1 - x0), apart: form.apart * (x1 - x0) };
    bays.push(bay);
    // (the piers' own corners are in already: only the line between them)
    outline.push(...stiltedArch(x0, x1, SPRING, bay.stilt, bay.apart).slice(1, -1));
  }
  let end = east;
  if (broken === undefined) outline.push([east, ARCADE_TOP], [west, ARCADE_TOP]);
  else {
    // east of the last column the springing of the fallen arch still juts out; above it the wall is broken back
    const wide = (PIER / 0.24) * 0.4;
    const stub = stiltedArch(east, east + wide, SPRING, ARCH.side.stilt * wide, ARCH.side.apart * wide).slice(1, 15);
    const jut = stub[stub.length - 1]!;
    end = east - 0.5;
    outline.push(...stub, ...stair(jut[0], jut[1], end, ARCADE_TOP, broken), [west, ARCADE_TOP]);
  }
  // the pierced work: a screen in each spandrel, set back in the thickness of the wall
  const lights: [number, number][][] = [];
  const screens: THREE.BufferGeometry[] = [];
  const trim: THREE.BufferGeometry[] = [];
  for (const bay of bays) {
    lights.push(...spandrels(bay.x0, bay.x1, SPRING, bay.stilt, bay.apart, BAND, 0.05, FRIEZE[0]).map((w) => w.reverse()));
    for (const w of spandrels(bay.x0, bay.x1, SPRING, bay.stilt, bay.apart, BAND - 0.03, 0.02, FRIEZE[0] + 0.03)) screens.push(slab(w, z - 0.09, 0.18));
    // the band round the arch, a little proud of the wall on both its faces
    // (one figure: out along the outer line and back along the opening's)
    const ring = new THREE.Shape([...stiltedArch(bay.x0, bay.x1, SPRING, bay.stilt, bay.apart, BAND), ...stiltedArch(bay.x0, bay.x1, SPRING, bay.stilt, bay.apart).reverse()].map(([x, y]) => new THREE.Vector2(x, y)));
    trim.push(new THREE.ExtrudeGeometry(ring, { depth: PORTICO_T + 0.036, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, z - PORTICO_T / 2 - 0.018));
  }
  // the fillets of the frieze, on both faces of the wall, and the cornice on its outer face
  for (const y of FRIEZE) trim.push(box(end - west, 0.035, PORTICO_T + 0.036, (west + end) / 2, y - 0.0175, z));
  const eaves = cornice(end - west, 0.12, 2);
  trim.push(eaves.geometry.translate(west, ARCADE_TOP - eaves.high, z - PORTICO_T / 2));
  return { wall: slab(outline, z - PORTICO_T / 2, PORTICO_T, lights), screens: join(screens), trim: join(trim), outline };
}

/**
 * A wall's outline (in elevation) as upright blocks, for whoever must not pass through it: rows of `cell` metres,
 * and in each row the stretches of masonry, each as [from, to, low, high]. An arch or a doorway cut into the
 * outline is open in the blocks too; a broken top is broken.
 */
export function blocksOf(outline: readonly (readonly [number, number])[], cell = 0.3): [number, number, number, number][] {
  let x0 = 1e9;
  let x1 = -1e9;
  let y0 = 1e9;
  let y1 = -1e9;
  for (const [x, y] of outline) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const inside = (x: number, y: number): boolean => {
    let odd = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const [ax, ay] = outline[i]!;
      const [bx, by] = outline[j]!;
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd;
    }
    return odd;
  };
  const out: [number, number, number, number][] = [];
  const cols = Math.ceil((x1 - x0) / cell);
  for (let low = y0; low < y1 - 1e-6; low += cell) {
    const y = low + cell / 2;
    let from = -1;
    for (let i = 0; i <= cols; i++) {
      const solid = i < cols && inside(x0 + (i + 0.5) * cell, y);
      if (solid && from < 0) from = i;
      if (!solid && from >= 0) {
        out.push([x0 + from * cell, Math.min(x1, x0 + i * cell), low, Math.min(y1, low + cell)]);
        from = -1;
      }
    }
  }
  return out;
}

/** The court's surfaces: the two photographs it uses, and its patterns, drawn once. */
async function looksOf(media: Media | undefined, seed: number, textureSize: number, medium?: Medium): Promise<Looks> {
  await media?.loadPairs(["white_plaster_02", "sandstone_blocks_05"]);
  return {
    medium,
    plaster: media?.pair("white_plaster_02"),
    blocks: media?.pair("sandstone_blocks_05"),
    tiles: tilework(textureSize, TILE_PERIODS, (67.5 * Math.PI) / 180, seed + 1, 0.05, true),
    border: tilework(textureSize / 2, 4, (58 * Math.PI) / 180, seed + 2, 0.08),
    crest: merlons(textureSize / 4, MERLONS, seed + 3),
    net: diaper(textureSize, 5, 6, seed + 4),
    pierced: piercedWork(textureSize, 6, 6, seed + 5),
  };
}
/** The arcade's wall: carved plaster from under the springing to the frieze. */
const arcadeMaterial = (k: Looks, y0: number): THREE.MeshStandardNodeMaterial => wallMaterial(k, y0, 0, [SPRING - 0.1, FRIEZE[0]]);
/** The screens in its spandrels: the pierced work, cut through. */
const screenMaterial = (k: Looks, y0: number): THREE.MeshStandardNodeMaterial => wallMaterial(k, y0, 0, [SPRING, FRIEZE[1]], [SPRING, FRIEZE[1]], undefined, k.pierced);

/** The pieces of the court that are judged alone before they are trusted in it (room.ts), named as the reef names its kinds. */
export const PIECES = ["court:capital", "court:bay", "court:panel", "court:muqarnas", "court:astrolabe", "court:astrolabe-open", "court:materials", "court:metals", "court:stones"] as const;
export type PieceName = (typeof PIECES)[number];
export interface Piece {
  group: THREE.Group;
  /** how wide and how tall it stands */
  wide: number;
  tall: number;
  /** the part of it to be seen close: how high over the floor, how far its face stands toward the eye, and (if not its middle) how far to the east */
  detail: { y: number; out: number; x?: number };
  /** the sixth picture, which for a coral is taken from above: for masonry, from where a diver sees it aslant (degrees, and metres off) */
  aslant: { yaw: number; pitch: number; far: number };
  /** what is done to it as it is brought out to be looked at (the instrument is shut, or opened) */
  prepare?: () => void;
}

/** The stand the instrument is set on: a short fluted drum of marble with a cradle for the instrument's edge. */
function instrumentStand(): THREE.BufferGeometry {
  const flute = (a: number): number => 1 - Math.pow(Math.abs(Math.cos(a * 8)), 0.6);
  const drum = turned(60, 96, (t) => t * 0.8, (t) => {
    const yy = t * 0.8;
    if (yy < 0.07) return 0.37;
    if (yy < 0.14) return lerp(0.37, 0.285, ease(ramp(yy, 0.07, 0.14)));
    if (yy < 0.64) return 0.285 - 0.015 * ramp(yy, 0.14, 0.64) + 0.012 * Math.exp(-(((yy - 0.17) / 0.012) ** 2)) + 0.012 * Math.exp(-(((yy - 0.61) / 0.012) ** 2));
    if (yy < 0.73) return lerp(0.27, 0.35, ease(ramp(yy, 0.64, 0.73)));
    return 0.36;
  }, () => 0, (a, t) => (t > 0.25 && t < 0.72 ? -0.014 * flute(a) * Math.sin(ramp(t, 0.25, 0.72) * Math.PI) ** 0.5 : 0));
  return join([drum, new THREE.CylinderGeometry(0.36, 0.36, 0.03, 96).translate(0, 0.815, 0), box(0.4, 0.04, 0.035, 0, 0.83, 0.04), box(0.4, 0.04, 0.035, 0, 0.83, -0.04)]);
}
/** the row of materials in the test room: a slab of each (wide by tall) a step apart, and a ball this far before it */
/** What the walls have shed onto the paving: how many pieces are tried, and the smallest and largest, metres. */
export const SHED = { pieces: 70, small: 0.07, large: 0.33 } as const;
/**
 * Rock set against the court's walls: how far it bites into a side wall, how far in from the platform's edge it comes
 * behind the far wall (where the platform leaves a ledge), and half the gap left at the far wall's doorway, metres.
 */
export const AGAINST = { bite: 0.3, ledge: 1.0, door: 1.6 } as const;
/** The half-breadth and half-depth of the court's floor, and how thick its side walls and its far wall are, metres. */
export const PLAN = { halfWide: HALF_W, halfDeep: HALF_D, side: 0.5, far: WALL_T, farAt: WALL_Z } as const;
/**
 * How high sand is banked against a wall `s` metres along a foot `len` metres long: deepest in the corners, in
 * drifts between, and never gone.
 */
export function bankHeight(s: number, len: number, key: number, seed: number): number {
  const corner = Math.max(Math.exp(-s / 1.1), Math.exp(-(len - s) / 1.1));
  const drift = fbm3(s * 0.55 + key, key * 1.7, 0.3, seed + 71, 3);
  return 0.02 + (0.42 * Math.max(0, drift - 0.3)) / 0.7 + 0.22 * corner;
}

export const MATERIALS = { step: 0.62, wide: 0.46, tall: 0.72, ball: 0.15, before: 0.3 } as const;
/** how high over the floor the instrument's middle stands on its stand, and how great it is made (a radius of half a metre) */
const INSTRUMENT = { y: 0.83 + 0.5 - 0.03, scale: 0.5 } as const;

export class Court {
  readonly group = new THREE.Group();
  /** the height of the paving in the world */
  readonly floor: number;
  triangles = 0;
  /** Where worked stone lies outside the court, on the way in: [x, height over the floor, z] in the court's own measure, for whoever sets corals. */
  readonly strewn: [number, number, number][] = [];
  /** the tops of stones lying inside the court, where something small can take hold (the court's own frame) */
  readonly perches: [number, number, number][] = [];
  /** the two low side walls' outlines, as they are broken: along the wall (the court's z) and up from the floor */
  readonly sideTops: { side: number; outline: [number, number][] }[] = [];
  /** the instrument that stands in the court, when the court has one */
  astrolabe?: Astrolabe;
  /** the standing masonry, as the court was built (before it is turned half round into the world) */
  private readonly hard: Solid[] = [];

  private constructor(readonly x: number, readonly z: number, floor: number) {
    this.floor = floor;
    this.group.name = "court";
    this.group.position.set(x, floor, z);
    // built facing north; turned half round so that its carved faces look south, into the sun and toward the reef crest
    this.group.rotation.y = Math.PI;
  }

  /** `pause`, at the start: the page's thread is given back between the court's parts (ui/boot.ts); nothing made changes. */
  static async create(terrain: Terrain, media: Media | undefined, medium: Medium, at: { x: number; z: number }, seed: number, textureSize = 2048, pause?: () => Promise<void>): Promise<Court> {
    const court = new Court(at.x, at.z, Court.floorOver(terrain, at));
    const y0 = court.floor;
    const looks = await looksOf(media, seed, textureSize, medium);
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
    // the capitals' carving: drawn once, cut into the shape and read by the columns' marble
    const carving = capitalCarving();

    await pause?.();
    // ---- the platform, its steps toward the north, and the paving
    const platform: THREE.BufferGeometry[] = [box(HALF_W * 2 + 1.0, 3.0, HALF_D * 2 + 1.0, 0, -3.06, 0)];
    for (let s = 0; s < 4; s++) platform.push(box(7 + s * 0.9, 0.2, 0.42, 0, -0.26 - s * 0.2, -HALF_D - 0.71 - s * 0.42));
    add(join(platform), blocks, "platform");
    add(box(HALF_W * 2 + 1.0, 0.06, HALF_D * 2 + 1.0, 0, -0.06, 0), pavingMaterial(looks, at.x, at.z), "paving");

    await pause?.();
    // ---- the basin: a star of two crossed squares, a low kerb, a bowl on a stem in the middle
    const kerb = new THREE.Shape(starPlan(1.62));
    kerb.holes.push(new THREE.Path(starPlan(1.42).reverse()));
    const kerbG = new THREE.ExtrudeGeometry(kerb, { depth: 0.3, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 1 }).rotateX(-Math.PI / 2);
    // the bowl: twelve gadroons swelling from the stem to a scalloped rim
    const gadroon = (a: number): number => 1 - Math.pow(Math.abs(Math.cos(a * 6)), 0.55);
    const bowl = turned(96, 144, (t) => t * 0.86, (t) => {
      const yy = t * 0.86;
      if (yy < 0.08) return 0.26 - 0.06 * ease(yy / 0.08);
      if (yy < 0.56) return 0.085 + 0.03 * Math.sin(ramp(yy, 0.08, 0.56) * Math.PI) + 0.02 * Math.exp(-(((yy - 0.3) / 0.03) ** 2)) + 0.014 * Math.exp(-(((yy - 0.52) / 0.012) ** 2));
      return lerp(0.1, 0.64, Math.pow(ramp(yy, 0.56, 0.84), 0.55)) - (yy > 0.84 ? (yy - 0.84) * 8 * 0.05 : 0);
    }, () => 0, (a, t) => (t > 0.66 ? -0.075 * gadroon(a) * ramp(t, 0.66, 0.92) : 0));
    const dish = turned(16, 144, (t) => 0.86 - 0.12 * Math.sin(t * Math.PI * 0.5), (t) => 0.62 * (1 - t) + 0.001, () => 0, (a, t) => -0.075 * gadroon(a) * (1 - ramp(t, 0, 0.4)), (t) => ramp(t, 0.12, 0.5));
    add(join([kerbG, bowl, dish]), marble, "basin");

    await pause?.();
    // ---- the far wall: its doorway in the middle, its west end broken down
    const door = archLine(-0.9, 0.9, 2.05, 0.42, 9).reverse();
    const wall: [number, number][] = [[HALF_W, -0.1], [0.9, -0.1], ...door, [-0.9, -0.1], [-HALF_W, -0.1], ...ragged(-HALF_W, -6.4, 2.1, seed + 4), ...stair(-6.4, 2.1, -5.1, WALL_H, seed + 5), [HALF_W, WALL_H]];
    // (the court is turned half round in the world, so its inner faces look toward +z there)
    // three small windows high in the carved plaster, where the light of the rooms behind once came through
    const windows = [-3.5, 3.5, 6.0].map((wx): [number, number][] => [[wx - 0.3, 2.25], [wx + 0.3, 2.25], ...archLine(wx - 0.3, wx + 0.3, 2.9, 0.12, 5).reverse()]);
    add(slab(wall, WALL_Z, WALL_T, windows), wallMaterial(looks, y0, DADO, PANEL, undefined, [0, 1]), "far-wall");
    const hard = court.hard;
    const upright = (x0: number, x1: number, low: number, top: number, z0: number, z1: number): void => {
      hard.push({ x: (x0 + x1) / 2, y: (low + top) / 2, z: (z0 + z1) / 2, rx: (x1 - x0) / 2, ry: (top - low) / 2, rz: (z1 - z0) / 2, box: true });
    };
    for (const [a, b2, low, top] of blocksOf(wall)) upright(a, b2, low, top, WALL_Z, WALL_Z + WALL_T);
    // (the cornice oversails the wall's inner face by degrees: half its reach is kept solid)
    upright(-5.0, HALF_W, WALL_H - 0.6, WALL_H, WALL_Z - 0.32, WALL_Z);
    const painted = corniceMaterial(looks, y0);
    const over = cornice(HALF_W + 5.0, 0.14, 3);
    add(over.geometry.translate(-5.0, WALL_H - over.high, WALL_Z), painted, "far-cornice");

    await pause?.();
    // ---- the low side walls, tile to the crest and broken above it
    for (const side of [-1, 1]) {
      const north = -HALF_D + 1.4;
      const outline: [number, number][] = [[north, -0.1], [WALL_Z, -0.1], ...ragged(WALL_Z, north, side < 0 ? 1.75 : 2.3, seed + 9 + side)];
      court.sideTops.push({ side, outline });
      const g = slab(outline, 0, 0.5).rotateY(-Math.PI / 2).translate(side > 0 ? HALF_W + 0.5 : -HALF_W, 0, 0);
      add(g, wallMaterial(looks, y0, DADO, undefined, undefined, [side, 0]), side < 0 ? "west-wall" : "east-wall");
      for (const [a, b2, low, top] of blocksOf(outline)) upright(side > 0 ? HALF_W : -HALF_W - 0.5, side > 0 ? HALF_W + 0.5 : -HALF_W, low, top, a, b2);
    }

    await pause?.();
    // ---- the portico: columns, and over them the arcade under its pierced plaster. The east bay is down.
    const col = column(carving);
    const standing = COLUMNS.map((cx) => col.clone().translate(cx, 0, PORTICO_Z));
    // the fallen one: lying where the east bay stood, its foot toward the platform's edge
    const fallen = col.clone().rotateZ(-Math.PI / 2 + 0.05).rotateY(0.5).translate(6.0, 0.12, PORTICO_Z + 1.5);
    // and one more, beside the walk outside: half in the sand, the first worked stone a diver comes on
    const out = (lx: number, lz: number): number => terrain.height(at.x - lx, at.z - lz) - y0;
    const far = col.clone().translate(0, -1.5, 0).rotateZ(-Math.PI / 2 + 0.07).rotateY(FAR_COLUMN.turn).translate(FAR_COLUMN.x, out(FAR_COLUMN.x, FAR_COLUMN.z) + 0.03, FAR_COLUMN.z);
    add(join([...standing, fallen, far]), marbleMaterial(y0, carving.texture), "columns");
    for (const along of [-0.9, 0.2, 1.1]) court.strewn.push([FAR_COLUMN.x + Math.cos(FAR_COLUMN.turn) * along, out(FAR_COLUMN.x, FAR_COLUMN.z) + 0.15, FAR_COLUMN.z - Math.sin(FAR_COLUMN.turn) * along]);
    const portico = arcadeOver(COLUMNS, PORTICO_Z, seed + 21);
    add(portico.wall, arcadeMaterial(looks, y0), "arcade");
    add(portico.screens, screenMaterial(looks, y0), "arcade-pierced");
    for (const [a, b2, low, top] of blocksOf(portico.outline)) upright(a, b2, low, top, PORTICO_Z - PORTICO_T / 2, PORTICO_Z + PORTICO_T / 2);
    // the columns: the shaft, and the capital that carries the pier
    for (const cx of COLUMNS) {
      upright(cx - 0.12, cx + 0.12, 0, 2.2, PORTICO_Z - 0.12, PORTICO_Z + 0.12);
      upright(cx - 0.18, cx + 0.18, 2.2, COLUMN_TOP, PORTICO_Z - 0.18, PORTICO_Z + 0.18);
    }
    // the bowl of the basin on its stem
    hard.push({ x: 0, y: 0.3, z: 0, rx: 0.14, ry: 0.34, rz: 0.14 }, { x: 0, y: 0.72, z: 0, rx: 0.6, ry: 0.15, rz: 0.6 });
    add(portico.trim, painted, "arcade-cornice");

    await pause?.();
    // ---- what fell: blocks of the east bay on the paving and over the platform's edge
    const rubble: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 38; i++) {
      const w = 0.22 + 0.5 * rnd();
      const g = chipped(w, 0.16 + 0.26 * rnd(), 0.2 + 0.3 * rnd(), seed + 300 + i * 7);
      g.rotateX((rnd() - 0.5) * 0.7).rotateY(rnd() * 6.28).rotateZ((rnd() - 0.5) * 0.5);
      const far = rnd();
      const x = 5.9 + (rnd() - 0.3) * 4.0;
      const z = PORTICO_Z + (rnd() - 0.6) * 4.2 * (0.4 + far);
      const outside = Math.abs(z) > HALF_D + 0.5 || x > HALF_W + 0.5;
      g.translate(x, outside ? terrain.height(at.x - x, at.z - z) - y0 + 0.08 : 0.08 + 0.2 * rnd() * (1 - far), z);
      rubble.push(g);
    }
    await pause?.();
    // ---- what the walls have shed and what the sea has brought in (review of 8 December 2026, D08: "bare
    // floor"). Along the foot of each wall lie pieces of its plaster and masonry, in drifts; a few stones lie in
    // the sand of the basin; and sand is banked against the walls, deepest in the corners.
    const dr = seeded(seed + 1601);
    const shed = (lx: number, lz: number, big: number): void => {
      const w = big * (0.6 + 0.8 * dr());
      const h = big * (0.35 + 0.5 * dr());
      const g = chipped(w, h, big * (0.5 + 0.7 * dr()), seed + 1700 + rubble.length * 3);
      g.rotateX((dr() - 0.5) * 0.9).rotateY(dr() * 6.28).rotateZ((dr() - 0.5) * 0.9);
      g.translate(lx, h * 0.32, lz);
      rubble.push(g);
      if (big > 0.2 && dr() < 0.5) court.perches.push([lx, h * 0.75, lz]);
    };
    for (let i = 0; i < SHED.pieces; i++) {
      const wall = Math.floor(dr() * 3);
      const along = dr();
      const off = 0.08 + 0.75 * dr() * dr();
      const big = SHED.small + (SHED.large - SHED.small) * dr() * dr();
      // (pieces lie in drifts along a wall, not evenly)
      if (fbm3(along * 7, wall * 3.3, 0.5, seed + 61, 2) < 0.45) continue;
      if (wall === 0) shed(-HALF_W + 0.3 + along * (HALF_W * 2 - 0.6), WALL_Z - off - big * 0.5, big);
      else shed((wall === 1 ? -1 : 1) * (HALF_W - off - big * 0.5), -HALF_D + 1.6 + along * (HALF_D + WALL_Z - 1.9), big);
    }
    for (let i = 0; i < 6; i++) {
      const a = dr() * 6.283;
      const r = 0.5 + 0.7 * dr();
      const before = court.perches.length;
      shed(Math.cos(a) * r, Math.sin(a) * r, 0.2 + 0.14 * dr());
      // (every stone in the basin carries something: nothing there stands on bare sand any more)
      if (court.perches.length === before) court.perches.push([Math.cos(a) * r, 0.1, Math.sin(a) * r]);
    }
    add(join(rubble), blocks, "rubble");
    const bankPos: number[] = [];
    const bankIdx: number[] = [];
    const bank = (x0: number, z0: number, x1: number, z1: number, ox: number, oz: number, key: number): void => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const [dx, dz] = [(x1 - x0) / len, (z1 - z0) / len];
      const nu = Math.max(2, Math.round(len / 0.14));
      const nv = 9;
      const first = bankPos.length / 3;
      for (let i = 0; i <= nu; i++) {
        const s = (i / nu) * len;
        const high = bankHeight(s, len, key, seed);
        const wide = 0.35 + 2.6 * high;
        for (let j = 0; j <= nv; j++) {
          const v = j / nv;
          const far = v * wide;
          const y = high * Math.pow(1 - v, 1.7) * (0.9 + 0.2 * fbm3(s * 2.3, far * 2.3, key, seed + 72, 2)) - 0.012 * v;
          bankPos.push(x0 + dx * s + ox * far, y, z0 + dz * s + oz * far);
        }
      }
      // (wound so that the sand faces up, whichever way the strip runs)
      const up = oz * dx - ox * dz > 0;
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++) {
          const p0 = first + i * (nv + 1) + j;
          const p1 = p0 + nv + 1;
          if (up) bankIdx.push(p0, p0 + 1, p1, p1, p0 + 1, p1 + 1);
          else bankIdx.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1);
        }
    };
    bank(-HALF_W, WALL_Z, HALF_W, WALL_Z, 0, -1, 1);
    bank(-HALF_W, -HALF_D + 1.4, -HALF_W, WALL_Z, 1, 0, 2);
    bank(HALF_W, -HALF_D + 1.4, HALF_W, WALL_Z, -1, 0, 3);
    const banks = new THREE.BufferGeometry();
    banks.setAttribute("position", new THREE.Float32BufferAttribute(bankPos, 3));
    banks.setIndex(bankIdx);
    banks.computeVertexNormals();
    add(banks, sandMaterial(), "sand-banks");

    await pause?.();
    // ---- the way in: slabs of a paved walk, in runs with sand between, fewer the farther from the steps; a kerb
    // stone here and there, tumbled. Each lies on the ground where it is, a little sunk and none quite level.
    const walk: THREE.BufferGeometry[] = [];
    const wr = seeded(seed + 913);
    const rows = Math.round((WAY.to - WAY.from) / 0.92);
    for (let r = 0; r < rows; r++) {
      const t = (r + 0.5) / rows;
      const [mx, mz] = wayAt(t);
      for (let c = -1; c <= 1; c++) {
        // (slabs are lost in patches, not one by one)
        const kept = fbm3(r * 0.33, c * 0.8, 1.7, seed + 41, 2) > 0.33 + 0.26 * t;
        const turn = (wr() - 0.5) * 0.09;
        const tip = [(wr() - 0.5) * 0.11, (wr() - 0.5) * 0.11];
        const sink = 0.02 + 0.05 * wr();
        if (!kept) continue;
        const g = chipped(0.8 + 0.06 * wr(), 0.15, 0.88 + 0.06 * wr(), seed + 500 + r * 5 + c);
        g.rotateX(tip[0]!).rotateZ(tip[1]!).rotateY(turn);
        const lx = mx + c * 0.84;
        g.translate(lx, out(lx, mz) + sink, mz);
        walk.push(g);
        if (wr() < 0.16) court.strewn.push([lx + (wr() - 0.5) * 0.5, out(lx, mz) + sink + 0.09, mz + (wr() - 0.5) * 0.5]);
      }
      for (const side of [-1, 1]) {
        if (wr() > 0.2) continue;
        const g = chipped(0.3 + 0.2 * wr(), 0.24 + 0.1 * wr(), 0.42 + 0.3 * wr(), seed + 700 + r * 3 + side);
        g.rotateX((wr() - 0.5) * 0.8).rotateY(wr() * 6.28).rotateZ((wr() - 0.5) * 0.6);
        const lx = mx + side * (WAY.wide / 2 + 0.25 + 0.9 * wr() * wr());
        g.translate(lx, out(lx, mz) + 0.07, mz + (wr() - 0.5) * 0.6);
        walk.push(g);
      }
    }
    add(join(walk), blocks, "walk");

    await pause?.();
    // ---- the astrolabe on its stand, east of the basin: its face to the way in and to the sun
    const stand = new THREE.Group();
    stand.name = "astrolabe-stand";
    stand.position.set(ASTROLABE[0], 0, ASTROLABE[1]);
    stand.rotation.y = Math.atan2(ASTROLABE[2], ASTROLABE[3]);
    const standG = instrumentStand();
    const standMesh = new THREE.Mesh(standG, marble);
    standMesh.castShadow = standMesh.receiveShadow = true;
    stand.add(standMesh);
    court.triangles += standG.getAttribute("position").count / 3;
    const astrolabe = new Astrolabe(medium, textureSize);
    astrolabe.group.scale.setScalar(INSTRUMENT.scale);
    astrolabe.group.position.set(0, INSTRUMENT.y, 0);
    stand.add(astrolabe.group);
    court.group.add(stand);
    // the stand, and the instrument on it: a thin disc, so that a diver can come to an arm's length of its face
    hard.push({ x: ASTROLABE[0], y: 0.42, z: ASTROLABE[1], rx: 0.33, ry: 0.42, rz: 0.33 }, { x: ASTROLABE[0], y: 1.3, z: ASTROLABE[1], rx: 0.5, ry: 0.5, rz: 0.06, yaw: stand.rotation.y });
    court.astrolabe = astrolabe;
    court.triangles += astrolabe.triangles;
    return court;
  }

  /**
   * The court's pieces standing alone on a level floor, for the test room: each built by the same code and of the
   * same materials as in the court, and turned as the court is (its face toward +z in the world). One column with
   * its capital; one bay of the arcade whole; a length of the far wall with its carved panel; a run of the cornice
   * on a stub of wall, low enough to be seen from under.
   */
  static async pieces(media: Media | undefined, medium: Medium, at: { x: number; z: number }, floor: number, seed: number, textureSize = 2048): Promise<Record<PieceName, Piece>> {
    const looks = await looksOf(media, seed, textureSize, medium);
    const carving = capitalCarving();
    const stand = (name: string): THREE.Group => {
      const g = new THREE.Group();
      g.name = name;
      g.position.set(at.x, floor, at.z);
      g.rotation.y = Math.PI;
      return g;
    };
    const put = (g: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material): void => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
    };
    const painted = corniceMaterial(looks, floor);
    const marble = marbleMaterial(floor, carving.texture);
    const capital = stand("court:capital");
    put(capital, column(carving), marble);
    const bay = stand("court:bay");
    const side = COLUMNS[1] - COLUMNS[0];
    const pair = [-side / 2, side / 2];
    const over = arcadeOver(pair, 0);
    put(bay, join(pair.map((cx) => column(carving).translate(cx, 0, 0))), marble);
    put(bay, over.wall, arcadeMaterial(looks, floor));
    put(bay, over.screens, screenMaterial(looks, floor));
    put(bay, over.trim, painted);
    const panel = stand("court:panel");
    const high = PANEL[1] + 0.4;
    put(panel, slab([[-1.6, -0.1], [1.6, -0.1], [1.6, high], [-1.6, high]], 0, WALL_T), wallMaterial(looks, floor, DADO, PANEL, undefined, [0, 1]));
    const muqarnas = stand("court:muqarnas");
    const run = cornice(2.6, 0.14, 3);
    const top = 2.3;
    put(muqarnas, slab([[-1.3, -0.1], [1.3, -0.1], [1.3, top], [-1.3, top]], 0, 0.4), wallMaterial(looks, floor, 0, undefined, undefined, [0, 1]));
    put(muqarnas, run.geometry.translate(-1.3, top - run.high, 0), painted);
    // the instrument on its stand, its face to the south as the others face: one instrument, shown shut and shown open
    const instrument = new THREE.Group();
    instrument.name = "court:astrolabe";
    instrument.position.set(at.x, floor, at.z);
    put(instrument, instrumentStand(), marbleMaterial(floor));
    const astrolabe = new Astrolabe(medium, textureSize);
    astrolabe.group.scale.setScalar(INSTRUMENT.scale);
    astrolabe.group.position.set(0, INSTRUMENT.y, 0);
    instrument.add(astrolabe.group);
    const seen = { wide: 1.0, tall: INSTRUMENT.y + INSTRUMENT.scale * 1.7, detail: { y: INSTRUMENT.y + 0.12, out: 0.03 } };
    // The materials side by side under one light (review of 8 December 2026, D12: "surfaces all scatter light
    // alike"): of each, an upright slab, and of most a ball before it, so that a flat and a round of every material
    // are seen in the same sun, the same water and the same lamp. Each is the material the sea itself uses, made
    // by the same function. They are shown three times: the whole row with the tile for its detail, then the
    // metals close, then the stones close.
    const row = new THREE.Group();
    row.name = "court:materials";
    row.position.set(at.x, floor, at.z);
    await media?.loadPairs(["coral_mud_01"]);
    const rock = media?.pair("coral_mud_01");
    const samples: { name: string; material: THREE.Material; ball: boolean }[] = [
      ...(rock ? [{ name: "rock", material: builtRockMaterial(rock, 0.85, 0.16), ball: true }] : []),
      { name: "marble", material: marbleMaterial(floor), ball: true },
      { name: "plaster", material: wallMaterial(looks, floor, 0, undefined), ball: true },
      { name: "carved plaster", material: wallMaterial(looks, floor, 0, [0.03, 0.69]), ball: false },
      { name: "tile", material: wallMaterial(looks, floor, MATERIALS.tall - CREST - 0.04, undefined), ball: false },
      { name: "brass", material: brass(medium), ball: true },
      { name: "gold", material: goldMaterial(medium, false), ball: true },
    ];
    const east = (name: string): number => (samples.findIndex((sample) => sample.name === name) - (samples.length - 1) / 2) * MATERIALS.step;
    for (const sample of samples) {
      const x = east(sample.name);
      const slabOf = box(MATERIALS.wide, MATERIALS.tall, 0.07, x, 0, 0);
      // (the rock's material reads how deep each point lies in its own hollows; a flat face has none)
      slabOf.setAttribute("cavity", new THREE.BufferAttribute(new Float32Array(slabOf.getAttribute("position").count), 1));
      put(row, slabOf, sample.material);
      if (!sample.ball) continue;
      const ball = new THREE.SphereGeometry(MATERIALS.ball, 64, 40).translate(x, MATERIALS.ball, MATERIALS.before);
      ball.setAttribute("cavity", new THREE.BufferAttribute(new Float32Array(ball.getAttribute("position").count), 1));
      put(row, ball, sample.material);
    }
    // (and a square of the paving lying before the tile: of the open floor, between the basin's border and the court's)
    put(row, box(0.6, 0.04, 0.6, east("tile"), 0, MATERIALS.before + 0.5), pavingMaterial(looks, at.x + east("tile") - 1.9, at.z + MATERIALS.before + 0.5));
    const shown = { group: row, wide: samples.length * MATERIALS.step, tall: MATERIALS.tall };
    return {
      "court:materials": { ...shown, detail: { y: 0.3, out: 0.035, x: east("tile") }, aslant: { yaw: 52, pitch: 14, far: 1.7 } },
      "court:metals": { ...shown, detail: { y: 0.42, out: 0.035, x: east("brass") }, aslant: { yaw: 64, pitch: 6, far: 0.9 } },
      "court:stones": { ...shown, detail: { y: 0.42, out: 0.035, x: east("rock") }, aslant: { yaw: -58, pitch: 6, far: 0.9 } },
      "court:astrolabe": { group: instrument, ...seen, aslant: { yaw: 152, pitch: 4, far: 1.25 }, prepare: () => astrolabe.set(0, 0) },
      "court:astrolabe-open": { group: instrument, ...seen, aslant: { yaw: 58, pitch: 10, far: 1.5 }, prepare: () => astrolabe.set(1, -0.33) },
      "court:capital": { group: capital, wide: 0.5, tall: COLUMN_TOP, detail: { y: (CAPITAL_FOOT + CAPITAL_TOP) / 2, out: 0.18 }, aslant: { yaw: 38, pitch: 24, far: 0.75 } },
      "court:bay": { group: bay, wide: side + PIER, tall: ARCADE_TOP + 0.12, detail: { y: (SPRING + FRIEZE[0]) / 2 + 0.3, out: PORTICO_T / 2 }, aslant: { yaw: 40, pitch: 22, far: 2.6 } },
      "court:panel": { group: panel, wide: 3.2, tall: high, detail: { y: (PANEL[0] + PANEL[1]) / 2, out: 0 }, aslant: { yaw: 62, pitch: 4, far: 1.1 } },
      "court:muqarnas": { group: muqarnas, wide: 2.6, tall: top + 0.12, detail: { y: top - run.high / 2, out: reach(0.14, 3) }, aslant: { yaw: 25, pitch: 48, far: 0.9 } },
    };
  }

  /**
   * Where the museum's records are met in the court: each a record the museum holds, a place in the world and a
   * reach in metres. `note` names the line that says what is DIVE's own there; `also` are other records the place
   * has to do with.
   */
  plaques(): { id: string; x: number; y: number; z: number; r: number; note: string; also: string[] }[] {
    const at = (lx: number, ly: number, lz: number): { x: number; y: number; z: number } => ({ x: this.x - lx, y: this.floor + ly, z: this.z - lz });
    return [
      { id: "building/alhambra", ...at(0, 1.6, -6.4), r: 3.4, note: "own_court", also: ["place/granada", "polity/emirate-of-granada"] },
      // (the group is turned half round: a place given here at x stands at −x in the world)
      { id: "concept/islamic-geometric-patterns", ...at(3.0, 0.9, 3.9), r: 2.2, note: "own_tile", also: ["concept/zellij"] },
      { id: "invention/muqarnas", ...at(0, 4.2, 4.2), r: 3.2, note: "own_muqarnas", also: ["invention/kashi-muqarnas-mensuration"] },
      { id: "object/astrolabe-umar-ibn-yusuf", ...at(ASTROLABE[0] + ASTROLABE[2] * 1.2, 1.3, ASTROLABE[1] + ASTROLABE[3] * 1.2), r: 2.9, note: "own_astrolabe", also: ["invention/ibn-al-saffar-astrolabe-manual", "invention/universal-astrolabe-al-zarqali", "person/al-zarqali"] },
    ];
  }

  /** Each frame: what moves in the court (the instrument opens as the diver comes to it, and its rete turns). */
  update(time: number, eye: { x: number; y: number; z: number }): void {
    this.astrolabe?.update(time, eye);
  }

  /** Where a diver cannot pass: the standing masonry, in the world. */
  solids(): Solid[] {
    // (the court is turned half round: what was built at x stands at −x; a block or a disc turned half round is itself)
    return this.hard.map((h) => ({ ...h, x: this.x - h.x, y: this.floor + h.y, z: this.z - h.z }));
  }

  /** The height of what the court gives a diver to swim over (its paving, its steps), or nothing outside it. */
  floorAt(x: number, z: number): number | null {
    const lx = this.x - x;
    const lz = this.z - z;
    if (Math.abs(lx) <= HALF_W + 0.5 && Math.abs(lz) <= HALF_D + 0.5) return this.floor;
    // the four steps down toward the north
    for (let k = 0; k < 4; k++) {
      const far = -HALF_D - 0.71 - k * 0.42;
      if (Math.abs(lx) <= 3.5 + k * 0.45 && lz <= far + 0.21 && lz > far - 0.21) return this.floor - 0.06 - k * 0.2;
    }
    return null;
  }

  /**
   * The heads of reef that have grown up beside the court, in the world. The first stands west of the way in,
   * between the court and the gap in the reef: from that gap it hides the western bays, so that the court is not
   * seen whole until a diver has come round it. Then one beyond it toward the court's west end, one east of the
   * hoard, one at the foot of the eastern spur, one at each end and one behind the far wall, seen through its
   * doorway.
   */
  /** The height of the court's floor where it stands: a step over the highest ground under it. */
  static floorOver(terrain: Terrain, at: { x: number; z: number }): number {
    let high = -1e9;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) high = Math.max(high, terrain.height(at.x + (i / 4) * (HALF_W + 1), at.z + (j / 4) * (HALF_D + 1)));
    return high + 0.35;
  }

  /**
   * The reef grown against the court (review of 8 December 2026, D08: "the court does not belong to the reef"). The
   * reef keeps the court's ground clear, and that left a ring of bare sand round the masonry: a ruin set down on a
   * beach. These are heads of rock that stand against the outside of its walls, the clearing notwithstanding: a
   * broken line along each flank, lapping the low walls, and larger ones behind the far wall. None stands before
   * the court, where the steps, the way in and the hoard are; none inside it; and the doorway in the far wall is
   * left open to the water behind (the lower heads of the outer line may lie across it, further out). Each is set so
 * far out that it bites into the wall by less than the wall is thick.
   */
  static against(terrain: Terrain, at: { x: number; z: number }, seed: number): { x: number; z: number; wide: number; top: number; yaw: number }[] {
    const floor = Court.floorOver(terrain, at);
    const rnd = seeded(seed + 1203);
    const out: { x: number; z: number; wide: number; top: number; yaw: number }[] = [];
    const put = (lx: number, lz: number, wide: number, over: number): void => {
      out.push({ x: at.x - lx, z: at.z - lz, wide, top: floor + over, yaw: rnd() * 6.283 });
    };
    // Along each flank two lines. Against the wall, narrow steep heads: a head is a dome, and only a narrow one has
    // its height where it meets the wall (a broad one set as far out touched the wall with its rim, and stood beside
    // it as a mound). Outside them broader, lower ones that lap the first: the reef comes up to the wall in steps.
    const flank = HALF_W + 0.5;
    for (const side of [-1, 1]) {
      let lz = -HALF_D + 0.6 + 1.2 * rnd();
      while (lz < HALF_D + 1.0) {
        const wide = 1.2 + 1.1 * rnd();
        // (the low walls stand 1.75 m and 2.3 m over the floor: the rock comes part of the way up them)
        put(side * (flank + wide * 0.5 - AGAINST.bite), lz + wide * 0.5, wide, 0.3 + (side < 0 ? 1.2 : 1.7) * rnd());
        if (rnd() < 0.7) {
          const outer = 2.0 + 1.6 * rnd();
          put(side * (flank + wide * 0.6 + outer * 0.3 + 0.4 * rnd()), lz + wide * (0.2 + 0.6 * rnd()), outer, -0.6 + 0.9 * rnd());
        }
        lz += wide * (0.55 + 0.5 * rnd() * rnd());
      }
    }
    // Behind the far wall the platform leaves a ledge, and the rock stands on it and against the wall's back, biting
    // into the wall by less than a third of its thickness; lower heads outside, as on the flanks.
    const back = HALF_D + 0.5;
    let lx = -HALF_W - 0.5 + rnd();
    while (lx < HALF_W + 0.5) {
      const wide = 1.6 + 2.0 * rnd();
      const open = Math.abs(lx + wide * 0.5) > AGAINST.door + wide * 0.5;
      if (open) put(lx + wide * 0.5, back + wide * 0.5 - AGAINST.ledge, wide, 0.8 + 2.2 * rnd());
      if (rnd() < 0.6) {
        const outer = 2.2 + 1.8 * rnd();
        put(lx + wide * (0.2 + 0.6 * rnd()), back + wide * 0.5 + outer * 0.3 + 0.5 * rnd(), outer, -0.5 + 0.9 * rnd());
      }
      lx += wide * (0.6 + 0.6 * rnd() * rnd());
    }
    return out;
  }

  static bommies(at: { x: number; z: number }): { x: number; z: number; r: number; h: number }[] {
    const local: [number, number, number, number][] = [
      [6.3, -19.3, 3.4, 3.2],
      [12.6, -11.6, 3.2, 2.4],
      [-11.5, -12.6, 3.0, 2.2],
      [-10.5, -25.5, 2.4, 1.7],
      [17.2, -1.0, 3.2, 2.4],
      [-15.6, 4.2, 3.0, 2.1],
      [-3.0, 17.4, 4.0, 3.0],
    ];
    return local.map(([lx, lz, r, h]) => ({ x: at.x - lx, z: at.z - lz, r, h }));
  }

  /**
   * Where the reef has a footing on the court: the tops of its walls, the fallen blocks, the foot of the platform.
   * Points in the world with the way each faces, for whoever sets corals (the glaze, the marble and the paving are
   * left clean: nothing settles on them so readily).
   */
  footings(seed: number): { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] {
    const rnd = seeded(seed + 311);
    const out: { x: number; y: number; z: number; nx: number; ny: number; nz: number; cover: number; most?: number }[] = [];
    // (a ledge of masonry is narrow: what grows on it stays small)
    const put = (lx: number, ly: number, lz: number, cover: number, most = 0.4): void => {
      out.push({ x: this.x - lx, y: this.floor + ly, z: this.z - lz, nx: 0, ny: 1, nz: 0, cover, most });
    };
    for (let i = 0; i < 46; i++) put(-5 + rnd() * (HALF_W + 5), WALL_H + 0.12, WALL_Z - 0.5 + rnd() * (WALL_T + 0.5), 0.75);
    for (let i = 0; i < 30; i++) put(COLUMNS[0] + rnd() * (COLUMNS[COLUMNS.length - 1]! - 0.6 - COLUMNS[0]), ARCADE_TOP + 0.12, PORTICO_Z - 0.4 + rnd() * 0.6, 0.7, 0.34);
    // on the low side walls: on the top each has where it is broken, and not at the height it once had (set at that
    // height, a colony over a gap in the wall hung in the water)
    for (const { side, outline } of this.sideTops)
      for (let i = 0; i < 14; i++) {
        const lz = -HALF_D + 1.6 + rnd() * (HALF_D + WALL_Z - 1.8);
        const top = topOf(outline, lz);
        // (nor astride a step in the wall's top)
        if (top === undefined || topOf(outline, lz - 0.22) !== top || topOf(outline, lz + 0.22) !== top) continue;
        put(side > 0 ? HALF_W + 0.25 : -HALF_W - 0.25, top - 0.02, lz, 0.6);
      }
    for (let i = 0; i < 18; i++) put(5.9 + (rnd() - 0.3) * 3.6, 0.3 + 0.2 * rnd(), PORTICO_Z + (rnd() - 0.6) * 3, 0.7);
    // on the stone that lies outside, along the way in (small: a slab is a narrow footing, and the walk is to be read)
    for (const [lx, ly, lz] of this.strewn ?? []) put(lx, ly, lz, 0.6, 0.3);
    // on the stones that lie inside the court: at the walls' feet and in the basin (nothing is set on bare sand)
    for (const [lx, ly, lz] of this.perches) put(lx, ly, lz, 0.9, 0.34);
    // round the foot of the platform, thickest behind the far wall and at the corners
    for (let i = 0; i < 50; i++) {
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
    return { at: [this.x, Number(this.floor.toFixed(2)), this.z], triangles: Math.round(this.triangles), astrolabe: this.astrolabe ? { at: [this.x - ASTROLABE[0], Number((this.floor + 1.3).toFixed(2)), this.z - ASTROLABE[1]], open: Number(this.astrolabe.open.toFixed(2)), triangles: Math.round(this.astrolabe.triangles) } : null };
  }
}
