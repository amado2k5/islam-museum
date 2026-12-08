// Standing the chosen records on the ocean floor. Each group of records becomes a cluster: a patch of levelled
// ground on its ecosystem's slope, with the records set round its centre on a sunflower spiral so that none
// crowds another. Clusters are packed outward from the summit, the best known nearest, each at the bearing its
// meaning gives it (a city by its longitude, a library hall by its era, a workshop by its field). Seeded and pure.
import { hash32 } from "@im/kernel/prng";
import type { Group } from "./select";
import { SECTORS, SUMMIT_RADIUS, Terrain, WORLD_RADIUS, baseHeight, sectorOf } from "./terrain";
import type { Cluster, Eco, SignatureLandmark, Vec3 } from "./types";

export interface SignatureSource {
  key: string;
  eco: Eco;
  /** degrees off the centre of the slope, and distance from the summit */
  offset: number;
  r: number;
  /** radius of ground the landmark needs to itself */
  radius: number;
  yaw?: number;
  id?: string;
}
export interface RouteStop { place: string; p: Vec3 }
export interface Placed {
  clusters: Cluster[];
  pos: Map<string, Vec3>;
  tier: Map<string, 0 | 1 | 2 | 3>;
  clusterOf: Map<string, number>;
  signatures: SignatureLandmark[];
  /** the stops of each journey, in the order its record gives them */
  routes: Map<string, RouteStop[]>;
  terrain: Terrain;
}

const DEG = Math.PI / 180;
const GOLDEN = 2.399963229728653;
const WEDGE = 24;
const round1 = (n: number) => Math.round(n * 10) / 10;
// A cluster is a garden a diver can take in at once: its records stand some six metres apart, so that from its edge
// most of it is in sight through fifty metres of water. (The first ocean spaced them at thirteen, and a photograph
// from inside a cluster showed one record and open sand.)
export const SPACING = 3.6;
export const clusterRadius = (n: number, weight = n) => 12 + SPACING * Math.sqrt(Math.max(n, weight));
const FOOT: Record<0 | 1 | 2 | 3, number> = { 0: 1, 1: 2.4, 2: 3.6, 3: 0 };
export const ERA_RING = 78;
export const ERA_Y = -7.5;

export function layout(groups: Group[], signatures: readonly SignatureSource[], seed: number, stopsOf: (journeyId: string) => string[]): Placed {
  const pos = new Map<string, Vec3>();
  const tier = new Map<string, 0 | 1 | 2 | 3>();
  const clusterOf = new Map<string, number>();
  const routes = new Map<string, RouteStop[]>();
  const clusters: Cluster[] = [];
  const sigIds = new Set(signatures.map((s) => s.id).filter((x): x is string => !!x));
  const tierOf = (g: Group, id: string, importance: unknown): 0 | 1 | 2 | 3 => (sigIds.has(id) ? 3 : importance === 1 ? 2 : importance === 2 || g.hub === id ? 1 : 0);

  // Signature landmarks stand first: authored places that never move, each with ground of its own.
  const taken: { x: number; z: number; r: number }[] = [];
  const sigs: SignatureLandmark[] = [];
  const sigCluster = new Map<string, number>();
  for (const s of signatures) {
    const a = ((s.eco === "surface" ? 0 : sectorOf(s.eco).angle) + s.offset) * DEG;
    const x = round1(Math.cos(a) * s.r);
    const z = round1(Math.sin(a) * s.r);
    taken.push({ x, z, r: s.radius });
    const y = round1(baseHeight(x, z, seed));
    sigCluster.set(s.key, clusters.length);
    clusters.push({ key: `sig:${s.key}`, e: s.eco, hub: s.id, x, z, y, r: s.radius, n: s.id ? 1 : 0 });
    sigs.push({ key: s.key, e: s.eco, p: [x, y, z], yaw: s.yaw ?? Math.atan2(-x, -z), id: s.id });
    if (s.id) {
      pos.set(s.id, [x, y, z]);
      tier.set(s.id, 3);
      clusterOf.set(s.id, sigCluster.get(s.key)!);
    }
  }

  const ranked = [...groups].sort((a, b) => (b.members[0]?.score ?? 0) + (b.hub ? 40 : 0) - ((a.members[0]?.score ?? 0) + (a.hub ? 40 : 0)) || (a.key < b.key ? -1 : 1));
  for (const g of ranked) {
    const members = g.members.filter((m) => !sigIds.has(m.id));
    if (members.length === 0) continue;
    const index = clusters.length;
    if (g.eco === "surface") {
      // The eras float in a ring over the summit, in the order of time, the earliest to the north.
      const eras = [...members].sort((a, b) => (yearStart(a.entity) ?? 0) - (yearStart(b.entity) ?? 0) || (a.id < b.id ? -1 : 1));
      eras.forEach((m, i) => {
        const a = -Math.PI / 2 + (i / eras.length) * 2 * Math.PI;
        pos.set(m.id, [round1(Math.cos(a) * ERA_RING), ERA_Y, round1(Math.sin(a) * ERA_RING)]);
        tier.set(m.id, 1);
        clusterOf.set(m.id, index);
      });
      clusters.push({ key: g.key, e: g.eco, term: g.term, x: 0, z: 0, y: round1(baseHeight(0, 0, seed)), r: SUMMIT_RADIUS * 0.8, n: eras.length });
      continue;
    }
    const tiers = members.map((m) => tierOf(g, m.id, m.entity?.importance));
    const weight = tiers.reduce((s: number, t) => s + FOOT[t], 0);
    const stops = g.hub?.startsWith("journey/") ? stopsOf(g.hub) : [];
    const R = Math.max(clusterRadius(members.length, weight), stops.length ? 34 + 5.5 * stops.length : 0);
    const sector = sectorOf(g.eco);
    const rIn = sector.rNear + 60 + R;
    const rOut = WORLD_RADIUS - 70 - R;
    const want = (sector.angle + (g.order - 0.5) * 2 * WEDGE) * DEG;
    const free = (x: number, z: number) => taken.every((t) => Math.hypot(x - t.x, z - t.z) >= t.r + R + 16);
    let spot: [number, number] | undefined;
    search: for (const spread of [7, WEDGE * 2]) {
      for (let r = rIn; r <= rOut; r += 14) {
        const step = 16 / r;
        const maxK = Math.floor((spread * DEG) / step);
        for (let k = 0; k <= maxK; k++) {
          for (const side of k === 0 ? [0] : [1, -1]) {
            const a = want + side * k * step;
            const off = ((a / DEG - sector.angle + 540) % 360) - 180;
            if (Math.abs(off) > WEDGE) continue;
            const x = Math.cos(a) * r;
            const z = Math.sin(a) * r;
            if (free(x, z)) { spot = [round1(x), round1(z)]; break search; }
          }
        }
      }
    }
    if (!spot) throw new Error(`the ${g.eco} slope has no room left for the cluster ${g.key}: lower its cap or widen the ocean`);
    const [cx, cz] = spot;
    taken.push({ x: cx, z: cz, r: R });
    const cy = round1(baseHeight(cx, cz, seed));
    clusters.push({ key: g.key, e: g.eco, hub: g.hub, term: g.term, x: cx, z: cz, y: cy, r: round1(R), n: members.length });
    const phase = ((hash32(g.key, seed) % 3600) / 3600) * 2 * Math.PI;
    let w = g.hub ? 0 : 1.2; // without a record at its centre, a cluster keeps the centre for its name stone
    members.forEach((m, i) => {
      const t = tiers[i]!;
      const centre = i === 0 && g.hub === m.id;
      const rho = centre ? 0 : 6.5 + SPACING * Math.sqrt(w + FOOT[t] * 0.5);
      const a = phase + i * GOLDEN;
      pos.set(m.id, [round1(cx + Math.cos(a) * rho), 0, round1(cz + Math.sin(a) * rho)]);
      tier.set(m.id, t);
      clusterOf.set(m.id, index);
      w += centre ? 1.6 : FOOT[t];
    });
    if (stops.length && g.hub) {
      // The stops of a journey lie along a gentle bend across its ground, in the order the record gives them.
      const line: RouteStop[] = stops.map((place, i) => {
        const s = stops.length === 1 ? 0.5 : i / (stops.length - 1);
        const u = (s - 0.5) * 2 * (R - 12);
        const v = Math.sin(s * Math.PI * 2) * R * 0.22 + R * 0.42;
        return { place, p: [round1(cx + Math.cos(phase) * u - Math.sin(phase) * v), 0, round1(cz + Math.sin(phase) * u + Math.cos(phase) * v)] };
      });
      routes.set(g.hub, line);
    }
  }

  const terrain = new Terrain(seed, clusters);
  for (const [id, p] of pos) if (tier.get(id) !== 3 && p[1] === 0) p[1] = round1(terrain.height(p[0], p[2]));
  for (const line of routes.values()) for (const s of line) s.p[1] = round1(terrain.height(s.p[0], s.p[2]));
  return { clusters, pos, tier, clusterOf, signatures: sigs, routes, terrain };
}

