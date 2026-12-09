// Many animals of one kind on the GPU: one mesh per level of detail, each with its own per-animal buffers.
//
// An animal is given to the shader as four numbers four times: where it is and its size ("ip"), how it is turned
// (a quaternion, "iq"), the state of its swimming ("ia": the phase of its body wave, its amplitude, how far it is
// bent into a turn, the phase of its paired fins) and its look ("il": variant, brightness, fin beat, a spare).
// The geometry is plain (no InstancedMesh): the shader places and bends each animal itself, so the whole animal is
// one draw per level of detail, however many there are.
import * as THREE from "three/webgpu";

export interface Level {
  geometry: THREE.BufferGeometry;
  capacity: number;
  shadow: boolean;
}

interface Slot {
  mesh: THREE.Mesh;
  geometry: THREE.InstancedBufferGeometry;
  /** the four per-animal vectors, interleaved: a GPU pipeline may read only eight buffers */
  buffer: THREE.InstancedInterleavedBuffer;
  count: number;
  capacity: number;
  triangles: number;
}

export class Herd {
  readonly group = new THREE.Group();
  private readonly slots: Slot[] = [];
  constructor(readonly name: string, levels: readonly Level[], material: THREE.Material) {
    this.group.name = `life:${name}`;
    levels.forEach((lv, i) => {
      const g = new THREE.InstancedBufferGeometry();
      for (const [k, a] of Object.entries(lv.geometry.attributes)) g.setAttribute(k, a);
      g.setIndex(lv.geometry.getIndex());
      const buffer = new THREE.InstancedInterleavedBuffer(new Float32Array(lv.capacity * 16), 16, 1);
      buffer.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute("ip", new THREE.InterleavedBufferAttribute(buffer, 4, 0));
      g.setAttribute("iq", new THREE.InterleavedBufferAttribute(buffer, 4, 4));
      g.setAttribute("ia", new THREE.InterleavedBufferAttribute(buffer, 4, 8));
      g.setAttribute("il", new THREE.InterleavedBufferAttribute(buffer, 4, 12));
      g.instanceCount = 0;
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
      const mesh = new THREE.Mesh(g, material);
      mesh.frustumCulled = false;
      mesh.castShadow = lv.shadow;
      mesh.receiveShadow = true;
      mesh.name = `${name}#${i}`;
      // always in the scene, even with nothing to draw, so its pipelines are built when the page starts and not the
      // first time an animal of this kind comes near (a pause of a tenth of a second or more, mid-swim)
      mesh.visible = true;
      this.group.add(mesh);
      const index = lv.geometry.getIndex();
      this.slots.push({ mesh, geometry: g, buffer, count: 0, capacity: lv.capacity, triangles: (index ? index.count : lv.geometry.getAttribute("position").count) / 3 });
    });
  }
  get levels(): number {
    return this.slots.length;
  }
  begin(): void {
    for (const s of this.slots) s.count = 0;
  }
  /** Put one animal at a level; a full level hands it to the next coarser one. Returns false if none has room. */
  push(level: number, p: ArrayLike<number>, q: ArrayLike<number>, a: ArrayLike<number>, l: ArrayLike<number>): boolean {
    let k = Math.min(level, this.slots.length - 1);
    while (k < this.slots.length && this.slots[k]!.count >= this.slots[k]!.capacity) k++;
    const s = this.slots[k];
    if (!s) return false;
    const i = s.count++ * 16;
    const b = s.buffer.array as Float32Array;
    for (let j = 0; j < 4; j++) {
      b[i + j] = p[j]!;
      b[i + 4 + j] = q[j]!;
      b[i + 8 + j] = a[j]!;
      b[i + 12 + j] = l[j]!;
    }
    return true;
  }
  end(): void {
    for (const s of this.slots) {
      s.geometry.instanceCount = s.count;
      if (!s.count) continue;
      s.buffer.clearUpdateRanges();
      s.buffer.addUpdateRange(0, s.count * 16);
      s.buffer.needsUpdate = true;
    }
  }
  /** animals and triangles drawn at each level at the last frame */
  stats(): { drawn: number[]; triangles: number; draws: number } {
    let triangles = 0;
    let draws = 0;
    for (const s of this.slots) {
      triangles += s.count * s.triangles;
      if (s.count) draws++;
    }
    return { drawn: this.slots.map((s) => s.count), triangles, draws };
  }
  finest(): number {
    return this.slots[0]?.triangles ?? 0;
  }
}
