// The seven great landmarks of the ocean, one to an ecosystem's heart: the places a diver steers by.
//
// Like the kit's forms these are art and not history. Each takes its idea from the record it stands for (a round
// walled city for Baghdad, a court of horseshoe arches for Córdoba, a great brass astrolabe, a hall of books), but
// none is a reconstruction of the real place and none claims its measurements: they are drawn here, from nothing,
// in the common language of the Islamic world's secular building. No landmark is a mosque or a shrine, and none
// carries a figure.
//
// Each is built once into a single geometry that shares the surface of every other thing in the sea
// (view/things.ts thingMaterial), with a few real lights where its lamps hang.
import * as THREE from "three/webgpu";
import { BAY_COLS, BAY_PITCH, BAY_ROWS, SPINE_H, SPINE_W, STACK_RINGS } from "../data/layout";
import type { SignatureLandmark, Spine } from "../data/types";
import { BRASS, Build, COBALT, COOL, CORAL, CREAM, DARK, DIM, GLAZE, GLOW, LIT, METAL, PALE, ROCK, SOFT, STONE, TURQ, WOOD, archWall, at, ball, box, column, coralBranch, cyl, dome, form, lamp, lathe, prism, ring, starTile, type Look, type Rgb } from "./kit";
import type { Medium } from "./optics";
import { thingMaterial } from "./things";

const TAU = Math.PI * 2;
const GREEN: Rgb = [0.1, 0.42, 0.3];
const BRICK: Rgb = [0.62, 0.3, 0.22];
const SAND: Rgb = [0.78, 0.72, 0.6];
const NIGHT: Rgb = [0.16, 0.17, 0.2];
const WINDOW: Look = [0, 0.5, 0.85];
const EMBER: Look = [0, 0.6, 0.5];

/** A lamp that really lights what stands near it: where, what colour, how far (metres), how strong. */
export interface Beacon {
  x: number;
  y: number;
  z: number;
  colour: Rgb;
  reach: number;
  power: number;
}
interface Made {
  beacons: Beacon[];
  /** metres from the centre within which the landmark is the thing a pointer means */
  radius: number;
  height: number;
}

// ---- pieces

/** A straight wall from one point of the floor to another. */
function wall(b: Build, x1: number, z1: number, x2: number, z2: number, y: number, h: number, thick: number, colour: Rgb, look: Look = ROCK): void {
  const dx = x2 - x1;
  const dz = z2 - z1;
  b.add(box(Math.hypot(dx, dz), h, thick), at((x1 + x2) / 2, y + h / 2, (z1 + z2) / 2, 0, Math.atan2(-dz, dx), 0), colour, look);
}
/** An arc of wall round the centre: angles are bearings (0 toward +Z, turning toward +X). */
function arcWall(b: Build, rIn: number, rOut: number, y: number, h: number, a0: number, a1: number, colour: Rgb, look: Look = ROCK, seg = 48): void {
  const pts: [number, number][] = [[rIn, y], [rIn, y + h], [rOut, y + h], [rOut, y], [rIn, y]];
  b.add(new THREE.LatheGeometry(pts.map(([r, yy]) => new THREE.Vector2(r, yy)), Math.max(3, Math.round((seg * Math.abs(a1 - a0)) / TAU)), a0, a1 - a0), new THREE.Matrix4(), colour, look);
}
/** A piece set on a ring, turned so that its own +Z looks away from the centre. */
const around = (a: number, r: number, y = 0, s = 1, sy = s): THREE.Matrix4 => at(Math.sin(a) * r, y, Math.cos(a) * r, 0, a, 0, s, sy, s);
/** A flat disc of paving. */
const paving = (b: Build, r: number, y: number, colour: Rgb, sides = 48, look: Look = ROCK): void => {
  b.add(cyl(r, r, 0.3, sides), at(0, y - 0.15, 0), colour, look);
};
/** A standing lamp post with its own light. */
function post(b: Build, x: number, z: number, h: number, light: Rgb = GLOW): void {
  b.add(prism(8, 0.42, 0.5), at(x, 0.25, z), STONE, ROCK);
  b.add(cyl(0.1, 0.15, h, 8), at(x, 0.5 + h / 2, z), BRASS, METAL);
  const head = new Build();
  lamp(head, 0, 1.5, light);
  b.merge(head.done(), at(x, 0.5 + h, z));
}
/** A mound of coral: stony heads below, branches above. */
function coralMound(b: Build, x: number, z: number, s: number, seed: number): void {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + seed;
    const r = i === 0 ? 0 : s * 0.9;
    b.add(ball(s * (i === 0 ? 1.15 : 0.7), 12, 8), at(x + Math.cos(a) * r, s * 0.25, z + Math.sin(a) * r, 0, 0, 0, 1, 0.62, 1), CORAL[(seed + i) % CORAL.length]!, SOFT);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + seed * 1.7;
    coralBranch(b, x + Math.cos(a) * s * 0.5, s * 0.5, z + Math.sin(a) * s * 0.5, s * 1.25, s * 0.17, Math.cos(a) * 0.25, Math.sin(a) * 0.25, 3, CORAL[(seed + i + 2) % CORAL.length]!, seed + i * 5);
  }
  b.add(ball(s * 0.16, 8, 6), at(x, s * 1.05, z), COOL, DIM);
}

// ---- the landmarks. Each is built round the origin on y = 0 and faces +Z; the world turns it to its bearing.

