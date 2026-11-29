// Reads Granada's authored animals (gaming/art/blender/granada_animals.py, drawn to the side-view references)
// into the shapes the board's instanced meshes draw: the ox that pulls the carts, the donkey at grass, and the
// camel beside them. Each file holds a body object and four leg objects; a leg's origin is its joint. The ox
// keeps its legs apart so they can swing as it walks; the grazing animals stand, their legs baked in.
//
// Every part keeps the colour its material carries as a vertex colour, measured against the animal's main hide
// so the game's per-instance tinting works the way it does on the code-made shapes. What arrives is fitted to
// the frame the code-made shape already occupies — same feet, same centre — so the instances placed for the
// made shapes stand the authored ones correctly, and a file that cannot be fetched changes nothing.
import * as THREE from "three/webgpu";
import type { MeshData, Rgb } from "@im/worldkit/mesh";

export type AuthoredAnimal = "ox" | "donkey" | "camel";

/** The material each animal is mostly made of: the instance's own colour is measured against it. */
const BASE_MATERIAL: Record<AuthoredAnimal, string> = { ox: "hide", donkey: "hide", camel: "hide" };

function meshesOf(node: THREE.Object3D): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = [];
  node.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) meshes.push(m);
  });
  return meshes;
}

/**
 * Merges the meshes under a node into one MeshData. `frameOf` gives the matrix each mesh is baked with. Every
 * primitive's material colour becomes the vertex colour of its vertices, so the "prop" surface draws the parts
 * in their own colours.
 */
function mergeMeshes(meshes: THREE.Mesh[], frameOf: (mesh: THREE.Mesh) => THREE.Matrix4, tint: (material: THREE.Material) => Rgb): MeshData {
  let vertexCount = 0;
  let indexCount = 0;
  for (const mesh of meshes) {
    vertexCount += mesh.geometry.getAttribute("position").count;
    indexCount += mesh.geometry.index ? mesh.geometry.index.count : mesh.geometry.getAttribute("position").count;
  }
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const colors = new Float32Array(vertexCount * 3);
  const indices = new Uint32Array(indexCount);
  let v = 0;
  let i = 0;
  const point = new THREE.Vector3();
  for (const mesh of meshes) {
    const geometry = mesh.geometry;
    const matrix = frameOf(mesh);
    const normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix);
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    const [cr, cg, cb] = tint(material);
    const p = geometry.getAttribute("position") as THREE.BufferAttribute;
    const n = geometry.getAttribute("normal") as THREE.BufferAttribute | undefined;
    const u = geometry.getAttribute("uv") as THREE.BufferAttribute | undefined;
    for (let k = 0; k < p.count; k++) {
      point.fromBufferAttribute(p, k).applyMatrix4(matrix);
      positions[(v + k) * 3] = point.x;
      positions[(v + k) * 3 + 1] = point.y;
      positions[(v + k) * 3 + 2] = point.z;
      if (n) {
        point.fromBufferAttribute(n, k).applyMatrix3(normalMatrix).normalize();
        normals[(v + k) * 3] = point.x;
        normals[(v + k) * 3 + 1] = point.y;
        normals[(v + k) * 3 + 2] = point.z;
      } else {
        normals[(v + k) * 3 + 1] = 1;
      }
      if (u) {
        uvs[(v + k) * 2] = u.getX(k);
        uvs[(v + k) * 2 + 1] = u.getY(k);
      }
      colors[(v + k) * 3] = cr;
      colors[(v + k) * 3 + 1] = cg;
      colors[(v + k) * 3 + 2] = cb;
    }
    const index = geometry.index;
    if (index) for (let k = 0; k < index.count; k++) indices[i + k] = index.getX(k) + v;
    else for (let k = 0; k < p.count; k++) indices[i + k] = v + k;
    i += index ? index.count : p.count;
    v += p.count;
  }
  return { positions, normals, uvs, colors, indices };
}

/** The tint ratios of one animal file: each material's colour measured against the main hide. */
function tinter(model: THREE.Object3D, kind: AuthoredAnimal): (material: THREE.Material) => Rgb {
  const wanted = BASE_MATERIAL[kind];
  const found: { c: THREE.Color | null } = { c: null };
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || found.c) return;
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    if (material.name === wanted) found.c = ((material as unknown as { color?: THREE.Color }).color ?? null) as THREE.Color | null;
  });
  if (!found.c) throw new Error(`the file has no ${wanted} material`);
  const hide = found.c;
  return (material) => {
    const c = (material as unknown as { color?: THREE.Color }).color;
    if (!c) return [1, 1, 1];
    const ratio = (x: number, y: number) => Math.min(1.6, y > 0.001 ? x / y : 1);
    return [ratio(c.r, hide.r), ratio(c.g, hide.g), ratio(c.b, hide.b)];
  };
}

