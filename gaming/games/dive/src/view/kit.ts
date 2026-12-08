// The forms that stand for museum records on the ocean floor.
//
// These are art, not history: a lantern stands for a person, a codex for a book, a gate for a city, and so on
// (data/policy.ts archetypeOf decides which). No form is a likeness of anyone and none copies a real building; the
// vocabulary is the common one of the Islamic world's secular building and craft (horseshoe and pointed arches,
// ribbed domes, star tiles, brass instruments), drawn from scratch here as geometry. Every form is made once and
// drawn many times.
//
// Each vertex carries a colour and a "look": how metallic, how rough, how much it glows.
import * as THREE from "three/webgpu";

type Rgb = readonly [number, number, number];
/** [metalness, roughness, glow] */
type Look = readonly [number, number, number];

const STONE: Rgb = [0.7, 0.66, 0.58];
const PALE: Rgb = [0.82, 0.8, 0.74];
const DARK: Rgb = [0.36, 0.35, 0.34];
const BRASS: Rgb = [0.62, 0.46, 0.2];
const TURQ: Rgb = [0.08, 0.46, 0.5];
const COBALT: Rgb = [0.07, 0.16, 0.46];
const CREAM: Rgb = [0.86, 0.8, 0.66];
const GLOW: Rgb = [1, 0.62, 0.24];
const COOL: Rgb = [0.5, 0.86, 1];
const CORAL: readonly Rgb[] = [[0.82, 0.36, 0.34], [0.86, 0.52, 0.26], [0.62, 0.34, 0.62], [0.8, 0.7, 0.36], [0.3, 0.56, 0.5]];
const WOOD: Rgb = [0.34, 0.24, 0.16];

const ROCK: Look = [0, 0.88, 0];
const METAL: Look = [0.45, 0.42, 0];
const GLAZE: Look = [0, 0.28, 0];
const SOFT: Look = [0, 0.7, 0];
const LIT: Look = [0, 0.5, 1];
const DIM: Look = [0, 0.6, 0.32];

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const at = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): THREE.Matrix4 => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)).clone(), new THREE.Vector3(sx, sy, sz));

/** Gathers pieces into one geometry. */
class Build {
  private readonly p: number[] = [];
  private readonly n: number[] = [];
  private readonly c: number[] = [];
  private readonly l: number[] = [];
  add(g: THREE.BufferGeometry, m: THREE.Matrix4, colour: Rgb, look: Look): this {
    const flat = g.index ? g.toNonIndexed() : g;
    const pos = flat.getAttribute("position");
    const nor = flat.getAttribute("normal");
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m);
      this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
      this.n.push(v.x, v.y, v.z);
      this.c.push(colour[0], colour[1], colour[2]);
      this.l.push(look[0], look[1], look[2]);
    }
    if (flat !== g) flat.dispose();
    g.dispose();
    return this;
  }
  /** Adds a finished form (its own colours and looks kept), moved by `m`: a kit form set inside a larger piece. */
  merge(g: THREE.BufferGeometry, m: THREE.Matrix4): this {
    const pos = g.getAttribute("position");
    const nor = g.getAttribute("normal");
    const col = g.getAttribute("color");
    const look = g.getAttribute("look");
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m);
      this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
      this.n.push(v.x, v.y, v.z);
      this.c.push(col.getX(i), col.getY(i), col.getZ(i));
      this.l.push(look.getX(i), look.getY(i), look.getZ(i));
    }
    return this;
  }
  get triangles(): number {
    return this.p.length / 9;
  }
  done(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute("look", new THREE.Float32BufferAttribute(this.l, 3));
    g.computeBoundingSphere();
    return g;
  }
}

// ---- primitives
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (r1: number, r2: number, h: number, seg = 16) => new THREE.CylinderGeometry(r1, r2, h, seg);
const ball = (r: number, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
const ring = (R: number, r: number, seg = 40) => new THREE.TorusGeometry(R, r, 8, seg);
const lathe = (profile: readonly (readonly [number, number])[], seg = 20) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const prism = (sides: number, r: number, h: number) => new THREE.CylinderGeometry(r, r, h, sides);

/** A pointed, ribless dome: the profile rises steeply and closes in a point, with a small finial. */
const domeProfile = (r: number, h: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    // a circle that is stretched upward and pinched at the top
    out.push([r * Math.cos((t * Math.PI) / 2) ** 0.82, h * Math.sin((t * Math.PI) / 2) ** 0.9]);
  }
  out.push([0.001, h * 1.02]);
  return out;
};
const dome = (r: number, h = r * 1.15, seg = 24) => lathe(domeProfile(r, h), seg);

/** A wall with an arched opening: horseshoe (the curve returns inward below its widest point) or pointed. */
function archWall(width: number, height: number, depth: number, span: number, spring: number, kind: "horseshoe" | "pointed"): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(width / 2, height);
  s.lineTo(-width / 2, height);
  s.closePath();
  const hole = new THREE.Path();
  const r = span / 2;
  if (kind === "horseshoe") {
    // centre above the springing line, more than a half circle
    const cy = spring + r * 0.35;
    const a = Math.asin(0.35 / 1.06);
    const R = r * 1.06;
    hole.moveTo(-r * 0.94, 0);
    hole.lineTo(-r * 0.94, cy - Math.sin(a) * R);
    hole.absarc(0, cy, R, Math.PI + a, -a, true);
    hole.lineTo(r * 0.94, 0);
    hole.closePath();
  } else {
    hole.moveTo(-r, 0);
    hole.lineTo(-r, spring);
    hole.quadraticCurveTo(-r, spring + r * 1.1, 0, spring + r * 1.45);
    hole.quadraticCurveTo(r, spring + r * 1.1, r, spring);
    hole.lineTo(r, 0);
    hole.closePath();
  }
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 18 });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** A star of n points, as a flat tile. */
function starTile(points: number, outer: number, inner: number, depth: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? outer : inner;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
}

