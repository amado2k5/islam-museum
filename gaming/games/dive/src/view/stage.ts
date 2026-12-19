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
import { Fn, Loop, abs, clamp, dot, exp, float, getViewPosition, interleavedGradientNoise, length, log, max, min, mix, normalWorld, normalize, output, pass, positionView, positionWorld, pow, renderOutput, rtt, screenCoordinate, screenUV, select, smoothstep, texture, uniform, vec2, vec3, vec4 } from "three/tsl";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import type { Terrain } from "../data/terrain";
import { Floor } from "./floor";
import type { Quality } from "./quality";
import { LAMP, lampLit, lampNeed, lampStrength, type LampMode } from "./lamp";
import type { Media } from "./media";
import { Medium, crossingLevel, daylight, mediumFog, startsUnder } from "./optics";
import { Motes } from "./motes";
import { Caustics, RippleCascade, causticColour, causticLight, shaftGather } from "./sea";
import { Backdrop, SeaSurface } from "./surface";
import type { F, V2, V3 } from "./tsl";
import { CASCADE_TILE, type SeaState, crestLimit, makeSea, surfaceAt } from "./waves";

// (the levels and what each draws: quality.ts)
export { QUALITY, type Quality, type Tier } from "./quality";

// (the same three rules, as the shaders read them)
const falloffNode = (d: F): F => pow(float(LAMP.far ** 2 + LAMP.knee ** 2).div(d.mul(d).add(LAMP.knee ** 2)), LAMP.power) as unknown as F;
const beamNode = (cos: F): F => smoothstep(Math.cos((LAMP.spot[0] * Math.PI) / 180), Math.cos((LAMP.spot[1] * Math.PI) / 180), cos).mul(1 - LAMP.round).add(LAMP.round) as unknown as F;
/** how much less the eye opens in the deepest of a dim place (`Stage.dusk`) */
export const DUSK = 0.45;
/** A place may ask for more than a whole dusk (the Mill of the Winds, the deepest, does): up to this much, and the eye never shuts further than `DUSK_LEAST` of what it would be. */
export const DUSK_MOST = 2;
export const DUSK_LEAST = 0.14;
/** How far the eye opens in a dusk of `d`, as a share of what the depth alone would give. */
export const duskEye = (d: number): number => Math.max(DUSK_LEAST, 1 - DUSK * d);
/** steps of the march along the lamp's beam in the water */
const LAMP_STEPS = 10;
const LAMP_AT = vec3(LAMP.at[0], LAMP.at[1], LAMP.at[2]);
/** where the beam's middle points, in the eye's frame, when the thing looked at is `focus` metres off */
const beamAxis = (focus: F): V3 => normalize(vec3(0, 0, focus.negate()).sub(LAMP_AT)) as unknown as V3;

