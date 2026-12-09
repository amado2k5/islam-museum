// What hangs in sea water: the dust of the reef and the flakes of "marine snow".
//
// Clear tropical water is not empty. Specks of sand, plankton and flakes of organic matter hang in it, sink very
// slowly, and swing to and fro with the surge. A diver seldom looks at them and always sees them: they are what
// gives the water depth, what flashes in a shaft of sun, and what a lamp lights up between the diver and the reef.
//
// They live in a cube of water that goes with the diver and wraps round at its faces, so there are always specks
// near and none are ever made or let go: every speck's place follows from its number, the time and where the
// diver is. Each is lit as a small pale thing would be at its own depth: by the sun as the waves focus it there
// (the same light as on the floor and in the shafts), by the sky, and by the diver's lamp when it is on.
import * as THREE from "three/webgpu";
import { dot, exp, float, fract, hash, instanceIndex, length, max, min, mix, normalize, pow, sin, smoothstep, step, uniform, uv, varying, vec2, vec3, vec4 } from "three/tsl";
import type { Medium } from "./optics";
import { daylight } from "./optics";
import { causticLight } from "./sea";
import type { F, V3 } from "./tsl";

/** metres: the side of the cube of water that goes with the diver */
const SIDE = 10;

export class Motes {
  readonly mesh: THREE.InstancedMesh;
  /** how strongly the diver's lamp lights them (the stage sets it with the lamp) */
  readonly lamp = uniform(0);
  readonly lampColour = uniform(new THREE.Vector3(1, 0.95, 0.88));
  /** 0 hides them (the comfort setting, or a photograph taken without them) */
  readonly shown = uniform(1);

  constructor(m: Medium, caustic: THREE.Texture, causticSize: number, readonly count: number) {
    const material = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    // (the water between is counted here, on the speck's own light: the scene's haze would add the sea's colour to
    // a thing that is itself only added light)
    material.fog = false;
    const n = instanceIndex as unknown as { add(v: number): F };
    const rnd = (k: number): F => hash(n.add(k * 7919)) as unknown as F;
    const seed = vec3(rnd(0), rnd(1), rnd(2));
    const kind = rnd(3);
    const t = m.time;
    // where the water has carried it: a slow fall, a slow set along the reef, the swing of the surge, its own wander
    const out = normalize(vec2(m.eye.x, m.eye.z).add(vec2(0.001, 0.001)));
    const surge = sin(t.mul((2 * Math.PI) / 7.1).add(seed.y.mul(0.6))).mul(0.14);
    const own = vec3(sin(t.mul(0.31).add(seed.x.mul(40))), sin(t.mul(0.23).add(seed.y.mul(40))), sin(t.mul(0.27).add(seed.z.mul(40)))).mul(0.035);
    const carried = vec3(out.x.mul(surge).add(t.mul(0.018)), t.mul(-0.011).mul(kind.mul(1.6).add(0.4)), out.y.mul(surge).add(t.mul(0.007))).add(own);
    const cell = fract(seed.add(carried.sub(m.eye).div(SIDE)).add(0.5)).sub(0.5);
    const centre: V3 = m.eye.add(cell.mul(SIDE));
    const to = centre.sub(m.eye);
    const far = length(to);
    const dir = to.div(max(far, 1e-3));
    // most are dust a millimetre or two across; one in eight is a flake several times that
    const flake = step(0.875, kind);
    const size: F = mix(float(0.0012), float(0.003), rnd(4)).add(flake.mul(rnd(5).mul(0.006).add(0.002)));
    // a speck smaller than a pixel is drawn a pixel wide and that much fainter; one near the glass is out of focus
    const least = far.mul(m.pixelAngle).mul(1.3);
    const blur = max(float(0.55).sub(far), 0).mul(0.02);
    const drawn = max(size, least).add(blur);
    const share = pow(size.div(drawn), 2);
    material.positionNode = centre;
    material.scaleNode = drawn.mul(2);
    // the light on it, at its own depth
    const depth = max(centre.y.negate(), 0);
    const sun = m.sunColor.mul(0.96).mul(exp(m.kd.mul(depth.div(m.sunWater.y)).negate())).mul(causticLight(m, caustic, causticSize, centre, depth, 0.12));
    const sky = mix(m.skyZenith, m.skyHorizon, 0.4).mul(2.2).mul(daylight(m, depth));
    // a small thing in water throws most of the light on, a little back: bright seen toward the sun
    const toward = max(dot(dir, m.sunWater), 0);
    const phase = pow(toward, 6).mul(4.5).add(0.4);
    const beam = smoothstep(0.72, 0.93, dot(dir, m.camForward));
    const lamp = this.lampColour.mul(this.lamp).mul(beam).div(far.mul(far).add(1.4)).mul(0.5);
    const radiance = sun.mul(phase).add(sky.mul(0.5)).add(lamp).mul(0.34 / Math.PI).mul(exp(m.c.mul(far).negate()));
    // it fades out toward the faces of the cube (where it wraps), against the glass, and above the sea
    const keep = smoothstep(SIDE * 0.5, SIDE * 0.34, far).mul(smoothstep(0.1, 0.22, far)).mul(step(centre.y, -0.12));
    const light = varying(vec4(radiance, share.mul(keep).mul(this.shown)));
    const d = length(uv().sub(0.5)).mul(2);
    const disc = pow(max(float(1).sub(d), 0), 1.6);
    // (added light: the picture gains the speck's light times this share, once)
    material.colorNode = light.xyz;
    material.opacityNode = min(light.w.mul(disc), 0.8);
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), material, count);
    this.mesh.name = "motes";
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
