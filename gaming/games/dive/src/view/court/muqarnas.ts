// The muqarnas of the court, built from the document and not from a drawing of DIVE's own.
//
// The documents are Jules Goury and Owen Jones, "Plans, Elevations, Sections, and Details of the Alhambra" (London,
// 1842 to 1845), the text to plate X (the Hall of the Bark), and Jones's "The Alhambra Court in the Crystal Palace"
// (London, 1854), pages 61 to 62, which gives the same account with a plan and an elevation of the pieces
// combined. What they record:
//
//  - a muqarnas of the Alhambra is made of prisms of plaster set upright and joined by their sides;
//  - every prism stands on one of three figures in plan: a right-angled triangle (A), a rectangle (B) and an
//    isosceles triangle whose angle at the top is 45 degrees (C); the short side of each is one and the same
//    length, the module, and the long side of A and of B is the diagonal of the module's square. Two of C make a
//    rhomb;
//  - the lower end of every prism is cut away by one and the same curve, so that any piece fits any other; in
//    some the cut leaves a stem that the piece fans out of, in others two feet with an arched hollow between;
//  - the upright face of a piece carries a small round-headed recess (this last is read from his elevation; his
//    words do not say it).
//
// What is DIVE's own: which pieces stand in each row of this cornice. The rows are the rows of Jones's plan of a
// pendentive, carried on along a wall (his are closed by the two walls of a corner): a row of rectangles with
// triangles between them against the wall, then two rows of triangles and 45-degree pieces. And the rule that
// decides how each piece is cut: a piece with one corner on the back line of its row is a stem; a piece with two
// is a hollow between two feet; a rectangle springs from the whole of its back edge.
import * as THREE from "three/webgpu";

export type P2 = readonly [number, number];

const H = Math.SQRT1_2;
/** The length a row of the cornice repeats in, in modules: two short sides and one long. */
export const PERIOD = 2 + Math.SQRT2;
/** How far each row stands out from the one behind it, in modules, from the wall outward. */
export const ROW_DEPTHS = [1, H, H] as const;

export interface Piece {
  /** Jones's figure in plan */
  figure: "A" | "B" | "C";
  /** its corners in plan, in modules: x along the wall, y out from it */
  plan: readonly P2[];
  /** what its lower end is cut to: the corners it stands on, or (a rectangle) the two ends of its back edge */
  feet: readonly P2[];
  /** true where the feet are the ends of an edge that the piece springs from along its whole length */
  edge: boolean;
}

/**
 * The pieces of one period of a row, in modules, the period beginning at x = 0. Row 0 is against the wall.
 * (The plan of row 1 is row 2's turned over, as the two rows of Jones's pendentive are that meet along a line.)
 */
export function rowPlan(row: number): Piece[] {
  const piece = (figure: Piece["figure"], plan: P2[], back: number): Piece => {
    const feet = plan.filter((p) => Math.abs(p[1] - back) < 1e-9);
    return { figure, plan, feet, edge: figure === "B" };
  };
  if (row === 0) {
    // a rectangle with its long side to the wall, then two squares of the module, each of two triangles
    const b = Math.SQRT2;
    return [
      piece("B", [[0, 0], [b, 0], [b, 1], [0, 1]], 0),
      piece("A", [[b, 0], [b + 1, 1], [b, 1]], 0),
      piece("A", [[b, 0], [b + 1, 0], [b + 1, 1]], 0),
      piece("A", [[b + 1, 0], [b + 2, 0], [b + 1, 1]], 0),
      piece("A", [[b + 2, 0], [b + 2, 1], [b + 1, 1]], 0),
    ];
  }
  // Rows 1 and 2, between a line whose stretches are (long, short, short) and one whose stretches are (short,
  // long, short) with a corner between the shorts' far ends. Drawn for row 2 (y from 0 at the back to H at the
  // front, the long stretch of the back line from x = 1 to 1 + sqrt 2); row 1 is the same turned over.
  const q = 1 + H;
  const shapes: [Piece["figure"], P2[]][] = [
    ["A", [[1, 0], [1 + Math.SQRT2, 0], [q, H]]],
    ["C", [[0, 0], [1, 0], [H, H]]],
    ["C", [[1, 0], [q, H], [H, H]]],
    ["A", [[0, 0], [H, H], [-H, H]]],
    ["C", [[1 + Math.SQRT2, 0], [PERIOD, 0], [PERIOD - H, H]]],
    ["C", [[1 + Math.SQRT2, 0], [PERIOD - H, H], [q, H]]],
  ];
  // (Both are slid by half a long side. Row 1 is the drawing turned over: its back line is then the drawing's front,
  // whose long stretch, from -H to H, comes to lie on the rectangle of row 0, from 0 to sqrt 2. Row 2 is the
  // drawing as it is, and its back line is row 1's front.)
  if (row === 2) return shapes.map(([f, plan]) => piece(f, plan.map(([x, y]): P2 => [x + H, y]), 0));
  return shapes.map(([f, plan]) => piece(f, plan.map(([x, y]): P2 => [x + H, H - y]).reverse(), 0));
}