export interface StageOptions {
  quality: Quality;
  seed: number;
  /** still water effects for people who are unwell with motion: no shafts, no dancing light, a calmer sea */
  comfort: boolean;
  /** the photographs and scans, when the page found them */
  media?: Media;
  /** false leaves the water empty of its specks (for telling what they add) */
  motes?: boolean;
  /** true draws through the browser's older interface (WebGL 2) though WebGPU is there: for seeing what a browser without WebGPU is given */
  webgl?: boolean;
  /** Told when the graphics device or context is lost, from before the renderer starts (the fifth outside review,
   * D5-01): a loss while the page is still starting is answered like any other. three.js's own answer runs first. */
  onLost?: (info: unknown) => void;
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
export type Light = "sea" | "studio" | "raked" | "night";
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
  /** the lamp: a wide cone with no falloff of its own; its beam and its falloff are given it in `compose` */
  readonly lamp = new THREE.SpotLight(0xfff1e0, 0, 0, 1.2, 0.6, 0);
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
  /** the studio's second lamp: low and from one side, so that a relief of a fraction of a millimetre throws a shadow */
  private readonly rake = new THREE.DirectionalLight(0xffffff, 0);
  private readonly waterFill = new THREE.AmbientLight(0xffffff, 1);
  private readonly bounce = new THREE.HemisphereLight(0x000000, 0xffffff, 1);
  private exposureNow = 1;
  /** the diver may put the lamp out */
  /** who rules the lamp: itself (on in dim water, off in bright) or the diver's hand (view/lamp.ts) */
  lampMode: LampMode = "auto";
  /** How far into a dim place a spot of the sea is, 0 to 1: there the eye is let open less, and the lamp comes on. */
  dusk: ((x: number, z: number) => number) | null = null;
  private duskNow = 0;
  private lampIsLit = false;
  private lampEase = 0;
  /** the lamp's light as the picture takes it (its strength with the exposure taken out), and its colour: for the beam in the water */
  private readonly lampGain = uniform(0);
  private readonly lampTint = uniform(new THREE.Vector3(1, 0.96, 0.9));
  /** how strongly the lamp lights a thing `LAMP.far` off on its beam, as the eye sees it (the exposure taken out) */
  private readonly lampLevel = uniform(0);
  /** what the lamp was last seen to light (one pixel): r, how strongly for a level of one; g, how far off, metres */
  private lampSeen!: THREE.Texture;
  /** the water, the sky and the waves' light as the sea has them, kept while the test room has changed them */
  private day?: { kd: THREE.Vector3; c: THREE.Vector3; scatter: THREE.Vector3; zenith: THREE.Vector3; horizon: THREE.Vector3; shimmer: number };
  /** in the studio the eye is not left to set itself: it is held open this far, with no white balance and no lamp */
  private held: number | null = null;
  private readonly crest: number;
  private width = 1;
  private height = 1;
  private share = 1;
  /** ms of this thread spent since last read: making floor, drawing the ripples and their light, and handing over the picture */
  readonly parts = { floor: 0, light: 0, picture: 0 };
  /** what the graphics chip was newly asked to build since this was last read: each thing and its material, and the ms the asking took */
  private fresh: string[] = [];
  private freshMs = 0;

