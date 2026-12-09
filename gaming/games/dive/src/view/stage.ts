// The stage: the renderer, the sea, the light and the camera of DIVE, and nothing of the museum's records.
//
// It is given a floor to stand on (data/terrain.ts) and a camera pose each frame, and draws the ocean. What is in
// the ocean (landmarks, life, labels) is added to `scene` by the layers that own it; they all share the Medium of
// view/optics.ts, so everything is lit and fogged by the same water.
//
// The order of a frame: the ripples, then the light they focus, then the scene, then (over the finished picture)
// the shafts of sun in the water, the bloom of the brightest things, the eye's adaptation to the depth, the line
// of the water on the lens when the camera sits in the surface, and a last pinch of noise so that the long smooth
// gradients of open water do not band.
import * as THREE from "three/webgpu";
import { Fn, Loop, abs, dot, exp, float, getViewPosition, interleavedGradientNoise, max, min, mix, normalize, output, pass, positionWorld, pow, renderOutput, rtt, screenCoordinate, screenUV, select, smoothstep, uniform, vec2, vec3, vec4 } from "three/tsl";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import type { Terrain } from "../data/terrain";
import { Floor } from "./floor";
import type { Media } from "./media";
import { Medium, crossingLevel, daylight, mediumFog, startsUnder } from "./optics";
import { Motes } from "./motes";
import { Caustics, RippleCascade, causticColour, causticLight } from "./sea";
import { Backdrop, SeaSurface } from "./surface";
import type { F, V3 } from "./tsl";
import { CASCADE_TILE, type SeaState, crestLimit, makeSea, surfaceAt } from "./waves";

export type Tier = "ultra" | "high" | "balanced" | "mobile";
export interface Quality {
  tier: Tier;
  /** most backing-store pixels per CSS pixel */
  pixelRatio: number;
  samples: number;
  rings: number;
  spokes: number;
  ripple: number;
  caustic: number;
  causticGrid: number;
  /** steps of the march that draws the shafts of light; 0 for none */
  shafts: number;
  cloud: number;
  bloom: boolean;
  /** metres of floor drawn round the diver */
  reach: number;
  /** side of the sun's shadow map in texels; 0 for no shadows */
  shadow: number;
}
export const QUALITY: Record<Tier, Quality> = {
  ultra: { tier: "ultra", pixelRatio: 2, samples: 4, rings: 440, spokes: 540, ripple: 512, caustic: 1024, causticGrid: 640, shafts: 40, cloud: 4, bloom: true, reach: 520, shadow: 4096 },
  high: { tier: "high", pixelRatio: 1.5, samples: 4, rings: 360, spokes: 448, ripple: 256, caustic: 1024, causticGrid: 448, shafts: 28, cloud: 3, bloom: true, reach: 420, shadow: 2048 },
  balanced: { tier: "balanced", pixelRatio: 1.25, samples: 2, rings: 260, spokes: 320, ripple: 256, caustic: 512, causticGrid: 288, shafts: 18, cloud: 2, bloom: true, reach: 320, shadow: 1024 },
  mobile: { tier: "mobile", pixelRatio: 1, samples: 0, rings: 170, spokes: 200, ripple: 128, caustic: 256, causticGrid: 160, shafts: 0, cloud: 0, bloom: false, reach: 240, shadow: 0 },
};

/** How many specks hang in the cube of water that goes with the diver. */
const MOTES: Record<Tier, number> = { ultra: 14000, high: 9000, balanced: 5000, mobile: 2000 };

export interface StageOptions {
  quality: Quality;
  seed: number;
  /** still water effects for people who are unwell with motion: no shafts, no dancing light, a calmer sea */
  comfort: boolean;
  /** the photographs and scans, when the page found them */
  media?: Media;
  /** false leaves the water empty of its specks (for telling what they add) */
  motes?: boolean;
}
export interface Pose {
  x: number;
  y: number;
  z: number;
  /** radians: 0 looks north (−Z), positive turns toward east */
  yaw: number;
  /** radians: positive looks up */
  pitch: number;
  roll?: number;
}

