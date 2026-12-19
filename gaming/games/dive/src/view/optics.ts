// The light of the ocean, in one place.
//
// Everything that has a colour in DIVE (the sky, the surface from above and from below, the open water behind a
// reef, a stone on the floor a hundred metres down, a shaft of sun) takes it from the functions of this file, so the
// picture holds together: the blue behind a fish is the same blue the fish fades into.
//
// The model is the plain one of ocean optics, per colour channel:
//   - daylight reaching a depth d:                E(d) = E0 · exp(−Kd · d)
//   - what survives a path of length s:           exp(−c · s)
//   - light scattered into a path that starts at depth d0 and runs s metres in direction v (v.y up):
//       scatter · E(d0) · (1 − exp(−(c − Kd·v.y) · s)) / (c − Kd·v.y)
// Kd is the diffuse attenuation of daylight, c the beam attenuation, and Kd < c for every channel, so the last
// expression is always finite: looking up the water is brighter, looking down it is darker, by the same rule.
// The numbers are those of the clearest tropical water (a diver sees a reef wall forty metres off and makes out a
// large shape at a hundred), with the loss of red eased: real water takes the red out of daylight within ten
// metres, and a camera or an eye answers by rebalancing; DIVE does part of that in the water's own numbers and part
// in the eye (view/stage.ts), so that a coral at twelve metres keeps its orange and the far water is still blue.
// They are uniforms, so a test can put them to nothing and see what each one does to the picture.
//
// Written in the Three.js shading language (TSL), so the same source runs on WebGPU and on the WebGL 2 fallback.
import * as THREE from "three/webgpu";
import { Fn, abs, clamp, dot, exp, float, max, mix, mx_fractal_noise_float, normalize, pow, select, smoothstep, step, uniform, vec2, vec3 } from "three/tsl";

import type { B, F, V3 } from "./tsl";

type Rgb = readonly [number, number, number];

/** Per metre, red green blue. */
export const WATER = {
  kd: [0.055, 0.021, 0.0135] as Rgb,
  c: [0.1, 0.036, 0.028] as Rgb,
  scatter: [0.0003, 0.0016, 0.0021] as Rgb,
};
export const IOR = 1.333;
/**
 * The slope (root mean square) of the ripples too small for any of the sea's wave textures to carry: capillaries a
 * centimetre or two long. From above they only widen the glitter a little; from below they smear everything seen
 * through the surface, and widen the ragged edge of the window. Chosen, not measured: about a third of the 0.15
 * that Cox and Munk's rule gives a sea under a wind of four metres a second for all its waves together.
 */
export const CAPILLARY = 0.05;
export const AIR_HAZE = 0.00011;

const DEG = Math.PI / 180;

/** The uniforms of the medium. One instance for the whole page. */
export class Medium {
  readonly time = uniform(0);
  /** unit vector toward the sun, in air */
  readonly sunDir = uniform(new THREE.Vector3(0, 1, 0));
  /** unit vector toward the sun as the water sees it: bent at the surface */
  readonly sunWater = uniform(new THREE.Vector3(0, 1, 0));
  /** the sun's irradiance on a surface that faces it, at sea level */
  readonly sunColor = uniform(new THREE.Vector3(1, 1, 1));
  readonly skyZenith = uniform(new THREE.Vector3(0.07, 0.22, 0.62));
  readonly skyHorizon = uniform(new THREE.Vector3(0.56, 0.74, 0.93));
  /** daylight just below the surface, on a level plane */
  readonly e0 = uniform(new THREE.Vector3(1, 1, 1));
  /**
   * Where the diver's eye is. The shaders read this and never the renderer's own camera node: a pass drawn over
   * the finished picture has a camera of its own (a flat one, for its one rectangle), and the sea must be worked
   * out from the diver's.
   */
  readonly eye = uniform(new THREE.Vector3());
  /** height of the sea surface where the camera is, and its slope there (x, z) */
  readonly eta = uniform(0);
  readonly etaSlope = uniform(new THREE.Vector2(0, 0));
  readonly camForward = uniform(new THREE.Vector3(0, 0, -1));
  readonly near = uniform(0.1);
  /** radians a pixel spans */
  readonly pixelAngle = uniform(0.001);
  readonly kd = uniform(new THREE.Vector3(...WATER.kd));
  readonly c = uniform(new THREE.Vector3(...WATER.c));
  readonly scatter = uniform(new THREE.Vector3(...WATER.scatter));
  /** how strongly the shafts and the dancing light show: 0 for the comfort setting */
  readonly shimmer = uniform(1);
  /** how bright a lit thing (a lantern's flame) is drawn: the stage lowers it as the eye opens to the dark */
  readonly glow = uniform(1);
  /** how far the eye has opened (the stage's exposure): what shines by itself divides by it to look the same in the dark as in the dim */
  readonly open = uniform(1);