  private constructor(readonly canvas: HTMLCanvasElement, private readonly terrain: Terrain, readonly options: StageOptions, renderer: THREE.WebGPURenderer) {
    this.renderer = renderer;
    // A material is made ready for the graphics chip the first time a thing that wears it is drawn, and that can
    // hold a frame up. Each such making is noted here, so that a long frame can name it (view/pace.ts).
    const backend = renderer.backend as unknown as Record<string, unknown>;
    for (const call of ["createProgram", "createRenderPipeline", "createTexture", "updateTexture", "generateMipmaps", "createAttribute", "createIndexAttribute", "createStorageAttribute", "updateAttribute", "createBindings", "createSampler"] as const) {
      const original = backend[call] as ((...a: unknown[]) => unknown) | undefined;
      if (typeof original !== "function") continue;
      backend[call] = (...a: unknown[]): unknown => {
        const t0 = performance.now();
        try {
          return original.apply(backend, a);
        } finally {
          const ms = performance.now() - t0;
          this.freshMs += ms;
          // (said by name only when it is new work of some size, or a material: the small calls of every frame are not)
          if (this.fresh.length < 60 && (ms >= 1.5 || call === "createRenderPipeline")) {
            const first = a[0] as { object?: { name?: string; type?: string }; material?: { name?: string; type?: string }; name?: string; image?: { width?: number; height?: number }; array?: { byteLength?: number } } | undefined;
            const what = call === "createRenderPipeline" ? `${first?.object?.name || first?.object?.type || "?"} in ${first?.material?.name || first?.material?.type || "?"}` : first?.array?.byteLength ? `${(first.array.byteLength / 1048576).toFixed(1)} MB` : first?.image?.width ? `${first.name || "picture"} ${first.image.width}x${first.image.height ?? "?"}` : first?.name || "";
            this.fresh.push(`${call} ${what} ${ms.toFixed(1)} ms`);
          }
        }
      };
    }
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
    if (options.motes !== false && !options.comfort && q.motes > 0) {
      this.motes = new Motes(m, this.caustics.texture, q.caustic, q.motes);
      this.scene.add(this.motes.mesh);
    }

    // ---- light. Under water the sun comes from where refraction puts it, dimmed and coloured by the depth it has
    // crossed, and gathered into bright lines by the waves; the rest of the sky arrives as soft light from above.
    const depth: F = max(positionWorld.y.negate(), 0);
    const sunPath = depth.div(m.sunWater.y);
    // (the pattern is softened by the size of a pixel where it falls, so far ground does not sparkle)
    const pixelHere: F = positionWorld.sub(m.eye).length().mul(this.pixel).mul(2.2);
    // (and it is told how the lit face lies to the sun's ray: along a face that lies nearly along it the pattern is drawn out into streaks)
    const facing = abs(dot(normalWorld, m.sunWater)) as unknown as F;
    const sunHere: V3 = m.sunColor.mul(0.96).mul(exp(m.kd.mul(sunPath).negate())).mul(causticColour(m, this.caustics.texture, q.caustic, positionWorld, depth, pixelHere, facing));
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
    // (the test room looks north at what it shows: this lamp stands to the east of it, a little to the eye's side and a little up)
    this.rake.position.set(1, 0.22, 0.3);
    this.scene.add(this.rake);
    this.lamp.intensity = 0;
    // (held out to one side at the shoulder, as a diver holds one: a lamp beside the eye lights everything flat)
    this.lamp.position.set(LAMP.at[0], LAMP.at[1], LAMP.at[2]);
    this.lamp.target.position.set(LAMP.at[0] * 0.5, 0, -4);
    // (its beam is read through the frame a shadow would be drawn in: that frame is made to begin at the lamp)
    this.lamp.shadow.camera.near = 0.02;
    this.lamp.shadow.camera.far = 300;
    this.camera.add(this.lamp, this.lamp.target);
    this.scene.add(this.camera);

    const fog = mediumFog(m);
    this.scene.fogNode = Fn(() => vec4(fog(output.rgb, positionWorld), output.a))();

    this.pipeline = this.compose();
    this.resize();
  }

