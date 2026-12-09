// The hoard: what lies on the sand before the Court of Patterns (founder's instruction, 8 December 2026: treasure on
// the ocean floor with bright jewellery, and beside it books bound in gold).
//
// Two iron-bound chests, one standing open and one fallen on its side, with what they held poured out: gold coin,
// cut stones of six colours, strings of pearls, a ewer, a bowl and bangles of gold. Beside them, the books: stacks
// of bound volumes with gilt covers, tooled as the binders of the Islamic world tooled them, with a frame, an almond
// medallion in the middle with a pendant above and below, and a piece in each corner, and with the flap that folds
// over the fore-edge. The books are the larger treasure, which is why they are here.
//
// It is DIVE's own invention and stands for no find and no object in a collection. There is no writing on anything
// and no imitation of writing; the coins are blank discs with a rim, the covers carry ornament only, and no book is
// marked as any book. Like the astrolabe, it is made larger than life (the books are half as large again as a real
// folio) so that it reads from across the sand.
//
// Gold does not corrode in the sea, so the gold is bright where everything else is dulled: the wood is dark and
// soft-edged, the iron is brown, and sand has settled on whatever faces up.
import * as THREE from "three/webgpu";
import { abs, attribute, dot, float, length, max, min, mix, mx_fractal_noise_float, mx_noise_float, mx_worley_noise_float, normalView, normalWorld, normalize, positionWorld, pow, reflectVector, sin, smoothstep, uv, vec2, vec3 } from "three/tsl";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import { bumped } from "../floor";
import { type Medium, daylight } from "../optics";
import { seeded } from "../reef/rocks";
import { luma } from "../surfaces";
import type { F, V2, V3 } from "../tsl";
import { surroundings } from "./astrolabe";
import { seen } from "./court";

// ---------------------------------------------------------------------------------------------------------------
// Putting shapes together

type G = THREE.BufferGeometry;
/** One geometry out of many: positions, normals, texture coordinates and `tool` (1 where a cover is tooled). */
function join(parts: G[]): G {
  const pos: number[] = [];
  const nor: number[] = [];
  const tex: number[] = [];
  const tool: number[] = [];
  for (const part of parts) {
    const g = part.index ? part.toNonIndexed() : part;
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    const p = g.getAttribute("position");
    const n = g.getAttribute("normal");
    const t = g.getAttribute("uv");
    const k = g.getAttribute("tool");
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      nor.push(n.getX(i), n.getY(i), n.getZ(i));
      tex.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0);
      tool.push(k ? k.getX(i) : 0);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.Float32BufferAttribute(tex, 2));
  out.setAttribute("tool", new THREE.Float32BufferAttribute(tool, 1));
  return out;
}
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0): G => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const placed = (g: G, m: THREE.Matrix4): G => g.applyMatrix4(m);
const pose = (x: number, y: number, z: number, yaw = 0, pitch = 0, roll = 0, scale = 1): THREE.Matrix4 =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, "YXZ")), new THREE.Vector3(scale, scale, scale));

// ---------------------------------------------------------------------------------------------------------------
// The chest

const CHEST = { w: 1.15, d: 0.72, h: 0.6, wall: 0.05 } as const;
interface Parts {
  wood: G[];
  iron: G[];
}
/** A barrel-lidded chest standing at the origin with its front to +z, and its lid by itself: half a barrel lying
 *  with its flat side down, as it lies on the chest when the chest is shut. */
function chest(): { body: Parts; lid: Parts } {
  const { w, d, h, wall } = CHEST;
  const wood: G[] = [];
  const iron: G[] = [];
  // the body: a floor and four walls of plank
  wood.push(box(w, wall, d), box(w, h, wall, 0, 0, d / 2 - wall / 2), box(w, h, wall, 0, 0, -d / 2 + wall / 2), box(wall, h, d, -w / 2 + wall / 2, 0, 0), box(wall, h, d, w / 2 - wall / 2, 0, 0));
  // its bands, front and back, and the plates at its corners
  for (const x of [-0.4, 0, 0.4]) iron.push(box(0.075, h + 0.01, 0.014, x, 0, d / 2 + 0.006), box(0.075, h + 0.01, 0.014, x, 0, -d / 2 - 0.006));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) iron.push(box(0.11, 0.16, 0.11, sx * (w / 2 - 0.049), 0, sz * (d / 2 - 0.049)), box(0.11, 0.12, 0.11, sx * (w / 2 - 0.049), h - 0.12, sz * (d / 2 - 0.049)));
  // the rail under the lid, and the plate of the lock
  iron.push(box(w + 0.02, 0.05, 0.016, 0, h - 0.05, d / 2 + 0.007), box(0.13, 0.17, 0.03, 0, h - 0.2, d / 2 + 0.012));
  // a ring at each end to carry it by
  for (const s of [-1, 1]) iron.push(new THREE.TorusGeometry(0.075, 0.014, 8, 20).rotateY(Math.PI / 2).translate(s * (w / 2 + 0.018), h * 0.56, 0));
  // the lid: half a barrel of plank, an inch and a half thick, with a board closing each end
  // (a cylinder is made standing; laid along x, the half of it that was toward +x is the half that is up)
  const r = d / 2;
  const lid: Parts = { wood: [], iron: [] };
  const half = (radius: number, length: number): G => new THREE.CylinderGeometry(radius, radius, length, 28, 1, true, 0, Math.PI).rotateZ(Math.PI / 2);
  lid.wood.push(half(r, w), half(r - 0.04, w - 0.08), box(w, 0.012, 0.04, 0, -0.006, r - 0.02), box(w, 0.012, 0.04, 0, -0.006, -r + 0.02));
  for (const s of [-1, 1]) lid.wood.push(new THREE.CircleGeometry(r, 20, 0, Math.PI).rotateY((s * Math.PI) / 2).translate((s * w) / 2, 0, 0), new THREE.CircleGeometry(r - 0.04, 20, 0, Math.PI).rotateY((s * Math.PI) / 2).translate(s * (w / 2 - 0.04), 0, 0));
  for (const x of [-0.4, 0, 0.4]) lid.iron.push(half(r + 0.009, 0.075).translate(x, 0, 0));
  lid.iron.push(box(w + 0.02, 0.045, 0.016, 0, 0, r + 0.007));
  return { body: { wood, iron }, lid };
}
/** Where a lid sits on its chest, thrown back by `open` radians about the hinge along the back edge. */
const hinged = (open: number): THREE.Matrix4 => new THREE.Matrix4().makeTranslation(0, CHEST.h, -CHEST.d / 2).multiply(new THREE.Matrix4().makeRotationX(-open)).multiply(new THREE.Matrix4().makeTranslation(0, 0, CHEST.d / 2));