/** The Rosette Reef: a star pattern eight times folded, laid out in coral-stone and grown over. */
function rosetteReef(b: Build): Made {
  const P = (k: number, n: number, r: number, turn = 0): [number, number] => [Math.sin((k / n) * TAU + turn) * r, Math.cos((k / n) * TAU + turn) * r];
  paving(b, 46, 0.06, SAND, 64);
  // the great star: every point joined to the third from it, and inside it the two squares
  for (let k = 0; k < 8; k++) {
    const [x1, z1] = P(k, 8, 40);
    const [x2, z2] = P(k + 3, 8, 40);
    wall(b, x1, z1, x2, z2, 0, 1.5, 0.9, PALE);
    // a line of light along the top of the star, so that its figure is read from above in any water
    wall(b, x1, z1, x2, z2, 1.5, 0.1, 0.22, COOL, EMBER);
    const [x3, z3] = P(k, 8, 28, TAU / 16);
    const [x4, z4] = P(k + 2, 8, 28, TAU / 16);
    wall(b, x3, z3, x4, z4, 0, 1.0, 0.7, CREAM);
  }
  // the band that holds it: sixteen sides, a glazed star at each corner
  for (let k = 0; k < 16; k++) {
    const [x1, z1] = P(k, 16, 44);
    const [x2, z2] = P(k + 1, 16, 44);
    wall(b, x1, z1, x2, z2, 0, 0.8, 1.1, STONE);
    b.add(starTile(8, 1.5, 0.95, 0.25), at(x1, 0.82, z1, -Math.PI / 2, 0, 0), k % 2 ? TURQ : COBALT, GLAZE);
    b.add(ball(0.32, 10, 8), at(x1, 1.3, z1), COOL, DIM);
  }
  // the heart: three stars, one upon another, and the fan of coral that the record's own form is
  b.add(starTile(8, 9, 6, 0.9), at(0, 0.9, 0, -Math.PI / 2, 0, 0), PALE, ROCK);
  b.add(starTile(8, 6.4, 4.2, 0.8), at(0, 1.7, 0, -Math.PI / 2, 0, TAU / 16), TURQ, GLAZE);
  b.add(starTile(8, 4, 2.6, 0.7), at(0, 2.4, 0, -Math.PI / 2, 0, 0), CREAM, ROCK);
  b.merge(form("coral-fan"), at(0, 2.4, 0, 0, 0, 0, 5.2));
  b.merge(form("coral-fan"), at(0, 2.4, 0, 0, Math.PI / 2, 0, 3.6));
  for (let k = 0; k < 8; k++) {
    const [x, z] = P(k, 8, 40);
    coralMound(b, x, z, 2.6 + (k % 3) * 0.5, k * 3 + 1);
    const [xi, zi] = P(k, 8, 17, TAU / 16);
    coralMound(b, xi, zi, 1.5, k * 7 + 2);
    const [xo, zo] = P(k, 8, 34, TAU / 16);
    b.merge(form(k % 2 ? "coral-tree" : "coral-brain"), at(xo, 0, zo, 0, k, 0, 2.6));
  }
  return { beacons: [{ x: 0, y: 7, z: 0, colour: COOL, reach: 46, power: 1 }], radius: 12, height: 10.8 };
}

/** The Round City: two ring walls, four gates on the quarter bearings, and a domed hall where the roads meet. */
function roundCity(b: Build): Made {
  const R1 = 62;
  const R2 = 47;
  const GATE = 0.11;
  paving(b, R1 + 9, 0.04, SAND, 72);
  const beacons: Beacon[] = [];
  for (let g = 0; g < 4; g++) {
    const a0 = (g / 4) * TAU + TAU / 8;
    // the walls between this gate and the next
    arcWall(b, R1 - 1.7, R1 + 1.7, 0, 9, a0 + GATE, a0 + TAU / 4 - GATE, STONE, ROCK, 96);
    arcWall(b, R1 - 2.3, R1 + 2.3, 0, 1.6, a0 + GATE, a0 + TAU / 4 - GATE, DARK, ROCK, 96);
    arcWall(b, R2 - 1.3, R2 + 1.3, 0, 12, a0 + GATE * 1.3, a0 + TAU / 4 - GATE * 1.3, PALE, ROCK, 96);
    // round towers along the outer wall
    for (let t = 1; t <= 6; t++) {
      const a = a0 + GATE + ((TAU / 4 - 2 * GATE) * t) / 7;
      b.add(cyl(2.5, 2.9, 11, 14), around(a, R1 + 1.2, 5.5), STONE, ROCK);
      b.add(cyl(2.9, 2.5, 0.8, 14), around(a, R1 + 1.2, 11.4), PALE, ROCK);
      for (let m = 0; m < 8; m++) b.add(box(0.8, 0.9, 0.5), around(a, R1 + 1.2, 12.2).multiply(at(Math.sin((m / 8) * TAU) * 2.5, 0, Math.cos((m / 8) * TAU) * 2.5, 0, (m / 8) * TAU, 0)), PALE, ROCK);
    }
    // merlons on both walls
    const count = 26;
    for (let m = 0; m < count; m++) {
      const a = a0 + GATE + ((TAU / 4 - 2 * GATE) * (m + 0.5)) / count;
      b.add(box(1.9, 1.3, 0.8), around(a, R1 + 1.1, 9.65), STONE, ROCK);
      if (m % 2 === 0) b.add(box(1.5, 1.2, 0.7), around(a, R2 + 0.8, 12.6), PALE, ROCK);
    }
    // the gate: a deep pointed arch between two towers, a small dome over it and a lamp inside
    b.add(archWall(13, 14, 9, 6, 6.2, "pointed"), around(a0, R1), CREAM, ROCK);
    b.add(archWall(11, 15, 5, 5, 7, "pointed"), around(a0, R2), CREAM, ROCK);
    for (const side of [-1, 1]) {
      const off = at(side * 8.2, 0, 0);
      b.add(cyl(3, 3.5, 16, 16), around(a0, R1, 8).multiply(off), STONE, ROCK);
      b.add(dome(3.1, 3.4, 16), around(a0, R1, 16).multiply(off), TURQ, GLAZE);
    }
    b.add(cyl(4.2, 4.2, 1.6, 16), around(a0, R1, 14.8), PALE, ROCK);
    b.add(dome(4, 4.6, 20), around(a0, R1, 15.6), GREEN, GLAZE);
    b.add(ball(0.9, 12, 10), around(a0, R1, 9.2), GLOW, LIT);
    b.add(ball(0.7, 12, 10), around(a0, R2, 9.6), GLOW, LIT);
    beacons.push({ x: Math.sin(a0) * (R1 - 6), y: 8, z: Math.cos(a0) * (R1 - 6), colour: GLOW, reach: 34, power: 1 });
    // the road from the gate to the middle, and lamps along it
    wall(b, Math.sin(a0) * (R1 + 8), Math.cos(a0) * (R1 + 8), Math.sin(a0) * 13, Math.cos(a0) * 13, 0.04, 0.16, 5, PALE);
    for (const r of [20, 30, 40]) for (const side of [-1, 1]) post(b, Math.sin(a0) * r + Math.cos(a0) * side * 3.6, Math.cos(a0) * r - Math.sin(a0) * side * 3.6, 3.4);
    // the inner ring of arcades, between the roads
    for (let k = 1; k <= 9; k++) {
      const a = a0 + (k / 10) * (TAU / 4);
      b.add(archWall(6.4, 6.2, 1, 4, 3, "pointed"), around(a, 31), PALE, ROCK);
      if (k % 3 === 0) b.add(ball(0.34, 10, 8), around(a, 31, 4.3), GLOW, WINDOW);
    }
    arcWall(b, 30.2, 31.8, 6.2, 0.7, a0 + 0.07, a0 + TAU / 4 - 0.07, CREAM, ROCK, 96);
  }
  // the hall in the middle: a square of four great arches under a green dome
  b.add(box(26, 1.4, 26), at(0, 0.7, 0), PALE, ROCK);
  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * TAU;
    b.add(archWall(18, 12, 2, 7, 5.4, "pointed"), around(a, 8, 1.4), CREAM, ROCK);
    b.add(box(14, 9, 0.4), around(a, 6.4, 5.9), GLOW, EMBER);
    for (const side of [-1, 1]) b.add(cyl(1.5, 1.7, 14.5, 12), around(a + side * (TAU / 8), 12.2, 8.6), PALE, ROCK);
    for (const side of [-1, 1]) b.add(dome(1.6, 2, 12), around(a + side * (TAU / 8), 12.2, 15.8), TURQ, GLAZE);
  }
  b.add(box(18, 2, 18), at(0, 14.4, 0), CREAM, ROCK);
  b.add(prism(16, 8.4, 4), at(0, 17.4, 0), PALE, ROCK);
  for (let k = 0; k < 16; k++) b.add(box(1.1, 2.2, 0.3), around((k / 16) * TAU, 8.25, 17.5), GLOW, WINDOW);
  b.add(dome(8.2, 10.5, 40), at(0, 19.4, 0), GREEN, GLAZE);
  b.add(cyl(0.16, 0.22, 4, 8), at(0, 31.6, 0), BRASS, METAL);
  b.add(ball(0.7, 12, 10), at(0, 31, 0), BRASS, METAL);
  b.add(ball(0.45, 12, 10), at(0, 32.4, 0), BRASS, METAL);
  beacons.push({ x: 0, y: 9, z: 0, colour: GLOW, reach: 60, power: 1.6 });
  return { beacons, radius: 16, height: 34 };
}