/** A row of merlons along the top of a wall. */
function merlons(b: Build, width: number, y: number, z: number, count: number, colour: Rgb, yaw = 0, cx = 0): void {
  const w = width / (count * 2 - 1);
  for (let i = 0; i < count; i++) {
    const x = -width / 2 + w / 2 + i * 2 * w;
    b.add(box(w, w * 1.1, w * 0.8), new THREE.Matrix4().makeRotationY(yaw).multiply(at(x, y + w * 0.55, z)).premultiply(new THREE.Matrix4().makeTranslation(cx, 0, 0)), colour, ROCK);
  }
}

const column = (b: Build, x: number, z: number, h: number, r: number, colour: Rgb = PALE): void => {
  b.add(cyl(r * 1.5, r * 1.6, h * 0.06, 12), at(x, h * 0.03, z), colour, ROCK);
  b.add(cyl(r * 0.86, r, h * 0.84, 12), at(x, h * 0.48, z), colour, ROCK);
  b.add(cyl(r * 1.55, r * 0.9, h * 0.1, 12), at(x, h * 0.95, z), colour, ROCK);
};
const plinth = (b: Build, r: number, h: number, colour: Rgb = STONE, sides = 8): void => {
  b.add(prism(sides, r * 1.12, h * 0.3), at(0, h * 0.15, 0, 0, Math.PI / sides), colour, ROCK);
  b.add(prism(sides, r, h * 0.7), at(0, h * 0.65, 0, 0, Math.PI / sides), colour, ROCK);
};

/** A lamp: an eight-sided brass cage round a light, under a small dome. */
function lamp(b: Build, y: number, s: number, light: Rgb = GLOW): void {
  b.add(prism(8, 0.26 * s, 0.05 * s), at(0, y, 0), BRASS, METAL);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.add(box(0.025 * s, 0.5 * s, 0.025 * s), at(Math.cos(a) * 0.23 * s, y + 0.27 * s, Math.sin(a) * 0.23 * s), BRASS, METAL);
  }
  b.add(ball(0.17 * s, 12, 10), at(0, y + 0.27 * s, 0, 0, 0, 0, 1, 1.25, 1), light, LIT);
  b.add(prism(8, 0.27 * s, 0.04 * s), at(0, y + 0.53 * s, 0), BRASS, METAL);
  b.add(dome(0.24 * s, 0.26 * s, 8), at(0, y + 0.55 * s, 0), BRASS, METAL);
  b.add(ball(0.04 * s, 8, 6), at(0, y + 0.86 * s, 0), BRASS, METAL);
}

function coralBranch(b: Build, x: number, y: number, z: number, len: number, r: number, tiltX: number, tiltZ: number, depth: number, colour: Rgb, seed: number): void {
  const m = at(x, y, z, tiltX, 0, tiltZ);
  b.add(cyl(r * 0.62, r, len, 7), m.clone().multiply(at(0, len / 2, 0)), colour, SOFT);
  const tip = new THREE.Vector3(0, len, 0).applyMatrix4(m);
  if (depth <= 0) {
    b.add(ball(r * 0.72, 7, 5), at(tip.x, tip.y, tip.z), [Math.min(1, colour[0] * 1.2), Math.min(1, colour[1] * 1.2), Math.min(1, colour[2] * 1.2)], SOFT);
    return;
  }
  const kids = 2 + (seed % 2);
  for (let k = 0; k < kids; k++) {
    const a = (k / kids) * Math.PI * 2 + seed * 0.7;
    coralBranch(b, tip.x, tip.y, tip.z, len * 0.72, r * 0.66, tiltX + Math.cos(a) * 0.55, tiltZ + Math.sin(a) * 0.55, depth - 1, colour, seed * 3 + k + 1);
  }
}