// ---------------------------------------------------------------------------------------------------------------
// The heaps

/** A heap of coin: a mound over an ellipse, `top` high at its middle, lumpy, with a soft foot. */
function heap(rx: number, rz: number, top: number, key: number, rings = 22, around = 44): { g: G; at: (u: number, a: number) => THREE.Vector3 } {
  const rnd = seeded(key);
  const lump = Array.from({ length: 9 }, () => [rnd() * Math.PI * 2, 0.3 + rnd() * 0.6, 0.5 + rnd() * 0.5] as const);
  const at = (u: number, a: number): THREE.Vector3 => {
    let y = top * Math.pow(Math.max(0, 1 - u * u), 0.75);
    for (const [la, lr, lh] of lump) {
      const dx = u * Math.cos(a) - lr * Math.cos(la);
      const dz = u * Math.sin(a) - lr * Math.sin(la);
      y += top * 0.22 * lh * Math.exp(-(dx * dx + dz * dz) / 0.05) * (1 - u * u);
    }
    const wob = 1 + 0.08 * Math.sin(a * 3 + key) + 0.05 * Math.sin(a * 7 + key * 1.7);
    return new THREE.Vector3(u * rx * wob * Math.cos(a), y, u * rz * wob * Math.sin(a));
  };
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= around; j++) pos.push(...at(i / rings, (j / around) * Math.PI * 2).toArray());
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < around; j++) {
      const a = i * (around + 1) + j;
      const b = a + around + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return { g, at };
}

// ---------------------------------------------------------------------------------------------------------------
// The books

const BOOK = { w: 0.44, h: 0.6, cover: 0.016 } as const;
interface Volume {
  gilt: G[];
  leaves: G[];
}
/** A bound book lying flat: its spine along z at −x, its front cover up. `t` is its thickness; `flap` gives it the
 *  flap that folds over the fore-edge. Only the two boards are tooled. */
