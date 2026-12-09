// The worker that makes the seabed's squares off the page's own thread.
//
// A square of the finest seabed took a third of a second on the thread that draws the sea (floor-field.ts says
// why). It is plain arithmetic on the ground, so it is asked here instead, with a ground of this thread's own built
// from the same numbers, and the square's arrays are handed back whole (moved, not copied).
import { Terrain } from "../data/terrain";
import type { Cluster } from "../data/types";
import { type FloorShape, floorShape } from "./floor-field";
import { type Bounds, type BoundsData, boundsOf } from "./reef/crust-field";

export interface FloorInit {
  kind: "init";
  /** the ground's seed and the museum's clusters it is shaped by (data/terrain.ts) */
  ground: number;
  clusters: readonly Cluster[];
  /** metres a side of a square */
  size: number;
  /** where the reef's rock is built over the ground, which is sunk beneath it; left out, the ground is as it lies */
  bounds?: BoundsData;
}
export interface FloorAsk {
  kind: "make";
  id: number;
  cx: number;
  cz: number;
  cells: number;
}
export interface FloorMade {
  id: number;
  /** milliseconds this thread took over it */
  ms: number;
  shape: FloorShape;
}

let terrain: Terrain | undefined;
let under: Bounds | undefined;
let size = 200;
const scope = self as unknown as { onmessage: ((e: MessageEvent<FloorInit | FloorAsk>) => void) | null; postMessage(message: FloorMade, transfer: Transferable[]): void };

scope.onmessage = (e) => {
  const m = e.data;
  if (m.kind === "init") {
    terrain = new Terrain(m.ground, m.clusters);
    under = m.bounds ? boundsOf(m.bounds) : undefined;
    size = m.size;
    return;
  }
  if (!terrain) return;
  const t0 = performance.now();
  const shape = floorShape(terrain, size, m.cx, m.cz, m.cells, under);
  scope.postMessage({ id: m.id, ms: performance.now() - t0, shape }, [shape.position.buffer, shape.normal.buffer, shape.colour.buffer, shape.rock.buffer, shape.index.buffer]);
};
