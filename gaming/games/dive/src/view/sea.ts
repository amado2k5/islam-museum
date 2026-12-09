// The sea in the shading language: where the water is, which way it faces, and the light it focuses.
//
// Three things are built from the one list of waves (view/waves.ts):
//   - the displacement of the surface mesh and the exact normal of the surface under every pixel;
//   - two repeating textures of ripple slopes, redrawn each frame, that make the glitter;
//   - a repeating texture of the light the waves focus on the water below them (the caustics), drawn by sending a
//     fine sheet of light through the surface and letting it land: where the sheet bunches up the floor is bright,
//     where it stretches the floor is dim, and where it folds over itself the folds add. That is the geometry of
//     real caustics, and the total light is conserved: the texture's mean is one.
import * as THREE from "three/webgpu";
import { cos, cross, dFdx, dFdy, float, log2, max, mix, mx_noise_float, normalize, positionGeometry, sin, smoothstep, texture, uv, varying, vec2, vec3, vec4 } from "three/tsl";
import type { Medium } from "./optics";
import type { F, V2, V3 } from "./tsl";
import { CASCADE_TILE, TILE, type Ripple, type SeaState } from "./waves";

const TAU = Math.PI * 2;

/** The trochoidal displacement of the water that rests at `rest`. `keep` fades a wave out by its length. */
export function waveOffset(sea: SeaState, rest: V2, time: F, keep?: (length: number) => F | null): V3 {
  let ox: F = float(0);
  let oy: F = float(0);
  let oz: F = float(0);
  for (const w of sea.waves) {
    const th = rest.x.mul(w.k * w.dx).add(rest.y.mul(w.k * w.dz)).sub(time.mul(w.omega)).add(w.phase);
    const fade = keep?.(w.length) ?? null;
    const s = fade ? sin(th).mul(fade) : sin(th);
    const c = fade ? cos(th).mul(fade) : cos(th);
    ox = ox.sub(s.mul(w.q * w.amp * w.dx));
    oz = oz.sub(s.mul(w.q * w.amp * w.dz));
    oy = oy.add(c.mul(w.amp));
  }
  return vec3(ox, oy, oz);
}

export interface SurfacePoint {
  /** unit normal, pointing up out of the water */
  normal: V3;
  /** how much the surface is squeezed sideways here: below about 0.5 a crest is breaking */
  squeeze: F;
  /** slope variance of the waves too small to see from here: it widens the glitter */
  lost: F;
}

/**
 * The surface under a pixel: the exact normal of the trochoidal waves at the water's rest position, with the
 * ripples of both cascades laid over it. `foot` is how many metres of sea the pixel covers: a wave shorter than a
 * few pixels is faded out of the normal and counted in `lost`, which keeps the far sea from sparkling falsely.
 */
