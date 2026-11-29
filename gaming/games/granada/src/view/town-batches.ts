// Static town pieces already share a distance cell and never move. Bake their instance transforms and tints
// into geometry so compatible surfaces in that cell can be drawn together. Building lots stay independent.
import * as THREE from "three/webgpu";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function batchTownInstances(instances: THREE.InstancedMesh[]): {
  meshes: THREE.Mesh[];
  owned: Array<{ dispose(): void }>;
} {
  const paired = new Set(instances.filter(m => m.userData.lod1).map(m => `${m.userData.groupKey}|${m.userData.pieceName}`));
  const groups = new Map<string, THREE.InstancedMesh[]>();
  const meshes: THREE.Mesh[] = [];
  const owned: Array<{ dispose(): void }> = [...instances];
  for (const mesh of instances) {
    const material = mesh.material;
    // Transparent surfaces retain their individual sorting and culling. This path only batches static,
    // single-material town primitives; it never flattens animated, skinned or morphing models.
    if (Array.isArray(material) || material.transparent || Object.keys(mesh.geometry.morphAttributes).length) {
      meshes.push(mesh);
      continue;
    }
    const hasPair = paired.has(`${mesh.userData.groupKey}|${mesh.userData.pieceName}`);
    const layout = Object.entries(mesh.geometry.attributes).filter(([name]) => name !== "color")
      .sort(([a], [b]) => a.localeCompare(b)).map(([name, a]) => `${name}:${a.itemSize}:${a.normalized}:${a.array.constructor.name}`).join(";");
    const key = JSON.stringify([mesh.userData.groupKey, hasPair, Boolean(mesh.userData.lod1), material.uuid,
      mesh.visible, mesh.castShadow, mesh.receiveShadow, mesh.geometry.index !== null, layout,
      material.vertexColors && mesh.geometry.getAttribute("color")?.itemSize === 4 ? 4 : 3]);
    const group = groups.get(key) ?? [];
    group.push(mesh);
    groups.set(key, group);
  }
  const materials = new Map<THREE.Material, THREE.Material>();
  for (const group of groups.values()) {
    if (group.length === 1) { meshes.push(group[0]); continue; }
    const first = group[0], sourceMaterial = first.material as THREE.Material;
    let material = materials.get(sourceMaterial);
    if (!material) {
      material = sourceMaterial.clone();
      material.vertexColors = true;
      materials.set(sourceMaterial, material);
      owned.push(material);
    }
    const parts: THREE.BufferGeometry[] = [];
    const transform = new THREE.Matrix4(), tint = new THREE.Color();
    for (const mesh of group) {
      mesh.updateMatrix();
      for (let i = 0; i < mesh.count; i++) {
        const geometry = mesh.geometry.clone();
        mesh.getMatrixAt(i, transform);
        transform.premultiply(mesh.matrix);
        geometry.applyMatrix4(transform);
        tint.setRGB(1, 1, 1);
        if (mesh.instanceColor) mesh.getColorAt(i, tint);
        const original = sourceMaterial.vertexColors ? geometry.getAttribute("color") : undefined;
        const size = original?.itemSize === 4 ? 4 : 3;
        const colours = new THREE.Float32BufferAttribute(new Float32Array(geometry.getAttribute("position").count * size), size);
        for (let v = 0; v < colours.count; v++) {
          colours.setXYZ(v, (original?.getX(v) ?? 1) * tint.r, (original?.getY(v) ?? 1) * tint.g, (original?.getZ(v) ?? 1) * tint.b);
          if (size === 4) colours.setW(v, original!.getW(v));
        }
        geometry.setAttribute("color", colours);
        parts.push(geometry);
      }
    }
    const geometry = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    if (!geometry) throw new Error(`Cannot batch town surfaces in cell ${first.userData.groupKey}`);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    owned.push(geometry);
    const batch = new THREE.Mesh(geometry, material);
    batch.visible = first.visible;
    batch.castShadow = first.castShadow;
    batch.receiveShadow = first.receiveShadow;
    batch.userData = { ...first.userData,
      // Every paired piece in a cell has the same centre, threshold and hysteresis. Pieces without LOD1
      // must remain in their own always-present unit, even beside a piece which has a lighter making.
      pieceName: paired.has(`${first.userData.groupKey}|${first.userData.pieceName}`) ? "batch-paired" : "batch-full" };
    meshes.push(batch);
  }
  // Retained single/transparent surfaces must switch with the rest of their cell too. Otherwise a
  // full-detail singleton whose distance counterpart was merged would appear to have no LOD1.
  for (const mesh of meshes) {
    if (mesh.userData.pieceName === "batch-paired" || mesh.userData.pieceName === "batch-full") continue;
    mesh.userData = { ...mesh.userData,
      pieceName: paired.has(`${mesh.userData.groupKey}|${mesh.userData.pieceName}`) ? "batch-paired" : "batch-full" };
  }
  return { meshes, owned };
}