// ---- the forms. Each stands on y = 0, is about two metres tall, and faces −Z.
const FORMS: Record<string, (b: Build) => void> = {
  lantern: (b) => {
    plinth(b, 0.42, 0.5);
    b.add(cyl(0.09, 0.13, 0.75, 10), at(0, 0.87, 0), PALE, ROCK);
    lamp(b, 1.25, 1.15);
  },
  "lantern-shell": (b) => {
    // the lamp rests in a fluted shell of pale coral
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * 0.5 + ((i - 4) / 4) * 1.15;
      b.add(ball(0.2, 8, 6), at(Math.sin(a) * 0.42, 0.34 + Math.cos(a) * 0.3, 0.12, 0.5, 0, -a, 0.55, 2.3, 0.5), CORAL[i % 2 === 0 ? 0 : 3]!, SOFT);
    }
    b.add(ball(0.5, 12, 8), at(0, 0.12, 0, 0, 0, 0, 1, 0.36, 1), CREAM, ROCK);
    lamp(b, 0.42, 1.05);
  },
  "lantern-orb": (b) => {
    plinth(b, 0.36, 0.4, DARK);
    b.add(ring(0.62, 0.028), at(0, 1.15, 0), BRASS, METAL);
    b.add(ring(0.62, 0.028), at(0, 1.15, 0, Math.PI / 2, 0, 0), BRASS, METAL);
    b.add(ring(0.62, 0.028), at(0, 1.15, 0, Math.PI / 2, 0, 0.45), BRASS, METAL);
    b.add(cyl(0.035, 0.035, 0.36, 8), at(0, 0.58, 0), BRASS, METAL);
    lamp(b, 0.86, 0.72, COOL);
  },
  "lantern-compass": (b) => {
    b.add(cyl(0.6, 0.66, 0.14, 24), at(0, 0.07, 0), STONE, ROCK);
    b.add(starTile(8, 0.56, 0.24, 0.05), at(0, 0.14, 0, -Math.PI / 2), BRASS, METAL);
    b.add(cyl(0.07, 0.1, 0.8, 10), at(0, 0.56, 0), PALE, ROCK);
    lamp(b, 0.96, 1.05);
  },
  codex: (b) => {
    // an open book on a folding stand
    b.add(box(0.08, 0.9, 0.5), at(-0.16, 0.42, 0, 0, 0, -0.42), WOOD, ROCK);
    b.add(box(0.08, 0.9, 0.5), at(0.16, 0.42, 0, 0, 0, 0.42), WOOD, ROCK);
    b.add(box(0.5, 0.06, 0.62), at(-0.27, 0.93, 0, 0, 0, 0.36), COBALT, GLAZE);
    b.add(box(0.5, 0.06, 0.62), at(0.27, 0.93, 0, 0, 0, -0.36), COBALT, GLAZE);
    b.add(box(0.46, 0.05, 0.57), at(-0.26, 0.985, 0, 0, 0, 0.36), CREAM, DIM);
    b.add(box(0.46, 0.05, 0.57), at(0.26, 0.985, 0, 0, 0, -0.36), CREAM, DIM);
  },
  scroll: (b) => {
    plinth(b, 0.34, 0.55);
    b.add(cyl(0.11, 0.11, 0.86, 14), at(0, 0.74, 0, 0, 0, Math.PI / 2), CREAM, DIM);
    b.add(cyl(0.14, 0.14, 0.05, 14), at(-0.45, 0.74, 0, 0, 0, Math.PI / 2), BRASS, METAL);
    b.add(cyl(0.14, 0.14, 0.05, 14), at(0.45, 0.74, 0, 0, 0, Math.PI / 2), BRASS, METAL);
    b.add(box(0.74, 0.012, 0.5), at(0, 0.64, 0.26, 0.5), CREAM, DIM);
  },
  polyhedron: (b) => {
    plinth(b, 0.32, 0.6);
    b.add(new THREE.IcosahedronGeometry(0.4, 0), at(0, 1.12, 0, 0.3, 0.4), BRASS, METAL);
    b.add(new THREE.OctahedronGeometry(0.2, 0), at(0, 1.12, 0), COOL, DIM);
  },
  "coral-brain": (b) => {
    b.add(ball(0.62, 18, 12), at(0, 0.42, 0, 0, 0, 0, 1, 0.74, 1), CORAL[3]!, SOFT);
    for (let i = 0; i < 7; i++) b.add(ring(0.2 + i * 0.065, 0.03, 26), at(0, 0.84 - i * i * 0.012, 0, Math.PI / 2 + i * 0.05, 0, i * 0.4), CORAL[1]!, SOFT);
  },
  "coral-cluster": (b) => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      coralBranch(b, Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22, 0.5, 0.075, Math.cos(a) * 0.3, Math.sin(a) * 0.3, 2, CORAL[i % 3]!, i + 2);
    }
    b.add(ball(0.4, 10, 6), at(0, 0.05, 0, 0, 0, 0, 1, 0.3, 1), DARK, ROCK);
  },
  "coral-fan": (b) => {
    b.add(cyl(0.05, 0.09, 0.4, 8), at(0, 0.2, 0), CORAL[2]!, SOFT);
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.2;
      b.add(cyl(0.02, 0.035, 1.25 - Math.abs(i) * 0.07, 6), at(Math.sin(a) * 0.6, 0.38 + Math.cos(a) * 0.6, 0, 0, 0, -a), CORAL[2]!, SOFT);
    }
    for (let j = 1; j <= 4; j++) b.add(new THREE.TorusGeometry(0.28 * j, 0.016, 5, 24, 1.7), at(0, 0.38, 0, 0, 0, Math.PI / 2 - 0.85), CORAL[0]!, SOFT);
  },
  "coral-tree": (b) => {
    coralBranch(b, 0, 0, 0, 0.72, 0.11, 0, 0, 3, CORAL[4]!, 5);
    b.add(ball(0.36, 10, 6), at(0, 0.04, 0, 0, 0, 0, 1, 0.3, 1), DARK, ROCK);
  },
  anemone: (b) => {
    b.add(cyl(0.3, 0.38, 0.4, 14), at(0, 0.2, 0), CORAL[2]!, SOFT);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const r = i % 2 ? 0.26 : 0.14;
      b.add(cyl(0.012, 0.035, 0.6, 5), at(Math.cos(a) * r, 0.66, Math.sin(a) * r, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5), i % 3 ? CORAL[0]! : COOL, i % 3 ? SOFT : DIM);
    }
  },
  gate: (b) => {
    b.add(archWall(2.6, 2.5, 0.7, 1.1, 0.9, "horseshoe"), at(0, 0, 0), STONE, ROCK);
    b.add(box(2.9, 0.16, 0.86), at(0, 2.58, 0), PALE, ROCK);
    merlons(b, 2.8, 2.66, 0, 6, PALE);
    b.add(box(1.5, 0.12, 0.04), at(0, 2.2, -0.37), TURQ, GLAZE);
    b.add(prism(8, 0.34, 2.9), at(-1.5, 1.45, 0, 0, Math.PI / 8), STONE, ROCK);
    b.add(prism(8, 0.34, 2.9), at(1.5, 1.45, 0, 0, Math.PI / 8), STONE, ROCK);
    b.add(dome(0.36, 0.44, 8), at(-1.5, 2.9, 0), TURQ, GLAZE);
    b.add(dome(0.36, 0.44, 8), at(1.5, 2.9, 0), TURQ, GLAZE);
  },
  arch: (b) => {
    column(b, -0.7, 0, 1.3, 0.13);
    column(b, 0.7, 0, 1.3, 0.13);
    b.add(archWall(1.9, 1.25, 0.42, 1.12, 0.0, "pointed"), at(0, 1.3, 0), STONE, ROCK);
    b.add(box(2.05, 0.1, 0.5), at(0, 2.6, 0), PALE, ROCK);
  },
  obelisk: (b) => {
    plinth(b, 0.4, 0.3, DARK, 4);
    b.add(cyl(0.16, 0.3, 2.1, 4), at(0, 1.35, 0, 0, Math.PI / 4), STONE, ROCK);
    b.add(cyl(0.001, 0.16, 0.3, 4), at(0, 2.55, 0, 0, Math.PI / 4), BRASS, METAL);
    b.add(box(0.46, 0.08, 0.46), at(0, 0.95, 0), TURQ, GLAZE);
  },
  isle: (b) => {
    b.add(ball(0.9, 14, 8), at(0, 0.05, 0, 0, 0, 0, 1, 0.42, 1), STONE, ROCK);
    b.add(cyl(0.5, 0.56, 0.16, 16), at(0, 0.42, 0), PALE, ROCK);
    b.add(cyl(0.4, 0.4, 0.04, 16), at(0, 0.5, 0), COOL, DIM);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.6;
      b.add(cyl(0.03, 0.05, 1.0, 6), at(Math.cos(a) * 0.68, 0.8, Math.sin(a) * 0.68, Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14), WOOD, ROCK);
      b.add(ball(0.26, 8, 6), at(Math.cos(a) * 0.74, 1.36, Math.sin(a) * 0.74, 0, 0, 0, 1, 0.5, 1), CORAL[4]!, SOFT);
    }
  },
  "wave-stone": (b) => {
    b.add(box(1.3, 0.9, 0.24), at(0, 0.5, 0), STONE, ROCK);
    b.add(cyl(0.65, 0.65, 0.24, 20, ), at(0, 0.95, 0, Math.PI / 2), STONE, ROCK);
    for (let j = 0; j < 3; j++) for (let i = -2; i <= 2; i++) b.add(new THREE.TorusGeometry(0.13, 0.022, 5, 12, Math.PI), at(i * 0.26, 0.38 + j * 0.3, -0.13), TURQ, GLAZE);
  },
  standard: (b) => {
    plinth(b, 0.3, 0.3, DARK);
    b.add(cyl(0.035, 0.045, 2.5, 8), at(0, 1.55, 0), BRASS, METAL);
    b.add(box(0.72, 0.42, 0.03), at(0.4, 2.45, 0), COBALT, GLAZE);
    b.add(box(0.72, 0.06, 0.035), at(0.4, 2.2, 0), BRASS, METAL);
    b.add(ball(0.07, 8, 6), at(0, 2.84, 0), BRASS, METAL);
  },
  marker: (b) => {
    b.add(cyl(0.3, 0.36, 1.1, 10), at(0, 0.55, 0), STONE, ROCK);
    b.add(ball(0.3, 10, 6, ), at(0, 1.1, 0, 0, 0, 0, 1, 0.5, 1), STONE, ROCK);
    b.add(cyl(0.315, 0.315, 0.1, 10), at(0, 0.82, 0), TURQ, GLAZE);
  },
  plinth: (b) => {
    // an empty place kept for a record the museum has not written yet
    plinth(b, 0.46, 0.7, DARK);
    b.add(ring(0.34, 0.018, 28), at(0, 0.74, 0, Math.PI / 2), COOL, DIM);
  },
  question: (b) => {
    plinth(b, 0.34, 0.36, DARK);
    b.add(archWall(1.1, 1.5, 0.16, 0.62, 0.42, "pointed"), at(0, 0.36, 0), DARK, ROCK);
    b.add(ball(0.13, 10, 8), at(0, 0.98, 0), COOL, LIT);
  },
  buoy: (b) => {
    b.add(ball(0.5, 14, 10), at(0, 0, 0, 0, 0, 0, 1, 0.7, 1), BRASS, METAL);
    b.add(ring(0.52, 0.05, 24), at(0, 0, 0, Math.PI / 2), TURQ, GLAZE);
    b.add(cyl(0.05, 0.05, 0.6, 8), at(0, 0.55, 0), BRASS, METAL);
    b.add(ball(0.14, 10, 8), at(0, 0.92, 0), GLOW, LIT);
  },
  armillary: (b) => {
    plinth(b, 0.34, 0.4, DARK);
    b.add(cyl(0.04, 0.06, 0.5, 8), at(0, 0.65, 0), BRASS, METAL);
    for (let i = 0; i < 4; i++) b.add(ring(0.6 - i * 0.07, 0.024), at(0, 1.5, 0, i === 0 ? Math.PI / 2 : i * 0.6, i * 0.8, 0), BRASS, METAL);
    b.add(cyl(0.015, 0.015, 1.3, 6), at(0, 1.5, 0, 0, 0, 0.41), BRASS, METAL);
    b.add(ball(0.11, 10, 8), at(0, 1.5, 0), COOL, DIM);
  },
  gears: (b) => {
    plinth(b, 0.42, 0.3, DARK);
    const gear = (x: number, y: number, r: number, teeth: number, z: number) => {
      b.add(cyl(r, r, 0.08, 24), at(x, y, z, Math.PI / 2), BRASS, METAL);
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2;
        b.add(box(0.07, 0.11, 0.08), at(x + Math.cos(a) * r, y + Math.sin(a) * r, z, 0, 0, a + Math.PI / 2), BRASS, METAL);
      }
      b.add(cyl(0.05, 0.05, 0.2, 8), at(x, y, z, Math.PI / 2), DARK, METAL);
    };
    gear(-0.2, 0.95, 0.42, 14, 0);
    gear(0.42, 1.3, 0.28, 10, 0.05);
    gear(0.36, 0.66, 0.2, 8, -0.05);
  },
  lens: (b) => {
    plinth(b, 0.3, 0.4, DARK);
    b.add(cyl(0.03, 0.04, 0.5, 8), at(0, 0.65, 0), BRASS, METAL);
    b.add(ring(0.42, 0.04), at(0, 1.32, 0), BRASS, METAL);
    b.add(ball(0.4, 20, 12), at(0, 1.32, 0, 0, 0, 0, 1, 1, 0.16), COOL, [0, 0.08, 0.22]);
  },
  alembic: (b) => {
    plinth(b, 0.34, 0.36, DARK);
    b.add(lathe([[0.001, 0], [0.34, 0.04], [0.4, 0.3], [0.3, 0.56], [0.12, 0.72], [0.1, 0.9], [0.16, 0.96], [0.001, 1.0]], 20), at(0, 0.36, 0), TURQ, GLAZE);
    b.add(cyl(0.035, 0.05, 0.8, 8), at(0.36, 1.12, 0, 0, 0, -1.05), TURQ, GLAZE);
    b.add(lathe([[0.001, 0], [0.16, 0.02], [0.2, 0.2], [0.1, 0.34], [0.001, 0.36]], 14), at(0.78, 0.36, 0), CREAM, GLAZE);
  },
  wheel: (b) => {
    // a water-raising wheel
    b.add(box(0.2, 1.5, 0.2), at(0, 0.75, -0.36), WOOD, ROCK);
    b.add(box(0.2, 1.5, 0.2), at(0, 0.75, 0.36), WOOD, ROCK);
    b.add(ring(1.0, 0.05, 36), at(0, 1.35, -0.18), WOOD, ROCK);
    b.add(ring(1.0, 0.05, 36), at(0, 1.35, 0.18), WOOD, ROCK);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      b.add(box(0.05, 2.0, 0.05), at(0, 1.35, 0, 0, 0, a), WOOD, ROCK);
      b.add(box(0.2, 0.16, 0.4), at(Math.cos(a) * 1.0, 1.35 + Math.sin(a) * 1.0, 0, 0, 0, a), CREAM, GLAZE);
    }
  },
  compass: (b) => {
    b.add(cyl(0.7, 0.76, 0.22, 28), at(0, 0.11, 0), STONE, ROCK);
    b.add(starTile(16, 0.64, 0.3, 0.04), at(0, 0.22, 0, -Math.PI / 2), BRASS, METAL);
    b.add(starTile(4, 0.6, 0.12, 0.06), at(0, 0.25, 0, -Math.PI / 2), TURQ, GLAZE);
    b.add(box(0.07, 0.04, 1.1), at(0, 0.36, 0, 0, 0.5), COOL, DIM);
    b.add(ball(0.07, 8, 6), at(0, 0.36, 0), BRASS, METAL);
  },
  model: (b) => {
    b.add(box(1.2, 0.5, 0.9), at(0, 0.25, 0), STONE, ROCK);
    b.add(box(0.8, 0.44, 0.6), at(0, 0.72, 0), PALE, ROCK);
    b.add(dome(0.26, 0.32, 14), at(0, 0.94, 0), TURQ, GLAZE);
    for (const x of [-0.34, 0.34]) b.add(archWall(0.3, 0.36, 0.62, 0.16, 0.12, "pointed"), at(x, 0.5, 0), PALE, ROCK);
  },
  device: (b) => {
    plinth(b, 0.36, 0.4, DARK);
    b.add(box(0.62, 0.5, 0.46), at(0, 0.65, 0), BRASS, METAL);
    b.add(cyl(0.2, 0.2, 0.06, 16), at(0, 0.7, -0.26, Math.PI / 2), CREAM, DIM);
    b.add(cyl(0.02, 0.02, 0.4, 6), at(0.4, 0.74, 0, 0, 0, Math.PI / 2), DARK, METAL);
    b.add(box(0.04, 0.26, 0.04), at(0.58, 0.64, 0), DARK, METAL);
    b.add(dome(0.2, 0.2, 10), at(0, 0.9, 0), BRASS, METAL);
  },
  pillar: (b) => {
    plinth(b, 0.4, 0.26, STONE);
    column(b, 0, 0, 2.4, 0.2);
    b.add(box(0.74, 0.12, 0.74), at(0, 2.46, 0), PALE, ROCK);
    b.add(ball(0.12, 10, 8), at(0, 2.66, 0), GLOW, LIT);
  },
  relief: (b) => {
    b.add(box(1.3, 1.6, 0.2), at(0, 0.8, 0), STONE, ROCK);
    b.add(starTile(8, 0.5, 0.26, 0.06), at(0, 0.86, -0.16), TURQ, GLAZE);
    b.add(starTile(8, 0.24, 0.12, 0.09), at(0, 0.86, -0.19, 0, 0, Math.PI / 8), CREAM, GLAZE);
  },
  lectern: (b) => {
    b.add(box(0.06, 1.0, 0.5), at(-0.18, 0.46, 0, 0, 0, -0.38), WOOD, ROCK);
    b.add(box(0.06, 1.0, 0.5), at(0.18, 0.46, 0, 0, 0, 0.38), WOOD, ROCK);
    b.add(box(0.62, 0.02, 0.46), at(0, 1.0, 0, 0.5), CREAM, DIM);
  },
  court: (b) => {
    // four arcades round a small court
    b.add(box(3.0, 0.14, 3.0), at(0, 0.07, 0), PALE, ROCK);
    for (let s = 0; s < 4; s++) {
      const r = new THREE.Matrix4().makeRotationY((s * Math.PI) / 2);
      for (const x of [-0.9, 0, 0.9]) b.add(archWall(0.9, 1.5, 0.24, 0.56, 0.6, "horseshoe"), r.clone().multiply(at(x, 0.14, -1.35)), STONE, ROCK);
      b.add(box(2.94, 0.1, 0.4), r.clone().multiply(at(0, 1.7, -1.35)), TURQ, GLAZE);
    }
    b.add(cyl(0.4, 0.44, 0.2, 8), at(0, 0.24, 0), PALE, ROCK);
    b.add(cyl(0.32, 0.32, 0.03, 8), at(0, 0.34, 0), COOL, DIM);
  },
  dhow: (b) => {
    // a sailing hull at rest on the floor, heeled over
    const hull = lathe([[0.001, 0], [0.5, 0.2], [0.62, 0.9], [0.5, 1.8], [0.001, 2.6]], 12);
    b.add(hull, at(0, 0.5, -1.3, Math.PI / 2, 0, 0.3, 1, 1, 0.62), WOOD, ROCK);
    b.add(cyl(0.05, 0.07, 2.4, 8), at(0.3, 1.6, 0, 0, 0, -0.3), WOOD, ROCK);
    b.add(cyl(0.03, 0.03, 2.2, 6), at(0.5, 2.3, 0, 1.1, 0, -0.3), WOOD, ROCK);
    b.add(box(0.5, 0.06, 0.4), at(0.1, 0.9, 0.7, 0, 0, 0.3), CREAM, ROCK);
  },
  astrolabe: (b) => {
    plinth(b, 0.34, 0.4, DARK);
    b.add(cyl(0.6, 0.6, 0.06, 40), at(0, 1.2, 0, Math.PI / 2), BRASS, METAL);
    b.add(ring(0.6, 0.035, 48), at(0, 1.2, 0), BRASS, METAL);
    b.add(ring(0.36, 0.018, 36), at(0.1, 1.12, -0.04), BRASS, METAL);
    b.add(ring(0.2, 0.014, 28), at(0, 1.3, -0.04), BRASS, METAL);
    b.add(box(1.1, 0.05, 0.02), at(0, 1.2, -0.06, 0, 0, 0.6), BRASS, METAL);
    b.add(ring(0.1, 0.03, 16), at(0, 1.9, 0), BRASS, METAL);
    b.add(ball(0.05, 8, 6), at(0, 1.2, -0.07), COOL, DIM);
  },
  instrument: (b) => {
    // a quadrant: a quarter circle with a sighting rule
    plinth(b, 0.32, 0.4, DARK);
    b.add(new THREE.TorusGeometry(0.8, 0.03, 6, 20, Math.PI / 2), at(-0.4, 0.5, 0), BRASS, METAL);
    b.add(box(0.05, 0.84, 0.04), at(-0.4, 0.92, 0), BRASS, METAL);
    b.add(box(0.84, 0.05, 0.04), at(0.02, 0.5, 0), BRASS, METAL);
    b.add(box(0.03, 1.1, 0.03), at(-0.02, 0.9, 0, 0, 0, -0.7), BRASS, METAL);
  },
  fan: (b) => {
    // a rolled carpet and one laid open
    b.add(cyl(0.16, 0.16, 1.3, 14), at(0, 0.16, 0.4, 0, 0, Math.PI / 2), CORAL[0]!, SOFT);
    b.add(box(1.3, 0.03, 0.8), at(0, 0.02, -0.2), COBALT, SOFT);
    b.add(starTile(8, 0.3, 0.14, 0.012), at(0, 0.036, -0.2, -Math.PI / 2), CREAM, SOFT);
  },
  tile: (b) => {
    b.add(box(1.1, 1.1, 0.14), at(0, 0.75, 0), STONE, ROCK);
    b.add(starTile(8, 0.46, 0.22, 0.05), at(0, 0.75, -0.12), TURQ, GLAZE);
    b.add(box(0.2, 0.4, 0.3), at(0, 0.1, 0), DARK, ROCK);
  },
  vessel: (b) => {
    plinth(b, 0.3, 0.3, DARK);
    b.add(lathe([[0.001, 0], [0.16, 0.02], [0.36, 0.3], [0.42, 0.6], [0.26, 0.92], [0.12, 1.1], [0.16, 1.28], [0.2, 1.32]], 22), at(0, 0.3, 0), TURQ, GLAZE);
    b.add(ring(0.4, 0.02, 30), at(0, 0.84, 0, Math.PI / 2), COBALT, GLAZE);
  },
  pavilion: (b) => {
    b.add(prism(8, 1.5, 0.2), at(0, 0.1, 0, 0, Math.PI / 8), PALE, ROCK);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      column(b, Math.cos(a) * 1.2, Math.sin(a) * 1.2, 1.7, 0.09);
    }
    b.add(prism(8, 1.36, 0.22), at(0, 2.0, 0, 0, Math.PI / 8), STONE, ROCK);
    b.add(dome(1.2, 1.3, 16), at(0, 2.1, 0), TURQ, GLAZE);
    b.add(ball(0.08, 8, 6), at(0, 3.48, 0), BRASS, METAL);
  },
  observatory: (b) => {
    b.add(cyl(1.3, 1.4, 1.6, 24), at(0, 0.8, 0), STONE, ROCK);
    b.add(new THREE.SphereGeometry(1.28, 24, 14, 0.25, Math.PI * 2 - 0.5, 0, Math.PI / 2), at(0, 1.6, 0), PALE, ROCK);
    b.add(ring(0.9, 0.03, 40), at(0, 2.3, 0, 0.6, 0.3), BRASS, METAL);
    b.add(archWall(0.8, 1.1, 0.2, 0.44, 0.4, "pointed"), at(0, 0, -1.34), PALE, ROCK);
  },
  tower: (b) => {
    b.add(prism(8, 0.8, 2.8), at(0, 1.4, 0, 0, Math.PI / 8), STONE, ROCK);
    b.add(prism(8, 0.92, 0.3), at(0, 2.9, 0, 0, Math.PI / 8), PALE, ROCK);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.add(box(0.3, 0.3, 0.2), at(Math.cos(a) * 0.82, 3.2, Math.sin(a) * 0.82, 0, -a + Math.PI / 2), PALE, ROCK);
    }
  },
  library: (b) => {
    b.add(box(3.4, 0.16, 2.2), at(0, 0.08, 0), PALE, ROCK);
    for (const x of [-1.1, 0, 1.1]) b.add(archWall(1.1, 1.9, 0.3, 0.7, 0.7, "pointed"), at(x, 0.16, -0.95), STONE, ROCK);
    b.add(box(3.3, 1.9, 0.24), at(0, 1.11, 0.95), STONE, ROCK);
    b.add(box(0.24, 1.9, 1.9), at(-1.53, 1.11, 0), STONE, ROCK);
    b.add(box(0.24, 1.9, 1.9), at(1.53, 1.11, 0), STONE, ROCK);
    b.add(box(3.5, 0.14, 2.3), at(0, 2.13, 0), PALE, ROCK);
    b.add(dome(0.9, 1.0, 18), at(0, 2.2, 0), TURQ, GLAZE);
    for (let i = 0; i < 5; i++) b.add(box(0.5, 0.3, 0.1), at(-1.1 + i * 0.55, 0.9, 0.8), i % 2 ? COBALT : CORAL[1]!, GLAZE);
  },
  palace: (b) => {
    b.add(box(4.2, 0.2, 2.6), at(0, 0.1, 0), PALE, ROCK);
    b.add(archWall(1.7, 2.9, 0.5, 1.0, 1.2, "pointed"), at(0, 0.2, -1.0), STONE, ROCK);
    for (const x of [-1.5, 1.5]) b.add(archWall(1.3, 2.0, 0.4, 0.7, 0.8, "horseshoe"), at(x, 0.2, -1.0), STONE, ROCK);
    b.add(box(4.1, 2.0, 0.3), at(0, 1.2, 1.1), STONE, ROCK);
    b.add(box(4.3, 0.14, 2.6), at(0, 2.27, 0.1), PALE, ROCK);
    merlons(b, 4.2, 2.34, -1.1, 9, PALE);
    b.add(dome(0.7, 0.8, 16), at(-1.4, 2.34, 0.3), TURQ, GLAZE);
    b.add(dome(0.7, 0.8, 16), at(1.4, 2.34, 0.3), TURQ, GLAZE);
  },
  bridge: (b) => {
    for (const x of [-1.3, 0, 1.3]) b.add(archWall(1.3, 1.3, 0.9, 0.9, 0.2, "pointed"), at(x, 0, 0), STONE, ROCK);
    b.add(box(4.1, 0.14, 1.0), at(0, 1.37, 0), PALE, ROCK);
    b.add(box(4.1, 0.26, 0.1), at(0, 1.56, -0.45), PALE, ROCK);
    b.add(box(4.1, 0.26, 0.1), at(0, 1.56, 0.45), PALE, ROCK);
  },
};

