// The furniture of the gardens: what stands round each cluster of records and makes it a place.
//
// A cluster is a patch of levelled ground with its records set out on it (data/layout.ts). Left at that it is a
// field of objects on sand. Here every cluster is given a ring of lamps at its edge, a stone at its heart where no
// record stands there (the page writes the garden's name over it), and round it the rough things of its slope:
// coral heads on the reef, fallen columns in the cities, jars on the trade routes, bare rock in the deep.
//
// It is all scenery: none of it is a record, and none of it takes a form a record takes. It is placed by rule from
// the cluster list alone, so it is the same in every visit and needs no file of its own.
import type { Terrain } from "../data/terrain";
import type { Cluster, Eco, WorldIndex } from "../data/types";

const TAU = Math.PI * 2;
const hash = (n: number): number => {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
};

/** What lies about on each slope, commonest first. */
const SCATTER: Record<Eco, readonly string[]> = {
  surface: [],
  reef: ["reef-rock", "reef-rock", "boulder"],
  city: ["ruin", "boulder", "ruin"],
  inv: ["boulder", "ruin"],
  lib: ["ruin", "boulder"],
  trade: ["jars", "boulder", "jars"],
  abyss: ["boulder", "boulder"],
};
const FORMS = ["post", "post-cool", "stele", "boulder", "ruin", "reef-rock", "jars"] as const;

export interface Garden {
  /** number of the cluster in the manifest */
  cluster: number;
  /** where its name is written: over the stone at its heart, or over the record that stands there */
  x: number;
  y: number;
  z: number;
  /** true when a stone stands at the heart (no record does) */
  stone: boolean;
}

/**
 * The furniture of every garden, as an index of the same shape as the ocean's own (so the same instancing draws
 * it), and the list of gardens with the place each one's name is written.
 */
export function furnish(clusters: readonly Cluster[], terrain: Terrain, seed: number): { index: WorldIndex; gardens: Garden[] } {
  const index: WorldIndex = { ids: [], pos: [], chunk: [], meta: [], chunks: [], forms: [...FORMS], form: [] };
  const gardens: Garden[] = [];
  const formNo = new Map<string, number>(FORMS.map((f, i) => [f, i]));
  const put = (form: string, x: number, z: number, size: 0 | 1 | 2) => {
    index.ids.push("");
    index.pos.push(x, terrain.height(x, z), z);
    index.chunk.push(0);
    index.meta.push(size);
    index.form.push(formNo.get(form)!);
  };
  clusters.forEach((c, k) => {
    if (c.e === "surface" || c.key.startsWith("sig:")) return;
    const cool = c.e === "abyss" || c.e === "lib";
    const stone = !c.hub;
    if (stone) put("stele", c.x, c.z, 1);
    gardens.push({ cluster: k, x: c.x, y: c.y, z: c.z, stone });
    // lamps at the edge, with a gap toward the summit: the way in
    const R = c.r - 2.5;
    const posts = Math.max(6, Math.min(16, Math.round((TAU * R) / 13)));
    const door = Math.atan2(-c.x, -c.z);
    for (let i = 0; i < posts; i++) {
      const a = door + ((i + 0.5) / posts) * TAU;
      put(cool ? "post-cool" : "post", c.x + Math.sin(a) * R, c.z + Math.cos(a) * R, 0);
    }
    // the rough things of the slope, outside the lamps
    const list = SCATTER[c.e];
    const pieces = Math.round(5 + c.r * 0.22);
    for (let i = 0; i < pieces && list.length; i++) {
      const h = (seed % 9973) + k * 131 + i * 17;
      const a = hash(h) * TAU;
      const r = c.r + 1.5 + hash(h + 1) * 9;
      put(list[Math.floor(hash(h + 2) * list.length)]!, c.x + Math.sin(a) * r, c.z + Math.cos(a) * r, hash(h + 3) > 0.72 ? 1 : 0);
    }
  });
  return { index, gardens };
}
