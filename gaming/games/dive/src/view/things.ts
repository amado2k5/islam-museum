// The things that stand in the ocean: one drawn form for every museum record the compiler placed.
//
// The whole ocean is known from the index (data/types.ts WorldIndex): where each record stands, how prominent it
// is, and which of the kit's forms (view/kit.ts) stands for it. Water hides everything beyond a hundred metres or
// so, so only the records near the diver are drawn: each form is one instanced mesh, and its instances are
// rewritten when the diver has moved far enough for the set to change. Nothing here reads a record's text.
import * as THREE from "three/webgpu";
import { attribute, cameraPosition, float, mix, mx_noise_float, normalWorld, positionGeometry, positionWorld, sin, smoothstep, transformNormalToView, varyingProperty, vec3 } from "three/tsl";
import { bumped } from "./floor";
import type { WorldIndex } from "../data/types";
import { form, formHeight } from "./kit";
import type { Medium } from "./optics";
import type { F, V3 } from "./tsl";

/** How much larger a record stands for each step of prominence: specimen, landmark, major landmark. */
export const TIER_SCALE: readonly number[] = [1.5, 2.4, 3.3, 4];

const hash = (n: number): number => {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
};

/**
 * The surface every form shares. A form carries its own colours and, in `look`, how metallic, how rough and how
 * bright each part is; the sea then does to all of them what it does to anything left in it: silt settles on what
 * faces up, growth takes the shallows, and the base stands in its own shade.
 */
export function thingMaterial(m: Medium, instanced = true, tinted = false, masonry = false): THREE.MeshStandardNodeMaterial {
  const mat = new THREE.MeshStandardNodeMaterial();
  const look = attribute("look", "vec3") as unknown as V3;
  // a tinted thing (a spine in the Stacks) takes its colour from its instance, which the renderer multiplies in
  const paint = (tinted ? varyingProperty("vec3", "vInstanceColor") : attribute("color", "vec3")) as unknown as V3;
  const seed: F = instanced ? (attribute("aux", "vec2") as unknown as { x: F }).x : positionWorld.x.add(positionWorld.z).mul(0.013).fract();
  const depth: F = positionWorld.y.negate().max(0);
  const facingUp: F = smoothstep(0.25, 0.95, normalWorld.y);
  const patch: F = mx_noise_float(positionWorld.mul(2.3)).mul(0.5).add(0.5);
  const lit: F = look.z;
  // silt lies on every ledge; in the light of the shallows it is green and brown with growth
  const settled: F = facingUp.mul(patch.mul(0.55).add(0.3)).mul(float(1).sub(lit.clamp(0, 1)));
  const growth: V3 = mix(vec3(0.2, 0.27, 0.13), vec3(0.42, 0.4, 0.34), smoothstep(30, 110, depth));
  const shade: F = mix(0.5, 1, smoothstep(0, 0.55, positionGeometry.y));
  // Nothing in the sea is one flat colour. Stone is stained in broad patches and pitted in fine ones; a wall
  // built in courses shows them; metal and glaze keep their own evenness, and what is lit is left alone.
  const stony: F = float(1).sub(look.x.mul(2.2).clamp(0, 1)).mul(float(1).sub(lit.mul(4).clamp(0, 1))).mul(smoothstep(0.35, 0.6, look.y));
  const stain: F = mx_noise_float(positionWorld.mul(0.55)).mul(0.5).add(0.5);
  const pit: F = mx_noise_float(positionWorld.mul(5.3));
  let weathered: V3 = paint.mul(mix(float(1), stain.mul(0.36).add(0.8).add(pit.mul(0.07)), stony));
  let relief: F = pit.mul(0.011).add(mx_noise_float(positionWorld.mul(17)).mul(0.004));
  if (masonry) {
    // courses half a metre high on what stands upright, each a shade of its own
    const upright: F = float(1).sub(smoothstep(0.3, 0.7, normalWorld.y.abs())).mul(stony);
    const row: F = positionWorld.y.mul(2);
    const joint: F = smoothstep(0.42, 0.5, row.fract().sub(0.5).abs());
    const tone: F = row.floor().mul(12.9898).sin().mul(43758.5453).fract().mul(0.12).sub(0.06);
    weathered = weathered.mul(float(1).add(tone.mul(upright))).mul(float(1).sub(joint.mul(upright).mul(0.3)));
    relief = relief.sub(joint.mul(upright).mul(0.02));
  }
  const close: F = smoothstep(60, 8, positionWorld.sub(cameraPosition).length());
  mat.colorNode = tinted ? vec3(1, 1, 1) : mix(weathered, growth, settled.mul(0.62)).mul(shade);
  mat.metalnessNode = look.x.mul(float(1).sub(settled));
  mat.roughnessNode = mix(look.y, float(0.94), settled);
  mat.normalNode = transformNormalToView(bumped(normalWorld, positionWorld, relief.mul(stony).mul(close)));
  const pulse: F = sin(m.time.mul(0.9).add(seed.mul(50))).mul(0.12).add(0.88);
  mat.emissiveNode = paint.mul(lit).mul(pulse).mul(m.glow);
  return mat;
}

export interface Placed {
  /** number of the record in the index */
  i: number;
  x: number;
  y: number;
  z: number;
  /** the height its form stands to, in metres */
  h: number;
}

export class Things {
  readonly group = new THREE.Group();
  /** numbers of the records drawn now, nearest first */
  near: number[] = [];
  readonly count: number;
  private readonly meshes: THREE.InstancedMesh[] = [];
  private readonly aux: THREE.InstancedBufferAttribute[] = [];
  private readonly members: number[][] = [];
  private readonly yaw: Float32Array;
  private readonly scale: Float32Array;
  private readonly height: Float32Array;
  private readonly hidden: Uint8Array;
  private readonly material: THREE.MeshStandardNodeMaterial;
  private cx = Infinity;
  private cy = Infinity;
  private cz = Infinity;
  private readonly m4 = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();

