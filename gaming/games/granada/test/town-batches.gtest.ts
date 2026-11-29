import { describe, expect, it } from "vitest";
import * as THREE from "three/webgpu";
import { batchTownInstances } from "../src/view/town-batches";

function standing(material: THREE.Material, piece: string, x: number, options: { lod1?: boolean; cell?: string; tint?: THREE.Color; colour?: boolean } = {}) {
  const geometry = new THREE.BoxGeometry(2, 3, 4);
  if (options.colour) geometry.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count * 3).fill(0.5), 3));
  const mesh = new THREE.InstancedMesh(geometry, material, 1);
  mesh.setMatrixAt(0, new THREE.Matrix4().compose(new THREE.Vector3(x, 2, -4), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.6), new THREE.Vector3(2, 1, 0.5)));
  mesh.setColorAt(0, options.tint ?? new THREE.Color(1, 1, 1));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.visible = !options.lod1;
  mesh.userData = { pieceName: piece, groupKey: options.cell ?? "0,0", lod1: options.lod1, lodCenter: new THREE.Vector3(5, 0, 5) };
  return mesh;
}
const triangleCount = (meshes: THREE.Mesh[]) => meshes.reduce((n, mesh) => n + (mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count) / 3 * ((mesh as THREE.InstancedMesh).isInstancedMesh ? (mesh as THREE.InstancedMesh).count : 1), 0);

describe("static town surface batches", () => {
  it("reduces submissions while retaining transformed vertices, triangles, tints and shadows", () => {
    const material = new THREE.MeshStandardMaterial({ vertexColors: true });
    const source = [standing(material, "house-a", 5, { lod1: true, colour: true, tint: new THREE.Color(0.2, 0.4, 0.6) }), standing(material, "house-b", 15, { lod1: true, colour: true })];
    const before = source.map(m => [...m.geometry.attributes.position.array]);
    const { meshes } = batchTownInstances(source);
    expect(meshes).toHaveLength(1);
    expect(triangleCount(meshes)).toBe(triangleCount(source));
    const batch = meshes[0], matrix = new THREE.Matrix4(), expected = new THREE.Vector3();
    let vertex = 0;
    for (const mesh of source) {
      mesh.getMatrixAt(0, matrix);
      for (let i = 0; i < mesh.geometry.attributes.position.count; i++, vertex++) {
        expected.fromBufferAttribute(mesh.geometry.attributes.position, i).applyMatrix4(matrix);
        const actual = new THREE.Vector3().fromBufferAttribute(batch.geometry.attributes.position, vertex);
        expect(actual.distanceTo(expected)).toBeLessThan(0.00001);
      }
    }
    expect(batch.geometry.attributes.color.getX(0)).toBeCloseTo(0.1);
    expect(batch.geometry.attributes.color.getY(0)).toBeCloseTo(0.2);
    expect(batch.geometry.attributes.color.getZ(0)).toBeCloseTo(0.3);
    expect(batch.castShadow && batch.receiveShadow).toBe(true);
    expect(source.map(m => [...m.geometry.attributes.position.array])).toEqual(before);
    expect(batch.material).not.toBe(material);
  });

  it("retains paired distance units, independent cells and pieces without a lighter making", () => {
    const material = new THREE.MeshStandardMaterial();
    const source = [
      standing(material, "a", 0), standing(material, "b", 4),
      standing(material, "a", 0, { lod1: true }), standing(material, "b", 4, { lod1: true }),
      standing(material, "full-only-a", 10), standing(material, "full-only-b", 14),
      standing(material, "a", 20, { cell: "1,0" }),
    ];
    const { meshes } = batchTownInstances(source);
    expect(triangleCount(meshes)).toBe(triangleCount(source));
    const paired = meshes.filter(m => m.userData.pieceName === "batch-paired");
    // Two full-detail meshes kept instanced, their distance making merged, and the unpaired full-details.
    expect(paired).toHaveLength(3);
    expect(paired.filter(m => m.visible)).toHaveLength(2);
    expect(paired.find(m => m.userData.lod1)?.visible).toBe(false);
    expect(meshes.find(m => m.userData.pieceName === "batch-full")?.visible).toBe(true);
    expect(meshes.find(m => m.userData.groupKey === "1,0")).toBe(source[6]);
  });

  it("keeps transparent surfaces and distinct materials separate and does not dispose borrowed resources", () => {
    const water = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.5 });
    const stone = new THREE.MeshStandardMaterial();
    const differentStone = stone.clone();
    const a = standing(water, "pool-a", 0), b = standing(water, "pool-b", 4);
    const c = standing(stone, "wall-a", 8, { lod1: true }), d = standing(differentStone, "wall-b", 12);
    const e = standing(stone, "wall-c", 16, { lod1: true });
    let disposed = 0;
    c.geometry.addEventListener("dispose", () => disposed++);
    stone.addEventListener("dispose", () => disposed++);
    const { meshes, owned } = batchTownInstances([a, b, c, d, e]);
    expect(meshes).toContain(a);
    expect(meshes).toContain(b);
    expect(meshes).toContain(d);
    expect(meshes).toHaveLength(4);
    owned.forEach(resource => resource.dispose());
    expect(disposed).toBe(0);
  });

  it("keeps singleton surfaces in the same distance unit when their counterparts were combined", () => {
    const stone = new THREE.MeshStandardMaterial();
    const plaster = new THREE.MeshStandardMaterial();
    const source = [standing(stone, "a", 0), standing(plaster, "b", 4),
      standing(stone, "a", 0, { lod1: true }), standing(stone, "b", 4, { lod1: true })];
    const { meshes } = batchTownInstances(source);
    expect(meshes).toHaveLength(3);
    expect(new Set(meshes.map(m => `${m.userData.groupKey}|${m.userData.pieceName}`)).size).toBe(1);
    expect(meshes.filter(m => m.visible)).toHaveLength(2);
    expect(meshes.filter(m => m.userData.lod1)).toHaveLength(1);
  });

  it("preserves every placement and UV when a source primitive has several instances", () => {
    const material = new THREE.MeshStandardMaterial({ map: new THREE.Texture() });
    const many = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, 2);
    many.setMatrixAt(0, new THREE.Matrix4().makeTranslation(-10, 0, 0));
    many.setMatrixAt(1, new THREE.Matrix4().makeTranslation(10, 0, 0));
    many.userData = { pieceName: "a", groupKey: "0,0", lod1: true, lodCenter: new THREE.Vector3() };
    many.visible = false;
    many.castShadow = many.receiveShadow = true;
    const other = standing(material, "b", 0, { lod1: true });
    const { meshes } = batchTownInstances([many, other]);
    expect(meshes).toHaveLength(1);
    expect(triangleCount(meshes)).toBe(36);
    const g = meshes[0].geometry;
    expect(g.boundingBox!.min.x).toBe(-10.5);
    expect(g.boundingBox!.max.x).toBe(10.5);
    const count = many.geometry.attributes.uv.count;
    for (let i = 0; i < count; i++) {
      expect(g.attributes.uv.getX(i)).toBe(g.attributes.uv.getX(count + i));
      expect(g.attributes.uv.getY(i)).toBe(g.attributes.uv.getY(count + i));
    }
  });
});