/** The Andalus Gardens: a long court of horseshoe arches round water channels, with a pavilion at each end. */
function andalusGardens(b: Build): Made {
  const W = 30;
  const L = 46;
  paving(b, 66, 0.03, SAND, 64);
  b.add(box(W * 2 + 14, 0.5, L * 2 + 14), at(0, 0.25, 0), PALE, ROCK);
  // the water: a long channel crossed by a short one, and a basin where they meet
  b.add(box(2.6, 0.2, L * 2 - 14), at(0, 0.56, 0), COOL, DIM);
  b.add(box(W * 2 - 10, 0.2, 2.6), at(0, 0.56, 0), COOL, DIM);
  b.add(lathe([[0.01, 0], [4.6, 0], [4.9, 0.7], [4.3, 0.75], [4.1, 0.3], [0.01, 0.3]], 28), at(0, 0.5, 0), CREAM, ROCK);
  b.add(cyl(4.05, 4.05, 0.1, 28), at(0, 1.0, 0), COOL, DIM);
  b.add(lathe([[0.01, 0], [0.5, 0], [0.34, 0.6], [0.3, 1.9], [1.5, 2.4], [1.7, 2.7], [0.01, 2.6]], 16), at(0, 0.8, 0), PALE, ROCK);
  b.add(ball(0.45, 12, 10), at(0, 3.9, 0), COOL, LIT);
  // the four beds: once planted, now a garden of coral
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * (W / 2 + 0.4);
      const cz = sz * (L / 2 + 0.6);
      b.add(box(W - 7, 0.5, L - 9), at(cx, 0.55, cz), [0.33, 0.36, 0.25], SOFT);
      for (let k = 0; k < 7; k++) {
        const px = cx + (((k * 37) % 11) / 11 - 0.5) * (W - 11);
        const pz = cz + (((k * 53) % 13) / 13 - 0.5) * (L - 13);
        b.merge(form(["coral-tree", "coral-cluster", "anemone", "coral-brain"][k % 4]!), at(px, 0.8, pz, 0, k * 1.3, 0, 1.7 + (k % 3) * 0.5));
      }
      post(b, sx * 4, sz * 12, 2.6);
      post(b, sx * 4, sz * 30, 2.6);
    }
  }
  // the arcades: a horseshoe arch between every two columns, a tiled eave above
  const arcade = (x1: number, z1: number, x2: number, z2: number, n: number, inward: number) => {
    const yaw = Math.atan2(-(z2 - z1), x2 - x1);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const x = x1 + (x2 - x1) * t;
      const z = z1 + (z2 - z1) * t;
      const span = Math.hypot(x2 - x1, z2 - z1) / n;
      b.add(archWall(span, 6.6, 0.8, span * 0.64, 3.4, "horseshoe"), at(x, 0.5, z, 0, yaw, 0), k % 2 ? CREAM : BRICK, ROCK);
    }
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      column(b, x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, 4.2, 0.3, PALE);
    }
    const mx = (x1 + x2) / 2;
    const mz = (z1 + z2) / 2;
    const nx = Math.sin(yaw) * inward;
    const nz = Math.cos(yaw) * inward;
    b.add(box(Math.hypot(x2 - x1, z2 - z1) + 1, 0.5, 5), at(mx - nx * 2.2, 7.35, mz - nz * 2.2, 0, yaw, 0), BRICK, ROCK);
    b.add(box(Math.hypot(x2 - x1, z2 - z1) + 1, 7.4, 0.8), at(mx - nx * 4.6, 3.7, mz - nz * 4.6, 0, yaw, 0), CREAM, ROCK);
  };
  arcade(-W, -L, -W, L, 16, 1);
  arcade(W, L, W, -L, 16, 1);
  arcade(-W, L, -12, L, 4, 1);
  arcade(12, L, W, L, 4, 1);
  arcade(W, -L, 12, -L, 4, 1);
  arcade(-12, -L, -W, -L, 4, 1);
  // the two pavilions: a triple arch under a pyramid of green tile
  const beacons: Beacon[] = [{ x: 0, y: 5, z: 0, colour: COOL, reach: 40, power: 1 }];
  for (const sz of [-1, 1]) {
    const z = sz * (L + 2);
    b.add(box(24, 1, 13), at(0, 0.5, z), PALE, ROCK);
    for (const dx of [-7.4, 0, 7.4]) b.add(archWall(7.4, dx === 0 ? 10 : 8.6, 1, dx === 0 ? 4.6 : 4, dx === 0 ? 5.2 : 4.2, "horseshoe"), at(dx, 1, z - sz * 5.4), CREAM, ROCK);
    b.add(box(22.2, 9, 1), at(0, 5.5, z + sz * 5.6), CREAM, ROCK);
    for (const dx of [-11.1, 11.1]) b.add(box(1, 9, 11), at(dx, 5.5, z), CREAM, ROCK);
    b.add(box(21, 8, 0.3), at(0, 5, z + sz * 4.9), GLOW, EMBER);
    b.add(new THREE.ConeGeometry(17, 7, 4), at(0, 13.5, z, 0, Math.PI / 4, 0), GREEN, GLAZE);
    b.add(ball(0.5, 10, 8), at(0, 17.3, z), BRASS, METAL);
    b.add(ball(0.6, 12, 10), at(0, 7, z - sz * 2), GLOW, LIT);
    beacons.push({ x: 0, y: 6, z: z - sz * 4, colour: GLOW, reach: 34, power: 1.2 });
  }
  return { beacons, radius: 14, height: 18 };
}