  static async create(canvas: HTMLCanvasElement, terrain: Terrain, options: StageOptions): Promise<Stage> {
    const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, powerPreference: "high-performance", forceWebGL: options.webgl === true });
    if (options.onLost) {
      const own = renderer.onDeviceLost.bind(renderer);
      const told = options.onLost;
      renderer.onDeviceLost = (info) => {
        try {
          own(info);
        } finally {
          told(info);
        }
      };
    }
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

    // ---- what the lamp lights before the eye, found once a frame in a picture of one pixel: the depths at a few
    // points about the middle of the view give how far off the thing looked at is (which is where the hand turns
    // the beam) and how strongly the lamp lights it (which is what the eye closes on).
    const seen = rtt(
      Fn(() => {
        const taps: { at: V2; p: V3; near: number; wide: number }[] = [];
        for (const [ring, count] of [[0, 1], [0.25, 6], [0.5, 10], [0.75, 14], [1, 18]] as const) {
          for (let i = 0; i < count; i++) {
            const a = ((i + ring * 3) / count) * Math.PI * 2;
            const at = vec2(0.5 + Math.cos(a) * ring * 0.3, 0.5 + Math.sin(a) * ring * 0.34) as unknown as V2;
            // (`near` weighs the middle of the view, which is what the eye is on; `wide` nearly the whole of it)
            taps.push({ at, p: getViewPosition(at, depthTex.sample(at).r, cameraProjectionMatrixInverse) as unknown as V3, near: Math.exp(-((ring / 0.32) ** 2)), wide: Math.exp(-((ring / 0.9) ** 2)) });
          }
        }
        const nearSum = taps.reduce((sum, t) => sum + t.near, 0);
        const wideSum = taps.reduce((sum, t) => sum + t.wide, 0);
        // how far off the thing looked at is: the near things in the middle of the view count for most (a mean of
        // the inverse squares), since it is the thing before the eye that is looked at and not the water beside it
        let inv: F = float(0);
        for (const t of taps) inv = inv.add(clamp(length(t.p), 0.3, 14).pow(-2).mul(t.near / nearSum)) as unknown as F;
        const focus = inv.pow(-0.5) as unknown as F;
        const axis = beamAxis(focus);
        let lights: F = float(0);
        let bright: F = float(0);
        for (const t of taps) {
          const v = t.p.sub(LAMP_AT);
          const d = max(length(v), 1e-3) as unknown as F;
          const toll = dot(exp(m.c.mul(d).negate()), vec3(0.2126, 0.7152, 0.0722));
          // (a mean of fourth powers: the eye closes on the brightest thing of any size before it, a fish as much as a wall)
          lights = lights.add(falloffNode(d).mul(beamNode(dot(v.div(d), axis) as unknown as F)).mul(toll).pow(4).mul(t.near / nearSum)) as unknown as F;
          // and how bright the picture really is there, as the eye would see it open (a glint counts for no more than six whites)
          bright = bright.add(min(dot(colour.sample(t.at).rgb.mul(this.balance), vec3(0.2126, 0.7152, 0.0722)).mul(this.exposure), 6).mul(t.wide / wideSum)) as unknown as F;
        }
        return vec4(lights.pow(0.25), focus, bright, 1);
      })(),
      1,
      1,
      { type: THREE.HalfFloatType } as never,
    );
    this.lampSeen = (seen as unknown as { renderTarget: THREE.RenderTarget }).renderTarget.texture;
    // The lamp's own light on a surface (a spot light takes its colour as a rule over what it lights): the beam
    // about the line to the thing looked at, the fall with distance, and the water's toll on the way out.
    (this.lamp as unknown as { colorNode: unknown }).colorNode = Fn(() => {
      const focus = clamp(texture(this.lampSeen, vec2(0.5, 0.5)).g, 0.3, 14) as unknown as F;
      const v = (positionView as unknown as V3).sub(LAMP_AT);
      const d = max(length(v), 1e-3) as unknown as F;
      return exp(m.c.mul(d).negate()).mul(falloffNode(d)).mul(beamNode(dot(v.div(d), beamAxis(focus)) as unknown as F));
    });
    // The eye closes on what the lamp lights: first by what the lamp is known to throw on the thing looked at (a
    // rule of distance, steady from frame to frame), then, if the picture is still too bright over most of the
    // view, by what is measured in it (metal and glaze throw a lamp's light back far more strongly than the rule
    // knows). By day neither does anything: the lamp is faint beside the sun, and a sunlit view is under the mark.
    const found = seen.sample(vec2(0.5, 0.5));
    const byRule = float(1).div(float(1).add(found.r.mul(this.lampLevel).div(LAMP.eye).pow(2)).sqrt());
    // (the measured glare is the lamp's alone: by day the exposure is already set by the depth, and a bright bed of
    // sand must not be counted twice, so the measure fades out with the lamp)
    const byLamp = min(this.lampLevel, float(1));
    const closed = byRule.div(float(1).add(found.b.mul(byRule).mul(byLamp).div(LAMP.glare).pow(4)).pow(0.25));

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
          // (a shaft stands where the longer waves gather the light, and is all but gone where they spread it)
          const focused = causticLight(m, caustic, q.caustic, at, d, t.mul(0.012).add(0.1)).sub(1).mul(shaftGather(m, at, d));
          const sunAt = exp(m.kd.mul(d.div(m.sunWater.y)).negate());
          sum.addAssign(sunAt.mul(exp(m.c.mul(t.sub(start)).negate())).mul(focused));
        });
        // ---- the lamp's own beam in the water. The water turns a little of the lamp's light back to the eye all
        // along the beam, so the beam is seen as a pale cone that thins with distance and ends on what it lights.
        // It is followed in the eye's own frame, where the lamp is held, by the same law as the light on a surface.
        const focus = clamp(texture(this.lampSeen, vec2(0.5, 0.5)).g, 0.3, 14) as unknown as F;
        const axis = beamAxis(focus);
        const ray = (viewPos as unknown as V3).div(max(dist, 1e-4));
        const far = min(dist, float(LAMP.reach));
        const lampStep = far.div(LAMP_STEPS);
        const cone = vec3(0, 0, 0).toVar();
        Loop(LAMP_STEPS, ({ i }) => {
          const t = lampStep.mul(float(i).add(jitter));
          const v = ray.mul(t).sub(LAMP_AT);
          const d = max(length(v), 1e-3) as unknown as F;
          cone.addAssign(exp(m.c.mul(d.add(t)).negate()).mul(falloffNode(d)).mul(beamNode(dot(v.div(d), axis) as unknown as F).sub(LAMP.round).max(0)));
        });
        const lampHaze = cone.mul(lampStep).mul(m.scatter).mul(this.lampTint).mul(this.lampGain).mul(LAMP.haze).mul(select(under, float(1), float(0)));
        return vec4(sum.mul(stepLen).mul(m.scatter).mul(m.sunColor).mul(phase).mul(this.shaftsOn).mul(2.2).add(lampHaze), min(dist, 400));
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

    lit = lit.mul(this.balance).mul(this.exposure.mul(closed));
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

  /** Draw a share of the level's pixels (1: all of them). Changed while the diver swims, by hand or by the governor (view/govern.ts). */
  setScale(share: number): void {
    const s = Math.min(1, Math.max(0.25, share));
    if (s === this.share) return;
    this.share = s;
    this.resize();
  }
  get scale(): number {
    return this.share;
  }

  resize(): void {
    const w = Math.max(1, this.canvas.clientWidth);
    const h = Math.max(1, this.canvas.clientHeight);
    // (the level's own pixels, and the share of them that is drawn: the page's words and buttons are not drawn here and stay sharp)
    const ratio = Math.min(globalThis.devicePixelRatio || 1, this.quality.pixelRatio) * this.share;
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
    this.rake.intensity = 0;
    if (kind === "studio" || kind === "raked") {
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
      if (kind === "raked") {
        // (the sun is turned down to a fill, and the light that is left comes along the surface from the east)
        m.sunColor.value.multiplyScalar(0.35);
        this.rake.intensity = 2.1;
      }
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
  private adapt(dt = -1): void {
    const e = this.exposureNow;
    this.medium.glow.value = Math.min(1.5, 3.4 / e);
    // The lamp is also what gives colour back. Twelve metres down the red of the sun is mostly gone and every
    // sponge is blue-grey; a lamp held a few metres from one shows it as it is. So the lamp comes on as the red
    // goes, well before the water is dark, and in the dusk of a deep shaded place, and is strongest in the dark.
    // By day in the shallows it is off (a fill for what is in shade was tried, and at arm's length it showed as a
    // glint on glazed tile in full sun), and it goes out again when the diver comes back up into the light. The
    // diver may take it in hand (`lampMode`).
    const need = lampNeed(e, -this.camera.position.y, this.duskNow);
    this.lampIsLit = this.held === null && lampLit(this.lampMode, this.lampIsLit, need);
    const toward = this.lampIsLit ? 1 : 0;
    this.lampEase = dt < 0 ? toward : this.lampEase + (toward - this.lampEase) * Math.min(1, dt * LAMP.ease);
    if (this.lampEase < 1e-3) this.lampEase = 0;
    const level = this.lampEase * Math.max(lampStrength(this.lampMode, need), this.lampIsLit ? 0 : LAMP.off);
    this.lampLevel.value = level;
    // (the strength is how the eye sees it: the exposure is taken out of the light itself)
    this.lamp.intensity = level / e;
    // The eye's white balance has already raised the red and lowered the blue against the water's colour; a lamp
    // that is white would then show everything it lights as salmon. So the lamp's own colour leans the other way
    // by most of that gain: what it lights is seen nearly as it is, a little warm, as a lamp's light is.
    const b = this.balance.value;
    const r = 1 / Math.pow(Math.max(b.x, 0.2), 0.85);
    const bl = 0.9 / Math.pow(Math.max(b.z, 0.2), 0.85);
    const top = Math.max(r, 0.96, bl);
    this.lamp.color.setRGB(r / top, 0.96 / top, bl / top);
    if (this.motes) {
      // (the specks keep their own rule for the lamp; this is its old strength, which that rule was set by)
      this.motes.lamp.value = this.lamp.intensity * 4.2;
      this.motes.lampColour.value.set(this.lamp.color.r, this.lamp.color.g, this.lamp.color.b);
    }
    this.lampGain.value = this.lamp.intensity;
    this.lampTint.value.set(this.lamp.color.r, this.lamp.color.g, this.lamp.color.b);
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
    // (in a dim place the eye is let open less than the light there asks: the place is seen to be dim)
    this.duskNow = this.held === null && this.dusk ? Math.min(DUSK_MOST, Math.max(0, this.dusk(cam.position.x, cam.position.z))) : 0;
    const target = this.held ?? this.exposureAt(depth, floorDepth) * duskEye(this.duskNow);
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
    this.adapt(dt);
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
    let t0 = performance.now();
    this.floor.update(cam.position.x, cam.position.z);
    this.parts.floor += performance.now() - t0;

    t0 = performance.now();
    this.ripples[0].render(this.renderer);
    this.ripples[1].render(this.renderer);
    if (depth < 110) this.caustics.render(this.renderer);
    this.parts.light += performance.now() - t0;
    this.renderer.setRenderTarget(null);
    t0 = performance.now();
    this.pipeline.render();
    this.parts.picture += performance.now() - t0;
  }

  /**
   * Draw one picture with nothing left out for being out of view, so that every material in the sea, its
   * photographs and its shapes are made ready for the graphics chip now, while the page is still starting, and not
   * the first time the diver turns toward them. (Measured on 9 December 2026: the court first coming into view cost
   * seven frames of 50 to 190 ms, its pictures and buffers being handed over as they were first drawn.)
   */
  /** The same as `warm`, with the drawing pipelines first prepared by the browser without holding the page's thread
   * (three.js's `compileAsync`): a start that compiled them inside one draw held the thread for seconds. */
  async warmGently(): Promise<void> {
    const left: THREE.Object3D[] = [];
    this.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o.frustumCulled) {
        o.frustumCulled = false;
        left.push(o);
      }
    });
    try {
      await this.renderer.compileAsync(this.scene, this.camera);
    } finally {
      for (const o of left) o.frustumCulled = true;
    }
    this.warm();
  }
  warm(): void {
    const left: THREE.Object3D[] = [];
    this.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o.frustumCulled) {
        o.frustumCulled = false;
        left.push(o);
      }
    });
    this.render(0);
    for (const o of left) o.frustumCulled = true;
    this.takeFresh();
  }

  /** What was newly made ready for the graphics chip since this was last asked, and the ms the asking took. */
  takeFresh(): { things: string[]; ms: number } {
    const out = { things: this.fresh, ms: this.freshMs };
    this.fresh = [];
    this.freshMs = 0;
    return out;
  }

  /** The lamp as it stands: who rules it, whether it is lit, how strongly it burns, and how far into a dim place the diver is. */
  lampState(): { mode: LampMode; lit: boolean; level: number; dusk: number } {
    return { mode: this.lampMode, lit: this.lampIsLit, level: Number(this.lampLevel.value.toFixed(2)), dusk: Number(this.duskNow.toFixed(2)) };
  }
  /** Jump the eye's adaptation to where it would settle: for a still picture taken at once. */
  settle(): void {
    const here = this.surfaceAt(this.camera.position.x, this.camera.position.z);
    this.settled = false;
    this.duskNow = this.held === null && this.dusk ? Math.min(DUSK_MOST, Math.max(0, this.dusk(this.camera.position.x, this.camera.position.z))) : 0;
    this.exposureNow = (this.held ?? this.exposureAt(here.y - this.camera.position.y, here.y - this.terrain.height(this.camera.position.x, this.camera.position.z))) * (this.held === null ? duskEye(this.duskNow) : 1);
    this.band.value = 0.1 * Math.min(1, Math.max(0, (here.y - this.camera.position.y - 40) / 60));
    this.adapt();
  }
  /** Build every floor square in reach now (a still picture cannot wait for them to arrive one a frame). */
  fillFloor(): void {
    for (let i = 0; i < 400 && this.floor.update(this.camera.position.x, this.camera.position.z, true); i++);
    this.floor.update(this.camera.position.x, this.camera.position.z, true);
  }
  /** The same, in slices of the page's time with a pause between them (the start: ui/boot.ts). */
  async fillFloorGently(pause: () => Promise<void>, slice = 12): Promise<void> {
    const { x, z } = this.camera.position;
    let t0 = performance.now();
    for (let i = 0; i < 400 && this.floor.update(x, z, true); i++) {
      if (performance.now() - t0 >= slice) {
        await pause();
        t0 = performance.now();
      }
    }
    this.floor.update(x, z, true);
  }

  info(): Record<string, unknown> {
    const r = this.renderer.info;
    return { lamp: this.lampState(), seabed: this.floor.info(), backend: this.backend, tier: this.quality.tier, size: [this.width, this.height], pixelRatio: this.renderer.getPixelRatio(), drawCalls: r.render.drawCalls, triangles: r.render.triangles, exposure: Number(this.exposureNow.toFixed(3)), crest: Number(this.crest.toFixed(3)), waves: this.sea.waves.length };
  }

  /**
   * What is in the sea to be drawn, counted by what it is: triangles (a shape drawn many times counted as many
   * times), how many of them belong to things that also throw a shadow (and so are drawn a second time into the
   * sun's shadow), and draw calls. Counted from the scene itself, whether or not a thing is in view: it is what the
   * graphics chip is given before it throws away what the camera does not see. (E02 of the review of 9 December 2026.)
   */
  census(): Record<string, { triangles: number; shadowed: number; draws: number }> {
    const out: Record<string, { triangles: number; shadowed: number; draws: number }> = {};
    const walk = (o: THREE.Object3D, layer: string): void => {
      if (!o.visible) return;
      const mesh = o as THREE.Mesh & { isMesh?: boolean; isInstancedMesh?: boolean; count?: number };
      if (mesh.isMesh && mesh.geometry) {
        // a thing is named by the layer it belongs to; the reef's rock and coral also by their fineness (0 the finest)
        const scan = /^(rock|coral|grass)\b.*#(\d)$/.exec(o.name);
        const crust = /^crust:(fine|coarse)/.exec(o.name);
        const label = scan ? `${layer}: ${scan[1]}, fineness ${scan[2]}` : crust ? `${layer}: crust, ${crust[1]}` : layer;
        const g = mesh.geometry;
        const each = (g.index ? g.index.count : (g.getAttribute("position")?.count ?? 0)) / 3;
        const times = mesh.isInstancedMesh ? (mesh.count ?? 0) : 1;
        const t = Math.round(each * times);
        if (t > 0) {
          const row = (out[label] ??= { triangles: 0, shadowed: 0, draws: 0 });
          row.triangles += t;
          if (mesh.castShadow) row.shadowed += t;
          row.draws++;
        }
      }
      for (const c of o.children) walk(c, layer);
    };
    for (const c of this.scene.children) walk(c, c.name || c.type);
    return out;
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
