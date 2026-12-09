import * as THREE from "three/webgpu";

/**
 * A far shape: the same colony, in a few dozen triangles.
 *
 * Coral is the largest weight in the sea (graphics-levels.md, sections 6 and 9): standing before the court at High,
 * the colonies at their coarsest scanned shape (180 to 500 triangles each) were six tenths of every triangle drawn,
 * because there are tens of thousands of them and most stand where a colony a hand high covers a few pixels. This
 * makes a coarser shape from the coarsest one by vertex clustering: the colony's box is cut into a grid, every
 * corner in a cell is moved to the cell's mean, and the triangles that fall flat are dropped. The grid is made
 * coarser until the shape is at or under `target` triangles. What is kept of each cell: the mean position and normal,
 * and the picture coordinate of the corner nearest that mean (a mean of picture coordinates across a seam would
 * point at the wrong part of the picture). It is drawn only where the colony is a few pixels across, where its
 * outline and its mean colour are what the eye has.
 */
export function farShape(source: THREE.BufferGeometry, target = 40): THREE.BufferGeometry {
  const pos = source.getAttribute("position") as THREE.BufferAttribute;
  const nor = source.getAttribute("normal") as THREE.BufferAttribute | undefined;
  const uv = source.getAttribute("uv") as THREE.BufferAttribute | undefined;
  const index = source.getIndex();
  const corners = index ? Array.from(index.array as ArrayLike<number>) : Array.from({ length: pos.count }, (_, i) => i);
  const sourceTriangles = Math.floor(corners.length / 3);
  if (sourceTriangles <= target) return source;
  const box = new THREE.Box3().setFromBufferAttribute(pos);
  const size = box.getSize(new THREE.Vector3());
  const longest = Math.max(size.x, size.y, size.z, 1e-6);
  let best: THREE.BufferGeometry | null = null;
  for (let cells = 8; cells >= 2; cells--) {
    const made = cluster(pos, nor, uv, corners, box, longest / cells);
    if (made.triangles === 0) break;
    best = made.geometry;
    if (made.triangles <= target) break;
  }
  if (!best) return source;
  // Cells' means lie inside the colony's outline, so the shape comes out smaller than the colony (by up to half
  // its width on a round one), and at a few pixels its size is most of what is seen. It is stretched back, axis by
  // axis, to the box of the shape it was made from.
  const made = best.getAttribute("position") as THREE.BufferAttribute;
  const inner = new THREE.Box3().setFromBufferAttribute(made);
  const innerSize = inner.getSize(new THREE.Vector3());
  const c0 = inner.getCenter(new THREE.Vector3());
  const c1 = box.getCenter(new THREE.Vector3());
  const k = [size.x, size.y, size.z].map((s, i) => (innerSize.getComponent(i) > 1e-6 ? s / innerSize.getComponent(i) : 1));
  for (let i = 0; i < made.count; i++) {
    made.setXYZ(i, c1.x + (made.getX(i) - c0.x) * k[0]!, c1.y + (made.getY(i) - c0.y) * k[1]!, c1.z + (made.getZ(i) - c0.z) * k[2]!);
  }
  best.computeBoundingSphere();
  return best;
}

function cluster(
  pos: THREE.BufferAttribute,
  nor: THREE.BufferAttribute | undefined,
  uv: THREE.BufferAttribute | undefined,
  corners: number[],
  box: THREE.Box3,
  step: number,
): { geometry: THREE.BufferGeometry; triangles: number } {
  const cellOf = new Int32Array(pos.count);
  const ids = new Map<string, number>();
  const sum: number[] = [];
  const nsum: number[] = [];
  const count: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const key = `${Math.floor((x - box.min.x) / step)},${Math.floor((y - box.min.y) / step)},${Math.floor((z - box.min.z) / step)}`;
    let id = ids.get(key);
    if (id === undefined) {
      id = count.length;
      ids.set(key, id);
      sum.push(0, 0, 0);
      nsum.push(0, 0, 0);
      count.push(0);
    }
    cellOf[i] = id;
    sum[id * 3] += x;
    sum[id * 3 + 1] += y;
    sum[id * 3 + 2] += z;
    if (nor) {
      nsum[id * 3] += nor.getX(i);
      nsum[id * 3 + 1] += nor.getY(i);
      nsum[id * 3 + 2] += nor.getZ(i);
    }
    count[id]++;
  }
  const n = count.length;
  const position = new Float32Array(n * 3);
  for (let c = 0; c < n; c++) for (let k = 0; k < 3; k++) position[c * 3 + k] = sum[c * 3 + k]! / count[c]!;
  // the picture coordinate of the corner nearest each cell's mean
  const nearest = new Int32Array(n).fill(-1);
  const gap = new Float64Array(n).fill(Infinity);
  for (let i = 0; i < pos.count; i++) {
    const c = cellOf[i]!;
    const d = (pos.getX(i) - position[c * 3]!) ** 2 + (pos.getY(i) - position[c * 3 + 1]!) ** 2 + (pos.getZ(i) - position[c * 3 + 2]!) ** 2;
    if (d < gap[c]!) {
      gap[c] = d;
      nearest[c] = i;
    }
  }
  const triangles: number[] = [];
  const seen = new Set<string>();
  for (let t = 0; t + 2 < corners.length; t += 3) {
    const a = cellOf[corners[t]!]!;
    const b = cellOf[corners[t + 1]!]!;
    const c = cellOf[corners[t + 2]!]!;
    if (a === b || b === c || a === c) continue;
    const key = [a, b, c].sort((p, q) => p - q).join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    triangles.push(a, b, c);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  if (nor) {
    const normal = new Float32Array(n * 3);
    const v = new THREE.Vector3();
    for (let c = 0; c < n; c++) {
      v.set(nsum[c * 3]!, nsum[c * 3 + 1]!, nsum[c * 3 + 2]!);
      if (v.lengthSq() < 1e-12) v.set(0, 1, 0);
      v.normalize();
      normal.set([v.x, v.y, v.z], c * 3);
    }
    geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  }
  if (uv) {
    const coords = new Float32Array(n * 2);
    for (let c = 0; c < n; c++) {
      const i = nearest[c]!;
      coords[c * 2] = uv.getX(i);
      coords[c * 2 + 1] = uv.getY(i);
    }
    geometry.setAttribute("uv", new THREE.BufferAttribute(coords, 2));
  }
  geometry.setIndex(triangles);
  geometry.computeBoundingSphere();
  return { geometry, triangles: triangles.length / 3 };
}
