// One of the workers that make the crust's squares off the page's own thread.
//
// A square of the crust is some hundreds of thousands of questions of "rock or water here?", and took from a tenth
// to a third of a second on the thread that draws the sea: a visitor felt each one as a stall (the outside review of
// 9 December 2026, finding E01). The rule is plain arithmetic on the ground and a seed (crust-field.ts), so it is
// asked here instead, with a ground of this thread's own built from the same numbers, and the square's arrays are
// handed back whole (moved, not copied). The same square comes out whichever thread makes it.
import { Terrain } from "../../data/terrain";
import type { Cluster } from "../../data/types";
import { type Bounds, type BoundsData, COARSE, FINE, type GroundData, type Shape, boundsOf, crustShape } from "./crust-field";

export interface CrustInit {
  kind: "init";
  /** the ground's seed and the museum's clusters it is shaped by (data/terrain.ts) */
  ground: number;
  clusters: readonly Cluster[];
  /** the crust's own seed */
  seed: number;
  bounds: BoundsData;
}
export interface CrustAsk {
  kind: "make";
  id: number;
  level: "fine" | "coarse";
  i: number;
  j: number;
}
export interface CrustMade {
  id: number;
  /** milliseconds this thread took over it */
  ms: number;
  shape: Shape | null;
  ground: GroundData;
}

let terrain: Terrain | undefined;
let bounds: Bounds | undefined;
let seed = 0;
const scope = self as unknown as { onmessage: ((e: MessageEvent<CrustInit | CrustAsk>) => void) | null; postMessage(message: CrustMade, transfer: Transferable[]): void };

scope.onmessage = (e) => {
  const m = e.data;
  if (m.kind === "init") {
    terrain = new Terrain(m.ground, m.clusters);
    bounds = boundsOf(m.bounds);
    seed = m.seed;
    return;
  }
  if (!terrain || !bounds) return;
  const t0 = performance.now();
  const { shape, ground } = crustShape(terrain, seed, m.level === "fine" ? FINE : COARSE, m.i, m.j, bounds);
  const g = ground.data();
  const moved: Transferable[] = [g.h.buffer, g.rock.buffer, g.cos.buffer, g.ux.buffer, g.uz.buffer, g.shelfy.buffer, g.low.buffer, g.high.buffer, g.most.buffer];
  if (shape) moved.push(shape.position.buffer, shape.normal.buffer, shape.cavity.buffer, shape.index.buffer);
  scope.postMessage({ id: m.id, ms: performance.now() - t0, shape, ground: g }, moved);
};