function book(t: number, flap: boolean, scale = 1): Volume {
  const w = BOOK.w * scale;
  const h = BOOK.h * scale;
  const c = BOOK.cover;
  const board = (y: number): G => {
    const g = box(w, c, h, 0, y, 0);
    // (a box's corners come face by face: +x, −x, +y, −y, +z, −z, four to a face; the boards' own faces are the
    // third and the fourth)
    const tool = new Float32Array(24);
    for (let i = 8; i < 16; i++) tool[i] = 1;
    g.setAttribute("tool", new THREE.Float32BufferAttribute(tool, 1));
    return g;
  };
  const gilt: G[] = [board(0), board(t - c)];
  // the spine, a little rounded
  gilt.push(new THREE.CylinderGeometry(t / 2, t / 2, h, 10, 1, false, Math.PI, Math.PI).rotateX(Math.PI / 2).scale(0.42, 1, 1).translate(-w / 2 + 0.002, t / 2, 0));
  if (flap) {
    gilt.push(box(c, t, h, w / 2 - c / 2, 0, 0));
    // the tongue of the flap, lying on the front board with its point toward the spine
    const tongue = new THREE.Shape();
    tongue.moveTo(0, -h / 2);
    tongue.lineTo(0, h / 2);
    tongue.lineTo(-w * 0.2, h * 0.5);
    tongue.lineTo(-w * 0.4, 0);
    tongue.lineTo(-w * 0.2, -h * 0.5);
    tongue.closePath();
    gilt.push(new THREE.ExtrudeGeometry(tongue, { depth: 0.006, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(w / 2, t, 0));
  }
  const leaves: G[] = [box(w - 0.03, t - 2 * c, h - 0.035, 0.004, c, 0)];
  return { gilt, leaves };
}

// ---------------------------------------------------------------------------------------------------------------
// Surfaces

/** The light a surface gets from above at its depth, to give back as its own where a lit colour would be too dim. */
const day = (m: Medium): V3 => m.e0.mul(daylight(m, max(positionWorld.y.negate(), 0) as unknown as F)) as unknown as V3;
/** That light as a surface of its own colour would give it back: a share of it, not all of it. */
const LIT = 1 / Math.PI;
/**
 * What gold mirrors. Sea water takes the red out of daylight, and gold lit by what is left is a pale green; a diver
 * still sees it as gold, because the eye corrects for the colour of the light. A picture does not, so the light gold
 * gives back is brought part of the way to white here. It is a liberty, and it is taken for gold alone.
 */
const goldLight = (m: Medium): V3 => {
  const round = surroundings(m);
  return mix(round, vec3(luma(round)), 0.62) as unknown as V3;
};
const GOLD = vec3(1.0, 0.56, 0.1);
const GOLD_PALE = vec3(1.0, 0.72, 0.24);
/** Sand settled on what faces up, in patches. */
const settled = (p: V3): F => smoothstep(0.5, 0.95, (normalWorld as unknown as V3).y).mul(smoothstep(-0.25, 0.35, mx_fractal_noise_float(p.mul(9), 3, 2, 0.5))) as unknown as F;
const SAND = vec3(0.62, 0.56, 0.43);

/** A normal bent by a height that is known only as a number at each point (the rule the seabed uses), handed to the
 *  material in the eye's frame. `depth` is the height in metres of a rise of one. */
const embossed = (height: F, depth: number): V3 => seen(bumped(normalWorld as unknown as V3, positionWorld as unknown as V3, height.mul(depth) as unknown as F));

function woodMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  const p = positionWorld as unknown as V3;
  // planks run along the chest; the grain is long and the wood is dark with water
  const grain = mx_fractal_noise_float(vec3(p.x.mul(3), p.y.mul(38), p.z.mul(38)), 3, 2, 0.55).mul(0.5).add(0.5);
  const plank = smoothstep(0.0, 0.06, abs(sin(p.y.mul(26)))).mul(0.35).add(0.65);
  const sand = settled(p);
  material.colorNode = mix(mix(vec3(0.085, 0.052, 0.03), vec3(0.2, 0.125, 0.07), grain).mul(plank), SAND, sand.mul(0.7));
  material.roughnessNode = mix(float(0.78), float(0.95), sand);
  material.metalnessNode = float(0);
  return material;
}

function ironMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  const p = positionWorld as unknown as V3;
  const rust = mx_fractal_noise_float(p.mul(14), 4, 2, 0.55).mul(0.5).add(0.5);
  const sand = settled(p);
  // brass bands gone brown, brighter where they are rubbed at the edges of the pits
  material.colorNode = mix(mix(vec3(0.16, 0.1, 0.045), vec3(0.5, 0.34, 0.12), smoothstep(0.45, 0.8, rust)), SAND, sand.mul(0.6));
  material.metalnessNode = smoothstep(0.45, 0.8, rust).mul(0.75).mul(float(1).sub(sand));
  material.roughnessNode = mix(float(0.42), float(0.9), smoothstep(0.7, 0.3, rust));
  material.envNode = surroundings(m);
  return material;
}

/** Gold: bright, because the sea does not touch it. `coined` gives it the relief of a heap of coin. */
export function goldMaterial(m: Medium, coined: boolean): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  const p = positionWorld as unknown as V3;
  const tone = mx_noise_float(p.mul(31)).mul(0.5).add(0.5);
  let colour: V3 = mix(GOLD, GOLD_PALE, tone) as unknown as V3;
  let rough: F = mix(float(0.22), float(0.36), mx_noise_float(p.mul(90)).mul(0.5).add(0.5)) as unknown as F;
  if (coined) {
    // a heap of coin seen as one surface: each cell a coin lying its own way, dark in the gaps between
    const cell = mx_worley_noise_float(p.mul(21)) as unknown as F;
    const gap = smoothstep(0.34, 0.5, cell);
    colour = colour.mul(mix(float(1), float(0.16), gap)) as unknown as V3;
    rough = mix(rough, float(0.65), gap) as unknown as F;
    // (each coin a flat face with an edge, lying a little its own way)
    material.normalNode = embossed(gap.oneMinus().add(mx_noise_float(p.mul(9)).mul(0.6)), 0.011);
  }
  material.colorNode = colour;
  material.metalnessNode = float(1);
  material.roughnessNode = rough;
  material.envNode = goldLight(m);
  // a little of the day given back, so that gold in a shadow is still gold
  material.emissiveNode = colour.mul(luma(day(m))).mul(0.045);
  return material;
}

/**
 * A cut stone of one colour: it mirrors the sea, and each face throws back its own share of the light inside it.
 * `glow` is the share of that light a stone gives back in its own colour whatever the colour of the light that
 * reaches it. A ruby does this: under the blue-green light of deep water it shines red by fluorescence, which is
 * why it is still red there. The smaller shares given to the other stones are a liberty, taken so that the hoard
 * keeps its colours at this depth.
 */