/** The Great Astrolabe: the instrument itself, many times its size, standing on its edge. */
function greatAstrolabe(b: Build): Made {
  const R = 13;
  const cy = R + 5.2;
  paving(b, 30, 0.05, SAND, 56);
  // a base of three octagons
  b.add(prism(8, 14, 1.4), at(0, 0.7, 0, 0, TAU / 16), STONE, ROCK);
  b.add(prism(8, 10.5, 1.4), at(0, 2.1, 0, 0, TAU / 16), PALE, ROCK);
  b.add(prism(8, 7.2, 1.4), at(0, 3.5, 0, 0, TAU / 16), STONE, ROCK);
  b.add(box(9, 2.6, 3.4), at(0, 5.2, 0), DARK, ROCK);
  const upright = (m: THREE.Matrix4) => at(0, cy, 0).multiply(m);
  // the mater: a plate with a raised limb, graduated all round
  b.add(cyl(R, R, 0.7, 72), upright(at(0, 0, 0, Math.PI / 2)), BRASS, METAL);
  b.add(new THREE.TorusGeometry(R - 0.55, 0.62, 10, 72), upright(at(0, 0, 0)), BRASS, METAL);
  for (let k = 0; k < 72; k++) {
    const a = (k / 72) * TAU;
    const long = k % 6 === 0;
    for (const face of [-1, 1]) b.add(box(0.14, long ? 1.5 : 0.8, 0.1), upright(at(Math.sin(a) * (R - (long ? 1.6 : 1.3)), Math.cos(a) * (R - (long ? 1.6 : 1.3)), face * 0.42, 0, 0, -a)), long ? CREAM : DARK, ROCK);
  }
  // the throne and the ring it hangs by
  b.add(prism(3, 3.4, 0.7), upright(at(0, R + 1.2, 0, Math.PI / 2, 0, 0)), BRASS, METAL);
  b.add(new THREE.TorusGeometry(1.7, 0.26, 8, 28), upright(at(0, R + 4.2, 0)), BRASS, METAL);
  b.add(new THREE.TorusGeometry(0.8, 0.2, 8, 20), upright(at(0, R + 2.6, 0, 0, Math.PI / 2, 0)), BRASS, METAL);
  // the front: the rete, a net of circles and star pointers that turns over the plate
  const front = (m: THREE.Matrix4) => upright(at(0, 0, 0.62).multiply(m));
  b.add(new THREE.TorusGeometry(R - 2.2, 0.2, 8, 64), front(at(0, 0, 0)), CREAM, METAL);
  b.add(new THREE.TorusGeometry(6.1, 0.24, 8, 56), front(at(0, 2.9, 0)), CREAM, METAL);
  b.add(new THREE.TorusGeometry(3.6, 0.16, 8, 40), front(at(0, 0, 0)), CREAM, METAL);
  b.add(box(0.3, (R - 2.2) * 2, 0.16), front(at(0, 0, 0)), CREAM, METAL);
  b.add(box((R - 2.2) * 2, 0.3, 0.16), front(at(0, 0, 0)), CREAM, METAL);
  for (let k = 0; k < 18; k++) {
    const a = (k * 2.399963) % TAU;
    const r = 2.6 + ((k * 7) % 9) * 0.95;
    b.add(new THREE.ConeGeometry(0.28, 1.5, 4), front(at(Math.sin(a) * r, Math.cos(a) * r, 0.05, 0, 0, -a + 0.9)), BRASS, METAL);
    b.add(ball(0.17, 8, 6), front(at(Math.sin(a) * r, Math.cos(a) * r, 0.16)), COOL, LIT);
  }
  // the plate under the rete: circles of altitude, drawn fine
  for (let k = 1; k <= 5; k++) b.add(new THREE.TorusGeometry(k * 1.55, 0.05, 6, 48), upright(at(0, -2.2 + k * 0.5, 0.38)), DARK, ROCK);
  // the back: the alidade with its two sights, and the square of shadows
  const back = (m: THREE.Matrix4) => upright(at(0, 0, -0.62).multiply(m));
  b.add(box(0.9, R * 1.86, 0.2), back(at(0, 0, 0, 0, 0, 0.6)), CREAM, METAL);
  for (const end of [-1, 1]) b.add(box(0.9, 0.2, 1.1), back(at(-Math.sin(0.6) * end * (R - 2.4), Math.cos(0.6) * end * (R - 2.4), -0.5, 0, 0, 0.6)), CREAM, METAL);
  for (const [w, h, x, y] of [[5, 0.14, 0, -2], [5, 0.14, 0, -7], [0.14, 5, -2.5, -4.5], [0.14, 5, 2.5, -4.5]] as const) b.add(box(w, h, 0.1), back(at(x, y, 0.2)), DARK, ROCK);
  b.add(cyl(0.6, 0.6, 2.4, 16), upright(at(0, 0, 0, Math.PI / 2)), CREAM, METAL);
  b.add(ball(0.5, 12, 10), upright(at(0, 0, 1.3)), COOL, LIT);
  // companions: the instruments of the same science, at the corners of the court
  const kin = ["armillary", "lens", "wheel", "gears", "alembic", "armillary", "compass", "astrolabe"];
  kin.forEach((name, k) => {
    const a = (k / kin.length) * TAU + TAU / 16;
    b.add(prism(8, 2.2, 1.2), around(a, 23, 0.6), STONE, ROCK);
    b.merge(form(name), around(a, 23, 1.2, 2.6));
  });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    post(b, Math.sin(a) * 17, Math.cos(a) * 17, 3.2, k % 2 ? COOL : GLOW);
  }
  return { beacons: [{ x: 0, y: cy, z: 7, colour: COOL, reach: 44, power: 1.4 }, { x: 0, y: cy, z: -7, colour: GLOW, reach: 44, power: 1.2 }], radius: 14, height: cy + R + 6 };
}

