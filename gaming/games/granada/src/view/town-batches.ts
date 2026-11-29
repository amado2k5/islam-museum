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
  for (const mesh of instances) {
    const material = mesh.material;
    // Transparent surfaces retain their individual sorting and culling, and so does the full-detail
    // making: it is instanced, cheap to hold, and only a few cells are near enough at once to draw it.
    // The distance making is the one baked — it is the copy seen across the whole valley, where merged
    // submissions are what keep the draw calls down. This path only batches static, single-material
    // town primitives; it never flattens animated, skinned or morphing models.
    if (Array.isArray(material) || material.transparent || !mesh.userData.lod1 || Object.keys(mesh.geometry.morphAttributes).length) {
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
  // Only the meshes that stay instanced need teardown disposal: a merged InstancedMesh never reached the
  // scene, so it owns no GPU buffers, and keeping it would pin its instance arrays and source geometry.
  // Filled in below, once every surviving InstancedMesh is known.
  const owned: Array<{ dispose(): void }> = [];
  const materials = new Map<string, THREE.Material>();
  const tintProbe = new THREE.Color();
  for (const group of groups.values()) {
    if (group.length === 1) { meshes.push(group[0]); continue; }
    const first = group[0], sourceMaterial = first.material as THREE.Material;
    // A colour attribute costs a third of a vertex again. It is written only where it can change the
    // picture: a painted vertex colour on the source, or an instance tint that is not plain white.
    let anyTint = false, anyColour = false;
    for (const mesh of group) {
      if (mesh.geometry.getAttribute("color")) anyColour = true;
      if (mesh.instanceColor) {
        for (let i = 0; i < mesh.count; i++) {
          mesh.getColorAt(i, tintProbe);
          if (tintProbe.r !== 1 || tintProbe.g !== 1 || tintProbe.b !== 1) { anyTint = true; break; }
        }
      }
      if (anyTint && anyColour) break;
    }
    const needsColour = anyTint || (sourceMaterial.vertexColors && anyColour);
    // An untextured surface never reads its UVs; the attribute is pure weight in the bake.
    const m = sourceMaterial as THREE.MeshStandardMaterial;
    const textured = Boolean(m.map || m.normalMap || m.emissiveMap || m.roughnessMap || m.metalnessMap || m.aoMap || m.lightMap);
    const materialKey = `${sourceMaterial.uuid}|${needsColour ? 1 : 0}|${textured ? 1 : 0}`;
    let material = materials.get(materialKey);
    if (!material) {
      material = sourceMaterial.clone();
      material.vertexColors = needsColour;
      materials.set(materialKey, material);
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
        const original = needsColour && sourceMaterial.vertexColors ? geometry.getAttribute("color") : undefined;
        const size = original?.itemSize === 4 ? 4 : 3;
        if (needsColour) {
          const colours = new THREE.Float32BufferAttribute(new Float32Array(geometry.getAttribute("position").count * size), size);
          for (let v = 0; v < colours.count; v++) {
            colours.setXYZ(v, (original?.getX(v) ?? 1) * tint.r, (original?.getY(v) ?? 1) * tint.g, (original?.getZ(v) ?? 1) * tint.b);
            if (size === 4) colours.setW(v, original!.getW(v));
          }
          geometry.setAttribute("color", colours);
        } else {
          geometry.deleteAttribute("color");
        }
        if (!textured) geometry.deleteAttribute("uv");
        parts.push(geometry);
      }
    }
    const geometry = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    if (!geometry) throw new Error(`Cannot batch town surfaces in cell ${first.userData.groupKey}`);
    // Texture coordinates in [0,1] survive 16-bit unorm exactly as well as the shader can sample them;
    // half the attribute's bytes for every baked vertex. Out-of-range UVs keep full precision.
    const uv = geometry.getAttribute("uv") as THREE.BufferAttribute | undefined;
    if (uv) {
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i), v = uv.getY(i);
        if (u < lo) lo = u; if (u > hi) hi = u;
        if (v < lo) lo = v; if (v > hi) hi = v;
      }
      if (lo >= 0 && hi <= 1) {
        const q = new Uint16Array(uv.count * 2);
        for (let i = 0; i < uv.count; i++) {
          q[i * 2] = Math.round(uv.getX(i) * 65535);
          q[i * 2 + 1] = Math.round(uv.getY(i) * 65535);
        }
        geometry.setAttribute("uv", new THREE.BufferAttribute(q, 2, true));
      }
    }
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
  // full-detail singleton whose distance counterpart was combined would appear to have no LOD1.
  for (const mesh of meshes) {
    if ((mesh as THREE.InstancedMesh).isInstancedMesh) owned.push(mesh);
    if (mesh.userData.pieceName === "batch-paired" || mesh.userData.pieceName === "batch-full") continue;
    mesh.userData = { ...mesh.userData,
      pieceName: paired.has(`${mesh.userData.groupKey}|${mesh.userData.pieceName}`) ? "batch-paired" : "batch-full" };
  }
  return { meshes, owned };
}