function gemMaterial(m: Medium, rgb: readonly [number, number, number], glow: number): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  material.flatShading = true;
  const colour = vec3(...rgb);
  const n = normalWorld as unknown as V3;
  const r = reflectVector as unknown as V3;
  const light = mix(day(m), vec3(luma(day(m))), glow) as unknown as V3;
  // the fire of a stone: faces that happen to send the sun to the eye flash, the rest glow in the stone's colour
  const facet = pow(abs(dot(n, normalize(vec3(0.31, 0.83, 0.46)))), 2.2) as unknown as F;
  const flash = pow(max(dot(r, m.sunWater), 0), 70).mul(6) as unknown as F;
  const twinkle = sin(m.time.mul(2.3).add(positionWorld.x.mul(41)).add(positionWorld.z.mul(37))).mul(0.5).add(0.5) as unknown as F;
  material.colorNode = colour.mul(0.4);
  material.metalnessNode = float(0.1);
  material.roughnessNode = float(0.06);
  material.envNode = surroundings(m).mul(0.9);
  material.emissiveNode = colour.mul(light).mul(LIT).mul(facet.mul(1.25).add(0.22)).add(mix(colour, vec3(1, 1, 1), 0.5).mul(light).mul(LIT).mul(flash).mul(twinkle.mul(0.7).add(0.3)));
  return material;
}

function pearlMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const n = normalView as unknown as V3;
  // the lustre of a pearl: a soft rose and a soft green that change with the angle
  const sheen = mix(vec3(1.0, 0.9, 0.9), vec3(0.88, 1.0, 0.95), n.z.mul(n.z));
  material.colorNode = vec3(0.8, 0.78, 0.74).mul(sheen);
  material.metalnessNode = float(0.1);
  material.roughnessNode = float(0.2);
  material.envNode = surroundings(m).mul(0.8);
  material.emissiveNode = vec3(0.92, 0.9, 0.86).mul(day(m)).mul(0.03);
  return material;
}

/**
 * A gilt cover, tooled. On the boards (where `tool` is 1): a frame of two lines, an almond medallion with a lobed
 * edge in the middle, a pendant above it and below, and a quarter of the medallion in each corner; inside them a
 * ground of small scrolls. All of it is pressed into the gold, so it shows as shadow and as a change of polish.
 */
function giltMaterial(m: Medium): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  const t = uv() as unknown as V2;
  const tooled = attribute("tool", "float") as unknown as F;
  const ratio = BOOK.h / BOOK.w;
  // the board, measured from its middle: x across (half a width is 0.5), y along (half a height is 0.5 × ratio)
  const q = vec2(t.x.sub(0.5), t.y.sub(0.5).mul(ratio)) as unknown as V2;
  const edge = min(float(0.5).sub(abs(q.x)), float(0.5 * ratio).sub(abs(q.y))) as unknown as F;
  const line = (d: F, at: number, w: number): F => smoothstep(w, w * 0.4, abs(d.sub(at))) as unknown as F;
  const frame = max(line(edge, 0.045, 0.007), line(edge, 0.072, 0.004)) as unknown as F;
  // an almond: where two circles overlap; its edge is cut into lobes
  const almond = (c: V2, half: number, long: number): F => {
    const d = c.div(vec2(half, long)) as unknown as V2;
    const reach = float(0.62);
    const two = max(length(vec2(d.x.sub(reach), d.y)), length(vec2(d.x.add(reach), d.y))) as unknown as F;
    const lobes = sin(d.y.mul(9.5)).mul(0.035) as unknown as F;
    return two.sub(1.18).add(lobes) as unknown as F;
  };
  const centre = almond(q, 0.19, 0.3);
  const pendant = min(almond(vec2(q.x, q.y.sub(0.4)) as unknown as V2, 0.05, 0.075), almond(vec2(q.x, q.y.add(0.4)) as unknown as V2, 0.05, 0.075)) as unknown as F;
  const cornerAt = vec2(abs(q.x).sub(0.5 - 0.072), abs(q.y).sub(0.5 * ratio - 0.072)) as unknown as V2;
  const corner = almond(cornerAt, 0.2, 0.26);
  const inside = smoothstep(0.0, -0.03, min(min(centre, pendant), corner)).mul(smoothstep(0.072, 0.08, edge)) as unknown as F;
  const outline = max(max(line(centre, 0, 0.022), line(pendant, 0, 0.03)), line(corner, 0, 0.022).mul(smoothstep(0.072, 0.08, edge))) as unknown as F;
  // the ground of the medallion and the corners: a diaper of small lozenges with a dot struck in each, the plainest
  // of the grounds a binder tooled (the scrolling leaf-work of the finest covers is not attempted here)
  const du = abs(q.x.add(q.y).mul(26).fract().sub(0.5)) as unknown as F;
  const dv = abs(q.x.sub(q.y).mul(26).fract().sub(0.5)) as unknown as F;
  const diaper = max(smoothstep(0.4, 0.46, max(du, dv)), smoothstep(0.17, 0.11, length(vec2(du, dv)))) as unknown as F;
  const pressed = max(max(frame, outline), inside.mul(diaper).mul(0.75)).mul(tooled) as unknown as F;
  const p = positionWorld as unknown as V3;
  const fine = mx_noise_float(p.mul(120)).mul(0.5).add(0.5);
  const sand = settled(p).mul(0.4);
  const gold = mix(GOLD, GOLD_PALE, fine);
  material.colorNode = mix(gold.mul(mix(float(1), float(0.36), pressed)), SAND, sand);
  material.metalnessNode = float(0.96).mul(float(1).sub(sand));
  material.roughnessNode = mix(mix(float(0.24), float(0.55), pressed).add(fine.mul(0.06)), float(0.95), sand);
  material.normalNode = embossed(pressed.mul(-1), 0.012);
  material.envNode = goldLight(m);
  material.emissiveNode = gold.mul(luma(day(m))).mul(0.045).mul(float(1).sub(pressed));
  return material;
}