/** The Great Hall: eight sides, four great doors, a dome over the reading floor, and light in every window. */
function greatHall(b: Build): Made {
  const R = 30;
  paving(b, 58, 0.05, PALE, 72);
  b.add(prism(8, R + 6, 1.2), at(0, 0.6, 0, 0, TAU / 16), STONE, ROCK);
  b.add(prism(8, R + 3.5, 1.2), at(0, 1.8, 0, 0, TAU / 16), PALE, ROCK);
  const beacons: Beacon[] = [{ x: 0, y: 12, z: 0, colour: GLOW, reach: 70, power: 2 }];
  const side = 2 * R * Math.tan(TAU / 16);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    const door = k % 2 === 0;
    if (door) {
      // a great pointed door, lit from within, between two slender towers
      b.add(archWall(side, 20, 3, 9, 9.5, "pointed"), around(a, R, 2.4), CREAM, ROCK);
      b.add(box(11, 16, 0.5), around(a, R - 2.6, 10.4), GLOW, WINDOW);
      b.add(box(side + 2, 2.4, 4), around(a, R, 23.6), PALE, ROCK);
      for (let m = 0; m < 7; m++) b.add(starTile(8, 1.1, 0.7, 0.2), around(a, R + 1.6, 23.6).multiply(at((m - 3) * 3.2, 0, 0)), m % 2 ? TURQ : COBALT, GLAZE);
      beacons.push({ x: Math.sin(a) * (R + 9), y: 8, z: Math.cos(a) * (R + 9), colour: GLOW, reach: 40, power: 1.3 });
    } else {
      // a wall of two storeys of windows
      b.add(box(side, 17, 2.4), around(a, R, 10.9), CREAM, ROCK);
      for (const storey of [0, 1]) {
        for (let w = -2; w <= 2; w++) {
          b.add(archWall(4, 6, 0.9, 2.3, 2.6, "pointed"), around(a, R + 1.3, 3 + storey * 8).multiply(at(w * 4.6, 0, 0)), PALE, ROCK);
          b.add(box(2.2, 4.2, 0.3), around(a, R + 1.25, 5.2 + storey * 8).multiply(at(w * 4.6, 0, 0)), GLOW, WINDOW);
        }
      }
      b.add(box(side + 1.4, 1.2, 3.4), around(a, R, 20), PALE, ROCK);
    }
    // a tower at every corner, with a lit kiosk at its head
    const c = a + TAU / 16;
    const rc = R / Math.cos(TAU / 16);
    b.add(cyl(2.3, 2.8, 27, 12), around(c, rc, 15.9), PALE, ROCK);
    b.add(cyl(3, 2.4, 1, 12), around(c, rc, 29.9), STONE, ROCK);
    for (let m = 0; m < 6; m++) b.add(cyl(0.2, 0.2, 3, 6), around(c, rc, 31.9).multiply(at(Math.sin((m / 6) * TAU) * 2.1, 0, Math.cos((m / 6) * TAU) * 2.1)), PALE, ROCK);
    b.add(ball(0.9, 12, 10), around(c, rc, 31.8), GLOW, LIT);
    b.add(dome(2.7, 3.2, 14), around(c, rc, 33.4), TURQ, GLAZE);
  }
  // the roof, the drum with its ring of windows, and the dome
  b.add(prism(8, R + 0.6, 1.6), at(0, 25.6, 0, 0, TAU / 16), CREAM, ROCK);
  b.add(prism(16, 17.5, 7), at(0, 29.9, 0), PALE, ROCK);
  for (let k = 0; k < 16; k++) {
    b.add(box(2.4, 4.4, 0.4), around((k / 16) * TAU + TAU / 32, 17.2, 30.2), GLOW, WINDOW);
  }
  b.add(cyl(18.2, 18.2, 0.9, 32), at(0, 33.8, 0), STONE, ROCK);
  b.add(dome(17.4, 19, 48), at(0, 34.2, 0), TURQ, GLAZE);
  for (let k = 0; k < 16; k++) {
    // ribs
    const a = (k / 16) * TAU;
    for (let s = 0; s < 8; s++) {
      const t0 = (s / 8) * (Math.PI / 2);
      const r = 17.55 * Math.cos(t0) ** 0.82;
      const y = 19 * Math.sin(t0) ** 0.9;
      b.add(box(0.5, 2.9, 0.35), around(a, r, 34.2 + y + 1.2).multiply(at(0, 0, 0, -t0 * 0.92, 0, 0)), CREAM, ROCK);
    }
  }
  b.add(cyl(0.3, 0.4, 5, 8), at(0, 55.4, 0), BRASS, METAL);
  b.add(ball(1.2, 14, 12), at(0, 55, 0), BRASS, METAL);
  b.add(ball(0.8, 14, 12), at(0, 57, 0), BRASS, METAL);
  // the way in from the summit: a paved road between two rows of lamps, and reading desks beside it
  b.add(box(9, 0.2, 60), at(0, 0.1, R + 6 + 30), PALE, ROCK);
  for (let k = 0; k < 6; k++) {
    for (const s of [-1, 1]) {
      post(b, s * 6.2, R + 10 + k * 5, 4.2);
      if (k < 5) b.merge(form("lectern"), at(s * 10.5, 0, R + 12.5 + k * 5, 0, s * 1.2, 0, 1.8));
    }
  }
  return { beacons, radius: 34, height: 58 };
}