/** The area of a figure in plan. */
export function area(plan: readonly P2[]): number {
  let a = 0;
  for (let i = 0; i < plan.length; i++) {
    const p = plan[i]!;
    const q = plan[(i + 1) % plan.length]!;
    a += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(a) / 2;
}

/** How far a point is from a piece's feet. */
function reachOf(piece: Piece, x: number, y: number): number {
  if (piece.edge) return Math.abs(y - piece.feet[0]![1]);
  let d = Infinity;
  for (const f of piece.feet) d = Math.min(d, Math.hypot(x - f[0], y - f[1]));
  return d;
}

const STEM = 0.1;
const SWEEP = (75 * Math.PI) / 180;
/**
 * The curve that every piece is cut by: how high its lower end stands, as a share of the curve's whole rise, at a
 * share `u` of the way from its feet to its farthest corner. It leaves the foot upright and comes forward as it
 * climbs: an arc of a circle of 75 degrees.
 */
export function cut(u: number): number {
  const v = Math.max(0, Math.min(1, (u - STEM) / (1 - STEM)));
  return Math.sin(Math.acos(1 - v * (1 - Math.cos(SWEEP)))) / Math.sin(SWEEP);
}

/** The lower end of a piece at a point of its plan, as a share of the curve's rise. */
export function under(piece: Piece, x: number, y: number): number {
  let far = 0;
  for (const p of piece.plan) far = Math.max(far, reachOf(piece, p[0], p[1]));
  return cut(reachOf(piece, x, y) / far);
}

/**
 * A run of muqarnas along a wall: `rows` rows (1 to 3) of prisms of module `a`, each row beginning `rise` above
 * the one behind it and standing out from it. Local frame: x along the wall from 0 to `length`, y up from the foot
 * of the lowest row, and the cornice stands out toward -z. The attribute `cavity` says how deep in shade a point
 * lies (the hollows, the recesses, the faces seen only through a hollow).
 */
export function muqarnasRun(length: number, a: number, rows: number, rise: number, top: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const shade: number[] = [];
  type V = readonly [number, number, number];
  /** a triangle, given in the plan's frame (x, height, out from the wall); `n` its corners' normals, if it is curved */
  const tri = (p: readonly V[], s: readonly number[], n?: readonly V[]): void => {
    const [a0, a1, a2] = p as [V, V, V];
    const ux = a1[0] - a0[0];
    const uy = a1[1] - a0[1];
    const uz = -(a1[2] - a0[2]);
    const vx = a2[0] - a0[0];
    const vy = a2[1] - a0[1];
    const vz = -(a2[2] - a0[2]);
    const fx = uy * vz - uz * vy;
    const fy = uz * vx - ux * vz;
    const fz = ux * vy - uy * vx;
    const fl = Math.hypot(fx, fy, fz);
    // (a piece cut off by the end of the run leaves slivers of no area)
    if (fl < 1e-12) return;
    for (let i = 0; i < 3; i++) {
      pos.push(p[i]![0], p[i]![1], -p[i]![2]);
      if (n) nor.push(n[i]![0], n[i]![1], -n[i]![2]);
      else nor.push(fx / fl, fy / fl, fz / fl);
      shade.push(s[i]!);
    }
  };
  const N = 7;
  let back = 0;
  for (let r = 0; r < rows; r++) {
    const depth = ROW_DEPTHS[r]!;
    const z0 = r * rise;
    const last = r === rows - 1;
    const pieces = rowPlan(r);
    const count = Math.ceil(length / (PERIOD * a)) + 1;
    for (let k = -1; k < count; k++) {
      for (const piece of pieces) {
        const hollow = !piece.edge && piece.feet.length > 1;
        const X = (x: number): number => (x + k * PERIOD) * a;
        const lo = Math.min(...piece.plan.map((p) => X(p[0])));
        const hi = Math.max(...piece.plan.map((p) => X(p[0])));
        if (hi <= 0 || lo >= length) continue;
        const clip = (x: number): number => Math.max(0, Math.min(length, x));
        const at = (x: number, y: number): [number, number, number] => [clip(X(x)), z0 + under(piece, x, y) * rise, (back + y) * a];
        const dark = (x: number, y: number): number => (hollow ? 0.5 + 0.5 * (1 - under(piece, x, y)) : 0.12) + (last ? 0 : 0.2);
        /** which way the cut surface looks at a point: down and out */
        const down = (x: number, y: number): [number, number, number] => {
          const e = 2e-3;
          const sx = ((under(piece, x + e, y) - under(piece, x - e, y)) * rise) / (2 * e * a);
          const sy = ((under(piece, x, y + e) - under(piece, x, y - e)) * rise) / (2 * e * a);
          const l = Math.hypot(sx, 1, sy);
          return [sx / l, -1 / l, sy / l];
        };
        // ---- the lower end: the plan cut into small triangles, each lifted to the curve
        const corners = piece.plan;
        const fans: P2[][] = corners.length === 4 ? [[corners[0]!, corners[1]!, corners[2]!], [corners[0]!, corners[2]!, corners[3]!]] : [[corners[0]!, corners[1]!, corners[2]!]];
        for (const [A, B, C] of fans as [P2, P2, P2][]) {
          const pt = (i: number, j: number): P2 => {
            const u = i / N;
            const v = j / N;
            return [A[0] + (B[0] - A[0]) * u + (C[0] - A[0]) * v, A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v];
          };
          for (let i = 0; i < N; i++)
            for (let j = 0; j < N - i; j++) {
              const p0 = pt(i, j);
              const p1 = pt(i + 1, j);
              const p2 = pt(i, j + 1);
              // (seen from below: wound so that it faces down)
              tri([at(...p0), at(...p2), at(...p1)], [dark(...p0), dark(...p2), dark(...p1)], [down(...p0), down(...p2), down(...p1)]);
              if (j < N - i - 1) {
                const p3 = pt(i + 1, j + 1);
                tri([at(...p1), at(...p2), at(...p3)], [dark(...p1), dark(...p2), dark(...p3)], [down(...p1), down(...p2), down(...p3)]);
              }
            }
        }
        // ---- its upright faces, from the cut up to the top: every side, since a neighbour's cut may leave it bare
        for (let e = 0; e < corners.length; e++) {
          const E0 = corners[e]!;
          const E1 = corners[(e + 1) % corners.length]!;
          const front = Math.abs(E0[1] - depth) < 1e-9 && Math.abs(E1[1] - depth) < 1e-9;
          const behind = Math.abs(E0[1]) < 1e-9 && Math.abs(E1[1]) < 1e-9;
          // (a face against the wall, or against the row behind, is never seen)
          if (behind) continue;
          const along = (t: number): P2 => [E0[0] + (E1[0] - E0[0]) * t, E0[1] + (E1[1] - E0[1]) * t];
          const M = 10;
          // (seen from outside, a side runs from left to right as the plan is walked against the clock)
          const face = last && front ? 0 : front ? 0.45 : 0.3;
          if (!front) {
            for (let i = 0; i < M; i++) {
              const a0 = at(...along(i / M));
              const a1 = at(...along((i + 1) / M));
              const b0: [number, number, number] = [a0[0], top, a0[2]];
              const b1: [number, number, number] = [a1[0], top, a1[2]];
              tri([a0, a1, b0], [face, face, face]);
              tri([a1, b1, b0], [face, face, face]);
            }
            continue;
          }
          // A face on the front line: flat, with a round-headed recess standing over the shoulder of the cut.
          // Drawn in the face's own plane, in metres: `s` along it from its first corner, `y` up.
          const wide = Math.hypot(E1[0] - E0[0], E1[1] - E0[1]) * a;
          const lay = (s: number, y: number, sunk = 0): [number, number, number] => [clip(X(E0[0] + ((E1[0] - E0[0]) * s) / wide)), y, (back + depth) * a - sunk];
          const outline: THREE.Vector2[] = [];
          for (let i = 0; i <= M; i++) {
            const q = along(i / M);
            outline.push(new THREE.Vector2((i / M) * wide, z0 + under(piece, q[0], q[1]) * rise));
          }
          outline.push(new THREE.Vector2(wide, top), new THREE.Vector2(0, top));
          const half = wide * 0.33;
          const foot = z0 + rise + 0.1 * a;
          const spring = foot + Math.min(0.62 * a, (top - foot) * 0.45);
          const fits = top > spring + half + 0.04 * a;
          const arch: THREE.Vector2[] = [new THREE.Vector2(wide / 2 - half, foot), new THREE.Vector2(wide / 2 - half, spring)];
          for (let i = 1; i < 10; i++) arch.push(new THREE.Vector2(wide / 2 - half * Math.cos((i / 10) * Math.PI), spring + half * Math.sin((i / 10) * Math.PI)));
          arch.push(new THREE.Vector2(wide / 2 + half, spring), new THREE.Vector2(wide / 2 + half, foot));
          const shape = new THREE.Shape(outline);
          if (fits) shape.holes.push(new THREE.Path(arch));
          const flat = new THREE.ShapeGeometry(shape).toNonIndexed().getAttribute("position");
          for (let i = 0; i < flat.count; i += 3) tri([lay(flat.getX(i), flat.getY(i)), lay(flat.getX(i + 1), flat.getY(i + 1)), lay(flat.getX(i + 2), flat.getY(i + 2))], [face, face, face]);
          if (!fits) continue;
          // the back of the recess, and the reveal round it
          const sunk = 0.07 * a;
          const deep = new THREE.ShapeGeometry(new THREE.Shape(arch)).toNonIndexed().getAttribute("position");
          for (let i = 0; i < deep.count; i += 3) tri([lay(deep.getX(i), deep.getY(i), sunk), lay(deep.getX(i + 1), deep.getY(i + 1), sunk), lay(deep.getX(i + 2), deep.getY(i + 2), sunk)], [0.85, 0.85, 0.85]);
          for (let i = 0; i < arch.length; i++) {
            const p = arch[i]!;
            const q = arch[(i + 1) % arch.length]!;
            tri([lay(p.x, p.y), lay(p.x, p.y, sunk), lay(q.x, q.y)], [0.6, 0.85, 0.6]);
            tri([lay(q.x, q.y), lay(p.x, p.y, sunk), lay(q.x, q.y, sunk)], [0.6, 0.85, 0.85]);
          }
        }
      }
    }
    back += depth;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("cavity", new THREE.Float32BufferAttribute(shade, 1));
  return g;
}

/** How far a run of `rows` rows stands out from its wall, for a module `a`. */
export const reach = (a: number, rows: number): number => ROW_DEPTHS.slice(0, rows).reduce((s, d) => s + d, 0) * a;