function leavesMaterial(): THREE.MeshStandardNodeMaterial {
  const material = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld as unknown as V3;
  // the edges of the leaves: fine lines, a little uneven, and the paper gone the colour of old ivory
  const lines = sin(p.y.mul(900)).mul(0.5).add(0.5).mul(0.07).add(0.93);
  material.colorNode = mix(vec3(0.36, 0.25, 0.12), vec3(0.52, 0.39, 0.2), mx_noise_float(p.mul(30)).mul(0.5).add(0.5)).mul(lines);
  material.roughnessNode = float(0.92);
  material.metalnessNode = float(0);
  return material;
}

// ---------------------------------------------------------------------------------------------------------------
// The hoard

/** name, colour, and the share of its light the stone gives back as its own colour (see gemMaterial) */
const STONES: readonly (readonly [string, readonly [number, number, number], number])[] = [
  ["ruby", [0.95, 0.06, 0.12], 0.75],
  ["emerald", [0.04, 0.78, 0.3], 0.1],
  ["sapphire", [0.07, 0.22, 0.98], 0],
  ["amethyst", [0.62, 0.2, 0.95], 0.2],
  ["topaz", [1.0, 0.62, 0.08], 0.3],
  ["turquoise", [0.08, 0.85, 0.82], 0],
];

/** A stone cut with a table, a crown and a pavilion: sixteen faces and the table, each flat. */
function cutStone(): G {
  const crown = new THREE.CylinderGeometry(0.56, 1, 0.34, 8, 1, true).translate(0, 0.17, 0);
  const table = new THREE.CircleGeometry(0.56, 8).rotateX(-Math.PI / 2).translate(0, 0.34, 0);
  const pavilion = new THREE.ConeGeometry(1, 0.86, 8, 1, true).rotateX(Math.PI).translate(0, -0.43, 0);
  const g = join([crown, table, pavilion].map((part) => {
    const flat = part.toNonIndexed();
    flat.deleteAttribute("normal");
    flat.computeVertexNormals();
    return flat;
  }));
  g.deleteAttribute("tool");
  g.deleteAttribute("uv");
  return g;
}

export class Hoard {
  readonly group = new THREE.Group();
  triangles = 0;
  private readonly hard: Solid[] = [];