/** The Compass of Routes: a wind rose of thirty-two points laid in stone, and a needle balanced over it. */
function compassOfRoutes(b: Build, yaw: number): Made {
  // the rose keeps true north whatever way the landmark is turned
  const N = -yaw + Math.PI;
  paving(b, 50, 0.04, SAND, 64);
  arcWall(b, 44, 46, 0, 0.9, 0, TAU, STONE, ROCK, 96);
  arcWall(b, 30, 30.8, 0, 0.5, 0, TAU, PALE, ROCK, 96);
  const point = (a: number, len: number, half: number, y: number, c1: Rgb, c2: Rgb) => {
    // a point of the rose: a long kite, one half light and one dark, as the roses of the old charts are drawn
    for (const s of [-1, 1]) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(s * half, len * 0.16);
      shape.lineTo(0, len);
      shape.closePath();
      b.add(new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false }), at(0, y, 0, 0, a + N, 0).multiply(at(0, 0, 0, Math.PI / 2, 0, 0)).multiply(at(0, 0, -0.3)), s > 0 ? c1 : c2, GLAZE);
    }
  };
  for (let k = 0; k < 16; k++) point((k / 16) * TAU + TAU / 32, 20, 1.6, 0.1, STONE, DARK);
  for (let k = 0; k < 8; k++) point((k / 8) * TAU + TAU / 16, 27, 2.6, 0.2, TURQ, CREAM);
  for (let k = 0; k < 4; k++) point((k / 4) * TAU + TAU / 8, 34, 3.6, 0.3, BRICK, CREAM);
  for (let k = 0; k < 4; k++) point((k / 4) * TAU, 43, 4.6, 0.4, COBALT, CREAM);
  // the spine of each of the eight chief points is inlaid with light, and the ring is studded with it
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + N;
    const len = k % 2 === 0 ? 42 : 33;
    wall(b, Math.sin(a) * 7.5, Math.cos(a) * 7.5, Math.sin(a) * len, Math.cos(a) * len, k % 2 === 0 ? 0.72 : 0.62, 0.08, 0.2, k % 2 === 0 ? COOL : GLOW, EMBER);
  }
  for (let k = 0; k < 64; k++) b.add(ball(0.2, 6, 5), around((k / 64) * TAU + N, 43.4, 1.0), COOL, EMBER);
  // thirty-two wind stones on the ring; the four winds of the quarters stand tallest and carry a light
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * TAU + N;
    const h = k % 8 === 0 ? 7 : k % 4 === 0 ? 4.6 : k % 2 === 0 ? 3.2 : 2;
    b.add(box(1.3, h, 0.8), around(a, 45, h / 2 + 0.9), k % 8 === 0 ? PALE : STONE, ROCK);
    if (k % 8 === 0) b.add(ball(0.5, 10, 8), around(a, 45, h + 1.5), k === 0 ? COOL : GLOW, LIT);
  }
  // north is marked as the charts mark it
  b.add(new THREE.ConeGeometry(1.4, 3.4, 4), around(N, 45, 11.4), COBALT, GLAZE);
  // the heart: an eight-columned canopy without a roof, and under it the needle on its pivot
  b.add(prism(8, 8, 1.2), at(0, 0.6, 0, 0, TAU / 16), PALE, ROCK);
  b.add(prism(8, 6, 0.8), at(0, 1.6, 0, 0, TAU / 16), STONE, ROCK);
  for (let k = 0; k < 8; k++) column(b, Math.sin((k / 8) * TAU) * 6.6, Math.cos((k / 8) * TAU) * 6.6, 9.6, 0.42, PALE);
  b.add(new THREE.TorusGeometry(6.6, 0.5, 8, 48), at(0, 9.9, 0, Math.PI / 2), CREAM, ROCK);
  b.add(cyl(0.16, 0.7, 4, 12), at(0, 4, 0), BRASS, METAL);
  const needle = (a: number, c: Rgb) => {
    const s = new THREE.Shape();
    s.moveTo(-0.7, 0);
    s.lineTo(0, 5.4);
    s.lineTo(0.7, 0);
    s.closePath();
    b.add(new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }), at(0, 6.1, 0, 0, a + N, 0).multiply(at(0, 0, 0, Math.PI / 2)), c, METAL);
  };
  needle(0, COBALT);
  needle(Math.PI, BRASS);
  b.add(ball(0.5, 12, 10), at(0, 6.2, 0), COOL, LIT);
  // what the routes carried: ships at rest, and jars
  for (const [a, r, s, turn] of [[0.7, 34, 5.2, 0.4], [2.9, 37, 4.4, 2.2], [4.6, 33, 5.8, 4.1]] as const) b.merge(form("dhow"), around(a, r, -0.3, s).multiply(at(0, 0, 0, 0.08, turn, 0.12)));
  for (let k = 0; k < 9; k++) {
    const a = 1.6 + k * 0.5;
    b.merge(form("vessel"), around(a, 13 + (k % 3) * 2.2, 0, 1.5 + (k % 2) * 0.5).multiply(at(0, 0, 0, k % 4 === 0 ? 1.3 : 0, k, 0)));
  }
  for (const [x, z] of [[9, 9], [-9, 9], [9, -9], [-9, -9]] as const) post(b, x, z, 3.2, COOL);
  return { beacons: [{ x: 0, y: 7, z: 0, colour: COOL, reach: 50, power: 1.5 }], radius: 10, height: 12 };
}

