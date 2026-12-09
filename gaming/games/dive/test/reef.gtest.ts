// The way under the reef: two spans of rock over a groove of the fore-reef. It is found on the ground, not placed
// by hand, so these hold the finding to what a diver needs of it: a groove to stand in, room to swim through,
// and corals kept out of the way.
import * as THREE from "three/webgpu";
import { describe, expect, it } from "vitest";
import { REEF, Terrain } from "../src/data/terrain";
import { Arch } from "../src/view/reef/arch";
import { type Item, Scatter, placing } from "../src/view/reef/scatter";

const SEED = 20261208;
const NEAR = { x: 0.4, z: 444 };

function build(): { terrain: Terrain; arch: Arch } {
  // (the world's own seed; no gardens are levelled into this stretch of the fore-reef)
  const terrain = new Terrain(SEED, []);
  const stone = { c: new THREE.Texture(), n: new THREE.Texture() };
  return { terrain, arch: Arch.create(terrain, stone, SEED, NEAR) };
}

describe("the way under the reef", () => {
  const { terrain, arch } = build();

  it("stands in a groove of the fore-reef, near where it was asked for", () => {
    expect(Math.hypot(arch.at.x - NEAR.x, arch.at.z - NEAR.z)).toBeLessThan(8);
    expect(arch.at.z).toBeGreaterThan(REEF.crest);
    expect(arch.at.z).toBeLessThan(REEF.wall);
    // a groove: the ground three and a half metres to either side stands well above its floor
    const across = { x: arch.along.z, z: -arch.along.x };
    const floor = terrain.height(arch.at.x, arch.at.z);
    for (const side of [-1, 1]) {
      expect(terrain.height(arch.at.x + across.x * 3.5 * side, arch.at.z + across.z * 3.5 * side)).toBeGreaterThan(floor + 1.5);
    }
    expect(arch.at.y).toBeCloseTo(floor, 1);
  });

  it("runs with the groove and leaves a diver room beneath it", () => {
    expect(Math.hypot(arch.along.x, arch.along.z)).toBeCloseTo(1, 6);
    // the grooves of a fore-reef run down the slope, out to sea
    expect(Math.abs(arch.along.z)).toBeGreaterThan(0.9);
    expect(arch.ceiling - arch.at.y).toBeGreaterThan(2.4);
    // and it is under water with water to spare above it
    expect(arch.ceiling).toBeLessThan(-2);
  });

  it("is made of rock enough to be looked at closely", () => {
    expect(arch.triangles).toBeGreaterThan(20000);
    const box = new THREE.Box3().setFromObject(arch.group);
    expect(box.max.y).toBeGreaterThan(arch.ceiling);
    expect(box.min.y).toBeLessThan(arch.ceiling);
  });

  it("is closed at the ends of its spans: no slit shows the sea through the rock", () => {
    // a span is a sheet rolled into a tube, 197 points round and 57 along; at either end its outer and inner sides
    // meet in a lip, where each place is two points that must stay in one spot after the rock is broken into lumps
    const NU = 196;
    const NV = 56;
    for (const mesh of arch.group.children as THREE.Mesh[]) {
      const p = mesh.geometry.getAttribute("position");
      expect(p.count).toBe((NU + 1) * (NV + 1));
      for (const j of [0, NV])
        for (let i = 0; i <= NU / 2; i++) {
          const a = j * (NU + 1) + i;
          const b = j * (NU + 1) + NU - i;
          expect(Math.hypot(p.getX(a) - p.getX(b), p.getY(a) - p.getY(b), p.getZ(a) - p.getZ(b))).toBeLessThan(1e-4);
        }
    }
  });

  it("keeps the reef's corals out of the swimmer's way and takes them on its own back", () => {
    expect(arch.inWay(arch.at.x, arch.at.z, 0.5)).toBe(true);
    expect(arch.inWay(arch.at.x + arch.along.x * 6, arch.at.z + arch.along.z * 6, 0.5)).toBe(true);
    expect(arch.inWay(arch.at.x + 30, arch.at.z, 0.5)).toBe(false);
    expect(arch.inWay(arch.at.x + arch.along.x * 40, arch.at.z + arch.along.z * 40, 0.5)).toBe(false);
    const feet = arch.footings();
    expect(feet.length).toBeGreaterThan(100);
    const tops = feet.filter((f) => f.ny > 0.5);
    const unders = feet.filter((f) => f.ny < 0.1);
    expect(tops.length).toBeGreaterThan(40);
    expect(unders.length).toBeGreaterThan(20);
    for (const f of feet) {
      expect(Math.hypot(f.nx, f.ny, f.nz)).toBeCloseTo(1, 3);
      // every footing is on the spans, above the groove's floor
      expect(f.y).toBeGreaterThan(arch.at.y + 0.5);
      expect(Math.hypot(f.x - arch.at.x, f.z - arch.at.z)).toBeLessThan(14);
    }
  });

  it("is the same passage every time", () => {
    const again = build().arch;
    expect(again.info()).toEqual(arch.info());
  });
});

describe("the scatter", () => {
  it("gives its finest shapes to what the diver is nearest, when a square holds more colonies than fine shapes", () => {
    const shape = () => new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
    const scatter = new Scatter([{ name: "thicket", lods: [shape(), shape(), shape()], material: new THREE.MeshBasicMaterial(), capacity: [2, 3, 100], near: [10, 20, 1e3] }], 500, 1);
    const q = new THREE.Quaternion();
    // forty colonies of one thicket in one square, the farthest first in its list
    const items: Item[] = [];
    for (let i = 39; i >= 0; i--) items.push({ kind: 0, matrix: placing(i * 0.2, 0, 0, q, 1, 1, 1), x: i * 0.2, y: 0, z: 0, size: 1 });
    scatter.add("0,0", items);
    scatter.update(0, 0, 0, true);
    const where = (level: number): number[] => {
      const mesh = scatter.group.children[level] as THREE.InstancedMesh;
      return Array.from({ length: mesh.count }, (_, i) => Math.round(mesh.instanceMatrix.array[i * 16 + 12]! * 10) / 10).sort((a, b) => a - b);
    };
    // every one of them is near enough to ask for the finest shape; there are two of those and three of the next
    expect(where(0)).toEqual([0, 0.2]);
    expect(where(1)).toEqual([0.4, 0.6, 0.8]);
    expect(scatter.drawn).toEqual([2, 3, 35]);
  });
});