  /** `at` is where the open chest stands; `face` is the way the hoard is turned (radians, 0 = its front to the south). */
  constructor(terrain: Terrain, m: Medium, at: { x: number; z: number }, seed: number, face = 0) {
    const rnd = seeded(seed ^ 0x6b756e7a);
    const y0 = terrain.height(at.x, at.z);
    this.group.name = "hoard";
    this.group.position.set(at.x, y0, at.z);
    this.group.rotation.y = face;
    const cosF = Math.cos(face);
    const sinF = Math.sin(face);
    /** the height of the sand under a place of the hoard, measured from the hoard's own floor */
    const ground = (x: number, z: number): number => terrain.height(at.x + x * cosF + z * sinF, at.z - x * sinF + z * cosF) - y0;
    const world = (x: number, y: number, z: number): [number, number, number] => [at.x + x * cosF + z * sinF, y0 + y, at.z - x * sinF + z * cosF];

    const wood: G[] = [];
    const iron: G[] = [];
    const coin: G[] = [];
    const gold: G[] = [];
    const gilt: G[] = [];
    const leaves: G[] = [];
    const put = (parts: Parts, mat: THREE.Matrix4): void => {
      for (const g of parts.wood) wood.push(placed(g, mat));
      for (const g of parts.iron) iron.push(placed(g, mat));
    };

    // ---- the open chest, sunk a little into the sand, and the chest that fell forward and lost its lid
    const A = { x: 0, z: 0, yaw: 0.3 };
    const B = { x: -1.75, z: 0.35, yaw: 0.4 };
    const a = chest();
    const aAt = pose(A.x, ground(A.x, A.z) - 0.06, A.z, A.yaw, -0.04, 0.03);
    put(a.body, aAt);
    put(a.lid, aAt.clone().multiply(hinged(1.85)));
    const b = chest();
    // (on its front, its mouth to the south; its lid has come away and lies hollow side up, half full of sand)
    put(b.body, pose(B.x, ground(B.x, B.z) + 0.33, B.z, B.yaw, 1.45, 0.05));
    put(b.lid, pose(B.x - 1.0, ground(B.x - 1.0, B.z + 0.45) + 0.2, B.z + 0.45, B.yaw + 1.1, Math.PI - 0.25, 0.1));
    this.hard.push({ x: A.x, y: 0.32, z: A.z, rx: 0.62, ry: 0.34, rz: 0.42, box: true, yaw: A.yaw }, { x: B.x, y: 0.3, z: B.z + 0.25, rx: 0.62, ry: 0.4, rz: 0.5 });

    // ---- the heaps: what fills the open chest, what has run over its side, and what the fallen one poured out
    const heaps: { at: (u: number, a: number) => THREE.Vector3; m: THREE.Matrix4; share: number }[] = [];
    const lay = (rx: number, rz: number, top: number, key: number, mat: THREE.Matrix4, share: number): void => {
      const h = heap(rx, rz, top, key);
      coin.push(placed(h.g, mat));
      heaps.push({ at: h.at, m: mat, share });
    };
    lay(CHEST.w / 2 - 0.11, CHEST.d / 2 - 0.09, 0.3, seed + 11, pose(A.x, ground(A.x, A.z) + CHEST.h - 0.2, A.z, A.yaw, -0.04, 0.03), 0.3);
    lay(0.95, 0.62, 0.17, seed + 12, pose(A.x + 0.72, ground(A.x + 0.72, A.z + 0.62) - 0.02, A.z + 0.62, 0.5), 0.3);
    lay(1.05, 0.7, 0.21, seed + 13, pose(B.x + 0.38, ground(B.x + 0.38, B.z + 1.0) - 0.02, B.z + 1.0, 0.4), 0.4);

    // ---- loose coin: on the heaps, and thinner and thinner over the sand round them
    const COINS = 1500;
    const disc = new THREE.CylinderGeometry(0.021, 0.021, 0.004, 12);
    const coins = new THREE.InstancedMesh(disc, goldMaterial(m, false), COINS);
    const one = new THREE.Matrix4();
    const tmp = new THREE.Vector3();
    const onHeap = (): { p: THREE.Vector3; m: THREE.Matrix4 } => {
      let pick = rnd();
      let h = heaps[0]!;
      for (const c of heaps) {
        if (pick < c.share) {
          h = c;
          break;
        }
        pick -= c.share;
      }
      const p = h.at(Math.sqrt(rnd()) * 0.98, rnd() * Math.PI * 2);
      return { p, m: h.m };
    };
    for (let i = 0; i < COINS; i++) {
      if (i < COINS * 0.84) {
        const { p, m: hm } = onHeap();
        tmp.copy(p).applyMatrix4(hm);
        one.compose(new THREE.Vector3(tmp.x, tmp.y + 0.004 + rnd() * 0.01, tmp.z), new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.9, rnd() * 6.28, (rnd() - 0.5) * 0.9)), new THREE.Vector3(1, 1, 1));
      } else {
        // strewn: nearer the chests than far from them
        const a = rnd() * Math.PI * 2;
        const d = 0.5 + Math.pow(rnd(), 2.4) * 2.6;
        const x = -0.6 + Math.cos(a) * d * 1.2;
        const z = 0.7 + Math.sin(a) * d * 0.8;
        one.compose(new THREE.Vector3(x, ground(x, z) + 0.004, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.35, rnd() * 6.28, (rnd() - 0.5) * 0.35)), new THREE.Vector3(1, 1, 1));
      }
      coins.setMatrixAt(i, one);
    }
    coins.castShadow = coins.receiveShadow = true;
    coins.name = "hoard-coins";
    this.group.add(coins);
    this.triangles += COINS * 48;

    // ---- cut stones, six colours of them: loose ones, mostly where the heaps are highest
    const set: THREE.Matrix4[][] = STONES.map(() => []);
    const LOOSE = 26;
    STONES.forEach((_, k) => {
      for (let i = 0; i < LOOSE; i++) {
        const size = 0.028 + rnd() * rnd() * 0.05;
        const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * 2.4, rnd() * 6.28, (rnd() - 0.5) * 2.4));
        if (i < LOOSE * 0.8) {
          const { p, m: hm } = onHeap();
          tmp.copy(p).applyMatrix4(hm);
          one.compose(new THREE.Vector3(tmp.x, tmp.y + size * 0.5, tmp.z), turn, new THREE.Vector3(size, size, size));
        } else {
          const a = rnd() * Math.PI * 2;
          const d = 0.6 + rnd() * rnd() * 1.7;
          const x = -0.6 + Math.cos(a) * d * 1.2;
          const z = 0.7 + Math.sin(a) * d * 0.8;
          one.compose(new THREE.Vector3(x, ground(x, z) + size * 0.45, z), turn, new THREE.Vector3(size, size, size));
        }
        set[k]!.push(one.clone());
      }
    });
    // ---- necklaces: a chain of gold lying in a loop on the gold, a stone set at every link and a larger one hanging
    const necklace = (h: (typeof heaps)[number], cu: number, ca: number, reach: number, kinds: number[], key: number): void => {
      const r = seeded(key);
      const pts: THREE.Vector3[] = [];
      const LINKS = 18;
      for (let i = 0; i < LINKS; i++) {
        const t = (i / LINKS) * Math.PI * 2;
        const qx = cu * Math.cos(ca) + reach * Math.cos(t) * (1 + 0.12 * Math.sin(t * 3 + key));
        const qz = cu * Math.sin(ca) + reach * 0.8 * Math.sin(t);
        const p = h.at(Math.min(0.97, Math.hypot(qx, qz)), Math.atan2(qz, qx)).applyMatrix4(h.m);
        p.y += 0.018;
        pts.push(p);
        const size = i === 0 ? 0.05 : 0.024 + r() * 0.008;
        one.compose(new THREE.Vector3(p.x, p.y + size * 0.3, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5)), new THREE.Vector3(size, size, size));
        set[kinds[i % kinds.length]!]!.push(one.clone());
      }
      gold.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 72, 0.008, 6, true));
    };
    necklace(heaps[1]!, 0.3, 0.6, 0.3, [0, 2], seed + 31);
    necklace(heaps[2]!, 0.35, 2.4, 0.32, [1, 4, 1, 3], seed + 32);
    necklace(heaps[0]!, 0.2, 1.2, 0.4, [5, 0], seed + 33);
    const stone = cutStone();
    STONES.forEach(([name, rgb, glow], k) => {
      const list = set[k]!;
      const stones = new THREE.InstancedMesh(stone, gemMaterial(m, rgb, glow), list.length);
      list.forEach((mat, i) => stones.setMatrixAt(i, mat));
      stones.castShadow = true;
      stones.name = `hoard-${name}`;
      this.group.add(stones);
      this.triangles += list.length * (stone.getAttribute("position").count / 3);
    });

    // ---- strings of pearls: over the rim of the open chest and across the spilled gold
    const runs: [THREE.Vector3, THREE.Vector3, number][] = [];
    const rim = (x: number, z: number): THREE.Vector3 => new THREE.Vector3(x, CHEST.h + 0.02, z).applyMatrix4(pose(A.x, ground(A.x, A.z) - 0.06, A.z, A.yaw));
    runs.push([rim(-0.3, CHEST.d / 2 + 0.02), new THREE.Vector3(A.x + 0.1, ground(A.x + 0.1, A.z + 0.95) + 0.03, A.z + 0.95), 0.28]);
    runs.push([rim(0.38, CHEST.d / 2 + 0.02), new THREE.Vector3(A.x + 1.05, ground(A.x + 1.05, A.z + 0.8) + 0.12, A.z + 0.8), 0.2]);
    runs.push([new THREE.Vector3(B.x + 0.0, ground(B.x, B.z + 0.8) + 0.2, B.z + 0.8), new THREE.Vector3(B.x + 0.95, ground(B.x + 0.95, B.z + 1.35) + 0.03, B.z + 1.35), 0.1]);
    const PER = 46;
    const pearls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.019, 12, 9), pearlMaterial(m), runs.length * PER);
    runs.forEach(([from, to, sag], k) => {
      for (let i = 0; i < PER; i++) {
        const t = i / (PER - 1);
        tmp.lerpVectors(from, to, t);
        // (a string hangs in a curve from the rim and lies in loose bends where it reaches the gold)
        tmp.y -= sag * Math.sin(Math.PI * Math.min(1, t * 1.6)) * (1 - t * 0.5);
        tmp.x += Math.sin(t * 9 + k * 2.1) * 0.035 * t;
        tmp.z += Math.cos(t * 7 + k) * 0.03 * t;
        tmp.y = Math.max(tmp.y, ground(tmp.x, tmp.z) + 0.02);
        one.makeTranslation(tmp.x, tmp.y, tmp.z);
        pearls.setMatrixAt(k * PER + i, one);
      }
    });
    pearls.castShadow = true;
    pearls.name = "hoard-pearls";
    this.group.add(pearls);
    this.triangles += runs.length * PER * 192;

    // ---- vessels of gold: a ewer standing in the spill, a footed bowl, and bangles
    const turn = (profile: [number, number][], seg = 36): G => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
    const ewer = join([
      turn([[0.0, 0], [0.075, 0], [0.085, 0.012], [0.06, 0.035], [0.05, 0.06], [0.1, 0.11], [0.135, 0.18], [0.13, 0.25], [0.09, 0.31], [0.045, 0.36], [0.034, 0.46], [0.036, 0.52], [0.06, 0.56], [0.066, 0.575]]),
      new THREE.TorusGeometry(0.11, 0.011, 8, 22, Math.PI * 1.1).rotateZ(-Math.PI * 0.55).translate(0.115, 0.36, 0),
      new THREE.CylinderGeometry(0.012, 0.024, 0.3, 10).rotateZ(0.62).translate(-0.17, 0.33, 0),
    ]);
    gold.push(placed(ewer, pose(A.x + 1.25, ground(A.x + 1.25, A.z + 0.35) - 0.01, A.z + 0.35, 0.9, 0.05, -0.08, 1.25)));
    gold.push(placed(ewer.clone(), pose(B.x + 0.9, ground(B.x + 0.9, B.z + 0.7) + 0.13, B.z + 0.7, 2.3, 1.45, 0.2, 1.1)));
    const bowl = turn([[0.0, 0], [0.07, 0], [0.075, 0.01], [0.035, 0.03], [0.03, 0.07], [0.1, 0.1], [0.17, 0.15], [0.2, 0.2], [0.205, 0.205], [0.19, 0.2], [0.16, 0.16], [0.09, 0.115], [0.0, 0.105]]);
    gold.push(placed(bowl, pose(A.x - 0.75, ground(A.x - 0.75, A.z + 0.75) - 0.005, A.z + 0.75, 0, 0.06, 0.04, 1.2)));
    for (let i = 0; i < 9; i++) {
      const { p, m: hm } = onHeap();
      tmp.copy(p).applyMatrix4(hm);
      gold.push(placed(new THREE.TorusGeometry(0.055 + rnd() * 0.02, 0.008 + rnd() * 0.006, 8, 24), pose(tmp.x, tmp.y + 0.02, tmp.z, rnd() * 6.28, Math.PI / 2 + (rnd() - 0.5) * 0.9, 0)));
    }

    // ---- the books, beside the chests: two stacks, one leaning against them, and three lying where they fell
    const shelf = (x: number, z: number, count: number, yaw: number, key: number): void => {
      const r = seeded(key);
      let y = ground(x, z) - 0.015;
      for (let i = 0; i < count; i++) {
        const t = 0.085 + r() * 0.06;
        const scale = 1 - r() * 0.18;
        const v = book(t, r() < 0.7, scale);
        const mat = pose(x + (r() - 0.5) * 0.05, y, z + (r() - 0.5) * 0.05, yaw + (r() - 0.5) * 0.5, 0, 0);
        for (const g of v.gilt) gilt.push(placed(g, mat));
        for (const g of v.leaves) leaves.push(placed(g, mat));
        y += t;
      }
      this.hard.push({ x, y: (y - ground(x, z)) / 2 + ground(x, z), z, rx: 0.3, ry: Math.max(0.12, (y - ground(x, z)) / 2), rz: 0.36, box: true, yaw });
    };
    // (a book's spine is at its −x: turned a quarter round, the spines of the first stack look south, to the way in;
    // the second is turned the other way and shows its flaps)
    shelf(1.95, -0.25, 7, 1.75, seed + 21);
    shelf(2.85, 0.5, 5, -1.3, seed + 22);
    shelf(1.6, 1.05, 3, 1.2, seed + 23);
    const loose = (x: number, z: number, yaw: number, pitch: number, roll: number, lift: number, t: number, flap: boolean): void => {
      const v = book(t, flap);
      const mat = pose(x, ground(x, z) + lift, z, yaw, pitch, roll);
      for (const g of v.gilt) gilt.push(placed(g, mat));
      for (const g of v.leaves) leaves.push(placed(g, mat));
    };
    // one stood on its tail against the tall stack, its cover to the south; one half under the sand; two on the spill
    loose(2.0, 0.12, 0.08, 1.2, 0, 0.275, 0.1, false);
    loose(3.5, -0.2, 1.9, 0.12, 0.2, -0.03, 0.11, false);
    loose(0.95, 1.55, -0.3, -0.06, 0.05, 0.0, 0.09, true);
    loose(-0.9, 1.8, 2.6, 0.2, -0.1, -0.02, 0.12, true);

    const add = (parts: G[], material: THREE.Material, name: string, shadow = true): void => {
      if (parts.length === 0) return;
      const g = join(parts);
      const mesh = new THREE.Mesh(g, material);
      mesh.name = name;
      mesh.castShadow = shadow;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      this.triangles += g.getAttribute("position").count / 3;
    };
    add(wood, woodMaterial(), "hoard-wood");
    add(iron, ironMaterial(m), "hoard-bands");
    add(coin, goldMaterial(m, true), "hoard-heaps");
    add(gold, goldMaterial(m, false), "hoard-vessels");
    add(gilt, giltMaterial(m), "hoard-covers");
    add(leaves, leavesMaterial(), "hoard-leaves");
    // (what a diver cannot pass was measured in the hoard's own frame: it is handed out in the world's)
    for (const s of this.hard) {
      const [wx, wy, wz] = world(s.x, s.y, s.z);
      s.x = wx;
      s.y = wy;
      s.z = wz;
      s.yaw = (s.yaw ?? 0) + face;
    }
  }

  /** Where a diver cannot pass: the chests and the stacks of books, in the world. */
  solids(): Solid[] {
    return this.hard;
  }

  info(): { at: [number, number, number]; triangles: number } {
    return { at: [Number(this.group.position.x.toFixed(2)), Number(this.group.position.y.toFixed(2)), Number(this.group.position.z.toFixed(2))], triangles: Math.round(this.triangles) };
  }
}