/** The Well of Questions: a ring of dark stone round a light that rises, and the ruin of a colonnade round that. */
function wellOfQuestions(b: Build): Made {
  paving(b, 34, 0.04, NIGHT, 56);
  for (let s = 0; s < 4; s++) arcWall(b, 22 - s * 2.4, 24.4 - s * 2.4, 0, 0.6 + s * 0.6, 0, TAU, s % 2 ? NIGHT : DARK, ROCK, 72);
  arcWall(b, 9, 12, 0, 4.2, 0, TAU, DARK, ROCK, 64);
  arcWall(b, 8.6, 12.4, 4.2, 0.6, 0, TAU, STONE, ROCK, 64);
  // inscribed stones on the rim (bare of words: they stand for what has not been answered)
  for (let k = 0; k < 24; k++) b.add(box(1.1, 1.5, 0.12), around((k / 24) * TAU, 12.05, 2.6), k % 3 === 0 ? COOL : NIGHT, k % 3 === 0 ? EMBER : ROCK);
  // the light in the well, and the rings it sends up
  b.add(cyl(8.9, 8.9, 0.2, 48), at(0, 3.2, 0), COOL, LIT);
  for (let k = 0; k < 9; k++) {
    const r = 7.4 * (1 - k / 11);
    b.add(new THREE.TorusGeometry(r, 0.12 + (9 - k) * 0.012, 6, 48), at(0, 6.5 + k * 3.4, 0, Math.PI / 2, 0, 0), COOL, k < 3 ? LIT : WINDOW);
  }
  // the colonnade: twelve columns, some whole, some broken, three lintels still up
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    const whole = k % 5 !== 2 && k % 7 !== 4;
    const h = whole ? 13 : 3.5 + ((k * 5) % 6);
    b.add(cyl(1.2, 1.36, h, 14), around(a, 17, h / 2), DARK, ROCK);
    b.add(cyl(1.75, 1.75, 0.7, 14), around(a, 17, 0.35), STONE, ROCK);
    if (whole) b.add(box(3, 0.9, 3), around(a, 17, 13.45), STONE, ROCK);
    else b.add(cyl(1.2, 1.2, 3.2, 14), around(a + 0.16, 21.5, 1.2).multiply(at(0, 0, 0, 0, 0, Math.PI / 2)), DARK, ROCK);
  }
  for (const k of [0, 5, 8]) {
    const a = ((k + 0.5) / 12) * TAU;
    b.add(box(9.6, 1.1, 2.2), around(a, 16.4, 14.45), STONE, ROCK);
  }
  // the questions themselves stand round it
  for (let k = 0; k < 12; k++) b.merge(form("question"), around(((k + 0.5) / 12) * TAU, 27.5, 0, 2.4));
  return { beacons: [{ x: 0, y: 6, z: 0, colour: COOL, reach: 60, power: 2.2 }], radius: 13, height: 38 };
}

const BUILDERS: Record<string, (b: Build, yaw: number) => Made> = {
  "rosette-reef": rosetteReef,
  "round-city": roundCity,
  "andalus-gardens": andalusGardens,
  "great-astrolabe": greatAstrolabe,
  "great-hall": greatHall,
  "compass-of-routes": compassOfRoutes,
  "well-of-questions": wellOfQuestions,
};

export interface Landmark {
  key: string;
  /** the record it stands for, as a number in the index; −1 where it stands for none */
  record: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  height: number;
  mesh: THREE.Mesh;
  beacons: Beacon[];
}

const SPINE_COLOURS: readonly Rgb[] = [[0.5, 0.16, 0.12], [0.1, 0.27, 0.42], [0.16, 0.36, 0.24], [0.5, 0.4, 0.2]];
const POOL = 4;

export class Landmarks {
  readonly group = new THREE.Group();
  readonly list: Landmark[] = [];
  /** triangles in all seven, for the record */
  triangles = 0;
  private readonly lights: THREE.PointLight[] = [];
  private readonly material: THREE.MeshStandardNodeMaterial;
  private readonly hall?: SignatureLandmark;
  private stacks?: THREE.InstancedMesh;
  private cases?: THREE.Mesh;
  private readonly allBeacons: Beacon[] = [];

  constructor(signatures: readonly SignatureLandmark[], recordNo: (id: string) => number, private readonly m: Medium) {
    this.material = thingMaterial(m, false, false, true);
    for (const s of signatures) {
      const make = BUILDERS[s.key];
      if (!make) continue;
      const b = new Build();
      const made = make(b, s.yaw);
      this.triangles += b.triangles;
      const mesh = new THREE.Mesh(b.done(), this.material);
      mesh.position.set(s.p[0], s.p[1] - 0.12, s.p[2]);
      mesh.rotation.y = s.yaw;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = `landmark:${s.key}`;
      mesh.updateMatrixWorld();
      this.group.add(mesh);
      const beacons = made.beacons.map((l) => {
        const v = new THREE.Vector3(l.x, l.y, l.z).applyMatrix4(mesh.matrixWorld);
        return { ...l, x: v.x, y: v.y, z: v.z };
      });
      this.allBeacons.push(...beacons);
      this.list.push({ key: s.key, record: s.id ? recordNo(s.id) : -1, x: s.p[0], y: s.p[1], z: s.p[2], radius: made.radius, height: made.height, mesh, beacons });
      if (s.key === "great-hall") this.hall = s;
    }
    for (let i = 0; i < POOL; i++) {
      const light = new THREE.PointLight(0xffffff, 0, 40, 1.2);
      this.lights.push(light);
      this.group.add(light);
    }
  }