// ---- the furniture of a garden: what stands round the records and is not one of them. None of these is a record's
// form, so nothing here can be taken for something to open.
const rough = (r: number, seed: number, squash = 0.7): THREE.BufferGeometry => {
  const g = new THREE.IcosahedronGeometry(r, 2);
  const pos = g.getAttribute("position");
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // the same point of the ball is always moved the same way, whichever triangle it is a corner of
    const n = Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 + seed * 1.3) + Math.sin(v.z * 4.3 + seed * 0.7) * 0.6;
    v.multiplyScalar(1 + n * 0.16);
    pos.setXYZ(i, v.x, v.y * squash, v.z);
  }
  g.computeVertexNormals();
  return g;
};
FORMS.post = (b) => {
  b.add(prism(8, 0.3, 0.34), at(0, 0.17, 0), STONE, ROCK);
  b.add(cyl(0.06, 0.1, 1.7, 8), at(0, 1.19, 0), BRASS, METAL);
  b.add(ring(0.16, 0.025, 12), at(0, 1.55, 0, Math.PI / 2), BRASS, METAL);
  lamp(b, 2.04, 0.95);
};
FORMS["post-cool"] = (b) => {
  b.add(prism(8, 0.3, 0.34), at(0, 0.17, 0), DARK, ROCK);
  b.add(cyl(0.06, 0.1, 1.7, 8), at(0, 1.19, 0), DARK, METAL);
  lamp(b, 2.04, 0.95, COOL);
};
FORMS.stele = (b) => {
  // the stone at the heart of a garden that has no record there: it carries the garden's name (the page writes it)
  b.add(prism(8, 0.95, 0.22), at(0, 0.11, 0, 0, Math.PI / 8), STONE, ROCK);
  b.add(prism(8, 0.72, 0.22), at(0, 0.33, 0, 0, Math.PI / 8), PALE, ROCK);
  const slab = new THREE.Shape();
  slab.moveTo(-0.46, 0);
  slab.lineTo(0.46, 0);
  slab.lineTo(0.46, 1.5);
  slab.quadraticCurveTo(0.44, 2.0, 0, 2.3);
  slab.quadraticCurveTo(-0.44, 2.0, -0.46, 1.5);
  slab.closePath();
  b.add(new THREE.ExtrudeGeometry(slab, { depth: 0.2, bevelEnabled: false }), at(0, 0.44, -0.1), CREAM, ROCK);
  for (const face of [-1, 1]) {
    b.add(starTile(8, 0.25, 0.16, 0.03), at(0, 2.0, face * 0.115 - (face > 0 ? 0 : 0.03)), TURQ, GLAZE);
    b.add(box(0.62, 0.035, 0.02), at(0, 1.62, face * 0.11), BRASS, METAL);
    b.add(box(0.62, 0.035, 0.02), at(0, 0.7, face * 0.11), BRASS, METAL);
  }
  b.add(ball(0.11, 10, 8), at(0, 2.86, 0), COOL, LIT);
  b.add(cyl(0.02, 0.03, 0.2, 6), at(0, 2.72, 0), BRASS, METAL);
};
FORMS.boulder = (b) => {
  b.add(rough(0.8, 1.3), at(0, 0.34, 0), DARK, ROCK);
  b.add(rough(0.42, 4.1), at(0.74, 0.16, 0.3), [0.42, 0.41, 0.39], ROCK);
  b.add(rough(0.3, 7.7), at(-0.5, 0.1, 0.62), DARK, ROCK);
};
FORMS.ruin = (b) => {
  // drums of a fallen column
  b.add(cyl(0.34, 0.36, 0.9, 12), at(0, 0.45, 0), PALE, ROCK);
  b.add(cyl(0.33, 0.33, 0.7, 12), at(0.95, 0.33, 0.2, 0, 0.5, Math.PI / 2), PALE, ROCK);
  b.add(cyl(0.33, 0.33, 0.5, 12), at(1.75, 0.33, -0.25, 0, -0.3, Math.PI / 2), STONE, ROCK);
  b.add(box(0.8, 0.22, 0.8), at(-0.7, 0.11, -0.6, 0, 0.5, 0), STONE, ROCK);
};
FORMS["reef-rock"] = (b) => {
  b.add(rough(0.75, 2.2, 0.6), at(0, 0.26, 0), [0.46, 0.43, 0.38], ROCK);
  coralBranch(b, 0.1, 0.5, 0, 0.42, 0.06, 0.2, 0.1, 2, CORAL[0]!, 5);
  coralBranch(b, -0.34, 0.4, 0.2, 0.34, 0.05, -0.3, 0.3, 2, CORAL[2]!, 8);
  b.add(ball(0.26, 10, 7), at(0.42, 0.4, -0.22, 0, 0, 0, 1, 0.7, 1), CORAL[1]!, SOFT);
  b.add(ball(0.2, 10, 7), at(-0.2, 0.52, -0.32, 0, 0, 0, 1, 0.7, 1), CORAL[4]!, SOFT);
  b.add(ball(0.05, 6, 5), at(0.2, 0.84, 0.1), COOL, DIM);
};
FORMS.jars = (b) => {
  // jars left where a cargo was set down
  const jar: [number, number][] = [[0.001, 0], [0.12, 0], [0.26, 0.3], [0.28, 0.5], [0.16, 0.78], [0.1, 0.9], [0.14, 0.96]];
  b.add(lathe(jar, 12), at(0, 0, 0), [0.62, 0.4, 0.26], ROCK);
  b.add(lathe(jar, 12), at(0.5, 0.2, 0.2, 0, 0, 1.2, 0.9), [0.56, 0.36, 0.24], ROCK);
  b.add(lathe(jar, 12), at(-0.35, 0, 0.42, 0, 0, 0, 0.74), [0.66, 0.46, 0.3], ROCK);
  b.add(lathe(jar, 12), at(-0.2, 0, -0.5, 0.1, 0, 0, 1.1), [0.5, 0.34, 0.24], ROCK);
};

export const FORM_NAMES: readonly string[] = Object.keys(FORMS);
const cache = new Map<string, THREE.BufferGeometry>();
/** The geometry of a form, made once. An unknown name falls back to the plain marker. */
export function form(name: string): THREE.BufferGeometry {
  const key = FORMS[name] ? name : "marker";
  let g = cache.get(key);
  if (!g) {
    const b = new Build();
    FORMS[key]!(b);
    g = b.done();
    cache.set(key, g);
  }
  return g;
}
/** How tall a form stands, for a label to sit above it. */
export function formHeight(name: string): number {
  const g = form(name);
  g.computeBoundingBox();
  return g.boundingBox!.max.y;
}
void M;
export { Build, archWall, at, box, column, coralBranch, cyl, dome, lathe, merlons, plinth as pedestal, prism, ring, starTile, ball, lamp, CORAL, STONE, PALE, DARK, BRASS, TURQ, COBALT, CREAM, GLOW, COOL, WOOD, ROCK, METAL, GLAZE, SOFT, LIT, DIM };
export type { Rgb, Look };