function yearStart(e: { [field: string]: unknown } | undefined): number | undefined {
  const s = e?.start && typeof e.start === "object" ? String((e.start as { edtf?: unknown }).edtf ?? "") : "";
  const m = /^(-?\d{1,4})/.exec(s);
  return m ? Number(m[1]) : undefined;
}

// ---------------------------------------------------------------------------------------------------------------
// The Stacks: every source the ocean's records cite, shelved in rings round the great hall of the libraries.

export const STACK_RINGS: readonly number[] = [74, 90, 106, 122];
export const BAY_PITCH = 3.5;
export const BAY_COLS = 6;
export const BAY_ROWS = 12;
export const SPINE_W = 0.42;
export const SPINE_H = 0.66;
/** The bearing left open in each ring, toward the summit, so the hall is entered and not walled in. */
const DOOR = 40 * DEG;

export function shelve(count: number, hall: Vec3, hallYaw: number): Vec3[] {
  const out: Vec3[] = [];
  const perBay = BAY_COLS * BAY_ROWS;
  let i = 0;
  for (const ring of STACK_RINGS) {
    const usable = 2 * Math.PI - DOOR;
    const bays = Math.floor((usable * ring) / BAY_PITCH);
    for (let b = 0; b < bays && i < count; b++) {
      const a = hallYaw + DOOR / 2 + ((b + 0.5) / bays) * usable;
      // the bay faces the hall; its columns run along the ring
      const bx = hall[0] + Math.sin(a) * ring;
      const bz = hall[2] + Math.cos(a) * ring;
      const tx = Math.cos(a);
      const tz = -Math.sin(a);
      for (let n = 0; n < perBay && i < count; n++, i++) {
        const col = n % BAY_COLS;
        const row = Math.floor(n / BAY_COLS);
        const u = (col - (BAY_COLS - 1) / 2) * SPINE_W * 1.08;
        out.push([round1(bx + tx * u) , Math.round((hall[1] + 1.2 + row * SPINE_H * 1.1) * 100) / 100, round1(bz + tz * u)]);
      }
    }
    if (i >= count) break;
  }
  if (i < count) throw new Error(`the Stacks hold ${i} sources and ${count} are cited: add a ring`);
  return out;
}
export { SECTORS };