  /**
   * Shelve the Stacks: every source the ocean cites is a spine in a bay of the first ring round the hall, and the
   * bays that hold none yet are drawn empty, since a library shows the room it has left.
   */
  shelve(spines: readonly Spine[]): void {
    const hall = this.hall;
    if (!hall || this.stacks) return;
    const geometry = new THREE.BoxGeometry(SPINE_W * 0.86, SPINE_H * 0.92, 0.5);
    const lookAttr = new Float32Array(geometry.getAttribute("position").count * 3);
    const paint = new Float32Array(lookAttr.length).fill(1);
    for (let i = 0; i < lookAttr.length; i += 3) {
      lookAttr[i] = 0;
      lookAttr[i + 1] = 0.62;
      lookAttr[i + 2] = 0.16;
    }
    geometry.setAttribute("look", new THREE.BufferAttribute(lookAttr, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(paint, 3));
    const mesh = new THREE.InstancedMesh(geometry, thingMaterial(this.m, false, true), spines.length);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const one = new THREE.Vector3(1, 1, 1);
    const p = new THREE.Vector3();
    const colour = new THREE.Color();
    spines.forEach(([, x, y, z, kind], i) => {
      const a = Math.atan2(x - hall.p[0], z - hall.p[2]);
      q.setFromAxisAngle(up, a);
      const lean = ((i * 2654435761) >>> 0) / 4294967296;
      one.set(1, 0.86 + lean * 0.16, 1);
      mesh.setMatrixAt(i, m4.compose(p.set(x, y - (1 - one.y) * SPINE_H * 0.46, z), q, one));
      const c = SPINE_COLOURS[kind % SPINE_COLOURS.length]!;
      const v = 0.75 + (((i * 40503) >>> 0) % 97) / 97 * 0.5;
      mesh.setColorAt(i, colour.setRGB(c[0] * v, c[1] * v, c[2] * v));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.frustumCulled = false;
    mesh.name = "stacks";
    this.stacks = mesh;
    this.group.add(mesh);

    // the cases: a back, two sides, a shelf under every row, a cornice, a lamp to every third bay
    const b = new Build();
    const ring = STACK_RINGS[0]!;
    const DOOR = (40 * Math.PI) / 180;
    const usable = TAU - DOOR;
    const bays = Math.floor((usable * ring) / BAY_PITCH);
    const w = BAY_COLS * SPINE_W * 1.08 + 0.3;
    const rows = BAY_ROWS;
    const top = 1.2 + rows * SPINE_H * 1.1;
    for (let k = 0; k < bays; k++) {
      const a = hall.yaw + DOOR / 2 + ((k + 0.5) / bays) * usable;
      const base = at(hall.p[0] + Math.sin(a) * ring, hall.p[1], hall.p[2] + Math.cos(a) * ring, 0, a, 0);
      const put = (g: THREE.BufferGeometry, x: number, y: number, z: number, c: Rgb, l: Look = ROCK) => b.add(g, base.clone().multiply(at(x, y, z)), c, l);
      put(box(w, top + 0.4, 0.14), 0, (top + 0.4) / 2, 0.36, WOOD);
      for (const s of [-1, 1]) put(box(0.14, top + 0.4, 0.74), (s * w) / 2, (top + 0.4) / 2, 0.06, WOOD);
      for (let r = 0; r <= rows; r += 1) put(box(w, 0.07, 0.7), 0, 1.2 - SPINE_H * 0.5 + r * SPINE_H * 1.1 - 0.02, 0.04, WOOD);
      put(box(w + 0.5, 0.86, 0.9), 0, 0.43, 0.05, STONE);
      put(box(w + 0.4, 0.3, 0.9), 0, top + 0.5, 0.05, CREAM);
      if (k % 3 === 1) put(ball(0.22, 8, 6), 0, top + 1.0, 0.05, GLOW, LIT);
    }
    this.triangles += b.triangles;
    const cases = new THREE.Mesh(b.done(), this.material);
    cases.name = "stack-cases";
    this.cases = cases;
    this.group.add(cases);
  }

  /** Light the lamps nearest the diver, and put away whatever the water hides. */
  update(x: number, y: number, z: number, sight: number): void {
    for (const l of this.list) l.mesh.visible = Math.hypot(l.x - x, l.z - z) < sight + 90 && Math.abs(l.y - y) < sight + 70;
    if (this.hall) {
      const near = Math.hypot(this.hall.p[0] - x, this.hall.p[2] - z) < sight + 130 && Math.abs(this.hall.p[1] - y) < sight + 40;
      if (this.stacks) this.stacks.visible = near;
      if (this.cases) this.cases.visible = near;
    }
    const ranked = this.allBeacons
      .map((bc) => ({ bc, d: Math.hypot(bc.x - x, bc.y - y, bc.z - z) }))
      .filter((r) => r.d < r.bc.reach + sight)
      .sort((p, q) => p.d - q.d);
    this.lights.forEach((light, i) => {
      const r = ranked[i];
      if (!r) {
        light.intensity = 0;
        return;
      }
      light.position.set(r.bc.x, r.bc.y, r.bc.z);
      light.color.setRGB(r.bc.colour[0], r.bc.colour[1], r.bc.colour[2]);
      light.distance = r.bc.reach;
      // faded in as it comes into sight, so that no lamp is seen to be lit
      const fade = Math.min(1, Math.max(0, (r.bc.reach + sight - r.d) / 30));
      light.intensity = r.bc.power * 30 * fade * this.m.glow.value;
    });
  }

  /** The landmark a ray meets first, or undefined: each is tested as a ball about its heart. */
  pick(origin: THREE.Vector3, dir: THREE.Vector3, far: number): { landmark: Landmark; t: number } | undefined {
    let best: { landmark: Landmark; t: number } | undefined;
    for (const l of this.list) {
      if (!l.mesh.visible) continue;
      const rad = l.radius;
      const ox = l.x - origin.x;
      const oy = l.y + Math.min(l.height * 0.4, rad) - origin.y;
      const oz = l.z - origin.z;
      const t = ox * dir.x + oy * dir.y + oz * dir.z;
      if (t < 0) continue;
      const off2 = ox * ox + oy * oy + oz * oz - t * t;
      if (off2 > rad * rad) continue;
      const hit = Math.max(0, t - Math.sqrt(rad * rad - off2));
      if (hit < far && (!best || hit < best.t)) best = { landmark: l, t: hit };
    }
    return best;
  }

  dispose(): void {
    for (const l of this.list) l.mesh.geometry.dispose();
    this.stacks?.geometry.dispose();
    this.cases?.geometry.dispose();
    this.material.dispose();
  }
}
