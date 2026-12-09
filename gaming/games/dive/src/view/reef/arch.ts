// A way through the reef: two spans of rock over a groove of the fore-reef, with open water between them.
//
// The ground of data/terrain.ts is a height field and cannot overhang, and the scanned rocks are stones, not
// bridges; so the one place where the diver swims under the reef is built by rule. Each span is a rib of rock
// with a foot sunk in the spur on either side of the groove, thick at the haunches and thin at the crown, its
// surface broken at three scales. Between the two spans the sun comes down into the passage. The rock is the
// reef's own limestone (rocks.ts), so a span and the spurs it stands on are one material; corals take the top of
// it, and the things that like shade take its underside.
//
// Where it stands is found, not told: the middle of the floor of the groove nearest the place asked for.
import * as THREE from "three/webgpu";
import type { Terrain } from "../../data/terrain";
import type { Solid } from "../../ui/diver";
import type { Pair } from "../media";
import { fbm3 } from "./forms";
import { builtRockMaterial, seeded } from "./rocks";

export interface Footing {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  cover: number;
  most?: number;
}

/** metres: from the groove's middle to the middle of a span's foot */
const HALF = 3.5;
/** metres: how far a foot is sunk below the spur's top */
const SUNK = 1.5;
const CROWN = 1.35;
const FOOT = 3.3;

export class Arch {
  readonly group = new THREE.Group();
  triangles = 0;
  /** the middle of the way through, on the groove's floor */
  readonly at = { x: 0, y: 0, z: 0 };
  /** the way down the groove, toward the deep: a unit vector on the ground */
  readonly along = { x: 0, z: 1 };
  /** the underside of the higher span */
  ceiling = 0;
  private readonly feet: Footing[] = [];
  private readonly hard: Solid[] = [];

  /** `near` is a place on the fore-reef: the passage is built over the groove nearest to it. */
  static create(terrain: Terrain, stone: Pair, seed: number, near: { x: number; z: number }): Arch {
    const arch = new Arch();
    arch.group.name = "arch";
    // (a groove has a floor of sand some metres wide, not a lowest line: its middle is the middle of that floor)
    const lowest = (z: number): number => {
      const hs: number[] = [];
      let low = 1e9;
      let at = 0;
      for (let k = 0; k <= 56; k++) {
        const h = terrain.height(near.x - 7 + k * 0.25, z);
        hs.push(h);
        if (h < low) {
          low = h;
          at = k;
        }
      }
      let a = at;
      let b = at;
      while (a > 0 && hs[a - 1]! < low + 0.35) a--;
      while (b < 56 && hs[b + 1]! < low + 0.35) b++;
      return near.x - 7 + ((a + b) / 2) * 0.25;
    };
    const x0 = lowest(near.z - 7);
    const x1 = lowest(near.z + 7);
    const len = Math.hypot(x1 - x0, 14);
    const dx = (x1 - x0) / len;
    const dz = 14 / len;
    const cx = lowest(near.z);
    arch.at.x = cx;
    arch.at.z = near.z;
    arch.at.y = terrain.height(cx, near.z);
    arch.along.x = dx;
    arch.along.z = dz;
    const material = builtRockMaterial(stone, 0.95);
    const rnd = seeded(seed + 7741);
    // the landward span is the greater; the seaward one is lower and leans, as if it had settled
    const spans: [along: number, long: number, rise: number, lean: number][] = [
      [-3.3, 4.6, 3.1, 0.06],
      [3.4, 3.4, 2.5, -0.16],
    ];
    spans.forEach(([s, long, rise, lean], k) => {
      const made = span(terrain, seed + k * 97, cx + dx * s, near.z + dz * s, dx, dz, long, rise, lean);
      const mesh = new THREE.Mesh(made.geometry, material);
      mesh.name = `arch:${k}`;
      mesh.castShadow = mesh.receiveShadow = true;
      arch.group.add(mesh);
      arch.triangles += made.geometry.index!.count / 3;
      arch.hard.push(...made.balls);
      arch.ceiling = Math.max(arch.ceiling === 0 ? -1e9 : arch.ceiling, made.under);
      // what may grow on it: the open top carries corals as a reef head does; the underside carries small things
      const p = made.geometry.getAttribute("position");
      const n = made.geometry.getAttribute("normal");
      for (let tries = 0, top = 0, under = 0; tries < 9000 && (top < 70 || under < 46); tries++) {
        const i = Math.floor(rnd() * p.count);
        const y = p.getY(i);
        const ny = n.getY(i);
        if (y < terrain.height(p.getX(i), p.getZ(i)) + 0.5) continue;
        if (ny > 0.5 && top < 70) {
          arch.feet.push({ x: p.getX(i), y, z: p.getZ(i), nx: n.getX(i), ny, nz: n.getZ(i), cover: 1, most: 0.9 });
          top++;
        } else if (ny < 0.1 && under < 46) {
          arch.feet.push({ x: p.getX(i), y, z: p.getZ(i), nx: n.getX(i), ny, nz: n.getZ(i), cover: 0.85, most: 0.42 });
          under++;
        }
      }
    });
    return arch;
  }