  /** Set the sun from its bearing (degrees from north toward east) and height, and derive what depends on it. */
  setSun(azimuthDeg: number, elevationDeg: number, colour: Rgb = [1, 0.955, 0.88], strength = 4.1): void {
    const az = azimuthDeg * DEG;
    const el = elevationDeg * DEG;
    // +X east, +Z south: north is −Z
    const d = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    this.sunDir.value.copy(d);
    // Snell: the horizontal part shrinks by the index, the ray steepens
    const h = Math.hypot(d.x, d.z) / IOR;
    const scale = Math.hypot(d.x, d.z) > 1e-6 ? h / Math.hypot(d.x, d.z) : 0;
    this.sunWater.value.set(d.x * scale, Math.sqrt(1 - h * h), d.z * scale);
    this.sunColor.value.set(colour[0] * strength, colour[1] * strength, colour[2] * strength);
    const z = this.skyZenith.value;
    const hz = this.skyHorizon.value;
    // what crosses the surface: the sun on a level plane (less what the surface throws back) and the light of the sky
    const through = 0.96 * Math.max(d.y, 0);
    this.e0.value.set(colour[0] * strength * through + (z.x * 0.6 + hz.x * 0.4) * 2.4, colour[1] * strength * through + (z.y * 0.6 + hz.y * 0.4) * 2.4, colour[2] * strength * through + (z.z * 0.6 + hz.z * 0.4) * 2.4);
  }
}

/** Daylight left at a depth, as a fraction per channel. */
export const daylight = (m: Medium, depth: F): V3 => exp(m.kd.mul(max(depth, 0)).negate());

/**
 * The sky in a direction: a clear day with a low haze, high thin cloud, and the sun.
 * `sun` adds the disc and its glare; `cloud` is how many octaves of cloud to draw (0 for none). `soft` (0 to 1) is for
 * a sky seen through something that smears it, as the sea's surface does from below: the clouds' edges widen.
 */
export function skyRadiance(m: Medium, dir: V3, sun: boolean, cloud: number, soft: F | number = 0): V3 {
  const up = max(dir.y, 0);
  const haze = pow(float(1).sub(up), 4.2);
  let sky: V3 = mix(m.skyZenith, m.skyHorizon, haze);
  const cosS = max(dot(dir, m.sunDir), 0);
  // the brightening of the sky toward the sun
  sky = sky.add(m.sunColor.mul(pow(cosS, 10).mul(0.035).add(pow(cosS, 90).mul(0.07))));
  if (cloud > 0) {
    // thin cloud on a level sheet far overhead, drifting with the wind
    const sheet = vec2(dir.x, dir.z).div(up.add(0.12)).mul(1.15).add(vec2(m.time.mul(0.0035), m.time.mul(0.0012)));
    const n = mx_fractal_noise_float(vec3(sheet.x, sheet.y, m.time.mul(0.004)), cloud, 2.1, 0.52).mul(0.5).add(0.5);
    const blur = (typeof soft === "number" ? float(soft) : soft).mul(0.16);
    const cover = smoothstep(float(0.5).sub(blur), float(0.82).add(blur), n).mul(smoothstep(0.02, 0.28, up)).mul(0.82);
    const lit = mix(m.skyHorizon.mul(1.05), m.sunColor.mul(0.3).add(m.skyHorizon.mul(0.55)), smoothstep(0.55, 0.95, n));
    sky = mix(sky, lit, cover);
  }
  if (sun) {
    const disc = smoothstep(0.99996, 0.999985, cosS).mul(260);
    const glare = pow(cosS, 2600).mul(9).add(pow(cosS, 320).mul(0.9));
    sky = sky.add(m.sunColor.mul(disc.add(glare)));
  }
  // below the horizon there is only the far sea: the colour deep water shows under this sky
  const farSea = m.skyHorizon.mul(vec3(0.16, 0.3, 0.42)).add(m.scatter.mul(m.e0).div(m.c).mul(0.6));
  return mix(farSea, sky, smoothstep(-0.012, 0.004, dir.y));
}

/** What a path through water does to a colour: it fades, and the water's own light is added. */
export function throughWater(m: Medium, colour: V3, path: F, startDepth: F, dir: V3): V3 {
  const kv = m.c.sub(m.kd.mul(dir.y));
  const fade = exp(m.c.mul(path).negate());
  // toward the sun the water glows: light scattered forward, strongest looking straight up the beams
  const glow = pow(max(dot(dir, m.sunWater), 0), 5).mul(0.9).add(1);
  const light = m.scatter.mul(m.e0).mul(daylight(m, startDepth)).mul(float(1).sub(exp(kv.mul(path).negate()))).div(kv).mul(glow);
  return colour.mul(fade).add(light);
}
/** The colour of open water with nothing in it, looking in a direction from a depth. */
export const openWater = (m: Medium, startDepth: F, dir: V3): V3 => throughWater(m, vec3(0, 0, 0), float(1e5), startDepth, dir);