/**
 * The light a thing is seen in. "sea" is the sea as it is. The other two are the test room's, where an asset is
 * judged alone before it is placed (docs/gaming/dive/review-2026-12-08-chatgpt.md, section 4): "studio" is plain
 * light with no water, "night" is the diver's lamp alone.
 */
export type Light = "sea" | "studio" | "night";
/** the sun's bearing and height, degrees */
const SUN = [138, 54] as const;
const STUDIO_GREY = new THREE.Color(0.16, 0.16, 0.16);
/** how far the eye is opened in the studio: as for a sunlit thing in air */
const STUDIO_EXPOSURE = 0.82;

const FOV = 62;
const NEAR = 0.12;
const FAR = 9000;
const LUMA = [0.2126, 0.7152, 0.0722] as const;
/** half the side of the square of ground the sun's shadows are drawn for, in metres */
const SHADOW_SPAN = 85;

export class Stage {
  readonly renderer: THREE.WebGPURenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, NEAR, FAR);
  readonly medium = new Medium();
  readonly sea: SeaState;
  readonly floor: Floor;
  readonly sun = new THREE.DirectionalLight(0xffffff, 1);
  /** the diver's lamp: lit by the layers above when the water is dark */
  readonly lamp = new THREE.SpotLight(0xfff1e0, 0, 60, 0.7, 0.95, 1);
  quality: Quality;
  /** seconds of sea time; the page advances it, a test freezes it */
  time = 0;
  private readonly ripples: [RippleCascade, RippleCascade];
  private readonly caustics: Caustics;
  private motes?: Motes;
  private readonly surface: SeaSurface;
  private readonly backdrop: Backdrop;
  private readonly pipeline: THREE.RenderPipeline;
  private readonly exposure = uniform(1);
  private readonly focus = uniform(8);
  private readonly shaftsOn = uniform(1);
  private readonly lineOn = uniform(0);
  private readonly band = uniform(0);
  /** the eye's white balance: it leans against the colour of the light at this depth, part of the way */
  private readonly balance = uniform(new THREE.Vector3(1, 1, 1));
  /** the angle one pixel of the picture covers, radians */
  private readonly pixel = uniform(0.001);
  /** one step of the half-size picture the shafts are marched in, as a share of the screen */
  private readonly shaftTexel = uniform(new THREE.Vector2(0.002, 0.002));
  /** false until the white balance has been set once; after that it is eased */
  private settled = false;
  private readonly waterFill = new THREE.AmbientLight(0xffffff, 1);
  private readonly bounce = new THREE.HemisphereLight(0x000000, 0xffffff, 1);
  private exposureNow = 1;
  /** the diver may put the lamp out */
  lampOn = true;
  /** the water, the sky and the waves' light as the sea has them, kept while the test room has changed them */
  private day?: { kd: THREE.Vector3; c: THREE.Vector3; scatter: THREE.Vector3; zenith: THREE.Vector3; horizon: THREE.Vector3; shimmer: number };
  /** in the studio the eye is not left to set itself: it is held open this far, with no white balance and no lamp */
  private held: number | null = null;
  private readonly crest: number;
  private width = 1;
  private height = 1;

  private constructor(readonly canvas: HTMLCanvasElement, private readonly terrain: Terrain, readonly options: StageOptions, renderer: THREE.WebGPURenderer) {
    this.renderer = renderer;
    const q = (this.quality = options.quality);
    const m = this.medium;
    this.sea = makeSea(options.seed, options.comfort ? 0.55 : 1);
    this.crest = crestLimit(this.sea);
    m.setSun(SUN[0], SUN[1]);
    m.near.value = NEAR;
    m.shimmer.value = options.comfort ? 0.25 : 1;

    this.ripples = [new RippleCascade(this.sea.cascades[0], CASCADE_TILE[0], q.ripple, m.time), new RippleCascade(this.sea.cascades[1], CASCADE_TILE[1], q.ripple, m.time)];
    this.caustics = new Caustics(this.sea, this.ripples[0].texture, q.caustic, q.causticGrid, m.time, this.focus);
    this.surface = new SeaSurface(this.sea, m, [this.ripples[0].texture, this.ripples[1].texture], { rings: q.rings, spokes: q.spokes, cloud: q.cloud });
    this.backdrop = new Backdrop(m, q.cloud);
    this.floor = new Floor(terrain, q.reach, options.media);
    this.scene.add(this.backdrop.mesh, this.surface.mesh, this.floor.group);
    // what hangs in the water (not in the comfort setting: it is a field of small moving things)
    if (options.motes !== false && !options.comfort) {
      this.motes = new Motes(m, this.caustics.texture, q.caustic, MOTES[q.tier]);
      this.scene.add(this.motes.mesh);
    }

    // ---- light. Under water the sun comes from where refraction puts it, dimmed and coloured by the depth it has
    // crossed, and gathered into bright lines by the waves; the rest of the sky arrives as soft light from above.
    const depth: F = max(positionWorld.y.negate(), 0);
    const sunPath = depth.div(m.sunWater.y);
    // (the pattern is softened by the size of a pixel where it falls, so far ground does not sparkle)
    const pixelHere: F = positionWorld.sub(m.eye).length().mul(this.pixel).mul(2.2);
    const sunHere: V3 = m.sunColor.mul(0.96).mul(exp(m.kd.mul(sunPath).negate())).mul(causticColour(m, this.caustics.texture, q.caustic, positionWorld, depth, pixelHere));
    (this.sun as unknown as { colorNode: V3 }).colorNode = sunHere;
    this.sun.target.position.set(0, 0, 0);
    if (q.shadow > 0) {
      // the sun's shadows, drawn for the ground round the diver: what stands on the floor is seen to stand on it
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(q.shadow, q.shadow);
      const cam = this.sun.shadow.camera;
      cam.left = cam.bottom = -SHADOW_SPAN;
      cam.right = cam.top = SHADOW_SPAN;
      cam.near = 1;
      cam.far = 700;
      cam.updateProjectionMatrix();
      // (no depth bias: in this renderer a negative one takes every shadow off; the slope bias alone keeps the floor clean)
      this.sun.shadow.bias = 0;
      this.sun.shadow.normalBias = 0.03;
      this.sun.shadow.radius = 2;
    }
    this.scene.add(this.sun, this.sun.target);
    const skyLight = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
    const skyHere: V3 = mix(m.skyZenith, m.skyHorizon, 0.4).mul(2.2).mul(daylight(m, depth));
    (skyLight as unknown as { colorNode: V3 }).colorNode = skyHere;
    this.scene.add(skyLight);
    // The water is a light of its own: what it scatters arrives from every side, blue, and fills the shade that the
    // warm sun leaves. A surface in a uniform glow L receives π·L.
    const waterHere: V3 = m.scatter.mul(m.e0).div(m.c).mul(daylight(m, depth)).mul(Math.PI * 0.8);
    (this.waterFill as unknown as { colorNode: V3 }).colorNode = waterHere;
    this.scene.add(this.waterFill);
    // light that has been down and come back: pale sand throws a third of the daylight upward, warm, into the
    // undersides of ledges, arches and coral tables (set each frame from the depth of the floor below the diver)
    this.scene.add(this.bounce);
    this.lamp.intensity = 0;
    // (held out to one side at the shoulder, as a diver holds one: a lamp beside the eye lights everything flat)
    this.lamp.position.set(0.46, 0.2, 0.05);
    this.lamp.target.position.set(0, -0.12, -8);
    this.camera.add(this.lamp, this.lamp.target);
    this.scene.add(this.camera);

    const fog = mediumFog(m);
    this.scene.fogNode = Fn(() => vec4(fog(output.rgb, positionWorld), output.a))();

    this.pipeline = this.compose();
    this.resize();
  }

  static async create(canvas: HTMLCanvasElement, terrain: Terrain, options: StageOptions): Promise<Stage> {
    const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, powerPreference: "high-performance", forceWebGL: false });
    await renderer.init();
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    return new Stage(canvas, terrain, options, renderer);
  }

  /** "webgpu" or "webgl2": what the browser gave us. */
  get backend(): string {
    return (this.renderer.backend as unknown as { isWebGPUBackend?: boolean }).isWebGPUBackend ? "webgpu" : "webgl2";
  }

  private compose(): THREE.RenderPipeline {
    const m = this.medium;
    const q = this.quality;
    const pipeline = new THREE.RenderPipeline(this.renderer);
    pipeline.outputColorTransform = false;
    // the diver's camera, by reference: a pass over the finished picture cannot use the renderer's camera nodes
    const cameraProjectionMatrixInverse = uniform(this.camera.projectionMatrixInverse);
    const cameraWorldMatrix = uniform(this.camera.matrixWorld);
    const cameraPosition = m.eye;
    const scenePass = pass(this.scene, this.camera, q.samples > 0 ? { samples: q.samples } : {});
    const colour = scenePass.getTextureNode("output");
    const depthTex = scenePass.getTextureNode("depth");
    let lit: V3 = colour.rgb;

    if (q.shafts > 0) {
      // ---- shafts of sun. Along the part of each pixel's line of sight that is under water, the light the waves
      // focus is brighter in some places and dimmer in others than the even daylight the fog already counts; the
      // difference is added here. It is the same texture the floor is lit by, read at the same sun ray, so a shaft
      // ends on the patch of floor it lights.
      const caustic = this.caustics.texture;
      const steps = q.shafts;
      const marched = Fn(() => {
        const viewPos = getViewPosition(screenUV, depthTex, cameraProjectionMatrixInverse);
        const world = cameraWorldMatrix.mul(vec4(viewPos, 1)).xyz;
        const to = world.sub(cameraPosition);
        const dist = to.length();
        const dir = to.div(max(dist, 1e-4));
        const level = crossingLevel(m);
        const under = startsUnder(m, dir);
        // the stretch of the ray that is in water, no further than the light can be told from the haze
        const cross = level.sub(cameraPosition.y).div(select(dir.y.abs().lessThan(1e-4), float(1e-4), dir.y)).clamp(0, 1e5);
        const reach = float(64);
        const start = select(under, float(0), select(dir.y.lessThan(0), cross, float(1e5)));
        const end = min(select(under, select(dir.y.greaterThan(0), min(cross, dist), dist), dist), start.add(reach));
        const span = max(end.sub(start), 0);
        const jitter = interleavedGradientNoise(screenCoordinate.xy);
        const stepLen = span.div(steps);
        // the eye sees a beam best looking along it
        const along = max(dot(dir, m.sunWater), 0);
        const phase = pow(along, 3).mul(1.6).add(0.55);
        const sum = vec3(0, 0, 0).toVar();
        Loop(steps, ({ i }) => {
          const t = start.add(stepLen.mul(float(i).add(jitter)));
          const at = cameraPosition.add(dir.mul(t));
          const d = max(level.sub(at.y), 0);
          const focused = causticLight(m, caustic, q.caustic, at, d, t.mul(0.012).add(0.1)).sub(1);
          const sunAt = exp(m.kd.mul(d.div(m.sunWater.y)).negate());
          sum.addAssign(sunAt.mul(exp(m.c.mul(t.sub(start)).negate())).mul(focused));
        });
        return vec4(sum.mul(stepLen).mul(m.scatter).mul(m.sunColor).mul(phase).mul(this.shaftsOn).mul(2.2), min(dist, 400));
      });
      // The march is made at half the picture's size and brought up to it by gathering the nine nearest results
      // that lie at about this pixel's own distance. Each ray starts a different fraction of a step in, or the
      // steps would show as bands; that leaves a fine weave in the light, which the gathering takes out, and the
      // rule of distance keeps a shaft behind a fish from spilling over the fish's edge. (A quarter of the rays,
      // too: the march is the dearest thing in the picture.)
      const half = rtt(marched(), null, null, { resolutionScale: 0.5 } as never);
      const texel = this.shaftTexel;
      const shafts = Fn(() => {
        const viewPos = getViewPosition(screenUV, depthTex, cameraProjectionMatrixInverse);
        const here = min(viewPos.length(), 400);
        const reach = here.mul(0.06).add(0.12);
        const sum = vec4(0, 0, 0, 0).toVar();
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const tap = half.sample(screenUV.add(vec2(dx, dy).mul(texel)));
            const w = exp(abs(tap.a.sub(here)).div(reach).negate()).mul(Math.exp(-(dx * dx + dy * dy) / 2.2));
            sum.addAssign(vec4(tap.rgb.mul(w), w));
          }
        }
        return select(sum.a.greaterThan(1e-3), sum.rgb.div(max(sum.a, 1e-4)), half.sample(screenUV).rgb);
      });
      lit = max(lit.add(shafts()), vec3(0, 0, 0));
    }

    lit = lit.mul(this.balance).mul(this.exposure);
    // The light left in deep water is a narrow band near 475 nm, which a screen can only show as its blue with about
    // a tenth as much green: without this the deep is the flat blue of a screen and not of the sea.
    lit = vec3(lit.x, lit.y.add(lit.z.mul(this.band)), lit.z);
    if (q.bloom) lit = lit.add(bloom(vec4(lit, 1), 0.34, 0.72, 1.15).rgb);

    // ---- the waterline on the lens: a thin dark-and-bright band where the surface cuts the glass
    const line = Fn(() => {
      const viewPos = getViewPosition(screenUV, float(0.5), cameraProjectionMatrixInverse);
      const dir = normalize(cameraWorldMatrix.mul(vec4(viewPos, 0)).xyz);
      const t = m.near.div(max(dot(dir, m.camForward), 0.05));
      const p = cameraPosition.add(dir.mul(t));
      const level = m.eta.add(dot(m.etaSlope, vec2(p.x, p.z).sub(vec2(cameraPosition.x, cameraPosition.z))));
      // signed distance from the line in pixels, positive above it
      return p.y.sub(level).div(m.near.mul(m.pixelAngle));
    });
    const px = line();
    const meniscus = exp(px.mul(px).div(-18)).mul(this.lineOn);
    const lip = smoothstep(-9, -2, px).mul(smoothstep(4, -2, px)).mul(this.lineOn);
    lit = mix(lit, lit.mul(vec3(0.16, 0.3, 0.34)), meniscus.mul(0.8)).add(vec3(0.5, 0.75, 0.8).mul(lip).mul(0.12));

    const shown = renderOutput(vec4(lit, 1));
    // one step of the display is 1/255: half a step of noise hides the bands of a slow gradient
    const grain = interleavedGradientNoise(screenCoordinate.xy.add(vec2(37, 17))).sub(0.5).div(255);
    pipeline.outputNode = vec4(shown.rgb.add(grain), 1);
    return pipeline;
  }

  resize(): void {
    const w = Math.max(1, this.canvas.clientWidth);
    const h = Math.max(1, this.canvas.clientHeight);
    const ratio = Math.min(globalThis.devicePixelRatio || 1, this.quality.pixelRatio);
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.medium.pixelAngle.value = (2 * Math.tan((FOV * Math.PI) / 360)) / (h * ratio);
    this.shaftTexel.value.set(1 / Math.max(1, Math.floor(w * ratio * 0.5)), 1 / Math.max(1, Math.floor(h * ratio * 0.5)));
  }

  /**
   * Change the light (see `Light`). The studio takes the water away (nothing is absorbed, nothing scattered, the
   * waves gather no light), hides the surface and the far water behind an even grey, makes the sun white and the
   * sky a grey fill, and holds the eye where it would be in air. The night puts out the sun and the sky; the eye
   * then opens and the lamp comes on by the same rule as in the deep. Every material is the one the sea uses.
   */
  light(kind: Light): void {
    const m = this.medium;
    const d = (this.day ??= { kd: m.kd.value.clone(), c: m.c.value.clone(), scatter: m.scatter.value.clone(), zenith: m.skyZenith.value.clone(), horizon: m.skyHorizon.value.clone(), shimmer: m.shimmer.value });
    m.kd.value.copy(d.kd);
    m.c.value.copy(d.c);
    m.scatter.value.copy(d.scatter);
    m.skyZenith.value.copy(d.zenith);
    m.skyHorizon.value.copy(d.horizon);
    m.shimmer.value = d.shimmer;
    m.setSun(SUN[0], SUN[1]);
    this.surface.mesh.visible = true;
    this.backdrop.mesh.visible = true;
    if (this.motes) this.motes.mesh.visible = true;
    this.scene.background = null;
    this.held = null;
    if (kind === "studio") {
      m.kd.value.set(0, 0, 0);
      m.c.value.set(1e-5, 1e-5, 1e-5);
      m.scatter.value.set(0, 0, 0);
      m.shimmer.value = 0;
      m.skyZenith.value.set(0.2, 0.2, 0.2);
      m.skyHorizon.value.set(0.2, 0.2, 0.2);
      m.setSun(SUN[0], SUN[1], [1, 1, 1]);
      this.surface.mesh.visible = false;
      this.backdrop.mesh.visible = false;
      if (this.motes) this.motes.mesh.visible = false;
      this.scene.background = STUDIO_GREY;
      this.held = STUDIO_EXPOSURE;
    } else if (kind === "night") {
      m.sunColor.value.set(0, 0, 0);
      m.e0.value.set(0, 0, 0);
      m.skyZenith.value.set(0, 0, 0);
      m.skyHorizon.value.set(0, 0, 0);
    }
    this.settle();
  }

  setPose(p: Pose): void {
    this.camera.position.set(p.x, p.y, p.z);
    this.camera.rotation.set(p.pitch, -p.yaw, p.roll ?? 0, "YXZ");
    this.camera.updateMatrixWorld();
  }

  /** The height of the sea surface over a point, now. */
  surfaceAt(x: number, z: number): { y: number; sx: number; sz: number } {
    return surfaceAt(this.sea, x, z, this.time);
  }
  floorAt(x: number, z: number): number {
    return this.terrain.height(x, z);
  }

  /** How bright the eye should make the picture at a depth: it opens as the water darkens, though never fully. */
  /** What follows from how far the eye has opened: lit things are drawn less bright, and the diver's lamp comes on. */
  private adapt(): void {
    const e = this.exposureNow;
    this.medium.glow.value = Math.min(1.5, 3.4 / e);
    const dark = Math.min(1, Math.max(0, (e - 2.2) / 3.5));
    // (a spot light takes no colour node in this renderer, so the water's toll on the way out is in its colour and reach)
    // The lamp is also what gives colour back. Twelve metres down the red of the sun is mostly gone and every
    // sponge is blue-grey; a lamp held a few metres from one shows it as it is. So the lamp comes on as the red
    // goes, well before the water is dark, and is strongest in the dark.
    const depth = -this.camera.position.y;
    const lost = Math.min(1, Math.max(0, (depth - 13) / 11));
    const need = Math.max(dark * dark * (3 - 2 * dark) * 21, lost * lost * (3 - 2 * lost) * 11);
    this.lamp.intensity = this.lampOn && this.held === null ? need / e : 0;
    // The eye's white balance has already raised the red and lowered the blue against the water's colour; a lamp
    // that is white would then show everything it lights as salmon. So the lamp's own colour leans the other way
    // by most of that gain: what it lights is seen nearly as it is, a little warm, as a lamp's light is.
    const b = this.balance.value;
    const r = 1 / Math.pow(Math.max(b.x, 0.2), 0.85);
    const bl = 0.9 / Math.pow(Math.max(b.z, 0.2), 0.85);
    const top = Math.max(r, 0.96, bl);
    this.lamp.color.setRGB(r / top, 0.96 / top, bl / top);
    if (this.motes) {
      this.motes.lamp.value = this.lamp.intensity;
      this.motes.lampColour.value.set(this.lamp.color.r, this.lamp.color.g, this.lamp.color.b);
    }
  }

  private exposureAt(depth: number, floorDepth = 1e9): number {
    if (depth <= 0) return 0.82;
    const m = this.medium;
    const e0 = m.e0.value.toArray();
    const kd = m.kd.value.toArray();
    const c = m.c.value.toArray();
    const sc = m.scatter.value.toArray();
    const bal = this.balanceAt(depth, floorDepth);
    let water = 0;
    let floor = 0;
    for (let ch = 0; ch < 3; ch++) {
      water += LUMA[ch]! * bal[ch]! * ((sc[ch]! * e0[ch]! * Math.exp(-kd[ch]! * depth)) / c[ch]!);
      // a sunlit surface of middling albedo on the floor below, seen through the water between
      floor += LUMA[ch]! * bal[ch]! * ((0.42 * e0[ch]! * Math.exp(-kd[ch]! * floorDepth)) / Math.PI) * Math.exp(-c[ch]! * Math.max(0, floorDepth - depth) * 0.6);
    }
    // The eye opens as the light goes, but not all the way: the sea is let grow darker with depth (a little over a
    // hundred metres for each fall to a third), so that the twilight is dim and the abyss is night, and a lamp matters.
    const forWater = Math.min(16, Math.max(0.8, (0.17 * Math.exp(-depth / 105)) / Math.max(water, 1e-6)));
    // Over a bright floor it is the floor the eye sets itself by, or sunlit sand burns out to white.
    const near = Math.exp(-Math.max(0, floorDepth - depth) / 22);
    const forFloor = 0.4 / Math.max(floor, 1e-6);
    return Math.min(forWater, forWater + (forFloor - forWater) * near);
  }
  /**
   * The gains of the eye's white balance: green held, red raised and blue lowered as the water takes the red.
   * An eye (and a diver's camera) takes for white the light on what it is looking at. Over a floor that is near,
   * that is the daylight at the floor's depth, seen through a few metres of water; in open water it is the light at
   * the eye's own depth. The correction is nearly whole in the shallows and half by sixty metres, so the deep keeps
   * its blue. It was measured before it was chosen: with the correction made for the eye's depth alone, sand twenty
   * metres off on the reef had a seventh of the red it had of green.
   */
  private balanceAt(depth: number, floorDepth = 1e9): [number, number, number] {
    const kd = this.medium.kd.value;
    const c = this.medium.c.value;
    const d = Math.max(0, depth);
    const near = Math.exp(-Math.max(0, floorDepth - d) / 25);
    const ref = d + Math.max(0, Math.min(floorDepth, 400) - d) * near;
    const t = Math.min(1, Math.max(0, (ref - 12) / 48));
    const whole = 0.8 - 0.4 * t * t * (3 - 2 * t);
    const through = 2.5 * near;
    return [Math.min(3, Math.exp(((kd.x - kd.y) * ref + (c.x - c.y) * through) * whole)), 1, Math.exp(((kd.z - kd.y) * ref + (c.z - c.y) * through) * whole)];
  }

  /** Draw one frame. `dt` is seconds since the last, used only to ease the eye's adaptation. */
  render(dt: number): void {
    const m = this.medium;
    const cam = this.camera;
    cam.updateMatrixWorld();
    m.time.value = this.time;
    const here = this.surfaceAt(cam.position.x, cam.position.z);
    m.eta.value = here.y;
    m.etaSlope.value.set(here.sx, here.sz);
    cam.getWorldDirection(m.camForward.value);
    m.eye.value.copy(cam.position);
    const depth = here.y - cam.position.y;
    // the line of the water crosses the lens only while the camera is within its own height of the surface
    this.lineOn.value = Math.abs(depth) < 0.6 ? 1 : 0;
    this.shaftsOn.value = depth > -0.5 && depth < 95 ? 1 : 0;
    const floorDepth = here.y - this.terrain.height(cam.position.x, cam.position.z);
    const target = this.held ?? this.exposureAt(depth, floorDepth);
    const bal = this.held === null ? this.balanceAt(depth, floorDepth) : ([1, 1, 1] as const);
    // eased like the exposure, so the colour of the sea does not jump as the floor falls away under the diver
    const ease = this.settled ? Math.min(1, dt * 1.6) : 1;
    this.balance.value.set(this.balance.value.x + (bal[0] - this.balance.value.x) * ease, 1, this.balance.value.z + (bal[2] - this.balance.value.z) * ease);
    this.settled = true;
    this.pixel.value = (cam.fov * Math.PI) / 180 / Math.max(1, this.renderer.domElement.height);
    // the sand's answer to the daylight that reaches it: about a third comes back, the colour of the sand
    const e0 = m.e0.value;
    const kd = m.kd.value;
    const fd = Math.max(0, floorDepth);
    const up = 0.3 * Math.exp(-Math.max(0, floorDepth - Math.max(depth, 0)) * 0.03);
    this.bounce.groundColor.setRGB(0.86 * e0.x * Math.exp(-kd.x * fd) * up, 0.8 * e0.y * Math.exp(-kd.y * fd) * up, 0.66 * e0.z * Math.exp(-kd.z * fd) * up);
    this.band.value = 0.1 * Math.min(1, Math.max(0, (depth - 40) / 60));
    this.exposureNow += (target - this.exposureNow) * Math.min(1, dt * 1.6);
    this.exposure.value = this.exposureNow;
    this.adapt();
    // the floor in sight decides the depth the dancing light is focused for
    // (deeper than about ten metres the short waves have crossed and re-crossed their light; the web of bright
    // lines a diver knows from the shallows is kept by focusing no deeper than that)
    this.focus.value = Math.min(10, Math.max(2.5, Math.min(floorDepth, Math.max(depth, 0) + 6) * 0.5));
    // the sun light stands over the ground ahead of the diver, moved a whole texel at a time so its shadows do not crawl
    const ahead = 0.45 * SHADOW_SPAN;
    const texel = this.quality.shadow > 0 ? (2 * SHADOW_SPAN) / this.quality.shadow : 1;
    const fx = Math.round((cam.position.x + m.camForward.value.x * ahead) / texel) * texel;
    const fz = Math.round((cam.position.z + m.camForward.value.z * ahead) / texel) * texel;
    const fy = Math.round(Math.max(this.terrain.height(fx, fz), cam.position.y - 40) / 4) * 4;
    this.sun.target.position.set(fx, fy, fz);
    this.sun.position.copy(m.sunWater.value).multiplyScalar(350).add(this.sun.target.position);
    this.sun.target.updateMatrixWorld();
    // a shadow is sharp in the shallows and gone in the deep, where the light has been scattered from every side
    if (this.quality.shadow > 0) this.sun.shadow.intensity = Math.min(1, Math.max(0, 1 - Math.max(-fy, 0) / 170)) * 0.92;

    this.surface.follow(cam);
    this.backdrop.follow(cam);
    this.floor.update(cam.position.x, cam.position.z);

    this.ripples[0].render(this.renderer);
    this.ripples[1].render(this.renderer);
    if (depth < 110) this.caustics.render(this.renderer);
    this.renderer.setRenderTarget(null);
    this.pipeline.render();
  }

  /** Jump the eye's adaptation to where it would settle: for a still picture taken at once. */
  settle(): void {
    const here = this.surfaceAt(this.camera.position.x, this.camera.position.z);
    this.settled = false;
    this.exposureNow = this.held ?? this.exposureAt(here.y - this.camera.position.y, here.y - this.terrain.height(this.camera.position.x, this.camera.position.z));
    this.band.value = 0.1 * Math.min(1, Math.max(0, (here.y - this.camera.position.y - 40) / 60));
    this.adapt();
  }
  /** Build every floor square in reach now (a still picture cannot wait for them to arrive one a frame). */
  fillFloor(): void {
    for (let i = 0; i < 400 && this.floor.update(this.camera.position.x, this.camera.position.z); i++);
    this.floor.update(this.camera.position.x, this.camera.position.z);
  }

  info(): Record<string, unknown> {
    const r = this.renderer.info;
    return { backend: this.backend, tier: this.quality.tier, size: [this.width, this.height], pixelRatio: this.renderer.getPixelRatio(), drawCalls: r.render.drawCalls, triangles: r.render.triangles, exposure: Number(this.exposureNow.toFixed(3)), crest: Number(this.crest.toFixed(3)), waves: this.sea.waves.length };
  }

  dispose(): void {
    this.surface.dispose();
    this.backdrop.dispose();
    this.floor.dispose();
    this.caustics.dispose();
    for (const r of this.ripples) r.dispose();
    this.pipeline.dispose();
    this.renderer.dispose();
  }
}
