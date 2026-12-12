// The sea surface and the sky, as the diver sees them from either side.
//
// The surface is one mesh that follows the camera: rings of vertices, close together under the camera and wider
// with distance, out to the horizon. Each vertex is moved by the waves; the shading of each pixel is worked out from
// the waves themselves, not from the mesh, so the far sea is as exact as the near.
//
// From above, a pixel of sea is three things added: the sky mirrored in it (more at a glancing angle, by Fresnel's
// law), the sun's glitter on the facets that happen to face it, and the blue of the water body seen through it.
// From below, it is a window. Light from the whole sky is squeezed by refraction into a cone 97° wide (Snell's
// window); outside that cone the surface is a perfect mirror of the water under it. Nothing here is painted: the
// bright disc with its dancing edge is what the refraction of the sky through the moving waves gives.
import * as THREE from "three/webgpu";
import { dot, float, frontFacing, max, mix, normalize, positionGeometry, positionWorld, pow, reflect, refract, select, smoothstep, uniform, varying, vec2, vec3 } from "three/tsl";
import { CAPILLARY, IOR, type Medium, crossingLevel, fresnel, openWater, skyRadiance, startsUnder, throughAir, throughWater } from "./optics";
import { surfacePoint, waveOffset } from "./sea";
import type { F, V3 } from "./tsl";
import type { SeaState } from "./waves";

export interface SurfaceDetail {
  /** rings from the camera to the horizon, and vertices round each ring */
  rings: number;
  spokes: number;
  /** octaves of cloud mirrored in the water */
  cloud: number;
}

const HORIZON = 7200;
const FIRST = 2.2;