export function surfacePoint(sea: SeaState, ripples: [THREE.Texture, THREE.Texture], rest: V2, time: F, foot: F): SurfacePoint {
  let sxx: F = float(0);
  let szz: F = float(0);
  let sxz: F = float(0);
  let hx: F = float(0);
  let hz: F = float(0);
  let lost: F = float(0);
  for (const w of sea.waves) {
    const th = rest.x.mul(w.k * w.dx).add(rest.y.mul(w.k * w.dz)).sub(time.mul(w.omega)).add(w.phase);
    // long waves are always seen; the shorter ones fade as the pixel grows past a third of their length
    const fade: F | null = w.length > 60 ? null : float(w.length).div(foot).sub(1.5).div(3.5).clamp(0, 1);
    const s = fade ? sin(th).mul(fade) : sin(th);
    const c = fade ? cos(th).mul(fade) : cos(th);
    const ak = w.amp * w.k;
    sxx = sxx.add(c.mul(w.q * ak * w.dx * w.dx));
    szz = szz.add(c.mul(w.q * ak * w.dz * w.dz));
    sxz = sxz.add(c.mul(w.q * ak * w.dx * w.dz));
    hx = hx.add(s.mul(ak * w.dx));
    hz = hz.add(s.mul(ak * w.dz));
    if (fade) lost = lost.add(float(1).sub(fade.mul(fade)).mul(0.5 * ak * ak));
  }
  // tangents of the displaced surface along x and along z; their cross product faces up
  const tx = vec3(float(1).sub(sxx), hx.negate(), sxz.negate());
  const tz = vec3(sxz.negate(), hz.negate(), float(1).sub(szz));
  let n: V3 = cross(tz, tx);
  // ripples: slopes read from the two cascades, each twice at unlike scales so that no repeat shows
  const a1 = texture(ripples[0], rest.div(CASCADE_TILE[0])).xy;
  const a2 = texture(ripples[0], vec2(rest.x.mul(0.62).sub(rest.y.mul(0.48)), rest.x.mul(0.48).add(rest.y.mul(0.62))).div(CASCADE_TILE[0] * 1.9)).xy;
  // the finest ripples are read a little sharper than the pixel strictly allows: what aliases is the sparkle of the
  // real sea, where facets smaller than the eye can resolve flash and go out
  const b1 = texture(ripples[1], rest.div(CASCADE_TILE[1])).bias(float(-1.1)).xy;
  const b2 = texture(ripples[1], vec2(rest.x.mul(0.5).add(rest.y.mul(0.6)), rest.y.mul(0.5).sub(rest.x.mul(0.6))).div(CASCADE_TILE[1] * 2.3)).bias(float(-1.1)).xy;
  const slope = a1.add(a2.mul(0.8)).add(b1.mul(0.9)).add(b2.mul(0.7));
  n = normalize(n.add(vec3(slope.x.negate(), 0, slope.y.negate())));
  // what the mipmaps of the cascades smoothed away comes back as roughness
  const lostA = log2(max(foot.div(CASCADE_TILE[0] / 256), 1)).div(6).clamp(0, 1).mul(sea.cascadeMss[0] * 1.64);
  const lostB = log2(max(foot.div(CASCADE_TILE[1] / 256), 1)).div(6).clamp(0, 1).mul(sea.cascadeMss[1] * 1.3);
  const squeeze = float(1).sub(sxx).mul(float(1).sub(szz)).sub(sxz.mul(sxz));
  return { normal: n, squeeze, lost: lost.add(lostA).add(lostB) };
}

/** One cascade of ripples: a square texture of slopes (red: ∂h/∂x, green: ∂h/∂z, blue: height), redrawn each frame. */
export class RippleCascade {
  readonly target: THREE.RenderTarget;
  private readonly quad: THREE.QuadMesh;
  private readonly material = new THREE.NodeMaterial();
  constructor(ripples: readonly Ripple[], tile: number, size: number, time: F) {
    this.target = new THREE.RenderTarget(size, size, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, colorSpace: THREE.NoColorSpace, anisotropy: 8 });
    const at = uv();
    let sx: F = float(0);
    let sz: F = float(0);
    let h: F = float(0);
    for (const r of ripples) {
      const th = at.x.mul(TAU * r.m).add(at.y.mul(TAU * r.n)).sub(time.mul(r.omega)).add(r.phase);
      const s = sin(th);
      sx = sx.sub(s.mul((r.amp * TAU * r.m) / tile));
      sz = sz.sub(s.mul((r.amp * TAU * r.n) / tile));
      h = h.add(cos(th).mul(r.amp));
    }
    this.material.fragmentNode = vec4(sx, sz, h, 1);
    this.material.depthTest = false;
    this.material.depthWrite = false;
    this.quad = new THREE.QuadMesh(this.material);
  }
  get texture(): THREE.Texture {
    return this.target.texture;
  }
  render(renderer: THREE.WebGPURenderer): void {
    renderer.setRenderTarget(this.target);
    this.quad.render(renderer);
  }
  dispose(): void {
    this.target.dispose();
    this.material.dispose();
  }
}

/** How far a ray that enters the sea vertically is turned, per unit of surface slope: 1 − 1/n. */
const BEND = 0.25;

/**
 * The light the waves focus, on one tile of sea. A sheet of light is sent down through the surface; each point of
 * it is moved sideways by the slope of the water above it times the depth, and the sheet is drawn where it lands.
 */