  /** Where corals may take hold on the spans. */
  footings(): Footing[] {
    return this.feet;
  }

  /** Where a diver cannot pass: the rock of the spans. */
  solids(): readonly Solid[] {
    return this.hard;
  }

  /** True where a rock of the reef would stand in the passage or under a span. */
  inWay(x: number, z: number, r: number): boolean {
    const rx = x - this.at.x;
    const rz = z - this.at.z;
    const s = rx * this.along.x + rz * this.along.z;
    const a = Math.abs(rx * this.along.z - rz * this.along.x);
    return Math.abs(s) < 9 + r && a < 2.4 + r;
  }

  info(): Record<string, unknown> {
    const f = (v: number) => Number(v.toFixed(2));
    return { at: [f(this.at.x), f(this.at.y), f(this.at.z)], along: [f(this.along.x), f(this.along.z)], ceiling: f(this.ceiling), triangles: this.triangles, footings: this.feet.length };
  }
}

/** One span: a rib of rock across the groove at (cx, cz), `long` metres of it along the groove. */
function span(terrain: Terrain, seed: number, cx: number, cz: number, dx: number, dz: number, long: number, rise: number, lean: number): { geometry: THREE.BufferGeometry; under: number; balls: Solid[] } {
  // across the groove, to the diver's left going down it
  const px = dz;
  const pz = -dx;
  const lipL = terrain.height(cx - px * HALF, cz - pz * HALF);
  const lipR = terrain.height(cx + px * HALF, cz + pz * HALF);
  const NU = 196;
  const NV = 56;
  const wob = seed % 7;
  // the middle line of the span's section: from a foot sunk in one spur, over, to a foot sunk in the other
  const mid = (th: number): [number, number] => {
    const c = Math.cos(th);
    const s = Math.sin(th);
    return [-c * HALF * (1 + 0.07 * Math.sin(3 * th + wob)) + lean * rise * s, lipL + (lipR - lipL) * ((1 - c) / 2) - SUNK + rise * Math.pow(Math.max(0, s), 0.8)];
  };
  const thick = (th: number): number => CROWN + (FOOT - CROWN) * Math.pow(1 - Math.sin(th), 1.4);
  const positions = new Float32Array((NU + 1) * (NV + 1) * 3);
  let under = -1e9;
  for (let j = 0; j <= NV; j++) {
    const v = j / NV;
    // the span closes at either end in a rounded lip: evenly cut round the turn, so the lip is not a wedge
    const t = -Math.cos(Math.PI * v) * (long / 2);
    const f = Math.pow(Math.sin(Math.PI * v), 0.72);
    for (let i = 0; i <= NU; i++) {
      const u = (i % NU) / NU;
      const outer = u < 0.5;
      const th = Math.PI * (outer ? u / 0.5 : 1 - (u - 0.5) / 0.5);
      const [a, y] = mid(th);
      const [a2, y2] = mid(th + 0.002);
      const [a1, y1] = mid(th - 0.002);
      const tl = Math.hypot(a2 - a1, y2 - y1) || 1;
      // the section's outward normal: up at the crown
      const na = -(y2 - y1) / tl;
      const ny = (a2 - a1) / tl;
      const h = (thick(th) / 2) * f * (outer ? 1 : -1);
      // (the two ends are not square to the groove: each leans a little, as broken rock does)
      const skew = t + (a * 0.12 + (y - lipL) * 0.1) * (1 - f * 0.3);
      const A = a + na * h;
      const Y = y + ny * h;
      const k = (j * (NU + 1) + i) * 3;
      positions[k] = cx + px * A + dx * skew;
      positions[k + 1] = Y;
      positions[k + 2] = cz + pz * A + dz * skew;
      if (!outer && Math.abs(th - Math.PI / 2) < 0.02 && Math.abs(v - 0.5) < 0.02) under = Math.max(under, Y);
    }
  }
  const index: number[] = [];
  for (let j = 0; j < NV; j++)
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i;
      const b = a + 1;
      const c = a + NU + 1;
      const d = c + 1;
      index.push(a, b, c, b, d, c);
    }
  let geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  // facing out: the crown's outer side looks up
  const crown = Math.round(NV / 2) * (NU + 1) + Math.round(NU / 4);
  if (geometry.getAttribute("normal").getY(crown) < 0) {
    for (let k = 0; k < index.length; k += 3) [index[k + 1], index[k + 2]] = [index[k + 2]!, index[k + 1]!];
    geometry.setIndex(index);
    geometry.computeVertexNormals();
  }
  weld(geometry, NU, NV);
  // broken at three scales: the great lumps a diver sees from across the groove, the knobs seen from the passage,
  // and the pits seen from an arm's length; `cavity` keeps how deep each place lies in a hollow
  const p = geometry.getAttribute("position") as THREE.BufferAttribute;
  const n = geometry.getAttribute("normal") as THREE.BufferAttribute;
  const cavity = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const great = fbm3(x * 0.31, y * 0.31, z * 0.31, seed, 3) - 0.5;
    const ridge = 1 - Math.abs(fbm3(x * 0.95, y * 0.95, z * 0.95, seed + 11, 3) * 2 - 1);
    const pits = fbm3(x * 3.3, y * 3.3, z * 3.3, seed + 23, 2) - 0.5;
    const knobs = fbm3(x * 1.9, y * 1.9, z * 1.9, seed + 37, 2) - 0.5;
    const d = great * 1.8 + (ridge - 0.62) * 0.7 + knobs * 0.34 + pits * 0.16;
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d);
    cavity[i] = Math.max(0, Math.min(1, 0.5 - (ridge - 0.62) * 1.5 - knobs * 1.3 - pits * 1.6 - great * 0.5));
  }
  geometry.setAttribute("cavity", new THREE.BufferAttribute(cavity, 1));
  geometry.computeVertexNormals();
  weld(geometry, NU, NV);
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  // What a diver cannot swim through: balls strung through the rock as it was finally shaped. Each lies midway
  // between a place on the span's outer side and the place under it on its inner side, and fills the rock between.
  const balls: Solid[] = [];
  for (let j = 2; j <= NV - 2; j += 3)
    for (let i = 4; i < NU / 2; i += 5) {
      const a = j * (NU + 1) + i;
      const b = j * (NU + 1) + (NU - i);
      const r = Math.hypot(p.getX(a) - p.getX(b), p.getY(a) - p.getY(b), p.getZ(a) - p.getZ(b)) / 2;
      if (r > 0.1) balls.push({ x: (p.getX(a) + p.getX(b)) / 2, y: (p.getY(a) + p.getY(b)) / 2, z: (p.getZ(a) + p.getZ(b)) / 2, rx: r, ry: r, rz: r });
    }
  return { geometry, under, balls };
}

/**
 * The seam where the ring closes carries the same normal on both of its copies, so no line of light shows on it.
 * And at either end of the span, where its outer and inner sides come together in a lip, each place of the lip is
 * two points (one of each side) in one spot: they are given one normal, so that when the rock is broken into
 * lumps along its normals the two move as one and the lip does not open. (It did: the outside review of 8
 * December 2026 saw the sea through the far span, a blue line along its end.)
 */
function weld(geometry: THREE.BufferGeometry, NU: number, NV: number): void {
  const n = geometry.getAttribute("normal") as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const one = (a: number, b: number): void => {
    v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b));
    if (v.lengthSq() < 1e-12) v.set(n.getX(a), n.getY(a), n.getZ(a));
    v.normalize();
    n.setXYZ(a, v.x, v.y, v.z);
    n.setXYZ(b, v.x, v.y, v.z);
  };
  for (let j = 0; j <= NV; j++) one(j * (NU + 1), j * (NU + 1) + NU);
  for (const j of [0, NV]) for (let i = 0; i <= NU / 2; i++) one(j * (NU + 1) + i, j * (NU + 1) + NU - i);
  n.needsUpdate = true;
}