export class SeaSurface {
  readonly mesh: THREE.Mesh;
  private readonly origin = uniform(new THREE.Vector2());
  private readonly material: THREE.MeshBasicNodeMaterial;
  constructor(sea: SeaState, m: Medium, ripples: [THREE.Texture, THREE.Texture], detail: SurfaceDetail) {
    const { rings, spokes } = detail;
    // ring i lies at FIRST·(e^(g·i) − 1): 12 cm between the first rings, hundreds of metres between the last
    const g = Math.log(HORIZON / FIRST + 1) / rings;
    const positions = new Float32Array((rings * spokes + 1) * 3);
    for (let i = 1; i <= rings; i++) {
      const r = FIRST * (Math.exp(g * i) - 1);
      for (let j = 0; j < spokes; j++) {
        const a = (j / spokes) * Math.PI * 2;
        const o = (1 + (i - 1) * spokes + j) * 3;
        positions[o] = Math.cos(a) * r;
        positions[o + 2] = Math.sin(a) * r;
      }
    }
    const index: number[] = [];
    // seen from above, each triangle is wound anticlockwise: its front faces the sky
    for (let j = 0; j < spokes; j++) index.push(0, 1 + ((j + 1) % spokes), 1 + j);
    for (let i = 1; i < rings; i++)
      for (let j = 0; j < spokes; j++) {
        const a = 1 + (i - 1) * spokes + j;
        const b = 1 + (i - 1) * spokes + ((j + 1) % spokes);
        const c = a + spokes;
        const d = b + spokes;
        index.push(a, b, d, a, d, c);
      }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setIndex(index);
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), HORIZON * 1.1);

    const flat = vec2(positionGeometry.x, positionGeometry.z);
    const rest = flat.add(this.origin);
    // a wave the mesh is too coarse to carry is left out of the mesh (the shading still has it)
    const spacing = flat.length().add(FIRST).mul(Math.max(g, (Math.PI * 2) / spokes));
    const moved = waveOffset(sea, rest, m.time, (length) => float(length).div(spacing).sub(2.5).div(3).clamp(0, 1));

    const material = new THREE.MeshBasicNodeMaterial();
    material.positionNode = vec3(positionGeometry.x.add(moved.x), moved.y, positionGeometry.z.add(moved.z));
    material.side = THREE.DoubleSide;
    material.fog = false;
    const at = varying(rest);
    const height = varying(moved.y);

    const to = positionWorld.sub(m.eye);
    const dist = to.length();
    const ray = to.div(max(dist, 1e-4));
    const foot = dist.mul(m.pixelAngle).div(max(ray.y.abs(), 0.05));
    const point = surfacePoint(sea, ripples, at, m.time, foot);
    const n = point.normal;

    // ---- from above
    const view = ray.negate();
    const facing = max(dot(n, view), 0.02);
    const mirror = fresnel(facing);
    const bounced = reflect(ray, n);
    // a facet tipped away from the eye mirrors the sea beyond it, not the sky: its line of sight is laid along the horizon
    const skyDir = normalize(vec3(bounced.x, max(bounced.y, 0.015), bounced.z));
    // glitter: the facets that mirror the sun into the eye, spread by the ripples too small to see from here
    const rough = point.lost.mul(2).add(0.0002).clamp(0.0002, 0.25);
    const half = normalize(view.add(m.sunDir));
    const nh = max(dot(n, half), 0);
    const lobe = nh.mul(nh).mul(rough.sub(1)).add(1);
    const facets = rough.div(lobe.mul(lobe).mul(Math.PI));
    const glitter = m.sunColor.mul(facets).mul(fresnel(max(dot(view, half), 0))).div(facing.mul(4)).min(vec3(60, 60, 60));
    // the water body: the light scattered back up along the refracted line of sight
    const into = refract(ray, n, 1 / IOR);
    const body = openWater(m, float(0), normalize(vec3(into.x, into.y.min(-0.05), into.z)));
    // sunlight coming through the back of a crest toward the eye
    const through = pow(max(dot(ray, vec3(m.sunDir.x, 0, m.sunDir.z).normalize()), 0), 3).mul(smoothstep(-0.1, 0.55, height)).mul(float(1).sub(mirror));
    const glow = m.sunColor.mul(vec3(0.004, 0.035, 0.03)).mul(through);
    const foam = smoothstep(0.52, 0.3, point.squeeze).mul(0.85);
    const white = m.sunColor.mul(0.2).add(m.skyHorizon.mul(0.5));
    let top: V3 = mix(body.add(glow), skyRadiance(m, skyDir, false, detail.cloud), mirror).add(glitter);
    top = mix(top, white, foam);
    top = throughAir(m, top, dist);

    // ---- from below
    const down = n.negate();
    const out = refract(ray, down, IOR);
    const trapped = dot(out, out).lessThan(0.25);
    const leaving = max(dot(out, n), 0);
    // The edge of the window is where a facet's tilt passes the critical angle. On one smooth facet that is a
    // knife edge; but a pixel holds many ripples too small to draw, some each side of it, so across the edge the
    // pixel is part window and part mirror. `through` is how far inside the window this facet is (0 at the
    // critical angle), and the width of the edge is the spread of the slopes the pixel has lost.
    const cosIn = max(dot(ray, n), 0);
    const inside = float(1).sub(float(IOR * IOR).mul(float(1).sub(cosIn.mul(cosIn))));
    // (and the ripples no texture carries are lost to every pixel: review of 8 December 2026, D11, "large bright
    // blots like a texture": the patches of window and of mirror met along knife edges)
    const spread = point.lost.max(0).add(CAPILLARY * CAPILLARY).sqrt();
    const edge = spread.mul(2.6).add(0.035).min(0.5);
    const open = smoothstep(edge.negate(), edge, inside);
    const mirrorBelow = mix(float(1), select(trapped, float(1), fresnel(leaving)), open);
    // (a facet just past the angle shows what the ones beside it show: the sky low on the horizon, that way)
    const skyWay = select(trapped, normalize(vec3(ray.x, 0.03, ray.z)), normalize(vec3(out.x, max(out.y, 0.002), out.z)));
    // (the same ripples smear the sky seen through them, least straight overhead and most toward the window's edge,
    // where a small tilt of the water swings the line of sight far across the sky: a cloud is a soft brightness up
    // there, not a cut-out)
    const smear = smoothstep(0.03, 0.3, spread.div(max(leaving, 0.12)));
    const sky = skyRadiance(m, skyWay, true, Math.min(detail.cloud, 2), smear);
    const back = reflect(ray, down);
    const mirrored = openWater(m, float(0), normalize(vec3(back.x, back.y.min(-0.03), back.z)));
    const under: V3 = mix(sky.mul(0.92), mirrored, select(trapped, float(1).sub(open.mul(0.5)), mirrorBelow));
    const depth0: F = max(crossingLevel(m).sub(m.eye.y), 0);
    const below = throughWater(m, under, dist, depth0, ray);

    // a pixel whose view starts in air but meets the underside (or the reverse) lies on the waterline itself
    const wet = startsUnder(m, ray);
    material.colorNode = select(frontFacing, select(wet, throughWater(m, top, dist, depth0, ray), top), select(wet, below, under));
    this.material = material;
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
  }
  /** Keep the mesh under the camera. */
  follow(camera: THREE.Camera): void {
    this.mesh.position.set(camera.position.x, 0, camera.position.z);
    this.origin.value.set(camera.position.x, camera.position.z);
  }
  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}

/** The sky above the sea and the open water below it: whatever lies behind everything else. */
export class Backdrop {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.MeshBasicNodeMaterial;
  constructor(m: Medium, cloud: number) {
    const material = new THREE.MeshBasicNodeMaterial();
    const ray = normalize(positionWorld.sub(m.eye));
    const depth0 = max(crossingLevel(m).sub(m.eye.y), 0);
    material.colorNode = select(startsUnder(m, ray), openWater(m, depth0, ray), skyRadiance(m, ray, true, cloud));
    material.side = THREE.BackSide;
    material.fog = false;
    material.depthWrite = false;
    this.material = material;
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(HORIZON * 1.12, 48, 32), material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
  }
  follow(camera: THREE.Camera): void {
    this.mesh.position.copy(camera.position);
  }
  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