/** 1 where there is water about, 0 in the test room's studio, which has taken it away. */
export const wet = (m: Medium): F => step(1e-3, m.c.y) as unknown as F;
/** the cosine of the angle the whole sky is squeezed into, seen from under water (48.6° from straight up) */
export const WINDOW = Math.sqrt(1 - 1 / (IOR * IOR));
/**
 * What a mirror under water shows in a direction, from a depth: overhead the window of sky, and outside the window
 * the surface as a mirror of the water under it; all round, the open water; below, the sand in the sun `floorBelow`
 * metres under the mirror. Each is seen through the water that lies between, so the window dims and blues with
 * depth and the sand fades into the water toward the level. This is what polished metal, a glaze and a silver
 * flank give back; in the studio, where there is no water, the whole of the sky is overhead.
 */
export function seaAround(m: Medium, dir: V3, depth: F, floorBelow = 1.2, soft: F = float(0)): V3 {
  const up = dir.y as unknown as F;
  const water = wet(m);
  // (`soft` is how far a rough mirror smears what it shows, as a share of a right angle: every edge is that wide)
  const edge = soft.add(0.05);
  const window = mix(float(1), smoothstep(float(WINDOW).sub(edge), float(WINDOW).add(edge), up), water);
  const sky = mix(m.skyZenith, m.skyHorizon, 0.4).mul(0.96);
  const under = openWater(m, float(0), vec3(dir.x, abs(up).negate(), dir.z));
  // In the studio a long lamp hangs behind the eye and over it, as a photographer hangs one to show a gloss: a
  // glaze mirrors it as a hard-edged bar, brass as a soft one, and plaster not at all.
  const lampBox = smoothstep(float(0.24).sub(edge), float(0.24).add(edge), up)
    .mul(float(1).sub(smoothstep(float(0.5).sub(edge), float(0.5).add(edge), up)))
    .mul(smoothstep(float(0.1).sub(edge), float(0.1).add(edge), dir.z))
    .mul(float(1).sub(water));
  // (a rough mirror cannot show the thin dark line of the level, where the eye looks through the most water)
  const least = soft.add(0.03);
  const above = throughWater(m, mix(under, sky, window).add(vec3(1.6, 1.6, 1.6).mul(lampBox)), depth.div(max(up, least)), depth, dir);
  const sand = m.e0.mul(daylight(m, depth.add(floorBelow))).mul(vec3(0.3, 0.27, 0.2)).div(Math.PI);
  const below = throughWater(m, sand, float(floorBelow).div(max(up.negate(), least)), depth, dir);
  const level = soft.add(0.02);
  return mix(below, above, smoothstep(level.negate(), level, up)) as unknown as V3;
}

/** What a path through air does: a little haze toward the horizon. */
export const throughAir = (m: Medium, colour: V3, path: F): V3 => mix(m.skyHorizon.mul(0.96), colour, exp(path.mul(-AIR_HAZE)));

/**
 * Whether the view through this pixel starts under water. The camera can sit half in the sea: the surface near it
 * is taken as a tilted plane (its height and slope where the camera is), and the point where this pixel's ray
 * leaves the near plane is tested against that plane. So the upper half of a picture can be air and the lower water.
 */
export function startsUnder(m: Medium, dir: V3): B {
  const t = m.near.div(max(dot(dir, m.camForward), 0.05));
  const q = m.eye.add(dir.mul(t));
  const level = m.eta.add(dot(m.etaSlope, vec2(q.x, q.z).sub(vec2(m.eye.x, m.eye.z))));
  return q.y.lessThan(level);
}
/** The sea level a far ray crosses: the height at the camera while it is near the surface, the mean level beyond. */
export const crossingLevel = (m: Medium): F => m.eta.mul(exp(abs(m.eye.y.sub(m.eta)).mul(-0.6)));

/**
 * The whole journey of light from a point of the world to the eye: through water, through air, or through both.
 * Used as the scene's fog for every material, and by the sky.
 */
export const mediumFog = (m: Medium) =>
  Fn(([colour, world]: [V3, V3]) => {
    const to = world.sub(m.eye);
    const dist = to.length();
    const dir = to.div(max(dist, 1e-4));
    const under = startsUnder(m, dir);
    const level = crossingLevel(m);
    const below = world.y.lessThan(level);
    // how far along the ray the surface is crossed, where it is
    const cross = clamp(level.sub(m.eye.y).div(select(abs(dir.y).lessThan(1e-4), float(1e-4), dir.y)), 0, dist);
    const wet = select(under, select(below, dist, cross), select(below, dist.sub(cross), float(0)));
    const depth0 = select(under, max(level.sub(m.eye.y), 0), float(0));
    const col = throughWater(m, colour, wet, depth0, dir);
    return throughAir(m, col, dist.sub(wet));
  });

/** Schlick's approximation of the mirror share at a smooth water surface. */
export const fresnel = (cos: F): F => pow(float(1).sub(clamp(cos, 0, 1)), 5).mul(0.98).add(0.02);