export class Caustics {
  readonly target: THREE.RenderTarget;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.OrthographicCamera;
  private readonly material: THREE.NodeMaterial;
  /** `focus` is the depth, in metres, that the pattern is drawn for. */
  constructor(sea: SeaState, rippleA: THREE.Texture, readonly size: number, grid: number, time: F, focus: F) {
    this.target = new THREE.RenderTarget(size, size, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, colorSpace: THREE.NoColorSpace, anisotropy: 4 });
    // The sheet reaches a little past the tile on every side: what leaves one edge is what enters the opposite one.
    const margin = 3;
    const span = TILE + margin * 2;
    const geometry = new THREE.PlaneGeometry(span, span, grid, grid);
    geometry.translate(TILE / 2, TILE / 2, 0);
    this.camera = new THREE.OrthographicCamera(0, TILE, TILE, 0, -1, 1);
    const at = vec2(positionGeometry.x, positionGeometry.y);
    let sx: F = float(0);
    let sz: F = float(0);
    for (const w of sea.waves) {
      if (!w.tiled) continue;
      const th = at.x.mul(w.k * w.dx).add(at.y.mul(w.k * w.dz)).sub(time.mul(w.omega)).add(w.phase);
      const s = sin(th).mul(-w.amp * w.k);
      sx = sx.add(s.mul(w.dx));
      sz = sz.add(s.mul(w.dz));
    }
    const ripple = texture(rippleA, at.div(CASCADE_TILE[0])).level(float(0)).xy;
    const slope = vec2(sx, sz).add(ripple);
    const landed = at.add(slope.mul(focus.mul(BEND)));
    const material = new THREE.NodeMaterial();
    material.positionNode = vec3(landed.x, landed.y, 0);
    // how much of the sheet lands on this pixel: the area of sheet the pixel holds, over the area of the pixel
    const from = varying(at);
    const dx = dFdx(from);
    const dy = dFdy(from);
    const texel = TILE / size;
    const density = dx.x.mul(dy.y).sub(dx.y.mul(dy.x)).abs().div(texel * texel);
    material.fragmentNode = vec4(density, density, density, 1);
    material.blending = THREE.AdditiveBlending;
    material.transparent = true;
    material.depthTest = false;
    material.depthWrite = false;
    material.side = THREE.DoubleSide;
    this.material = material;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
  }
  get texture(): THREE.Texture {
    return this.target.texture;
  }
  render(renderer: THREE.WebGPURenderer): void {
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(this.scene, this.camera);
  }
  dispose(): void {
    this.target.dispose();
    this.material.dispose();
  }
}

/**
 * The numbers of the waves' light (review of 8 December 2026, D10 and D11: "too strong and too broad", "stretches
 * into stripes on steep faces", "some light shafts are banded").
 *
 * `sun`: from physics. The sun is a disc 0.53 degrees across, 0.40 in water, so a line of focused light is smeared
 * by 0.0035 m of radius for each metre of water it has come down through.
 * `scatter`: chosen. The water turns light a little aside as it passes, which smears the lines more; how much was
 * not measured; this is the further smear for each metre that was chosen by eye for the court's floor, ten metres
 * down.
 * `fade`: chosen. The share of the pattern's contrast lost with each metre of depth (it was 0.021).
 * `steep`, `least`: chosen. On a face that lies nearly along the sun's ray the pattern is drawn out into long
 * streaks. That is what the geometry gives on a perfectly flat face, and no face under the sea is one: below
 * `steep[0]` of the cosine between the face and the ray the pattern keeps `least` of its contrast, above `steep[1]`
 * all of it.
 * `gather`: chosen. As the longer waves pass, the light is gathered more over one stretch and less over the next, in
 * patches `gather.across` metres across that drift: the floor's pattern is stronger and weaker by `gather.floor`,
 * and a shaft in the water stands where the light is gathered and is all but gone where it is not, so that the
 * shafts are not a comb of equal beams.
 */