  /**
   * @param reach metres round the diver within which records are drawn
   * @param skip numbers of records that something else draws (the signature landmarks stand for theirs)
   */
  constructor(private readonly index: WorldIndex, m: Medium, private reach: number, skip: ReadonlySet<number> = new Set()) {
    const n = (this.count = index.ids.length);
    this.yaw = new Float32Array(n);
    this.scale = new Float32Array(n);
    this.height = new Float32Array(n);
    this.hidden = new Uint8Array(n);
    this.material = thingMaterial(m);
    const perForm = index.forms.map(() => 0);
    for (let i = 0; i < n; i++) {
      const f = index.form[i]!;
      const tier = index.meta[i]! & 3;
      const name = index.forms[f]!;
      // a little of every size, so that a field of lanterns is not a parade
      const vary = 0.9 + hash(i * 7 + 3) * 0.24;
      this.scale[i] = TIER_SCALE[tier]! * vary;
      this.yaw[i] = hash(i * 13 + 1) * Math.PI * 2;
      this.height[i] = formHeight(name) * this.scale[i]!;
      if (skip.has(i)) this.hidden[i] = 1;
      else perForm[f] = perForm[f]! + 1;
    }
    index.forms.forEach((name, f) => {
      const capacity = Math.max(1, perForm[f]!);
      const geometry = form(name).clone();
      // (not marked DynamicDrawUsage: the renderer sends such a buffer again on every render, and these change
      // only when the diver has moved nine metres; `update` marks them then)
      const aux = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 2), 2);
      geometry.setAttribute("aux", aux);
      const mesh = new THREE.InstancedMesh(geometry, this.material, capacity);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = `form:${name}`;
      this.meshes.push(mesh);
      this.aux.push(aux);
      this.members.push([]);
      this.group.add(mesh);
    });
  }

  setReach(reach: number): void {
    this.reach = reach;
    this.cx = Infinity;
  }

  /** Redraw the set of near records when the diver has moved far enough to change it. True when it did. */
  update(x: number, y: number, z: number): boolean {
    const moved = Math.hypot(x - this.cx, y - this.cy, z - this.cz);
    if (moved < 9) return false;
    this.cx = x;
    this.cy = y;
    this.cz = z;
    const { pos, form: formOf } = this.index;
    const r = this.reach + 9;
    const r2 = r * r;
    const found: { i: number; d: number }[] = [];
    for (let i = 0; i < this.count; i++) {
      if (this.hidden[i]) continue;
      const dx = pos[i * 3]! - x;
      const dy = pos[i * 3 + 1]! - y;
      const dz = pos[i * 3 + 2]! - z;
      const d = dx * dx + dy * dy + dz * dz;
      if (d < r2) found.push({ i, d });
    }
    found.sort((a, b) => a.d - b.d);
    this.near = found.map((f) => f.i);
    for (const list of this.members) list.length = 0;
    for (const i of this.near) this.members[formOf[i]!]!.push(i);
    this.members.forEach((list, f) => {
      const mesh = this.meshes[f]!;
      const aux = this.aux[f]!;
      list.forEach((i, k) => {
        const sc = this.scale[i]!;
        // nothing that has lain on the sea bed for long stands quite true
        this.e.set((hash(i * 5 + 2) - 0.5) * 0.07, this.yaw[i]!, (hash(i * 3 + 9) - 0.5) * 0.07, "YXZ");
        this.q.setFromEuler(this.e);
        this.v.set(pos[i * 3]!, pos[i * 3 + 1]! - 0.05 * sc, pos[i * 3 + 2]!);
        this.s.set(sc, sc, sc);
        mesh.setMatrixAt(k, this.m4.compose(this.v, this.q, this.s));
        aux.setXY(k, hash(i * 17 + 5), 0);
      });
      mesh.count = list.length;
      if (list.length) {
        for (const a of [mesh.instanceMatrix, aux]) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, list.length * a.itemSize);
          a.needsUpdate = true;
        }
      }
    });
    return true;
  }

  /** Where a record stands and how tall, whether or not it is drawn now. */
  place(i: number): Placed {
    const { pos } = this.index;
    return { i, x: pos[i * 3]!, y: pos[i * 3 + 1]!, z: pos[i * 3 + 2]!, h: this.height[i]! };
  }

  /**
   * The nearest drawn record a ray meets, or −1: each record is tested as a ball round its form, which is as fine
   * as a pointer in moving water needs.
   */
  pick(origin: THREE.Vector3, dir: THREE.Vector3, far: number): number {
    const { pos } = this.index;
    let best = -1;
    let bestT = far;
    for (const i of this.near) {
      const h = this.height[i]!;
      const rad = Math.max(0.55 * this.scale[i]!, h * 0.5);
      const ox = pos[i * 3]! - origin.x;
      const oy = pos[i * 3 + 1]! + h * 0.5 - origin.y;
      const oz = pos[i * 3 + 2]! - origin.z;
      const t = ox * dir.x + oy * dir.y + oz * dir.z;
      if (t < 0 || t - rad > bestT) continue;
      const off2 = ox * ox + oy * oy + oz * oz - t * t;
      if (off2 > rad * rad) continue;
      const hit = t - Math.sqrt(rad * rad - off2);
      if (hit < bestT) {
        bestT = Math.max(hit, 0);
        best = i;
      }
    }
    return best;
  }

  dispose(): void {
    for (const mesh of this.meshes) mesh.geometry.dispose();
    this.material.dispose();
  }
}