/**
 * The ox's body and one leg, the leg's joint at its own origin and hanging below it. Throws if the file does
 * not carry the whole animal, so the caller keeps the code-made shape.
 */
export function extractOx(model: THREE.Object3D): { body: MeshData; leg: MeshData } {
  model.updateMatrixWorld(true);
  const kind: AuthoredAnimal = "ox";
  const bodyNode = model.getObjectByName(`${kind}_body`);
  if (!bodyNode) throw new Error("the file has no ox_body");
  for (const side of ["fl", "fr", "rl", "rr"]) if (!model.getObjectByName(`${kind}_leg_${side}`)) throw new Error(`the file has no ox_leg_${side}`);
  const tint = tinter(model, kind);
  // The body is baked where the file stands it, so an instance matrix at ground level places it whole.
  const body = mergeMeshes(meshesOf(bodyNode), (mesh) => mesh.matrixWorld, tint);
  // A leg's vertices are already about its joint: only what lies between the joint's node and the mesh is baked.
  const legNode = model.getObjectByName(`${kind}_leg_fl`)!;
  const undo = legNode.matrixWorld.clone().invert();
  const leg = mergeMeshes(meshesOf(legNode), (mesh) => undo.clone().multiply(mesh.matrixWorld), tint);
  return { body, leg };
}

/**
 * A grazing animal whole — body and its four legs baked standing — for the donkey and the camel, which do not
 * walk in this district. Throws if the file does not carry the whole animal.
 */
export function extractGrazer(model: THREE.Object3D, kind: "donkey" | "camel"): MeshData {
  model.updateMatrixWorld(true);
  const bodyNode = model.getObjectByName(`${kind}_body`);
  if (!bodyNode) throw new Error(`the file has no ${kind}_body`);
  const parts: THREE.Object3D[] = [bodyNode];
  for (const side of ["fl", "fr", "rl", "rr"]) {
    const leg = model.getObjectByName(`${kind}_leg_${side}`);
    if (!leg) throw new Error(`the file has no ${kind}_leg_${side}`);
    parts.push(leg);
  }
  const tint = tinter(model, kind);
  const meshes = parts.flatMap(meshesOf);
  return mergeMeshes(meshes, (mesh) => mesh.matrixWorld, tint);
}

interface Bounds {
  lo: [number, number, number];
  hi: [number, number, number];
}

function boundsOf(m: MeshData): Bounds {
  const lo: [number, number, number] = [Infinity, Infinity, Infinity];
  const hi: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  const p = m.positions;
  for (let i = 0; i < p.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const v = p[i + k]!;
      if (v < lo[k]!) lo[k] = v;
      if (v > hi[k]!) hi[k] = v;
    }
  }
  return { lo, hi };
}

/** Scales and moves every vertex of `m` by `s` about the origin, then adds `d`. */
function transform(m: MeshData, s: number, d: readonly [number, number, number]): MeshData {
  const positions = new Float32Array(m.positions.length);
  const normals = new Float32Array(m.normals.length);
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = m.positions[i]! * s + d[0];
    positions[i + 1] = m.positions[i + 1]! * s + d[1];
    positions[i + 2] = m.positions[i + 2]! * s + d[2];
  }
  // Uniform scale leaves directions alone.
  normals.set(m.normals);
  return { positions, normals, uvs: m.uvs, colors: m.colors, indices: m.indices };
}

/**
 * Fits an authored animal into the frame its code-made shape occupies: grown or shrunk by one factor — the
 * height's — so its own proportions are kept, stood on the same feet and centred the same way. `target` is the
 * code-made shape the instances were placed for.
 */
export function fitAnimal(m: MeshData, target: MeshData): MeshData {
  const a = boundsOf(m);
  const t = boundsOf(target);
  const s = (t.hi[1] - t.lo[1]) / (a.hi[1] - a.lo[1]);
  const cx = (t.lo[0] + t.hi[0]) / 2 - ((a.lo[0] + a.hi[0]) / 2) * s;
  const cz = (t.lo[2] + t.hi[2]) / 2 - ((a.lo[2] + a.hi[2]) / 2) * s;
  const cy = t.lo[1] - a.lo[1] * s;
  return transform(m, s, [cx, cy, cz]);
}

/**
 * Fits an authored leg to the code-made leg's length: the joint stays at the origin and the hoof reaches the
 * same depth, the leg's own thickness and taper kept.
 */
export function fitLeg(m: MeshData, target: MeshData): MeshData {
  const a = boundsOf(m);
  const t = boundsOf(target);
  const s = (t.hi[1] - t.lo[1]) / Math.max(0.001, a.hi[1] - a.lo[1]);
  return transform(m, s, [0, 0, 0]);
}