export const CAUSTIC = { sun: 0.0035, scatter: 0.003, fade: 0.04, steep: [0.1, 0.5], least: 0.35, gather: { across: 22, floor: 0.34, shaft: [-0.3, 0.45, 1.4] } } as const;

/** Where the sun's ray through a point under water entered the sea, in tiles. */
const causticEntry = (m: Medium, world: V3, depth: F): V2 => vec2(world.x, world.z).add(vec2(m.sunWater.x, m.sunWater.z).mul(depth.div(m.sunWater.y))).div(TILE);
/** How blurred and how strong the focused light is at a depth: the sun is a disc and the water scatters. */
const causticLod = (size: number, depth: F, extra: F | number): F => log2(depth.mul(CAUSTIC.sun + CAUSTIC.scatter).add(0.012).add(extra).div(TILE / size).add(1));
const causticKeep = (m: Medium, depth: F): F => depth.mul(-CAUSTIC.fade).exp().mul(depth.mul(0.9).clamp(0, 1)).mul(m.shimmer);
/** Where the light is gathered as the longer waves pass: −1 to 1, in patches that drift, asked where the sun's ray entered the sea (metres). */
const gathered = (m: Medium, entry: V2): F => {
  const k = 1 / CAUSTIC.gather.across;
  return mx_noise_float(vec3(entry.x.add(m.time.mul(0.9)).mul(k), entry.y.add(m.time.mul(0.55)).mul(k), m.time.mul(0.05))) as unknown as F;
};
/** How strongly a shaft of light stands in the water over a place: none where the light is spread, most where it is gathered. */
export function shaftGather(m: Medium, world: V3, depth: F): F {
  const [from, to, most] = CAUSTIC.gather.shaft;
  return smoothstep(from, to, gathered(m, causticEntry(m, world, depth).mul(TILE))).mul(most) as unknown as F;
}

/**
 * The focused light at a point under water, as a multiple of the mean daylight there (1 where nothing is focused).
 * The point is carried up the sun's ray to where that ray entered the sea, so the pattern on the floor and the
 * shafts in the water above it are the same light.
 */
export function causticLight(m: Medium, caustic: THREE.Texture, size: number, world: V3, depth: F, extraBlur: F | number = 0): F {
  const g = texture(caustic, causticEntry(m, world, depth)).level(causticLod(size, depth, extraBlur)).x;
  return g.sub(1).mul(causticKeep(m, depth)).add(1).max(0);
}
/**
 * As causticLight, per colour: red bends a little less than blue, so the bright lines have faintly coloured edges.
 * `blur` is a further softening in metres (the size of one pixel on the lit surface, so that far ground does not
 * sparkle with a pattern too fine for the picture). The strength is not the same everywhere: as the longer waves
 * pass, the light is gathered more over one stretch of floor and less over the next, in patches that drift.
 * `facing` is the cosine between the lit face and the sun's ray, where the caller knows it (see `CAUSTIC.steep`).
 */
export function causticColour(m: Medium, caustic: THREE.Texture, size: number, world: V3, depth: F, blur: F | number = 0, facing?: F): V3 {
  const at = causticEntry(m, world, depth);
  const lod = causticLod(size, depth, blur);
  // (kept slight: at these depths the sun's own width blurs the lines more than the colours part, and a fringe
  // that can be seen as a rainbow on the sand or down a groove wall is more than the sea shows)
  const fringe = vec2(0.00015, 0.0001).mul(depth.mul(0.05).add(0.6).clamp(0.6, 2));
  const g = texture(caustic, at).level(lod).x;
  const r = texture(caustic, at.sub(fringe)).level(lod).x;
  const b = texture(caustic, at.add(fringe)).level(lod).x;
  const patches = gathered(m, at.mul(TILE)).mul(CAUSTIC.gather.floor).add(1);
  const onFace = facing ? mix(float(CAUSTIC.least), float(1), smoothstep(CAUSTIC.steep[0], CAUSTIC.steep[1], facing)) : float(1);
  return vec3(r, g, b).sub(1).mul(causticKeep(m, depth)).mul(patches).mul(onFace).add(1).max(0);
}
