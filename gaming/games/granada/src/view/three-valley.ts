// Draws Granada's valley with Three.js on WebGPU. It is given the geometry of view/valley.ts and a "look" worked out
// from the state of the game (which crop stands where and how much of it, which branches carry water, how full the
// pool is, how many houses stand), and holds no game state of its own.
//
// The materials, the water and the post-processing follow The Golden Age's renderer (docs/gaming/adr/G-0002). One
// lesson from it is kept here: the environment map is made once and never swapped during play.
import * as THREE from "three/webgpu";
import { positionView } from "three/tsl";
import { abs as tslAbs, attribute, builtinAOContext, float, floor, fract, fwidth, instanceIndex, min, mix, mod as tslMod, mrt, normalMap, normalView, pass, positionLocal, positionWorld, screenUV, sin, smoothstep, texture, triplanarTexture, uniform, uv, vec2, vec3, vec4 } from "three/tsl";
import { ao } from "three/addons/tsl/display/GTAONode.js";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { SkyMesh } from "three/addons/objects/SkyMesh.js";
import { Rng, hash32 } from "@im/kernel/prng";
import { instanceMatrix, type MeshData, type Rgb } from "@im/worldkit/mesh";
import { MATERIALS, type MaterialSpec, type SceneMaterialId } from "@im/worldkit/district/generate";
import { ROBE_TINTS, awningMesh, palmMesh, personBodyMesh, personHeadMesh, stallMesh } from "@im/worldkit/district/kit";
import type { Atmosphere } from "@im/worldkit/atmosphere";
import type { TextureData, TextureKind } from "@im/worldkit/textures";
import { FOV, eyeOf, type Pose } from "./camera";
import { CAMEL_LEGS, HORSE_LEGS, OX_LEGS, PERSON_LEGS, SHEEP_LEGS, basket, bird, camel, camelLeg, donkey, guardGear, horse, horseLeg, ladder, oxBody, oxLeg, personBody, personLeg, sheep, sheepLeg } from "./buildings";
import { ANIMAL_KINDS, extractAnimal, type AnimalKind } from "./animals";
import { along, fieldTo, limbMatrix, route, walkGrid, walkOf, type Walk, type WalkGrid } from "./paths";
import { MODELS_AVAILABLE, disposeModel, disposeSharedMaterials, loadModel, modelUrl } from "./models";
import { batchTownInstances } from "./town-batches";
import { clone as cloneSkeleton } from "three/addons/utils/SkeletonUtils.js";
/**
 * The folder of this game's models on the host. A file on the host is never replaced, so a set that changes gets a
 * new folder, and a release that is rolled back to still finds the set it was made for.
 */
const MODEL_SET = "granada/2/";
/** The pieces the hill needs before the valley stops making its own wall, towers and halls there. */
/**
 * Candidate C, an art set under evaluation: the pieces it has, each a file of its own in its own folder. It is drawn
 * only when the page is asked for it (`art=c`, or `art=c1` and `art=c2` for its lighter makings), piece by piece in place of Set A's; a piece that cannot be had leaves
 * Set A's standing. It is not the game's art, and nothing of it is kept in a save.
 */
export type Art = "a" | "c" | "c1" | "c2";
/**
 * The palace the game shows (founder, 26 November 2026: "make a magnificent palace"): the palace written as a
 * building of its own, in its lighter making of about 70,000 triangles, in a folder of its own that borrows the
 * first set's textures instead of carrying copies. It takes the place of the first set's palace once it has arrived
 * whole; if it cannot be had, the first set's stands. `art=a` asks for the first set's palace and fetches no other.
 * Making it the default is not the founder's acceptance of the art's direction, which he has not given.
 */
const PALACE: Record<string, string> = { palace: "granada/p1/palace.gltf" };
const CANDIDATE_C: Record<Exclude<Art, "a">, Record<string, string>> = {
  // The palace as it was written, 214,166 triangles: the one to judge the look by.
  c: { palace: "granada/c/palace.gltf" },
  // Two lighter makings of the same palace (about 70,000 and 20,000 triangles), to judge what is lost. One file is
  // fetched and drawn, whichever is asked for: the game does not change between them by itself.
  c1: { palace: "granada/c/palace-lod1.gltf" },
  c2: { palace: "granada/c/palace-lod2.gltf" },
};
const HILL_PIECES = ["wall", "tower", "gate", "scaffold", "crane", "palace", "estate"];
/** The farm and industry kit's buildings; its wheel is turned by the view, not stood in bulk. */
const WORKS_PIECES = ["granary", "threshing-floor", "oil-press", "irrigation-noria", "watermill", "pottery-kiln", "silk-workshop", "warehouse", "carpenter-yard", "beehives"];
const CULTURE_PIECES = ["town-mosque", "madrasa", "bathhouse", "library", "market-hall", "garden-with-pool", "fountain-court", "orange-court", "pavilion", "terraced-garden"];
/** The port kit's river landing: the pieces the valley stands. The merchant ship, crane and second warehouse stay in the file, unplaced. */
const PORT_PIECES = ["port-quay", "warehouse-a", "fishing-boat-a", "fishing-boat-b"];
import { BOUNDS, BRIDGE, MOSQUE, RIVER_HALF, riverZ } from "./valley";
import { prayerTimes, sunAt, towardMosque, type Prayer } from "../sim/sky-clock";
import { CHANNELS, ESTATE, FIELDS, GRANARY, HOUSE_LOTS, KIT_HOUSES, MARKET, PLOT_GRID, POOL, STORE, VILLAGE, broadTree, buildLand, buildRange, buildRiver, buildScenery, channelWater, cropSpots, cypressTree, fieldAt, fieldGround, heightAt, oliveTree, orchardTree, placedBuilding, plotTable, poolWater, poplarTree, surfaceMask, vegetablePlant, waterLevel, wheatTuft, type Chunk , type KitPlacement } from "./valley";

export type Quality = "low" | "medium" | "high";
/**
 * What each preset spends on the picture. The game is the same game at all three, with the same land, town, people
 * and panels; what changes is how many pixels are drawn, how sharp the shadows are, whether corners are darkened and
 * lights glow, and how far from the eye a tree is still drawn in full.
 */
export const PRESETS: Record<Quality, { pixelRatio: number; shadow: number; occlusion: boolean; glow: boolean; near: number; textures: number }> = {
  low: { pixelRatio: 1, shadow: 1024, occlusion: false, glow: false, near: 0.4, textures: 512 },
  medium: { pixelRatio: 1.5, shadow: 2048, occlusion: false, glow: true, near: 0.7, textures: 1024 },
  high: { pixelRatio: 2, shadow: 4096, occlusion: true, glow: true, near: 1, textures: 1024 },
};
export interface ValleyOptions {
  quality: Quality;
  seed: number;
  reducedMotion: boolean;
  maxPixelRatio: number;
  /** Whether to fetch the authored models. Without them the valley draws its own shapes, as it does until they arrive. */
  models: boolean;
  /** Another palace than the game's own: `a` for the first set's, `c`, `c1` or `c2` for one under evaluation. */
  art?: Art | null;
}
export interface FieldLook {
  crop: "wheat" | "olives" | "vegetables" | null;
  /** 0 to 1. */
  growth: number;
  /** Share of the crop still standing in the field: 1 while it grows, falling as it is brought in, 0 when gathered. */
  standing: number;
  ripe: boolean;
  /** The crop is being brought in now: people are at work in the field. */
  harvesting?: boolean;
}
export interface ValleyLook {
  season: number;
  rain: boolean;
  /** 0 to 1. */
  pool: number;
  branches: Record<string, "flowing" | "weak" | "none">;
  fields: Record<string, FieldLook>;
  houses: number;
  housesUnderWay: number;
  granary: "none" | "under-way" | "built";
  /** People out at work, drawn walking between the village and the places where there is work. */
  busy: number;
  selected: string | null;
  /** What the player has placed on the land: scaffolding until it is done, the building after. */
  placed?: Array<{ id: number; what: string; x: number; z: number; r: number; done: boolean }>;
}

const sunFrom = (azimuthDeg: number, elevationDeg: number): [number, number, number] => {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
};
/**
 * The light of each season. The sun stands in the south, to the right of the valley as it is first seen, so that
 * walls, trees and furrows are modelled by light from the side. Art direction, not a sky model.
 */
/** Three hours of the day, for pictures: where the sun stands, its colour, and its strength beside the season's own. */
const HOUR_LIGHT: Record<"morning" | "midday" | "evening", { azimuth: number; elevation: number; colour: [number, number, number]; strength: number }> = {
  morning: { azimuth: 104, elevation: 16, colour: [1.0, 0.82, 0.6], strength: 1.1 },
  midday: { azimuth: 182, elevation: 58, colour: [1.0, 0.97, 0.9], strength: 0.95 },
  evening: { azimuth: 256, elevation: 11, colour: [1.0, 0.68, 0.42], strength: 1.15 },
};
export const SEASON_LIGHT: Atmosphere[] = [
  { id: "golden", sunDirection: sunFrom(152, 34), sunColor: [1.0, 0.92, 0.78], sunIntensity: 4.6, skyZenith: [0.12, 0.3, 0.68], skyHorizon: [0.86, 0.88, 0.86], ambientSky: [0.66, 0.7, 0.84], ambientGround: [0.46, 0.4, 0.27], ambientIntensity: 1.25, fogColor: [0.6, 0.72, 0.86], fogDensity: 0.00006, exposure: 0.9, emissive: 0.1 },
  { id: "noon", sunDirection: sunFrom(196, 52), sunColor: [1.0, 0.95, 0.84], sunIntensity: 4.2, skyZenith: [0.13, 0.33, 0.76], skyHorizon: [0.82, 0.86, 0.9], ambientSky: [0.55, 0.7, 1.0], ambientGround: [0.5, 0.44, 0.3], ambientIntensity: 1, fogColor: [0.62, 0.74, 0.88], fogDensity: 0.00007, exposure: 0.84, emissive: 0 },
  { id: "golden", sunDirection: sunFrom(214, 21), sunColor: [1.0, 0.76, 0.48], sunIntensity: 5.4, skyZenith: [0.08, 0.22, 0.58], skyHorizon: [1.2, 0.84, 0.52], ambientSky: [0.44, 0.52, 0.8], ambientGround: [0.44, 0.32, 0.2], ambientIntensity: 1, fogColor: [0.82, 0.7, 0.6], fogDensity: 0.00009, exposure: 0.92, emissive: 0.3 },
  { id: "noon", sunDirection: sunFrom(164, 22), sunColor: [0.96, 0.88, 0.8], sunIntensity: 3.6, skyZenith: [0.18, 0.28, 0.5], skyHorizon: [0.8, 0.8, 0.82], ambientSky: [0.5, 0.56, 0.72], ambientGround: [0.36, 0.34, 0.32], ambientIntensity: 1.1, fogColor: [0.66, 0.7, 0.76], fogDensity: 0.00012, exposure: 0.95, emissive: 0.2 },
];
/** The sky model is far brighter than the scene's lights are set for; it is drawn at this share of itself. */
const SKY_GAIN = 0.55;

type TreeKind = "broad" | "citrus" | "almond" | "poplar" | "cypress" | "scrub" | "vine";
/** The colour of each kind of tree in spring, summer, autumn and winter. */
const TREE_TINT: Record<TreeKind, Rgb[]> = {
  broad: [[0.2, 0.4, 0.1], [0.13, 0.3, 0.07], [0.5, 0.34, 0.07], [0.27, 0.23, 0.16]],
  citrus: [[0.07, 0.2, 0.06], [0.06, 0.18, 0.05], [0.07, 0.19, 0.055], [0.06, 0.16, 0.055]],
  almond: [[0.86, 0.6, 0.66], [0.17, 0.33, 0.09], [0.45, 0.31, 0.08], [0.26, 0.21, 0.16]],
  poplar: [[0.27, 0.45, 0.12], [0.17, 0.36, 0.09], [0.72, 0.52, 0.08], [0.3, 0.26, 0.19]],
  cypress: [[0.05, 0.13, 0.06], [0.05, 0.13, 0.06], [0.05, 0.125, 0.06], [0.045, 0.115, 0.06]],
  scrub: [[0.12, 0.19, 0.075], [0.11, 0.17, 0.07], [0.12, 0.17, 0.07], [0.1, 0.15, 0.07]],
  // A vine leafs like a broad tree; its trellis takes the same tint and reads as shaded wood.
  vine: [[0.2, 0.4, 0.1], [0.13, 0.3, 0.07], [0.5, 0.34, 0.07], [0.27, 0.23, 0.16]],
};
interface Grove {
  kind: TreeKind;
  spots: number[][];
  near: THREE.InstancedMesh;
  far: THREE.InstancedMesh;
  tints: Float32Array;
}

const color = (c: readonly [number, number, number]) => new THREE.Color().setRGB(c[0], c[1], c[2], THREE.LinearSRGBColorSpace);
function geometryOf(m: MeshData): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(m.positions, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(m.normals, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(m.uvs, 2));
  g.setAttribute("color", new THREE.BufferAttribute(m.colors, 3));
  g.setIndex(new THREE.BufferAttribute(m.indices, 1));
  return g;
}
/**
 * The kit's normals are mapped in screen space anyway once the tangent attribute is gone, and the attribute is
 * a quarter of every baked vertex the kits hold. Dropping it keeps every model on the same shading path.
 * Texture coordinates inside [0,1] are kept as 16-bit unorm, half the bytes, wherever they are sampled.
 */
function stripTangents(model: THREE.Object3D): void {
  model.traverse((o) => {
    const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
    if (!g) return;
    g.deleteAttribute("tangent");
    const uv = g.getAttribute("uv") as THREE.BufferAttribute | undefined;
    if (!uv) return;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      if (u < lo) lo = u; if (u > hi) hi = u;
      if (v < lo) lo = v; if (v > hi) hi = v;
    }
    if (lo < 0 || hi > 1) return;
    const q = new Uint16Array(uv.count * 2);
    for (let i = 0; i < uv.count; i++) {
      q[i * 2] = Math.round(uv.getX(i) * 65535);
      q[i * 2 + 1] = Math.round(uv.getY(i) * 65535);
    }
    g.setAttribute("uv", new THREE.BufferAttribute(q, 2, true));
  });
}
/** A figure's matrix: where it stands, the way it faces, and a lean to one side and the other as it walks. */
function walkingMatrix(out: Float32Array, o: number, x: number, y: number, z: number, yaw: number, roll: number, k: number): void {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  out.set([c * cr * k, sr * k, -s * cr * k, 0, -c * sr * k, cr * k, s * sr * k, 0, s * k, 0, c * k, 0, x, y, z, 1], o);
}
const CARTS = 6;
const CAMELS = 2;
/** Sheep and goats to a flock, riders on the roads, and birds over the valley. They are scenery: the game's rules know nothing of them. */
const FLOCK = 18;
const RIDERS = 7;
const BIRDS = 14;
/** How high above its foot a man stands on the hill's wall. */
const WALL_WALK = 7.2;
const COATS: Rgb[] = [[0.42, 0.27, 0.16], [0.2, 0.17, 0.15], [0.62, 0.5, 0.36], [0.72, 0.7, 0.66], [0.33, 0.2, 0.12]];
const FLEECE: Rgb[] = [[0.92, 0.9, 0.84], [0.86, 0.82, 0.74], [0.95, 0.93, 0.88], [0.3, 0.26, 0.22], [0.7, 0.6, 0.46]];
const GOAT_TINTS: Rgb[] = [[0.4, 0.33, 0.25], [0.6, 0.54, 0.45], [0.22, 0.2, 0.18], [0.78, 0.74, 0.66], [0.5, 0.38, 0.26]];
const DONKEY_TINTS: Rgb[] = [[0.58, 0.55, 0.5], [0.46, 0.43, 0.39], [0.64, 0.6, 0.53]];
const OX_TINTS: Rgb[] = [[0.5, 0.36, 0.22], [0.42, 0.3, 0.18], [0.56, 0.44, 0.3], [0.36, 0.27, 0.19], [0.48, 0.38, 0.3], [0.44, 0.3, 0.16]];
const CAMEL_TINTS: Rgb[] = [[0.62, 0.48, 0.3], [0.5, 0.38, 0.24]];
const WHEAT_SPACING = 1.7;
const VEG_SPACING = 2.6;
const WALKERS = 64;
/** People at work in a field that is being brought in, at most. */
const HARVESTERS = 30;
/** Baskets and stooks a harvest sets out, at most. */
const BASKETS = 64;
/** A person standing at (x, y, z), turned by yaw and bent forward by pitch, as one who stoops to cut or reaches to pick. */
function bendingMatrix(out: Float32Array, o: number, x: number, y: number, z: number, yaw: number, pitch: number, k: number): void {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  out.set([c * k, 0, -s * k, 0, s * sp * k, cp * k, c * sp * k, 0, s * cp * k, -sp * k, c * cp * k, 0, x, y, z, 1], o);
}
const GREEN: Rgb = [0.3, 0.56, 0.16];
const GOLD: Rgb = [0.98, 0.68, 0.2];

interface Soil {
  material: THREE.Material;
  ground: { value: THREE.Color };
  rows: { value: THREE.Color };
  /** The ground-atlas slot answering what the field is under: ploughed earth, green or ripe wheat, stubble, vegetables. */
  slot: { value: number };
}

/** The slots of the ground atlas, in the order art/make_ground_atlas.py writes them:
 * 0 ploughed earth, 1 green wheat, 2 ripe wheat, 3 stubble, 4 vegetable beds, 5 dry grass, 6 riverbank, 7 dirt road, 8 cobbles. */

/** The atlas is a grid four slots wide of square tiles, in a file 2048 by 1536: scale and one-texel margin of a slot. */
const ATLAS_SCALE = vec2(0.25, 1 / 3);
const ATLAS_MARGIN = vec2(1 / 2048, 1 / 1536);
/**
 * The painted ground of one slot of the atlas at a point of the land, in tiles of the given metres — the tile's own
 * colour, sampled as the surface's albedo. The tiles are not seamless as delivered, so the mapping mirrors them
 * (a triangle wave) inside the slot rather than trusting the edges to meet; the seam a mirror makes is a line of
 * symmetry, invisible in ground cover.
 */
function atlasPaint(atlasTex: THREE.Texture, p: any, tileMeters: number, slot: any): any {
  const t = p.div(tileMeters);
  const wave = tslAbs(fract(t.add(1).div(2)).mul(2).oneMinus());
  const col = tslMod(slot, float(4));
  // The atlas image's first row in memory is its top, and the texture upload flips it, so the slot rows run
  // three-to-nought in the texture's v: row nought of the slots is the highest third of the picture.
  const row = float(2).sub(floor(slot.div(4)));
  const tileUV = vec2(col, row).mul(ATLAS_SCALE).add(ATLAS_MARGIN).add(wave.mul(ATLAS_SCALE.sub(ATLAS_MARGIN.mul(2))));
  return texture(atlasTex, tileUV).rgb;
}


export class ValleyRenderer {
  private renderer!: THREE.WebGPURenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 3, 14000);
  private pipeline: THREE.RenderPipeline | null = null;
  private readonly materials = new Map<SceneMaterialId, THREE.Material>();
  private readonly waterTime = uniform(0);
  /** How much of the land lies under snow: 0 outside winter, 1 in winter (setSeason). */
  private readonly snowCover = uniform(0);
  /** What drifts through the air in each season: leaves in autumn, snow in winter; none in spring or summer. */
  private drift: (THREE.InstancedMesh | null)[] = [null, null, null, null];
  /** The game's clock: the hour of solar time and the day of the year, or null while no clock has been given. */
  private clock: { hour: number; day: number; times: Record<Prayer, number> } | null = null;
  /** 0 by day, 1 at full night: drives the lit windows, the candles and the lanterns. */
  private night = 0;
  /** Warm points of light: windows in the village, candles in the mosque, a lantern on each cart. */
  private glows!: THREE.InstancedMesh;
  private lanterns!: THREE.InstancedMesh;
  /** The lantern bodies the glow hangs in: a small cage on a hook at each cart's front, lit or not. */
  private cartLanterns!: THREE.InstancedMesh;
  private cartLanternCaps!: THREE.InstancedMesh;
  private glowMat!: THREE.MeshBasicMaterial;
  private lamps!: THREE.InstancedMesh;
  private lampMat!: THREE.MeshBasicMaterial;
  private pools!: THREE.InstancedMesh;
  private poolMat!: THREE.MeshBasicMaterial;
  /** Each light's own moment (0–1): the share of the night's lights lit must reach it before it is lit. */
  private lightAt = { windows: [] as number[], lamps: [] as number[], pools: [] as number[] };
  private lightMatrices = { windows: [] as THREE.Matrix4[], lamps: [] as THREE.Matrix4[], pools: [] as THREE.Matrix4[] };
  private litShare = -1;
  private mosqueLit = false;
  private lanternMat!: THREE.MeshBasicMaterial;
  /** Each walker's way from home to the mosque's court, for the prayers. */
  private mosqueRoutes: Walk[] = [];
  private readonly disposables: Array<{ dispose(): void }> = [];
  private sky!: SkyMesh;
  private sun!: THREE.DirectionalLight;
  private hemi!: THREE.HemisphereLight;
  private season = -1;
  private raining = false;
  private skyCover = 0.5;
  private sunDirection: readonly [number, number, number] = [0, 1, 0];
  private shadowAt = "";
  private readonly groves: Grove[] = [];
  private lod: [number, number, number] = [1e9, 1e9, 0];
  private pose: Pose | null = null;
  private pixelRatioCap = 2;
  private aspect = 1;
  private canvas!: HTMLCanvasElement;
  private options!: ValleyOptions;
  private cpuMs = 0;
  private poolMesh!: THREE.Mesh;
  private poolFloor = 0;
  private readonly channels = new Map<string, { head: THREE.Mesh; tail: THREE.Mesh }>();
  private meadowStone: THREE.Mesh[] = [];
  private houses: THREE.Mesh[][] = [];
  private granary: THREE.Mesh[] = [];
  private scaffold!: THREE.InstancedMesh;
  private readonly placedMeshes = new Map<number, THREE.Mesh[]>();
  private lightPreview: "morning" | "midday" | "evening" | null = null;
  private ghost!: THREE.Mesh;
  private ghostFill!: THREE.Mesh;
  private readonly crops = new Map<string, { wheat: THREE.InstancedMesh; veg: THREE.InstancedMesh; wheatSpots: Float32Array; vegSpots: Float32Array; soil: Soil; shown: string }>();
  private olives!: THREE.InstancedMesh;
  private oliveSpots: number[][] = [];
  private bodies!: THREE.InstancedMesh;
  private heads!: THREE.InstancedMesh;
  private walkers = 0;
  private ladders!: THREE.InstancedMesh;
  private baskets!: THREE.InstancedMesh;
  /** Where people are at work in a harvest: a place, the way they face, and whether they reach up (olives) or stoop. */
  private workSpots: Array<{ x: number; z: number; yaw: number; reach: boolean; carrier: boolean; to: [number, number]; walk?: Walk }> = [];
  /** Where people may walk, and for each place they go to, the way to it from anywhere. */
  private walkable: WalkGrid | null = null;
  private fields = new Map<string, Int32Array>();
  /** Each walker's way from home to its work, for the work it has now. */
  private walkRoutes: Walk[] = [];
  /** How far each person's legs swing this frame, by the index they are drawn at. */
  private strides = new Float32Array(0);
  /** The figures kit's skinned rigs by figure id, its clips, and the static props (banners, stalls). */
  private figuresModel: THREE.Object3D | null = null;
  /** The trees kit's scene, kept for probes: its nodes are "<species>-lod<n>". */
  private treesModel: THREE.Object3D | null = null;
  private figClips: THREE.AnimationClip[] = [];
  private figureRigs = new Map<string, THREE.Object3D>();
  private figStatic = new Map<string, THREE.Object3D>();
  private figMixer: THREE.AnimationMixer | null = null;
  /** Live figure actors: a rig clone, the action it plays, and for carriers the way it walks. */
  private figActors: Array<{ root: THREE.Object3D; action: THREE.AnimationAction; spot?: { x: number; z: number; yaw: number; reach: boolean; carrier: boolean; to: [number, number]; walk?: Walk } }> = [];
  private marketActors: typeof this.figActors = [];
  /** The twelve roles of people/granada's sheets, placed at their work around the valley. */
  private roleActors: typeof this.figActors = [];
  /** The mosque court's congregation: the imam, the rows of worshippers and the muezzin. */
  private prayActors: Array<{ root: THREE.Object3D; action: THREE.AnimationAction; muezzin?: boolean }> = [];
  private prayerSeeded = false;
  private lastRoleSig = "";
  private lastLook: ValleyLook | null = null;
  private lastHarvestSig = "";
  /** The landing's fishing boats, bobbing: each live instance's planted matrix and its own phase. */
  private boatParts: Array<{ im: THREE.InstancedMesh; index: number; base: THREE.Matrix4; phase: number }> = [];
  /** The market's banners stirring in the wind: the clone, its planted yaw and its own phase. */
  private bannerStirrers: Array<{ o: THREE.Object3D; yaw: number; phase: number }> = [];
  private readonly bobScratch = { bob: new THREE.Matrix4(), local: new THREE.Matrix4(), e: new THREE.Euler() };
  private marketSeeded = false;
  private legs!: THREE.InstancedMesh;
  private watchLegs!: THREE.InstancedMesh;
  private horseLegs!: THREE.InstancedMesh;
  private sheepLegs!: THREE.InstancedMesh;
  private oxLegs!: THREE.InstancedMesh;
  private goats!: THREE.InstancedMesh;
  private goatLegs!: THREE.InstancedMesh;
  private oxen!: THREE.InstancedMesh;
  private donkeys!: THREE.InstancedMesh;
  private donkeyLegs!: THREE.InstancedMesh;
  private camels!: THREE.InstancedMesh;
  private camelLegs!: THREE.InstancedMesh;
  // Which flock animal is a goat and where it sits in its own kind's mesh: fixed, so a frame writes it the same way every time.
  private flockGoat: boolean[] = [];
  private flockSlot: number[] = [];
  private walkTargets: Array<[number, number]> = [];
  private ring!: THREE.Mesh;
  private wheel!: THREE.Mesh;
  private wheelTurns = false;
  private codeMill: THREE.Mesh[] = [];
  private millModel: THREE.Object3D | null = null;
  private millModelLod1: THREE.Object3D | null = null;
  private millWheelLod1: THREE.Object3D | null = null;
  private townModel: THREE.Object3D | null = null;
  private landmarksModel: THREE.Object3D | null = null;
  private candidateModels: THREE.Object3D[] = [];
  private millWheel: THREE.Object3D | null = null;
  private worksWheel: THREE.Object3D | null = null;
  private worksWheels: THREE.Object3D[] = [];
  private townInstances: THREE.Mesh[] = [];
  private townLodActive = false;
  private lastLodUpdate = 0;
  private readonly models: string[] = [];
  private readonly modelFailures: string[] = [];
  private groundAtlas: THREE.Texture | null = null;
  private sierra: THREE.Mesh | null = null;
  private sierraMaps: { autumn: THREE.Texture; winter: THREE.Texture } | null = null;
  /** The painted sky: a dome that follows the camera, shown in place of the physical sky while its painting is had. */
  private skyDome: THREE.Mesh | null = null;
  private skyPaint: THREE.MeshBasicMaterial | null = null;
  private readonly skyTex = new Map<string, THREE.Texture>();
  private readonly skyLoading = new Set<string>();
  private skyWanted: string | null = null;
  private skyFailed = false;
  /** The painted surface tiles, by the procedural texture kind they answer (walls, roofs, timber, earth). */
  private readonly surfaceTiles = new Map<string, THREE.Texture>();
  /** The painted water tiles: the river's and the channels'. */
  private readonly waterTiles: { river: THREE.Texture | null; canal: THREE.Texture | null } = { river: null, canal: null };
  private waterNormalTex: THREE.DataTexture | null = null;
  private disposed = false;
  private carts!: THREE.InstancedMesh;
  private flocks!: THREE.InstancedMesh;
  private pastures: number[][] = [];
  private horses!: THREE.InstancedMesh;
  private riderBodies!: THREE.InstancedMesh;
  private riderHeads!: THREE.InstancedMesh;
  private riderRoads: Array<ReadonlyArray<readonly [number, number]>> = [];
  private watchBodies!: THREE.InstancedMesh;
  private watchHeads!: THREE.InstancedMesh;
  private watchGear!: THREE.InstancedMesh;
  private guardWalks: number[][] = [];
  private gatePosts: number[][] = [];
  private birds!: THREE.InstancedMesh;
  private cartRoads: Array<ReadonlyArray<readonly [number, number]>> = [];
  private lastTime = 0;
  private rain!: THREE.LineSegments;
  /** Each drift's own speed of fall and of sway, by season. */
  private static readonly DRIFT_MOTION = [
    { fall: 2.2, sway: 4, spin: 0.6 },
    null,
    { fall: 3.4, sway: 6, spin: 1.1 },
    { fall: 1.6, sway: 2.5, spin: 0.2 },
  ] as const;
  private readonly raycaster = new THREE.Raycaster();

  static async create(canvas: HTMLCanvasElement, textures: Map<TextureKind, TextureData>, options: ValleyOptions): Promise<ValleyRenderer> {
    const r = new ValleyRenderer();
    await r.init(canvas, textures, options);
    return r;
  }

  private async init(canvas: HTMLCanvasElement, textures: Map<TextureKind, TextureData>, options: ValleyOptions): Promise<void> {
    this.canvas = canvas;
    this.options = options;
    this.pixelRatioCap = options.maxPixelRatio;
    const preset = PRESETS[options.quality];
    const seed = options.seed;
    const renderer = new THREE.WebGPURenderer({ canvas, antialias: true, powerPreference: "high-performance", forceWebGL: false });
    await renderer.init();
    if (!(renderer.backend as unknown as { isWebGPUBackend?: boolean }).isWebGPUBackend) throw new Error("no-webgpu-backend");
    this.renderer = renderer;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    const scene = this.scene;

    // ---- Light ----
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
    scene.add(this.hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(preset.shadow, preset.shadow);
    const sc = sun.shadow.camera;
    const R = 430;
    sc.left = -R;
    sc.right = R;
    sc.top = R;
    sc.bottom = -R;
    sc.near = 100;
    sc.far = 2600;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.6;
    sun.shadow.radius = 1.6;
    sun.target.position.set(40, 0, 40);
    scene.add(sun, sun.target);
    this.sun = sun;
    scene.fog = new THREE.FogExp2(0xffffff, 0.00015);

    // ---- Sky: a physical sky with drifting cloud, and one prefiltered environment made from it for every season ----
    const sky = new SkyMesh();
    sky.scale.setScalar(20000);
    sky.frustumCulled = false;
    sky.mieCoefficient.value = 0.004;
    sky.mieDirectionalG.value = 0.82;
    sky.turbidity.value = 3;
    sky.rayleigh.value = 1.5;
    sky.sunPosition.value.set(...SEASON_LIGHT[0]!.sunDirection);
    const skyMaterial = sky.material as THREE.NodeMaterial;
    const skyColour = skyMaterial.colorNode as unknown as ReturnType<typeof vec4>;
    skyMaterial.colorNode = vec4(skyColour.rgb.mul(SKY_GAIN), 1);
    // The sun's disc is left out of the environment, where it would become a blot of light on everything.
    sky.showSunDisc.value = false;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(sky);
    const environment = pmrem.fromScene(envScene, 0, 1, 30000);
    sky.showSunDisc.value = true;
    this.disposables.push(pmrem, environment, sky.geometry, skyMaterial);
    this.sky = sky;
    scene.add(sky);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.18;

    // ---- The painted ground detail: one atlas of the tiles painted to the museum's brief (draft, AI-made) ----
    // It is media beside the models. The valley is whole without it: where it cannot be had the land keeps its own
    // colours with the procedural grain alone, and the failure is named in modelFailures.
    if (options.models && MODELS_AVAILABLE) {
      try {
        const atlas = await new THREE.TextureLoader().loadAsync(modelUrl("granada/ground-atlas.jpg"));
        atlas.colorSpace = THREE.SRGBColorSpace;
        atlas.wrapS = atlas.wrapT = THREE.ClampToEdgeWrapping;
        atlas.minFilter = THREE.LinearMipmapLinearFilter;
        atlas.magFilter = THREE.LinearFilter;
        atlas.anisotropy = 8;
        atlas.needsUpdate = true;
        this.disposables.push(atlas);
        this.groundAtlas = atlas;
        this.models.push("granada/ground-atlas");
      } catch (e) {
        this.modelFailures.push(`granada/ground-atlas: ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    // ---- The painted surface tiles: walls, roofs, timber and water, media beside the models like the atlas ----
    // The tiles are not seamless as delivered, so they are mirrored at their edges rather than repeated; a tile
    // that cannot be had leaves its surface procedural, and the failure is named. Each answers one texture kind,
    // so every wall in the valley shares the one lime-plaster file.
    if (options.models && MODELS_AVAILABLE) {
      const tile = async (file: string, tileMeters: number): Promise<THREE.Texture> => {
        const t = await new THREE.TextureLoader().loadAsync(modelUrl(file));
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
        t.repeat.set(1 / tileMeters, 1 / tileMeters);
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.anisotropy = 8;
        t.needsUpdate = true;
        this.disposables.push(t);
        return t;
      };
      const SURFACE_TILES: Array<[string, string, number]> = [
        ["plaster", "granada/tile-lime-plaster-wall-1536.webp", 4],
        ["roof", "granada/tile-clay-roof-1536.webp", 5],
        ["wood", "granada/tile-timber-planks-1536.webp", 1.6],
        ["ashlar", "granada/tile-rubble-stone-wall-1536.webp", 2.4],
        ["earth", "granada/tile-rammed-earth-wall-1536.webp", 6],
      ];
      for (const [kind, file, metres] of SURFACE_TILES) {
        try {
          this.surfaceTiles.set(kind, await tile(file, metres));
          this.models.push(file.replace("-1536.webp", ""));
        } catch (e) {
          this.modelFailures.push(`${file}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      for (const [which, file] of [["river", "granada/tile-river-water-1536.webp"], ["canal", "granada/tile-canal-water-1536.webp"]] as const) {
        try {
          this.waterTiles[which] = await tile(file, 1);
          this.models.push(file.replace("-1536.webp", ""));
        } catch (e) {
          this.modelFailures.push(`${file}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }

    // ---- Materials ----
    const maps = new Map<TextureKind, { map: THREE.DataTexture; normal: THREE.DataTexture }>();
    for (const [kind, t] of textures) {
      const mk = (data: Uint8Array, srgb: boolean) => {
        const tex = new THREE.DataTexture(data, t.size, t.size, THREE.RGBAFormat, THREE.UnsignedByteType);
        tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = 8;
        tex.repeat.set(1 / t.tileMeters, 1 / t.tileMeters);
        tex.needsUpdate = true;
        this.disposables.push(tex);
        return tex;
      };
      maps.set(kind, { map: mk(t.albedo, true), normal: mk(t.normal, false) });
    }
    const waterNormal = maps.get("water")?.normal;
    if (!waterNormal) throw new Error("the water texture is missing");
    this.waterNormalTex = waterNormal;
    for (const spec of MATERIALS) {
      const m = spec.id === "water" || spec.id === "canalwater" ? this.makeWater(spec, waterNormal) : spec.id === "foliage" ? this.makeFoliage(spec, seed) : this.makeStandard(spec, maps);
      this.materials.set(spec.id, m);
      this.disposables.push(m);
    }
    const mat = (id: SceneMaterialId) => this.materials.get(id)!;
    const add = (mesh: MeshData, material: SceneMaterialId, cast: boolean, receive = true): THREE.Mesh => {
      const g = geometryOf(mesh);
      this.disposables.push(g);
      const m = new THREE.Mesh(g, mat(material));
      m.castShadow = cast;
      m.receiveShadow = receive;
      scene.add(m);
      return m;
    };
    const addChunks = (chunks: Chunk[]): THREE.Mesh[] => chunks.map((c) => add(c.mesh, c.material, true));

    // ---- The painted sky: a dome inside the physical sky's reach, unfogged like the Sierra ----
    // The paintings are media beside the models, AI-made to the museum's brief (draft, pending the founder's look).
    // Until the one a season asks for has arrived the physical sky stays; once it has, the dome takes over and the
    // physical sky is hidden with its clouds — the painting carries the clouds itself. The physical sky still made
    // the environment map at startup and is never needed again.
    if (options.models && MODELS_AVAILABLE) {
      const domeGeo = new THREE.SphereGeometry(11500, 64, 32);
      const domeMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: true });
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.frustumCulled = false;
      dome.visible = false;
      scene.add(dome);
      this.skyDome = dome;
      this.skyPaint = domeMat;
      this.disposables.push(domeGeo, domeMat);
    }

    // ---- The painted Sierra: two strips, autumn and winter, on a far curtain behind the valley ----
    // They are media beside the models, AI-painted to the museum's brief (draft, pending the founder's look). While
    // they cannot be had the valley keeps the range its own code makes, as before; when they arrive the curtain
    // carries them instead, unlit and unfogged so the haze of the air does not wash the painting out.
    let sierraAutumn: THREE.Texture | null = null;
    let sierraWinter: THREE.Texture | null = null;
    if (options.models && MODELS_AVAILABLE) {
      try {
        const load = async (file: string) => {
          const t = await new THREE.TextureLoader().loadAsync(modelUrl(file));
          t.colorSpace = THREE.SRGBColorSpace;
          t.wrapS = THREE.ClampToEdgeWrapping;
          t.minFilter = THREE.LinearMipmapLinearFilter;
          t.magFilter = THREE.LinearFilter;
          t.anisotropy = 4;
          t.needsUpdate = true;
          return t;
        };
        [sierraAutumn, sierraWinter] = await Promise.all([load("granada/sierra-snow-range-autumn-4096x768.webp"), load("granada/sierra-snow-range-winter-4096x768.webp")]);
        this.disposables.push(sierraAutumn!, sierraWinter!);
        this.models.push("granada/sierra-strips");
      } catch (e) {
        sierraAutumn = sierraWinter = null;
        this.modelFailures.push(`granada/sierra-strips: ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    // ---- The land, the range, the water ----
    const earth = maps.get("earth");
    const earthData = textures.get("earth");
    if (!earth || !earthData) throw new Error("the earth texture is missing");
    const detail = this.detailOf(earth, earthData);
    const land = new THREE.Mesh(geometryOf(buildLand(seed)), this.makeLand(detail, seed));
    land.receiveShadow = true;
    this.disposables.push(land.geometry, land.material as THREE.Material);
    scene.add(land);
    const range = add(buildRange(seed), "prop", false, false);
    range.frustumCulled = false;
    if (sierraAutumn && sierraWinter) {
      range.visible = false;
      // A curtain standing east of the plain, as far again as the code-made range and twice as wide: one breadth of
      // the strip across it, the peaks rising to some 800 m, the foot of the painting tucked behind the land.
      const width = 12000;
      const height = width * (768 / 4096);
      const g = new THREE.PlaneGeometry(width, height, 48, 1);
      // The curtain sags away at its ends, a shallow arc round the valley, so it does not march with the camera.
      const posAttr = g.attributes.position!;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        posAttr.setZ(i, Math.pow(x / width, 2) * 2400);
      }
      const mat = new THREE.MeshBasicMaterial({ map: sierraAutumn, transparent: true, depthWrite: false, fog: false, side: THREE.FrontSide, toneMapped: true });
      const sierra = new THREE.Mesh(g, mat);
      // Its foot tucks behind the land's own rise; the painting's peaks then stand where the code-made ridge stood.
      sierra.position.set(3400, height / 2 - 120, 0);
      sierra.rotation.y = -Math.PI / 2;
      sierra.frustumCulled = false;
      this.disposables.push(g, mat);
      scene.add(sierra);
      this.sierra = sierra;
      this.sierraMaps = { autumn: sierraAutumn, winter: sierraWinter };
    }
    add(buildRiver(), "water", false);
    this.poolMesh = add(poolWater(), "canalwater", false);
    this.poolFloor = heightAt(POOL.x, POOL.z, seed);
    for (const id of Object.keys(CHANNELS)) {
      const w = channelWater(id, seed);
      this.channels.set(id, { head: add(w.head, "canalwater", false), tail: add(w.tail, "canalwater", false) });
    }
    this.addWaterfall(seed);

    // ---- What is built ----
    // The town's houses are models made ahead of time, where the host has them; the valley is then built without
    // houses of its own and told where each one stands. Without them it makes its houses itself, as before.
    const townData = options.models && MODELS_AVAILABLE ? await this.loadTown(options.art ?? null) : null;
    const town = townData?.pieces ?? null;
    const hill = town !== null && HILL_PIECES.every((name) => town.has(name));
    const works = town !== null && WORKS_PIECES.every((name) => town.has(name));
    const culture = town !== null && CULTURE_PIECES.every((name) => town.has(name));
    const port = town !== null && PORT_PIECES.every((name) => town.has(name));
    const scenery = buildScenery(seed, { authoredTown: town !== null, authoredHill: hill, authoredWorks: works, authoredCulture: culture, authoredPort: port });
    addChunks(scenery.chunks);
    this.meadowStone = addChunks(scenery.meadowChannel);
    this.houses = scenery.houses.map((h) => addChunks(h));
    if (townData) this.standTown(townData, scenery.kit);
    this.granary = addChunks(scenery.granary);
    this.codeMill = addChunks(scenery.mill);
    // The authored mill is fetched while the valley is already on screen, and takes the code-made one's place.
    if (options.models && MODELS_AVAILABLE) void this.loadMill(scenery.millAt);
    // The authored animals, when they can be fetched, take the place of the code-made shapes one kind at a time.
    if (options.models && MODELS_AVAILABLE) void this.loadAnimals();
    // The mill's wheel, on its axle: it turns while the west branch carries water.
    const wheelGeometry = geometryOf(scenery.wheel.mesh);
    this.disposables.push(wheelGeometry);
    this.wheel = new THREE.Mesh(wheelGeometry, mat("wood"));
    this.wheel.position.set(scenery.wheel.x, scenery.wheel.y, scenery.wheel.z);
    this.wheel.rotation.order = "YXZ";
    this.wheel.rotation.y = scenery.wheel.yaw;
    this.wheel.castShadow = true;
    scene.add(this.wheel);
    this.cartRoads = scenery.cartRoads;
    // Where people may walk: not through a house, the store, the mill or the mosque, not into the pool, and over the
    // river only by the bridge.
    this.walkable = walkGrid({ footprints: scenery.footprints, riverZ, riverHalf: RIVER_HALF, bridge: { x: BRIDGE.x, halfWidth: BRIDGE.width / 2 - 0.5 }, pool: POOL, bounds: { x0: BOUNDS.x0, x1: BOUNDS.x1, z0: BOUNDS.z0, z1: BOUNDS.z1 } });

    // ---- Things drawn many times ----
    const rng = new Rng(seed);
    const instanced = (mesh: MeshData, material: SceneMaterialId, capacity: number, shadow: boolean, dynamic = false): THREE.InstancedMesh => {
      const g = geometryOf(mesh);
      this.disposables.push(g);
      const im = new THREE.InstancedMesh(g, mat(material), capacity);
      im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3).fill(1), 3);
      im.count = 0;
      im.castShadow = shadow;
      im.receiveShadow = true;
      im.frustumCulled = false;
      if (dynamic) im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(im);
      return im;
    };
    const fill = (im: THREE.InstancedMesh, spots: number[][], yScale = 1, tint?: (i: number) => Rgb) => {
      const a = im.instanceMatrix.array as Float32Array;
      const c = im.instanceColor!.array as Float32Array;
      spots.forEach((s, i) => {
        instanceMatrix(a, i * 16, s[0]!, s[1]!, s[2]!, s[3]!, s[4]!, s[4]! * yScale, s[4]!);
        const t = tint?.(i) ?? [1, 1, 1];
        c.set(t, i * 3);
      });
      im.count = spots.length;
      im.instanceMatrix.needsUpdate = true;
      im.instanceColor!.needsUpdate = true;
    };
    const grove = (kind: TreeKind, spots: number[][], near: MeshData, far: MeshData) => {
      if (!spots.length) return;
      this.groves.push({ kind, spots, near: instanced(near, "foliage", spots.length, true, true), far: instanced(far, "foliage", spots.length, false, true), tints: new Float32Array(spots.length * 3) });
    };
    const halfOf = (spots: number[][], which: number) => spots.filter((_, i) => i % 2 === which);
    for (const which of [0, 1]) {
      grove("broad", halfOf(scenery.trees, which), broadTree(seed + which, false), broadTree(seed, true));
      grove("citrus", halfOf(scenery.citrus, which), orchardTree(seed + which, false), orchardTree(seed, true));
      grove("almond", halfOf(scenery.almonds, which), orchardTree(seed + 2 + which, false), orchardTree(seed, true));
    }
    grove("scrub", scenery.scrub, orchardTree(seed + 5, false), orchardTree(seed, true));
    grove("citrus", scenery.gardens, orchardTree(seed + 7, false), orchardTree(seed, true));
    grove("poplar", scenery.poplars, poplarTree(false), poplarTree(true));
    grove("cypress", scenery.cypresses, cypressTree(false), cypressTree(true));
    // Vines on their trellises: the orchard tree stands in until the kit's vine arrives.
    grove("vine", scenery.vines, orchardTree(seed + 9, false), orchardTree(seed, true));
    fill(instanced(palmMesh(rng.fork("palm")), "foliage", scenery.palms.length + 1, true), scenery.palms, 1, () => [0.62, 0.7, 0.5]);
    fill(instanced(stallMesh(rng.fork("stall")), "prop", scenery.stalls.length + 1, true), scenery.stalls);
    fill(instanced(awningMesh(), "fabric", scenery.stalls.length + 1, true), scenery.stalls, 1, (i) => (i % 3 === 0 ? [0.75, 0.2, 0.16] : i % 3 === 1 ? [0.16, 0.42, 0.5] : [0.86, 0.66, 0.24]));
    this.oliveSpots = scenery.olives;
    this.olives = instanced(oliveTree(seed), "foliage", scenery.olives.length + 1, true);
    fill(this.olives, scenery.olives);
    // The trees kit may have arrived while the town loaded; now that the groves and the olives
    // exist, swap their code-made geometry for the authored species.
    if (this.treesModel) {
      this.applyTreeKit(this.treesModel);
      this.treesModel = null;
      this.models.push("granada/trees");
    }

    // Crops: places for wheat and for vegetables in each field that can be sown.
    const wheatGeo = wheatTuft();
    const vegGeo = vegetablePlant();
    for (const id of Object.keys(FIELDS)) {
      const wheatSpots = id === "olive-terrace" ? new Float32Array(0) : cropSpots(id, WHEAT_SPACING, seed);
      const vegSpots = id === "olive-terrace" ? new Float32Array(0) : cropSpots(id, VEG_SPACING, seed + 1);
      const wheat = instanced(wheatGeo, "foliage", wheatSpots.length / 5 + 1, false);
      const veg = instanced(vegGeo, "foliage", vegSpots.length / 5 + 1, false);
      // Each field's soil has a material of its own, so that it can darken when sown and pale to stubble.
      const soil = this.makeSoil(detail);
      this.disposables.push(soil.material);
      const g = geometryOf(fieldGround(id, seed));
      this.disposables.push(g);
      const ground = new THREE.Mesh(g, soil.material);
      ground.receiveShadow = true;
      scene.add(ground);
      this.crops.set(id, { wheat, veg, wheatSpots, vegSpots, soil, shown: "" });
    }
    (mat("foliage") as THREE.MeshStandardMaterial).side = THREE.DoubleSide;

    // Scaffolding for what is being built: poles round a house lot or the granary.
    const pole = new THREE.BoxGeometry(0.22, 1, 0.22);
    pole.translate(0, 0.5, 0);
    this.disposables.push(pole);
    this.scaffold = new THREE.InstancedMesh(pole, mat("wood"), 80);
    this.scaffold.count = 0;
    this.scaffold.castShadow = true;
    scene.add(this.scaffold);

    // Where the player is thinking of building: a ring and a faint disc laid on the land, drawn over everything.
    const ringGeometry = new THREE.RingGeometry(0.9, 1, 48);
    ringGeometry.rotateX(-Math.PI / 2);
    const discGeometry = new THREE.CircleGeometry(0.9, 48);
    discGeometry.rotateX(-Math.PI / 2);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x4fd06a, transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide });
    const discMaterial = new THREE.MeshBasicMaterial({ color: 0x4fd06a, transparent: true, opacity: 0.28, depthTest: false, side: THREE.DoubleSide });
    this.disposables.push(ringGeometry, discGeometry, ringMaterial, discMaterial);
    this.ghost = new THREE.Mesh(ringGeometry, ringMaterial);
    this.ghostFill = new THREE.Mesh(discGeometry, discMaterial);
    for (const m of [this.ghost, this.ghostFill]) {
      m.visible = false;
      m.renderOrder = 20;
      m.frustumCulled = false;
      scene.add(m);
    }

    // Ox-carts on the roads.
    this.carts = instanced(scenery.cart, "prop", CARTS, true, true);
    this.carts.count = CARTS;
    this.oxLegs = instanced(oxLeg(), "prop", CARTS * 4, true, true);
    this.oxLegs.count = CARTS * 4;
    // The ox itself is a shape of its own, so the authored one can take its place: it moves exactly with its cart.
    this.oxen = instanced(oxBody(), "prop", CARTS, true, true);
    this.oxen.count = CARTS;

    // Flocks at graze, riders on the roads, the watch on the hill's wall and at its gate, birds over the valley.
    this.pastures = scenery.pastures;
    this.riderRoads = scenery.riderRoads;
    this.guardWalks = scenery.guardWalks;
    this.gatePosts = scenery.gatePosts;
    const paint = (im: THREE.InstancedMesh, count: number, tint: (i: number) => Rgb) => {
      const c = im.instanceColor!.array as Float32Array;
      for (let i = 0; i < count; i++) c.set(tint(i), i * 3);
      im.count = count;
      im.instanceColor!.needsUpdate = true;
    };
    // A flock is sheep and goats together, as they graze to this day. Which animal is which never changes, so the
    // two meshes are written without waste: each kind's instances packed in the order the animals come.
    const flockTotal = this.pastures.length * FLOCK;
    let sheepCount = 0;
    let goatCount = 0;
    for (let i = 0; i < flockTotal; i++) {
      const goat = (i * 11 + 5) % 9 < 2;
      this.flockGoat.push(goat);
      this.flockSlot.push(goat ? goatCount++ : sheepCount++);
    }
    this.flocks = instanced(sheep(), "prop", Math.max(1, sheepCount), true, true);
    paint(this.flocks, sheepCount, (i) => FLEECE[(i * 7 + (i % 5)) % FLEECE.length]!);
    this.sheepLegs = instanced(sheepLeg(), "prop", Math.max(1, sheepCount * 4), true, true);
    this.sheepLegs.count = sheepCount * 4;
    this.goats = instanced(sheep(), "prop", Math.max(1, goatCount), true, true);
    paint(this.goats, goatCount, (i) => GOAT_TINTS[(i * 5 + (i % 3)) % GOAT_TINTS.length]!);
    this.goatLegs = instanced(sheepLeg(), "prop", Math.max(1, goatCount * 4), true, true);
    this.goatLegs.count = goatCount * 4;
    // A donkey or two graze with the flocks, as donkeys do: they keep the sheep off worse harm.
    this.donkeys = instanced(donkey(), "prop", Math.max(1, this.pastures.length), true, true);
    paint(this.donkeys, this.pastures.length, (i) => DONKEY_TINTS[i % DONKEY_TINTS.length]!);
    this.donkeyLegs = instanced(horseLeg(), "prop", Math.max(1, this.pastures.length * 4), true, true);
    paint(this.donkeyLegs, this.pastures.length * 4, (i) => DONKEY_TINTS[Math.floor(i / 4) % DONKEY_TINTS.length]!);
    // Camels pace the roads, as a caravan does, on the side away from the riders.
    this.camels = instanced(camel(), "prop", CAMELS, true, true);
    paint(this.camels, CAMELS, (i) => CAMEL_TINTS[i % CAMEL_TINTS.length]!);
    this.camelLegs = instanced(camelLeg(), "prop", CAMELS * 4, true, true);
    paint(this.camelLegs, CAMELS * 4, (i) => CAMEL_TINTS[Math.floor(i / 4) % CAMEL_TINTS.length]!);
    paint(this.oxen, CARTS, (i) => OX_TINTS[i % OX_TINTS.length]!);
    paint(this.oxLegs, CARTS * 4, (i) => OX_TINTS[Math.floor(i / 4) % OX_TINTS.length]!);
    this.horses = instanced(horse(), "prop", RIDERS, true, true);
    paint(this.horses, RIDERS, (i) => COATS[i % COATS.length]!);
    this.riderBodies = instanced(personBodyMesh(), "prop", RIDERS, true, true);
    this.horseLegs = instanced(horseLeg(), "prop", RIDERS * 4, true, true);
    paint(this.horseLegs, RIDERS * 4, (i) => COATS[Math.floor(i / 4) % COATS.length]!);
    paint(this.riderBodies, RIDERS, (i) => ROBE_TINTS[(i * 3 + 1) % ROBE_TINTS.length]!);
    this.riderHeads = instanced(personHeadMesh(), "prop", RIDERS, false, true);
    this.riderHeads.count = RIDERS;
    const watch = this.guardWalks.length + this.gatePosts.length;
    this.watchBodies = instanced(personBody(), "prop", Math.max(1, watch), true, true);
    this.watchLegs = instanced(personLeg(), "prop", Math.max(1, watch) * 2, true, true);
    this.watchLegs.count = watch * 2;
    paint(this.watchBodies, watch, () => [0.5, 0.14, 0.1]);
    this.watchHeads = instanced(personHeadMesh(), "prop", Math.max(1, watch), false, true);
    this.watchHeads.count = watch;
    this.watchGear = instanced(guardGear(), "prop", Math.max(1, watch), true, true);
    this.watchGear.count = watch;
    this.birds = instanced(bird(), "prop", BIRDS, false, true);
    this.birds.count = BIRDS;

    // People.
    this.bodies = instanced(personBody(), "prop", WALKERS + HARVESTERS, true, true);
    this.legs = instanced(personLeg(), "prop", (WALKERS + HARVESTERS) * 2, true, true);
    this.strides = new Float32Array(WALKERS + HARVESTERS);
    this.heads = instanced(personHeadMesh(), "prop", WALKERS + HARVESTERS, false, true);
    // What a harvest brings out: ladders against the olive trees, and baskets where the pickers are.
    this.ladders = instanced(ladder(), "prop", 16, true, true);
    this.baskets = instanced(basket(), "prop", BASKETS, true, true);
    const tint = this.bodies.instanceColor!.array as Float32Array;
    for (let i = 0; i < WALKERS; i++) tint.set(ROBE_TINTS[i % ROBE_TINTS.length]!, i * 3);
    this.bodies.instanceColor!.needsUpdate = true;

    // The ring round a chosen field, and the rain.
    const ringGeo = new THREE.RingGeometry(0.982, 1, 96);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.9, depthWrite: false, depthTest: false, fog: false });
    this.ring = new THREE.Mesh(ringGeo, ringMat);
    this.ring.renderOrder = 6;
    this.ring.visible = false;
    scene.add(this.ring);
    const drops = new Float32Array(2600 * 6);
    for (let i = 0; i < 2600; i++) {
      const x = rng.range(-520, 620);
      const y = rng.range(0, 260);
      const z = rng.range(-300, 380);
      drops.set([x, y, z, x - 0.9, y - 4.5, z + 0.4], i * 6);
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(drops, 3));
    const rainMat = new THREE.LineBasicMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.22, fog: false });
    this.rain = new THREE.LineSegments(rainGeo, rainMat);
    this.rain.visible = false;
    this.rain.frustumCulled = false;
    scene.add(this.rain);
    this.disposables.push(ringGeo, ringMat, rainGeo, rainMat);
    // The seasons in the air: one instanced mesh each, of small flat flakes at random angles that the whole cloud
    // carries down and sideways (render). Leaves in autumn and snow in winter; nothing in spring or summer, so that
    // nothing but snow ever looks like snow (founder, 29 November 2026: snow only in winter).
    const driftOf = (count: number, size: number, colours: [number, number, number][], seedName: string) => {
      const r = rng.fork(seedName);
      const geo = new THREE.PlaneGeometry(size, size * 0.62);
      const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.92, fog: true, depthWrite: false });
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      const m4 = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const e = new THREE.Euler();
      const c = new THREE.Color();
      for (let i = 0; i < count; i++) {
        e.set(r.range(0, Math.PI), r.range(0, Math.PI), r.range(0, Math.PI));
        q.setFromEuler(e);
        const k = r.range(0.7, 1.3);
        m4.compose(new THREE.Vector3(r.range(-420, 560), r.range(0, 240), r.range(-260, 340)), q, new THREE.Vector3(k, k, k));
        mesh.setMatrixAt(i, m4);
        const [cr, cg, cb] = colours[Math.floor(r.range(0, colours.length))]!;
        mesh.setColorAt(i, c.setRGB(cr, cg, cb, THREE.SRGBColorSpace));
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 4;
      scene.add(mesh);
      this.disposables.push(geo, mat);
      return mesh;
    };
    // Fewer flakes and leaves at the lighter presets: the same weather, drawn more simply.
    const airShare = { low: 0.35, medium: 0.65, high: 1 }[this.options.quality] ?? 1;
    this.drift[2] = driftOf(Math.round(2600 * airShare), 1.1, [[0.85, 0.42, 0.12], [0.72, 0.3, 0.1], [0.9, 0.66, 0.2], [0.6, 0.38, 0.16]], "leaves");
    this.drift[3] = driftOf(Math.round(5200 * airShare), 0.45, [[1, 1, 1], [0.94, 0.96, 1]], "snow");
    // Night lights, as a Nasrid town of about 1475 was lit: candle and oil-lamp light in the small windows of the
    // houses, set in their walls; a lamp hung by some doors, with a pool of warm light on the ground beneath it; lamps
    // at the mosque's doors and in its court. Each light has its own hour to be lit and put out, so the town comes
    // alight at dusk, grows dim late in the night, and wakes a little before dawn (setClock).
    const gr = rng.fork("windows");
    const windows: Array<{ m: THREE.Matrix4; at: number }> = [];
    const lamps: Array<{ m: THREE.Matrix4; at: number }> = [];
    const pools: Array<{ m: THREE.Matrix4; at: number }> = [];
    const place = (x: number, y: number, z: number, yaw: number, sx = 1, sy = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(sx, sy, 1));
    // A house's size, from its piece's geometry in the kit; a modest house where there is no kit.
    const sizeOf = new Map<string, THREE.Box3>();
    if (townData) for (const [piece, parts] of townData.pieces) {
      const box = new THREE.Box3();
      for (const part of parts) {
        part.geometry.computeBoundingBox();
        box.union(part.geometry.boundingBox!);
      }
      sizeOf.set(piece, box);
    }
    const houses: Array<{ x: number; y: number; z: number; yaw: number; s: number; box: THREE.Box3 }> = [];
    for (const p of scenery.kit ?? []) {
      if (!p.piece.startsWith("house")) continue;
      const box = sizeOf.get(p.piece);
      if (box) houses.push({ x: p.x, y: p.y, z: p.z, yaw: p.yaw, s: p.scale, box });
    }
    if (houses.length === 0) for (let i = 0; i < 64; i++) {
      const [hx, hz] = this.homeOf(i);
      houses.push({ x: hx, y: heightAt(hx, hz, seed), z: hz, yaw: gr.range(0, Math.PI * 2), s: 1, box: new THREE.Box3(new THREE.Vector3(-3, 0, -3), new THREE.Vector3(3, 4.5, 3)) });
    }
    for (const h of houses) {
      const { min, max } = h.box;
      const w = (max.x - min.x) * h.s;
      const d = (max.z - min.z) * h.s;
      const height = (max.y - min.y) * h.s;
      const cos = Math.cos(h.yaw), sin = Math.sin(h.yaw);
      // A point on the house, in its own frame (u across, v up, n out of a face), turned and set on the world.
      const onHouse = (u: number, v: number, n: number, face: number) => {
        // Faces: 0 front (+z), 1 back (-z), 2 side (+x).
        const lx = face === 2 ? n : u;
        const lz = face === 0 ? n : face === 1 ? -n : u;
        return [h.x + lx * cos + lz * sin, h.y + min.y * h.s + v, h.z - lx * sin + lz * cos] as const;
      };
      const faceYaw = (face: number) => h.yaw + (face === 0 ? 0 : face === 1 ? Math.PI : Math.PI / 2);
      // Two or three small windows on two walls, at the height of a lit room: a ground floor, or an upper one.
      const count = 2 + (gr.range(0, 1) < 0.4 ? 1 : 0);
      for (let k = 0; k < count; k++) {
        const face = k === 0 ? 0 : gr.range(0, 1) < 0.5 ? 1 : 2;
        const half = (face === 2 ? d : w) / 2;
        const out = (face === 2 ? w : d) / 2 + 0.04;
        const [x, y, z] = onHouse(gr.range(-half * 0.55, half * 0.55), Math.min(height * 0.72, gr.range(1.3, Math.max(1.6, height * 0.7))), out, face);
        windows.push({ m: place(x, y, z, faceYaw(face), gr.range(0.45, 0.7), gr.range(0.6, 0.9)), at: gr.range(0, 1) });
      }
      // A lamp by the door of some houses, and its pool of light on the ground.
      if (gr.range(0, 1) < 0.4) {
        const [x, y, z] = onHouse(w * 0.28, 2.2, d / 2 + 0.3, 0);
        lamps.push({ m: place(x, y, z, faceYaw(0)), at: gr.range(0, 0.6) });
        const [gx, , gz] = onHouse(w * 0.2, 0, d / 2 + 1.6, 0);
        pools.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(gx, heightAt(gx, gz, seed) + 0.06, gz), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), new THREE.Vector3(1, 1, 1)), at: lamps[lamps.length - 1]!.at });
      }
    }
    // The mosque: lamps at its doors and round its court, lit from dusk through the night prayer and again for Fajr.
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const x = MOSQUE[0] + Math.cos(ang) * 9, z = MOSQUE[1] - 10 + Math.sin(ang) * 7;
      lamps.push({ m: place(x, heightAt(x, z, seed) + 2.6, z, 0), at: 0 });
      pools.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(x, heightAt(x, z, seed) + 0.06, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), new THREE.Vector3(1, 1, 1)), at: 0 });
    }
    const warm = (k: number) => new THREE.Color(1, 0.7, 0.34).multiplyScalar(k);
    const lightMesh = (geo: THREE.BufferGeometry, mat: THREE.Material, list: Array<{ m: THREE.Matrix4; at: number }>) => {
      const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
      list.forEach((l, i) => mesh.setMatrixAt(i, l.m));
      mesh.count = list.length;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = false;
      mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    };
    const windowGeo = new THREE.PlaneGeometry(1, 1);
    this.glowMat = new THREE.MeshBasicMaterial({ color: warm(2.6), transparent: true, opacity: 0, fog: true, toneMapped: false, side: THREE.DoubleSide });
    this.glows = lightMesh(windowGeo, this.glowMat, windows);
    const lampGeo = new THREE.SphereGeometry(0.22, 8, 6);
    this.lampMat = new THREE.MeshBasicMaterial({ color: warm(4), transparent: true, opacity: 0, fog: true, toneMapped: false });
    this.lamps = lightMesh(lampGeo, this.lampMat, lamps);
    // The pool of light: a soft warm disc on the ground, brightest in the middle, added to what lies there.
    const poolGeo = new THREE.CircleGeometry(4.2, 24);
    const fall = new Float32Array(poolGeo.attributes.position!.count);
    for (let i = 0; i < fall.length; i++) {
      const x = poolGeo.attributes.position!.getX(i), y = poolGeo.attributes.position!.getY(i);
      fall[i] = Math.max(0, 1 - Math.hypot(x, y) / 4.2) ** 2;
    }
    poolGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array([...fall].flatMap((f) => [f, f * 0.72, f * 0.4])), 3));
    this.poolMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, toneMapped: false });
    this.pools = lightMesh(poolGeo, this.poolMat, pools);
    this.lightAt = { windows: windows.map((l) => l.at), lamps: lamps.map((l) => l.at), pools: pools.map((l) => l.at) };
    this.lightMatrices = { windows: windows.map((l) => l.m), lamps: lamps.map((l) => l.m), pools: pools.map((l) => l.m) };
    this.disposables.push(windowGeo, this.glowMat, lampGeo, this.lampMat, poolGeo, this.poolMat);
    const lanternGeo = new THREE.SphereGeometry(0.28, 8, 6);
    this.lanternMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.66, 0.3).multiplyScalar(4), transparent: true, opacity: 0, fog: true, toneMapped: false });
    this.lanterns = new THREE.InstancedMesh(lanternGeo, this.lanternMat, CARTS);
    this.lanterns.visible = false;
    this.lanterns.frustumCulled = false;
    scene.add(this.lanterns);
    this.disposables.push(lanternGeo, this.lanternMat);
    // The lantern's body: an iron cage with a cap, hung at the cart's front where the glow sits by night.
    const cageGeo = new THREE.CylinderGeometry(0.2, 0.24, 0.34, 6, 1, true);
    const cageMat = new THREE.MeshStandardMaterial({ color: 0x2c2118, roughness: 0.55, metalness: 0.6, side: THREE.DoubleSide });
    const capGeo = new THREE.ConeGeometry(0.26, 0.14, 6);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x3a2c1c, roughness: 0.7, metalness: 0.3 });
    const cage = new THREE.InstancedMesh(cageGeo, cageMat, CARTS);
    const cap = new THREE.InstancedMesh(capGeo, capMat, CARTS);
    cage.frustumCulled = cap.frustumCulled = false;
    scene.add(cage, cap);
    this.cartLanterns = cage;
    this.cartLanternCaps = cap;
    this.disposables.push(cageGeo, cageMat, capGeo, capMat);

    // ---- After the picture is drawn: corners darkened where things meet (High), and a little glow (Medium and High) ----
    if (preset.occlusion || preset.glow) {
      const pipeline = new THREE.RenderPipeline(renderer);
      const scenePass = pass(scene, this.camera, { samples: 4 });
      if (preset.occlusion) {
        const prePass = pass(scene, this.camera, { samples: 1 });
        prePass.setMRT(mrt({ output: normalView }));
        const aoPass = ao(prePass.getTextureNode("depth"), prePass.getTextureNode(), this.camera);
        aoPass.resolutionScale = 0.5;
        aoPass.radius.value = 3.2;
        aoPass.thickness.value = 1.6;
        aoPass.distanceExponent.value = 1.2;
        aoPass.samples.value = 12;
        scenePass.contextNode = builtinAOContext(aoPass.getTextureNode().sample(screenUV).r);
      }
      const lit = scenePass.getTextureNode("output");
      pipeline.outputNode = preset.glow ? lit.add(bloom(lit, 0.1, 0.5, 1.5)) : lit;
      this.pipeline = pipeline;
    }
    this.setSeason(0);
    this.resize();
  }

  /**
   * Leaves. A crown is drawn as a few rounded heads; what makes it read as foliage is the dapple of lit leaf and
   * shadowed gap over it. That dapple is a small picture made here, of soft light and dark blots, laid over every
   * crown from three sides (so it needs no unwrapping) and multiplied into the crown's own light and shade.
   */
  private makeFoliage(spec: MaterialSpec, seed: number): THREE.Material {
    const size = 128;
    const rng = new Rng(hash32("leaves", seed >>> 0));
    const field = new Float32Array(size * size);
    // Blots of two sizes, wrapped at the edges so that the picture repeats without a seam.
    for (let k = 0; k < 420; k++) {
      const cx = rng.range(0, size);
      const cy = rng.range(0, size);
      const r = k < 60 ? rng.range(9, 17) : rng.range(2.5, 6);
      const lift = (k % 2 ? 1 : -1) * (k < 60 ? 0.35 : 0.55);
      const reach = Math.ceil(r);
      for (let dy = -reach; dy <= reach; dy++) {
        for (let dx = -reach; dx <= reach; dx++) {
          const d = Math.hypot(dx, dy) / r;
          if (d >= 1) continue;
          const x = (((Math.round(cx) + dx) % size) + size) % size;
          const y = (((Math.round(cy) + dy) % size) + size) % size;
          field[y * size + x]! += lift * (1 - d * d);
        }
      }
    }
    const data = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      // From deep shade between the leaves to full light on them.
      const v = Math.max(0.42, Math.min(1.18, 0.86 + field[i]! * 0.42));
      const byte = Math.round((v / 1.18) * 255);
      data.set([byte, byte, byte, 255], i * 4);
    }
    const leaves = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
    leaves.colorSpace = THREE.NoColorSpace;
    leaves.wrapS = leaves.wrapT = THREE.RepeatWrapping;
    leaves.generateMipmaps = true;
    leaves.minFilter = THREE.LinearMipmapLinearFilter;
    leaves.magFilter = THREE.LinearFilter;
    leaves.anisotropy = 4;
    leaves.needsUpdate = true;
    this.disposables.push(leaves);
    const m = new THREE.MeshStandardNodeMaterial({ color: color(spec.color), roughness: spec.roughness, metalness: spec.metalness, vertexColors: true, side: THREE.DoubleSide });
    // 1.18 is the brightest the picture holds; a crown's own colour is multiplied in after this, tree by tree.
    m.colorNode = triplanarTexture(texture(leaves), null, null, float(0.42)).rgb.mul(1.18);
    // Wind: everything that grows leans a little and comes back, more the higher it stands, each plant in its own
    // time. The clock is the water's, which stands still for a visitor who has asked for less motion.
    const phase = float(instanceIndex).mul(1.7);
    // The height is counted only as far as a tall tree's top. A plant drawn in its own frame is measured from its
    // foot; one that is part of a piece of scenery is measured from the sea, and on the hill, ninety metres up, the
    // square of that bent every cypress to the ground. Past the limit a plant sways whole and no longer leans.
    const height = min(positionLocal.y, float(14));
    const lean = height.mul(height).mul(0.0035);
    m.positionNode = positionLocal.add(vec3(sin(this.waterTime.mul(1.3).add(phase)).mul(lean), 0, sin(this.waterTime.mul(0.9).add(phase.mul(0.6))).mul(lean).mul(0.7)));
    return m;
  }

  /** One of the trees kit's nodes as a BufferGeometry the foliage material can instance: position, normal and a three-channel vertex colour. */
  private treeGeometry(model: THREE.Object3D, name: string): THREE.BufferGeometry | null {
    const hits: THREE.Mesh[] = [];
    model.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o.name === name) hits.push(o as THREE.Mesh);
    });
    const found = hits[0];
    if (!found) return null;
    const src = found.geometry;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", src.getAttribute("position")!);
    g.setAttribute("normal", src.getAttribute("normal")!);
    const col = src.getAttribute("color");
    const count = src.getAttribute("position")!.count;
    const rgb = new Float32Array(count * 3).fill(1);
    if (col) for (let i = 0; i < count; i++) { rgb[i * 3] = col.getX(i); rgb[i * 3 + 1] = col.getY(i); rgb[i * 3 + 2] = col.getZ(i); }
    g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    if (src.index) g.setIndex(src.index);
    return g;
  }

  /**
   * The trees kit arrived: every grove keeps its spots, matrices and seasonal tints and only changes
   * its geometry — the near meshes take the species' lod0, the far ones its lod1. The code-made trees
   * were the fallback until now; the olives, which stand outside the groves, take the olive's lod0.
   */
  private applyTreeKit(model: THREE.Object3D): void {
    const SPECIES: Record<TreeKind, string> = { broad: "broad", citrus: "citrus", almond: "almond", poplar: "poplar", cypress: "cypress", scrub: "pine", vine: "vine" };
    const cache = new Map<string, THREE.BufferGeometry | null>();
    const geo = (name: string): THREE.BufferGeometry | null => {
      if (!cache.has(name)) cache.set(name, this.treeGeometry(model, name));
      return cache.get(name)!;
    };
    let swapped = 0;
    for (const g of this.groves) {
      const sp = SPECIES[g.kind];
      const lod0 = geo(`${sp}-lod0`);
      const lod1 = geo(`${sp}-lod1`);
      if (!lod0 || !lod1) continue;
      for (const [im, gg] of [[g.near, lod0], [g.far, lod1]] as const) {
        const old = im.geometry;
        im.geometry = gg;
        old.dispose();
      }
      swapped++;
    }
    const olive = geo("olive-lod0");
    if (olive && this.olives) {
      const old = this.olives.geometry;
      this.olives.geometry = olive;
      old.dispose();
      swapped++;
    }
    if (!swapped) this.modelFailures.push("granada/trees: no grove matched a kit node");
  }

  private makeStandard(spec: MaterialSpec, maps: Map<TextureKind, { map: THREE.DataTexture; normal: THREE.DataTexture }>): THREE.Material {
    const tex = spec.texture ? maps.get(spec.texture) : undefined;
    // A painted tile that arrived answers its kind in place of the procedural albedo; the procedural normal stays.
    // Not on the roads ("earth"): the painted earth tile is a red-ochre rammed-earth wall, and on a road's ribbon it
    // drew a red band across the valley. A road keeps its own sandy colour on the procedural earth.
    const painted = spec.texture && spec.id !== "earth" ? this.surfaceTiles.get(spec.texture) : undefined;
    const m = new THREE.MeshStandardMaterial({ color: color(spec.color), roughness: spec.roughness, metalness: spec.metalness, vertexColors: true, map: painted ?? tex?.map ?? null, normalMap: tex?.normal ?? null });
    if (spec.emissive) {
      m.emissive = color(spec.emissive);
      m.emissiveIntensity = 0.4;
      if (tex) m.emissiveMap = tex.map;
    }
    return m;
  }

  /** The earth texture as fine grain and as broad patches, both about 1, to multiply a colour by. */
  private detailOf(earth: { map: THREE.DataTexture; normal: THREE.DataTexture }, data: TextureData) {
    // Mean of the tile, in linear light, so that multiplying by it does not darken or tint the land.
    const mean = [0, 0, 0];
    const lin = (v: number) => Math.pow(v / 255, 2.2);
    for (let i = 0; i < data.albedo.length; i += 4 * 97) for (let c = 0; c < 3; c++) mean[c]! += lin(data.albedo[i + c]!);
    const n = Math.ceil(data.albedo.length / (4 * 97));
    const p = positionWorld.xz;
    const grain = texture(earth.map, p.div(data.tileMeters)).rgb.div(vec3(mean[0]! / n, mean[1]! / n, mean[2]! / n));
    const patches = texture(earth.map, p.div(data.tileMeters * 19)).g.div(mean[1]! / n);
    return { colour: mix(vec3(1, 1, 1), grain, 0.5).mul(mix(float(0.86), float(1.14), patches.clamp(0, 2).mul(0.5))), normal: normalMap(texture(earth.normal, p.div(data.tileMeters)), vec2(0.7, 0.7)) };
  }

  /**
   * The land. Its plots are drawn by the material from a table of one texel per plot, so their borders and their
   * rows stay sharp however near the camera comes; off the plain the land takes the colour its points carry.
   */
  private makeLand(detail: ReturnType<ValleyRenderer["detailOf"]>, seed: number): THREE.Material {
    const table = plotTable(seed);
    // Where the dirt roads and the banks are, one byte of cover each, for the painted slots to answer.
    const mask = surfaceMask();
    const surfMaskTex = new THREE.DataTexture(mask.data, mask.width, mask.height, THREE.RGBAFormat, THREE.UnsignedByteType);
    surfMaskTex.colorSpace = THREE.NoColorSpace;
    surfMaskTex.magFilter = surfMaskTex.minFilter = THREE.LinearFilter;
    surfMaskTex.generateMipmaps = false;
    surfMaskTex.needsUpdate = true;
    this.disposables.push(surfMaskTex);
    const lookup = (data: Uint8Array, srgb: boolean) => {
      const t = new THREE.DataTexture(data, table.width, table.height, THREE.RGBAFormat, THREE.UnsignedByteType);
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.magFilter = t.minFilter = THREE.NearestFilter;
      t.generateMipmaps = false;
      t.needsUpdate = true;
      this.disposables.push(t);
      return t;
    };
    const G = PLOT_GRID;
    const p = positionWorld.xz;
    const u = p.x.mul(G.ax).add(p.y.mul(G.az)).div(G.du);
    const v = p.y.mul(G.ax).sub(p.x.mul(G.az)).div(G.dv);
    const st = vec2(floor(u), floor(v)).sub(vec2(G.u0, G.v0)).add(0.5).div(vec2(G.w, G.h));
    const baseTexel = texture(lookup(table.base, true), st);
    const ground = baseTexel.rgb;
    const rowColour = texture(lookup(table.row, true), st).rgb;
    const params = texture(lookup(table.params, false), st);
    const fu = fract(u);
    const fv = fract(v);
    // Metres to the plot's border, and metres across its rows.
    const edge = min(min(fu, fu.oneMinus()).mul(G.du), min(fv, fv.oneMinus()).mul(G.dv));
    const phase = mix(fu.mul(G.du), fv.mul(G.dv), params.b).div(params.g.mul(12).max(0.5));
    // Far off, where a row is narrower than a pixel, the rows give way to their average.
    const sharp = smoothstep(0.2, 0.7, fwidth(phase)).oneMinus();
    const rows = mix(float(0.5), smoothstep(0.3, 0.7, sin(phase.mul(Math.PI * 2)).mul(0.5).add(0.5)), sharp).mul(params.r);
    const hedge = smoothstep(0.7, 2.1, edge).oneMinus().mul(0.8);
    const plot = mix(mix(ground, rowColour, rows), vec3(0.05, 0.085, 0.035), hedge);
    const m = new THREE.MeshStandardNodeMaterial({ roughness: 1, metalness: 0 });
    let colour: any = mix(attribute("color", "vec3"), plot, uv().x).mul(detail.colour);
    if (this.groundAtlas) {
      // The painting takes the plot colours' place where it can be had: the tile of the plot's own kind is the
      // ground's albedo, shaded by the plot's variety, darkened in its rows and at its hedges as before. Off the
      // plain the land keeps the colours its points carry, with the painting's dry grass for their detail.
      const slot = floor(baseTexel.a.mul(255).add(0.5));
      const shade = texture(lookup(table.row, true), st).a.mul(255).div(128);
      const paint = atlasPaint(this.groundAtlas, p, 18, slot).mul(shade);
      const plotPaint = mix(mix(paint, paint.mul(0.55), rows.mul(0.6)), vec3(0.05, 0.085, 0.035), hedge);
      // Off the plain the land keeps the colours its points carry (rock, scrub, banks, gardens); the dry-grass tile
      // lends them its brightness grain only, so their hues are untouched. Mean luminance of the tile is about 0.25
      // in linear light; the ratio is clamped so an odd texel cannot scar the hill.
      const grassLum = atlasPaint(this.groundAtlas, p, 30, float(5)).dot(vec3(0.299, 0.587, 0.114)).div(0.25).clamp(0.6, 1.5);
      const wildCol = attribute("color", "vec3");
      // The hill and the edge country take a third of the dry-grass tile's own colour as well as its grain: by its
      // brightness alone (until 29 November 2026) the pale points of the hill read as bare grey ground.
      const grassPaint = atlasPaint(this.groundAtlas, p, 30, float(5));
      let wild = mix(wildCol.mul(grassLum), grassPaint.mul(0.85), 0.35);
      // Roads and banks: the mask says where a dirt road or a river/pool bank is, the atlas's own slots say what
      // lies there — the road's ruts and the bank's mud-and-pebbles in place of the dry grass. The land's colour
      // still tints them, so a green bank stays green; where the two covers meet the stronger one answers.
      const surf = texture(surfMaskTex, vec2(p.x.sub(BOUNDS.x0).div(BOUNDS.x1 - BOUNDS.x0), p.y.sub(BOUNDS.z0).div(BOUNDS.z1 - BOUNDS.z0)));
      const roadCover = surf.r;
      const bankCover = surf.g;
      const cover = roadCover.max(bankCover);
      const roadW = roadCover.div(roadCover.add(bankCover).add(0.0001));
      // The land's colour tints the road and the bank by its hue only, and only a little: multiplied in full (as it was
      // until 29 November 2026) a bright hillside drove the ruts to a glowing red-orange band.
      const wildHue = wildCol.div(wildCol.dot(vec3(0.299, 0.587, 0.114)).max(0.05)).clamp(vec3(0.5), vec3(1.6));
      const surfacePaint = mix(atlasPaint(this.groundAtlas, p, 14, float(6)), atlasPaint(this.groundAtlas, p, 9, float(7)), roadW).mul(mix(vec3(1, 1, 1), wildHue, 0.25));
      // The delivered road and bank tiles are a deep red-brown: they are taken nearer their own grey and a little
      // lighter, so a road reads as a beaten track and not as a red band across the valley.
      const surfaceSoft = mix(vec3(surfacePaint.dot(vec3(0.299, 0.587, 0.114))), surfacePaint, 0.45).mul(1.15);
      wild = mix(wild, surfaceSoft, cover);
      colour = mix(wild, plotPaint, uv().x).mul(detail.colour);
    }
    // Winter: snow lies on the hill and the high ground, and dusts the plain in patches. The patches come from the
    // place itself, so the same ground is white every winter.
    const height = smoothstep(6, 36, positionWorld.y);
    const patch = smoothstep(-0.35, 0.55, sin(p.x.mul(0.11)).mul(sin(p.y.mul(0.13))).add(sin(p.x.mul(0.031).add(p.y.mul(0.027))).mul(0.5)).add(0.25));
    const snowAmount = this.snowCover.mul(mix(float(0.16), float(0.96), height)).mul(mix(float(0.35), float(1), patch)).clamp(0, 1);
    colour = mix(colour, vec3(0.86, 0.88, 0.92), snowAmount);
    m.colorNode = colour;
    m.normalNode = detail.normal;
    return m;
  }

  /** The tilled ground of a field: its soil, and rows along its length in a second colour. */
  private makeSoil(detail: ReturnType<ValleyRenderer["detailOf"]>): Soil {
    const ground = uniform(new THREE.Color(0.3, 0.22, 0.14));
    const rowColour = uniform(new THREE.Color(0.2, 0.14, 0.09));
    const slot = uniform(0);
    const p = positionWorld.xz;
    const phase = p.y.add(p.x.mul(0.056)).div(WHEAT_SPACING);
    const sharp = smoothstep(0.2, 0.7, fwidth(phase)).oneMinus();
    const rows = mix(float(0.5), smoothstep(0.3, 0.7, sin(phase.mul(Math.PI * 2)).mul(0.5).add(0.5)), sharp);
    const m = new THREE.MeshStandardNodeMaterial({ roughness: 1, metalness: 0 });
    if (this.groundAtlas) {
      // The painting answers the crop as it changes: green wheat while it grows, gold when ripe, stubble once cut,
      // bare earth when fallow — the tile itself is the soil's albedo, darkened a little in its rows as before.
      const paint = atlasPaint(this.groundAtlas, p, 7, slot);
      m.colorNode = mix(paint, paint.mul(0.6), rows.mul(0.5)).mul(detail.colour);
    } else {
      m.colorNode = mix(ground, rowColour, rows).mul(detail.colour);
    }
    m.normalNode = detail.normal;
    return { material: m, ground, rows: rowColour, slot };
  }

  /** Fetches the town kit and returns, for each piece, the shapes and surfaces it is made of. Null if it cannot be had. */
  private async loadTown(art: Art | null = null): Promise<{ pieces: Map<string, Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }>>; lod1Pieces: Map<string, Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }>> } | null> {
    try {
      const pieces = new Map<string, Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }>>();
      const lod1Pieces = new Map<string, Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }>>();
      const take = (model: THREE.Object3D, targetMap?: Map<string, Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }>>) => {
        stripTangents(model);
        const map = targetMap ?? pieces;
        for (const node of model.children) {
          const parts: Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }> = [];
          node.traverse((o) => {
            const m = o as THREE.Mesh;
            if (m.isMesh) parts.push({ geometry: m.geometry, material: m.material as THREE.Material });
          });
          if (parts.length) map.set(node.name, parts);
        }
      };
      // The kit's normals are mapped in screen space anyway once the tangent attribute is gone, and the
      // attribute is a quarter of every baked vertex the town batches hold. Dropping it here keeps the
      // houses, the singletons and the batches on the same shading path. Texture coordinates inside
      // [0,1] are kept as 16-bit unorm, half the bytes, wherever they are sampled.
      const model = await loadModel(`${MODEL_SET}town.gltf`);
      take(model);
      for (const name of KIT_HOUSES) if (!pieces.has(name)) throw new Error(`the kit has no ${name}`);
      this.townModel = model;
      this.models.push("granada/town");
      // Load LOD1 town kit
      try {
        const townLod1 = await loadModel(`${MODEL_SET}town-lod1.gltf`);
        take(townLod1, lod1Pieces);
        this.models.push("granada/town-lod1");
      } catch (e) {
        this.modelFailures.push(`granada/town-lod1: ${e instanceof Error ? e.message : String(e)}`);
      }
      // The larger pieces are a file of their own. Without it the hill keeps the wall and halls the valley makes.
      try {
        const larger = await loadModel(`${MODEL_SET}landmarks.gltf`);
        take(larger);
        this.landmarksModel = larger;
        this.models.push("granada/landmarks");
        // Load LOD1 landmarks
        try {
          const landmarksLod1 = await loadModel(`${MODEL_SET}landmarks-lod1.gltf`);
          take(landmarksLod1, lod1Pieces);
          this.models.push("granada/landmarks-lod1");
        } catch (e) {
          this.modelFailures.push(`granada/landmarks-lod1: ${e instanceof Error ? e.message : String(e)}`);
        }
        // The palace's own distance making, from the file the game actually stands (granada/p1), asked for
        // only when that palace is the one wanted: `a` keeps the first set's palace, whose lighter making is
        // the landmarks file's own, and a candidate has none. Optional either way — without it the palace is
        // drawn whole at every range.
        if (art === null) {
          try {
            const palaceLod1 = await loadModel("granada/p1/palace-lod1.gltf");
            take(palaceLod1, lod1Pieces);
            this.models.push("granada/palace-lod1");
          } catch {
            // No distance making: full detail at every range, as before.
          }
        }
        // The candidate's pieces, asked for by name, take the place of Set A's only once they have arrived whole.
        if (art !== "a") {
          for (const [piece, path] of Object.entries(art ? CANDIDATE_C[art] : PALACE)) {
            try {
              const candidate = await loadModel(path);
              if (!candidate.children.some((n) => n.name === piece)) throw new Error(`the file has no ${piece}`);
              take(candidate);
              // A candidate piece has no LOD1 made for it; the Set A namesake is a different building.
              // The default palace is the exception: its lod1 is decimated from this very file.
              if (path !== "granada/p1/palace.gltf") lod1Pieces.delete(piece);
              this.candidateModels.push(candidate);
              this.models.push(art ? `granada/${art}/${piece}` : `granada/${piece}`);
            } catch (e) {
              this.modelFailures.push(`${art ? `granada/${art}/${piece}` : `granada/${piece}`}: ${e instanceof Error ? e.message : String(e)}`);
            }
          }
        }
      } catch (e) {
        this.modelFailures.push(`granada/landmarks: ${e instanceof Error ? e.message : String(e)}`);
      }
      // The castle kit: the hill's own wall, towers and gate, and the buildings within them. Its pieces take the
      // names the wall grid already asks for, so they stand where the town kit's stood; without the file nothing changes.
      try {
        const castle = await loadModel("granada/ns/catalogue-castle.gltf");
        take(castle);
        // The grid asks for "wall"; the catalogue calls the piece wall-segment. The alias keeps the town kit's wall
        // standing if the castle file never arrives.
        const wall = pieces.get("wall-segment");
        if (wall) pieces.set("wall", wall);
        this.models.push("granada/catalogue-castle");
        try {
          const castleLod1 = await loadModel("granada/ns/catalogue-castle-lod1.gltf");
          take(castleLod1, lod1Pieces);
          const wallLod1 = lod1Pieces.get("wall-segment");
          if (wallLod1) lod1Pieces.set("wall", wallLod1);
          this.models.push("granada/catalogue-castle-lod1");
        } catch (e) {
          this.modelFailures.push(`granada/catalogue-castle-lod1: ${e instanceof Error ? e.message : String(e)}`);
        }
      } catch (e) {
        this.modelFailures.push(`granada/catalogue-castle: ${e instanceof Error ? e.message : String(e)}`);
      }
      // The works kit: the farm and industry buildings by the estate and on the river. Its wheel is not instanced —
      // the game turns a clone of it at each axle the valley marks.
      try {
        const works = await loadModel("granada/ns/catalogue-works.gltf");
        take(works);
        pieces.delete("works-wheel");
        this.worksWheel = works.getObjectByName("works-wheel") ?? null;
        this.models.push("granada/catalogue-works");
        try {
          const worksLod1 = await loadModel("granada/ns/catalogue-works-lod1.gltf");
          take(worksLod1, lod1Pieces);
          lod1Pieces.delete("works-wheel");
          this.models.push("granada/catalogue-works-lod1");
        } catch (e) {
          this.modelFailures.push(`granada/catalogue-works-lod1: ${e instanceof Error ? e.message : String(e)}`);
        }
      } catch (e) {
        this.modelFailures.push(`granada/catalogue-works: ${e instanceof Error ? e.message : String(e)}`);
      }
      // The culture kit: the town mosque, madrasa, bathhouse and library, the market hall and the gardens. Its
      // town-mosque takes the place of the mosque the valley makes of boxes only when the whole file has arrived.
      try {
        const culture = await loadModel("granada/ns/catalogue-culture.gltf");
        take(culture);
        this.models.push("granada/catalogue-culture");
        try {
          const cultureLod1 = await loadModel("granada/ns/catalogue-culture-lod1.gltf");
          take(cultureLod1, lod1Pieces);
          this.models.push("granada/catalogue-culture-lod1");
        } catch (e) {
          this.modelFailures.push(`granada/catalogue-culture-lod1: ${e instanceof Error ? e.message : String(e)}`);
        }
      } catch (e) {
        this.modelFailures.push(`granada/catalogue-culture: ${e instanceof Error ? e.message : String(e)}`);
      }
      // The port kit: the river landing by the bridge — quay, one warehouse, two fishing boats. Without the file
      // the bank stays empty meadow, as before.
      try {
        const portKit = await loadModel("granada/ns/port.gltf");
        take(portKit);
        this.models.push("granada/port");
        try {
          const portLod1 = await loadModel("granada/ns/port-lod1.gltf");
          take(portLod1, lod1Pieces);
          this.models.push("granada/port-lod1");
        } catch (e) {
          this.modelFailures.push(`granada/port-lod1: ${e instanceof Error ? e.message : String(e)}`);
        }
      } catch (e) {
        this.modelFailures.push(`granada/port: ${e instanceof Error ? e.message : String(e)}`);
      }
      // The figures kit: skinned people with walk and work loops, plus the market's banners and stalls.
      // Its rigs are not kit pieces — they are cloned and animated, so they never go through take().
      try {
        const figs = await loadModel("granada/ns/figures.gltf");
        this.figuresModel = figs;
        this.figClips = (figs as unknown as { animations?: THREE.AnimationClip[] }).animations ?? [];
        for (const node of figs.children) {
          let skinned = false;
          node.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) skinned = true; });
          if (skinned) this.figureRigs.set(node.name.replace(/-rig$/, ""), node);
          else this.figStatic.set(node.name, node);
        }
        // The kit may arrive after the fields were already worked: seed the harvest's figures now.
        this.lastHarvestSig = "";
        this.seedHarvestFigures(this.workSpots, this.options.seed);
        this.models.push("granada/figures");
      } catch (e) {
        this.modelFailures.push(`granada/figures: ${e instanceof Error ? e.message : String(e)}`);
      }
      // The trees kit: eight species in near and far makings; the grove meshes keep their
      // instance matrices and seasonal tints and only change their geometry.
      try {
        // The groves do not exist until buildScenery runs below; the kit is applied once they do.
        this.treesModel = await loadModel("granada/ns/trees.gltf");
      } catch (e) {
        this.modelFailures.push(`granada/trees: ${e instanceof Error ? e.message : String(e)}`);
      }
      return { pieces, lod1Pieces };
    } catch (e) {
      this.modelFailures.push(`granada/town: ${e instanceof Error ? e.message : String(e)}`);
      return null;
    }
  }

  /** Stands the kit's houses where the valley says: the ones built during play as meshes of their own, the rest in bulk. */
  private standTown(townData: { pieces: Map<string, Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }>>; lod1Pieces: Map<string, Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }>> }, kit: KitPlacement[]): void {
    const instances: THREE.InstancedMesh[] = [];
    const at = new THREE.Object3D();
    const set = (p: KitPlacement) => {
      at.position.set(p.x, p.y, p.z);
      at.rotation.set(0, p.yaw, 0);
      at.scale.set(p.scale * (p.sx ?? 1), p.scale, p.scale);
      at.updateMatrix();
      return at.matrix;
    };
    const washed = (m: THREE.Material) => m.name.startsWith("plaster");
    // Create spatial groups (4x4 grid) for LOD switching
    const GRID_SIZE = 4;
    const bounds = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };
    for (const p of kit) {
      bounds.minX = Math.min(bounds.minX, p.x);
      bounds.maxX = Math.max(bounds.maxX, p.x);
      bounds.minZ = Math.min(bounds.minZ, p.z);
      bounds.maxZ = Math.max(bounds.maxZ, p.z);
    }
    const cellW = (bounds.maxX - bounds.minX) / GRID_SIZE;
    const cellD = (bounds.maxZ - bounds.minZ) / GRID_SIZE;
    // Group instances by spatial cell
    const groups = new Map<string, KitPlacement[]>();
    for (const p of kit) {
      const gx = Math.min(GRID_SIZE - 1, Math.floor((p.x - bounds.minX) / cellW));
      const gz = Math.min(GRID_SIZE - 1, Math.floor((p.z - bounds.minZ) / cellD));
      const key = `${gx},${gz}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(p);
    }
    // Where each cell stands, for the distance test: its middle, not one house's spot.
    const cellCenters = new Map<string, THREE.Vector3>();
    const centreOf = (key: string) => {
      let v = cellCenters.get(key);
      if (!v) {
        const [gx, gz] = key.split(",").map(Number);
        v = new THREE.Vector3(bounds.minX + (gx + 0.5) * cellW, 0, bounds.minZ + (gz + 0.5) * cellD);
        cellCenters.set(key, v);
      }
      return v;
    };
    // For each piece, create instanced meshes per group for LOD0 and LOD1
    for (const [piece, parts] of townData.pieces) {
      const lod1Parts = townData.lod1Pieces.get(piece);
      for (const [groupKey, placements] of groups) {
        const standing = placements.filter((p) => p.piece === piece && p.lot === null);
        if (standing.length === 0) continue;
        // LOD0 mesh
        for (const part of parts) {
          const im = new THREE.InstancedMesh(part.geometry, part.material, standing.length);
          const colour = new THREE.Color();
          standing.forEach((p, i) => {
            im.setMatrixAt(i, set(p));
            im.setColorAt(i, washed(part.material) ? colour.setRGB(p.tint[0], p.tint[1], p.tint[2]) : colour.setRGB(1, 1, 1));
          });
          im.instanceMatrix.needsUpdate = true;
          im.computeBoundingSphere();
          im.castShadow = true;
          im.receiveShadow = true;
          im.frustumCulled = true;
          im.userData.pieceName = piece;
          im.userData.groupKey = groupKey;
          im.userData.lodCenter = centreOf(groupKey);
          instances.push(im);
        }
        // LOD1 mesh (if available)
        if (lod1Parts) {
          this.townLodActive = true;
          for (const part of lod1Parts) {
            const im = new THREE.InstancedMesh(part.geometry, part.material, standing.length);
            const colour = new THREE.Color();
            standing.forEach((p, i) => {
              im.setMatrixAt(i, set(p));
              im.setColorAt(i, washed(part.material) ? colour.setRGB(p.tint[0], p.tint[1], p.tint[2]) : colour.setRGB(1, 1, 1));
            });
            im.instanceMatrix.needsUpdate = true;
            im.computeBoundingSphere();
            im.castShadow = true;
            im.receiveShadow = true;
            im.frustumCulled = true;
            im.visible = false; // Start hidden, will be shown by LOD logic
            im.userData.pieceName = piece;
            im.userData.groupKey = groupKey;
            im.userData.lod1 = true;
            im.userData.lodCenter = centreOf(groupKey);
            instances.push(im);
          }
        }
      }
    }
    // The fishing boats are the one town piece that moves: their live instances are kept aside so render()
    // can rock them. Read before batching, which renames every survivor's piece for the LOD groups. (Their
    // distance making stays baked — a bob is not seen from across the valley.)
    this.boatParts = [];
    for (const mesh of instances) {
      if (!(mesh instanceof THREE.InstancedMesh) || mesh.userData.lod1) continue;
      const piece = mesh.userData.pieceName as string;
      if (!piece.startsWith("fishing-boat")) continue;
      const arr = mesh.instanceMatrix.array as Float32Array;
      for (let i = 0; i < mesh.count; i++) {
        const base = new THREE.Matrix4();
        base.fromArray(arr, i * 16);
        this.boatParts.push({ im: mesh, index: i, base, phase: i * 1.7 + piece.length });
      }
    }
    const batches = batchTownInstances(instances);
    this.townInstances = batches.meshes;
    this.scene.add(...batches.meshes);
    this.disposables.push(...batches.owned);
    // A house on a building lot appears when it is built, so each is its own.
    for (const p of kit.filter((k) => k.lot !== null)) {
      const meshes = (townData.pieces.get(p.piece) ?? []).map((part) => {
        const m = new THREE.Mesh(part.geometry, part.material);
        m.applyMatrix4(set(p));
        m.castShadow = true;
        m.receiveShadow = true;
        this.scene.add(m);
        return m;
      });
      this.settleOnGround(meshes);
      this.houses[p.lot!] = meshes;
    }
    // The works kit's wheels: a clone of the file's wheel at each axle the valley marks, turned in render().
    for (const p of kit.filter((k) => k.piece === "works-wheel")) {
      if (!this.worksWheel) break;
      const wheel = this.worksWheel.clone();
      wheel.position.set(p.x, p.y, p.z);
      wheel.rotation.order = "YXZ";
      wheel.rotation.y = p.yaw;
      wheel.castShadow = true;
      wheel.receiveShadow = true;
      this.scene.add(wheel);
      this.worksWheels.push(wheel);
    }
    // The source primitives a batch was baked from are dead weight once their instances merged: the
    // merged copy holds every vertex, and nothing in the scene reads them again. Strip their attributes
    // so the arrays can be collected; the hollow geometry objects stay for teardown disposal. A primitive
    // a house or a surviving instanced mesh still draws keeps every byte.
    const live = new Set<THREE.BufferGeometry>();
    for (const mesh of this.townInstances) live.add(mesh.geometry);
    for (const meshes of Object.values(this.houses)) for (const mesh of meshes) live.add(mesh.geometry);
    const strip = (parts: Array<{ geometry: THREE.BufferGeometry }>) => {
      for (const { geometry } of parts) {
        if (live.has(geometry)) continue;
        for (const name of Object.keys(geometry.attributes)) geometry.deleteAttribute(name);
        geometry.setIndex(null);
        geometry.morphAttributes = {};
      }
    };
    for (const parts of townData.pieces.values()) strip(parts);
    for (const parts of townData.lod1Pieces.values()) strip(parts);
  }

  /** Seats a building's meshes so the lowest point of their joined box touches the lowest ground under its footprint. */
  private settleOnGround(meshes: THREE.Object3D[]): void {
    const box = new THREE.Box3();
    for (const m of meshes) box.union(new THREE.Box3().setFromObject(m));
    if (box.isEmpty()) return;
    let ref = Infinity;
    for (const cx of [box.min.x, box.max.x]) for (const cz of [box.min.z, box.max.z]) ref = Math.min(ref, heightAt(cx, cz, this.options.seed));
    const dy = ref - box.min.y;
    if (Math.abs(dy) < 0.001) return;
    for (const m of meshes) m.position.y += dy;
  }

  private async loadMill(at: { x: number; y: number; z: number; yaw: number }): Promise<void> {
    try {
      const model = await loadModel(`${MODEL_SET}mill.gltf`);
      stripTangents(model);
      if (this.disposed) return disposeModel(model);
      model.position.set(at.x, at.y, at.z);
      model.rotation.y = at.yaw;
      this.scene.add(model);
      this.millModel = model;
      this.millWheel = model.getObjectByName("wheel") ?? null;
      for (const m of this.codeMill) m.visible = false;
      this.wheel.visible = this.millWheel === null;
      this.models.push("granada/mill");
      // The distance making stands ready beside it; render() shows whichever the camera's range asks for.
      try {
        const far = await loadModel(`${MODEL_SET}mill-lod1.gltf`);
        stripTangents(far);
        if (this.disposed) return disposeModel(far);
        far.position.set(at.x, at.y, at.z);
        far.rotation.y = at.yaw;
        far.visible = false;
        this.scene.add(far);
        this.millModelLod1 = far;
        this.millWheelLod1 = far.getObjectByName("wheel") ?? null;
        this.models.push("granada/mill-lod1");
      } catch {
        // No distance making: the whole mill is drawn at every range, as before.
      }
    } catch (e) {
      // The code-made mill stays. Said in info(), not thrown: a valley without its models is still the valley.
      this.modelFailures.push(`granada/mill: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  /** The instanced meshes each animal kind is drawn with. */
  private animalTargets(kind: AnimalKind): [THREE.InstancedMesh, THREE.InstancedMesh] {
    switch (kind) {
      case "sheep":
        return [this.flocks, this.sheepLegs];
      case "goat":
        return [this.goats, this.goatLegs];
      case "horse":
        return [this.horses, this.horseLegs];
      case "ox":
        return [this.oxen, this.oxLegs];
      case "donkey":
        return [this.donkeys, this.donkeyLegs];
      case "camel":
        return [this.camels, this.camelLegs];
    }
  }

  /**
   * Fetches the authored animals one file at a time. A kind that arrives whole takes the place of its code-made
   * shape in the same instanced meshes, so nothing about how the animals move changes; one that cannot be fetched
   * or is short of a part leaves the code-made shape standing, named in modelFailures.
   */
  private async loadAnimals(): Promise<void> {
    await Promise.all(
      ANIMAL_KINDS.map(async (kind) => {
        try {
          const model = await loadModel(`granada/animals/${kind}.gltf`);
          if (this.disposed) return disposeModel(model);
          // What the file carries is copied out into the game's own merged geometries; the file itself is let go either way.
          try {
            const parts = extractAnimal(model, kind);
            this.disposables.push(parts.body, parts.leg);
            const [bodies, legs] = this.animalTargets(kind);
            bodies.geometry = parts.body;
            legs.geometry = parts.leg;
            this.models.push(`granada/animals/${kind}`);
          } finally {
            disposeModel(model);
          }
        } catch (e) {
          this.modelFailures.push(`granada/animals/${kind}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }),
    );
  }

  /** Two wave trains crossing at different scales and speeds, in world space. */
  private makeWater(spec: MaterialSpec, normal: THREE.DataTexture): THREE.Material {
    // What makes water read as water from above: a surface that catches the sun and the sky and moves with the
    // current, deep water darker than the shallows at its edges, and foam only where the water meets the bank.
    const m = new THREE.MeshPhysicalNodeMaterial({ roughness: 0.06, metalness: 0 });
    // The sky in the water: the scene's light is kept low for the land; water mirrors more of it.
    m.envMapIntensity = 4.5;
    const p = positionWorld.xz;
    const t = this.waterTime;
    const canal = spec.id === "canalwater";
    // The river runs west through the valley. Three layers of ripple are carried down it at different speeds and
    // sizes, so the surface moves as a whole and never repeats as a pattern; a channel's water barely moves.
    const flow = canal ? vec2(0.0, 0.0) : vec2(-1, 0);
    const layer = (size: number, speed: number, cross: number) => texture(normal, p.div(size).add(flow.mul(t.mul(speed / size))).add(vec2(0, t.mul(cross / size))));
    const r1 = layer(canal ? 4.5 : 9, canal ? 0.25 : 1.6, canal ? 0.2 : 0.18);
    const r2 = layer(canal ? 2.2 : 4.2, canal ? 0.35 : 2.4, canal ? -0.25 : -0.22);
    const r3 = layer(canal ? 11 : 26, canal ? 0.15 : 1.1, 0.05);
    // The layers' slopes are added, not averaged: averaging three ripples flattens them into still water.
    const slope = r1.rg.mul(2).sub(1).add(r2.rg.mul(2).sub(1)).add(r3.rg.mul(2).sub(1).mul(0.6));
    const tilt = canal ? 0.35 : 0.9;
    const blended = vec3(slope.x.mul(tilt), slope.y.mul(tilt), 1).normalize().mul(0.5).add(0.5);
    m.normalNode = normalMap(blended, vec2(1, 1));
    // The sky seen in the water, strongest at a low angle as water is (Schlick's rule for a surface of index 1.33);
    // the ripples break it up, so it moves with them.
    const facing = normalView.dot(positionView.negate().normalize()).clamp(0, 1);
    const fresnel = float(0.02).add(float(0.98).mul(float(1).sub(facing).pow(5)));
    m.emissiveNode = vec3(0.5, 0.64, 0.78).mul(fresnel).mul(canal ? 0.45 : 0.62);
    if (canal) {
      m.colorNode = mix(vec3(0.012, 0.1, 0.1), vec3(0.04, 0.2, 0.18), r3.r.sub(0.5).mul(2).add(0.5).clamp(0, 1));
    } else {
      // How far from the middle of the river, 0 there and 1 at its edge (the river's line, as valley.ts draws it).
      const x = positionWorld.x;
      const centre = float(-150).add(sin(x.div(190).add(0.6)).mul(16)).add(sin(x.div(77).add(2)).mul(7)).sub(x.sub(500).max(0).mul(0.05));
      const side = positionWorld.z.sub(centre).abs().div(RIVER_HALF + 6).clamp(0, 1);
      const deep = vec3(0.012, 0.085, 0.1);
      const shallow = vec3(0.09, 0.2, 0.16);
      const water = mix(deep, shallow, smoothstep(0.45, 0.98, side));
      // Foam: broken, along the banks only, drawn from the moving ripples so it drifts with the water.
      const broken = r1.r.mul(r2.g);
      const foam = smoothstep(0.8, 0.97, side).mul(smoothstep(0.25, 0.45, broken)).mul(0.55);
      m.colorNode = mix(water, vec3(0.78, 0.82, 0.78), foam);
      m.roughnessNode = mix(float(0.05), float(0.6), foam);
    }
    // The painted tile lends the surface its brightness grain, drifting slowly with the current, while the colours
    // above keep the water's own deep-to-shallow reading; its mean luminance is divided out first (0.106 river,
    // 0.196 canal, measured on the delivered tiles), so an ordinary patch of paint is no darker or brighter.
    const painted = canal ? this.waterTiles.canal : this.waterTiles.river;
    if (painted) {
      const grain = texture(painted, p.div(canal ? 6 : 14).add(flow.mul(t.mul(0.015)))).rgb.dot(vec3(0.299, 0.587, 0.114)).div(canal ? 0.196 : 0.106).clamp(0.55, 1.45);
      m.colorNode = m.colorNode.mul(grain);
    }
    m.ior = 1.33;
    return m;
  }

  /**
   * The fall where the intake leaves the river for the pool: a narrow curtain of scrolling water dropped from the
   * river's south bank onto the channel, so the canal does not begin as if the river simply stopped. The sheet is
   * built in place from the same heights the water meshes use; its foot is buried under the channel's surface.
   */
  private addWaterfall(seed: number): void {
    if (!this.waterNormalTex) return;
    const x = 140;
    const top = waterLevel(x) - 0.05;
    const bottom = Math.max(heightAt(x, -118, seed), heightAt(x, -112, seed), heightAt(x, -108, seed)) + 0.55;
    const cols = 10;
    const rows = 6;
    const pos: number[] = [];
    const uvA: number[] = [];
    const idx: number[] = [];
    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      for (let c = 0; c <= cols; c++) {
        const u = c / cols - 0.5;
        const flare = 1 + t * 0.15;
        pos.push(x + u * 3.6 * flare, top + (bottom - top) * t, -123.1 + 2.7 * t - Math.sin(t * Math.PI) * 0.5);
        uvA.push(c / cols, 1 - t);
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = r * (cols + 1) + c;
        idx.push(a, a + cols + 1, a + 1, a + 1, a + cols + 1, a + cols + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvA, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, this.makeWaterfall(this.waterNormalTex));
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    this.scene.add(mesh);
    this.disposables.push(g, mesh.material as THREE.Material);
  }

  /** The curtain's skin: the water's ripple normal, streaks and foam scrolling down the sheet with the fall. */
  private makeWaterfall(normal: THREE.DataTexture): THREE.Material {
    const m = new THREE.MeshPhysicalNodeMaterial({ roughness: 0.28, metalness: 0, side: THREE.DoubleSide });
    m.envMapIntensity = 1.8;
    const t = this.waterTime;
    const uvx = uv();
    const l1 = texture(normal, uvx.mul(vec2(1.6, 4.5)).add(vec2(0, t.mul(-2.4))));
    const l2 = texture(normal, uvx.mul(vec2(3.5, 9)).add(vec2(0.37, t.mul(-3.6))));
    const slope = l1.rg.mul(2).sub(1).add(l2.rg.mul(2).sub(1));
    m.normalNode = normalMap(vec3(slope.x.mul(0.8), 1, slope.y.mul(0.8)).normalize().mul(0.5).add(0.5), vec2(1, 1));
    // Broken vertical streaks sliding down the sheet, and a boil of foam where the water lands.
    const down = uvx.y.mul(3.5).sub(t.mul(1.1));
    const streak = smoothstep(0.45, 0.9, sin(down).mul(0.5).add(0.5).mul(0.6).add(sin(down.mul(2.7).add(1.3)).mul(0.5).add(0.5).mul(0.4)));
    const boil = smoothstep(0.3, 0.02, uvx.y);
    const lip = smoothstep(0.97, 1.0, uvx.y);
    const body = mix(vec3(0.16, 0.34, 0.38), vec3(0.62, 0.76, 0.78), streak.mul(0.75).add(boil.mul(0.6)).clamp(0, 1));
    m.colorNode = mix(body, vec3(0.85, 0.9, 0.9), boil.mul(0.85).add(lip.mul(0.4)).clamp(0, 1));
    m.emissiveNode = vec3(0.5, 0.64, 0.78).mul(streak.mul(0.2).add(boil.mul(0.35)).clamp(0, 1));
    m.ior = 1.33;
    return m;
  }

  /**
   * Which painting the sky should wear: the season's own, the golden-hour one while an evening is being previewed,
   * and the overcast one under rain. The game has no hours; the hour is a picture's choice, as with the light.
   */
  private skyKey(): string | null {
    if (!this.skyDome || this.skyFailed) return null;
    if (this.raining) return "winter-overcast";
    if (this.lightPreview === "evening") return "evening-golden";
    return ["spring-morning", "summer-midday", "autumn-afternoon", "winter-overcast"][this.season] ?? "autumn-afternoon";
  }

  /** Shows the wanted painting once it is had; the physical sky stands in until then, and for good if it fails. */
  private applySky(): void {
    const key = this.skyKey();
    this.skyWanted = key;
    if (key === null) {
      if (this.skyDome) this.skyDome.visible = false;
      this.sky.visible = true;
      return;
    }
    const t = this.skyTex.get(key);
    if (t && this.skyPaint && this.skyDome) {
      if (this.skyPaint.map !== t) {
        this.skyPaint.map = t;
        this.skyPaint.needsUpdate = true;
      }
      this.skyDome.visible = true;
      this.sky.visible = false;
      this.sky.cloudCoverage.value = 0;
      return;
    }
    if (!this.skyLoading.has(key)) {
      this.skyLoading.add(key);
      void this.loadSky(key).finally(() => this.skyLoading.delete(key));
    }
  }

  private async loadSky(key: string): Promise<void> {
    try {
      const t = await new THREE.TextureLoader().loadAsync(modelUrl(`granada/sky-${key}-4096x2048.webp`));
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.ClampToEdgeWrapping;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.anisotropy = 4;
      t.needsUpdate = true;
      this.disposables.push(t);
      this.skyTex.set(key, t);
      this.models.push(`granada/sky-${key}`);
      // A painting that arrives after the season has moved on is kept for when its season comes back.
      if (this.skyWanted === key) this.applySky();
    } catch (e) {
      this.skyFailed = true;
      this.modelFailures.push(`granada/painted-skies: ${e instanceof Error ? e.message : String(e)}`);
      if (this.skyDome) this.skyDome.visible = false;
      this.sky.visible = true;
    }
  }

  /** Light, sky and haze for a season of the year. */
  /**
   * For a picture only: the sun of a morning, a midday or an evening in place of the season's own, or null to give
   * the season its own light back. The game has no hours; this changes nothing but what is drawn.
   */
  previewLight(hour: "morning" | "midday" | "evening" | null): void {
    if (hour === this.lightPreview) return;
    this.lightPreview = hour;
    const season = this.season;
    this.season = -1;
    this.setSeason(season < 0 ? 0 : season);
  }
  /** The camera's angle of view, in degrees: narrow for a long lens, wide for a short one. Null for the game's own. */
  setLens(fov: number | null): void {
    this.camera.fov = fov === null ? FOV : Math.max(12, Math.min(75, fov));
    this.camera.updateProjectionMatrix();
  }
  /** Draws the view once more and hands it over as a PNG. */
  async capture(): Promise<Blob | null> {
    if (this.pipeline) this.pipeline.render();
    else this.renderer.render(this.scene, this.camera);
    return new Promise((resolve) => this.canvas.toBlob(resolve, "image/png"));
  }

  setSeason(season: number): void {
    if (season === this.season) return;
    this.season = season;
    const own = SEASON_LIGHT[season] ?? SEASON_LIGHT[0]!;
    const hour = this.lightPreview ? HOUR_LIGHT[this.lightPreview] : null;
    const atm: Atmosphere = hour ? { ...own, sunDirection: sunFrom(hour.azimuth, hour.elevation), sunColor: hour.colour, sunIntensity: own.sunIntensity * hour.strength } : own;
    this.renderer.toneMappingExposure = atm.exposure;
    this.hemi.color = color(atm.ambientSky);
    this.hemi.groundColor = color(atm.ambientGround);
    this.hemi.intensity = atm.ambientIntensity * (this.raining ? 0.2 : 0.06);
    this.sun.color = color(atm.sunColor);
    this.sun.intensity = atm.sunIntensity * (this.raining ? 0.42 : 1);
    this.sunDirection = atm.sunDirection;
    this.shadowAt = "";
    if (this.pose) this.fitShadow(this.pose);
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color = color(atm.fogColor);
    fog.density = atm.fogDensity;
    // The painted Sierra answers the season: snow down the slopes in winter, the bare autumn range otherwise.
    if (this.sierra && this.sierraMaps) {
      const mat = this.sierra.material as THREE.MeshBasicMaterial;
      const want = season === 3 ? this.sierraMaps.winter : this.sierraMaps.autumn;
      if (mat.map !== want) {
        mat.map = want;
        mat.needsUpdate = true;
      }
    }
    // The sky itself: clear in summer, hazier and lower-lit in autumn, heavier with cloud in winter.
    const skyOf = [
      { turbidity: 2.2, rayleigh: 2.3, cover: 0.52, density: 0.5 },
      { turbidity: 2, rayleigh: 1.9, cover: 0.2, density: 0.3 },
      { turbidity: 5.5, rayleigh: 2.4, cover: 0.34, density: 0.5 },
      { turbidity: 6.5, rayleigh: 1.6, cover: 0.66, density: 0.62 },
    ][season] ?? { turbidity: 3, rayleigh: 1.5, cover: 0.4, density: 0.4 };
    this.sky.turbidity.value = skyOf.turbidity;
    this.sky.rayleigh.value = skyOf.rayleigh;
    this.skyCover = skyOf.cover;
    this.sky.cloudCoverage.value = this.raining ? 0.9 : skyOf.cover;
    this.sky.cloudDensity.value = skyOf.density;
    this.sky.sunPosition.value.set(...atm.sunDirection);
    this.applySky();
    // Snow lies in winter, and each season has its own drift in the air (rain takes the place of snow).
    this.snowCover.value = season === 3 ? 1 : 0;
    this.showDrift();
    // The trees take the season's colours.
    for (const g of this.groves) {
      const base = TREE_TINT[g.kind][season] ?? TREE_TINT[g.kind][0]!;
      for (let i = 0; i < g.spots.length; i++) {
        const k = 0.8 + 0.4 * (((i * 2654435761) >>> 0) / 4294967296);
        // In a flowering orchard one tree in four is already in leaf.
        const c: Rgb = g.kind === "almond" && season === 0 && i % 4 === 0 ? [0.3, 0.5, 0.15] : base;
        g.tints[i * 3] = c[0] * k;
        g.tints[i * 3 + 1] = c[1] * k;
        g.tints[i * 3 + 2] = c[2] * k;
      }
    }
    this.lod[2] = 0;
    if (this.pose) this.fitDetail(this.pose);
  }

  /** The shadow map follows the place looked at, and covers less ground the nearer the camera is. */
  private fitShadow(pose: Pose): void {
    const r = pose.distance < 190 ? 230 : pose.distance < 380 ? 340 : pose.distance < 660 ? 480 : 620;
    const cx = Math.round(pose.tx / 24) * 24;
    const cz = Math.round(pose.tz / 24) * 24;
    const key = `${cx}:${cz}:${r}`;
    if (key === this.shadowAt) return;
    this.shadowAt = key;
    const sc = this.sun.shadow.camera;
    sc.left = -r;
    sc.right = r;
    sc.top = r;
    sc.bottom = -r;
    sc.updateProjectionMatrix();
    const d = this.sunDirection;
    this.sun.target.position.set(cx, 0, cz);
    this.sun.target.updateMatrixWorld();
    this.sun.position.set(cx + d[0] * 1300, d[1] * 1300, cz + d[2] * 1300);
  }

  /** Trees near the camera are drawn in full and cast shadows; the rest are drawn as light shapes. */
  private fitDetail(pose: Pose): void {
    const cx = pose.tx - Math.sin(pose.yaw) * pose.distance * 0.45;
    const cz = pose.tz + Math.cos(pose.yaw) * pose.distance * 0.45;
    // How far from the eye a tree is still drawn in full: less far on a lighter preset.
    const r = (pose.distance * 0.62 + 90) * PRESETS[this.options.quality].near;
    if (this.lod[2] > 0 && Math.hypot(cx - this.lod[0], cz - this.lod[1]) < 0.12 * r && Math.abs(r - this.lod[2]) < 0.1 * r) return;
    this.lod = [cx, cz, r];
    for (const g of this.groves) {
      const tiers = [g.near, g.far] as const;
      const counts = [0, 0];
      for (let i = 0; i < g.spots.length; i++) {
        const s = g.spots[i]!;
        const tier = (s[0]! - cx) ** 2 + (s[2]! - cz) ** 2 < r * r ? 0 : 1;
        const im = tiers[tier];
        const n = counts[tier]!;
        instanceMatrix(im.instanceMatrix.array as Float32Array, n * 16, s[0]!, s[1]!, s[2]!, s[3]!, s[4]!, s[4]!, s[4]!);
        (im.instanceColor!.array as Float32Array).set(g.tints.subarray(i * 3, i * 3 + 3), n * 3);
        counts[tier] = n + 1;
      }
      tiers.forEach((im, t) => {
        im.count = counts[t]!;
        im.instanceMatrix.needsUpdate = true;
        im.instanceColor!.needsUpdate = true;
      });
    }
  }

  /**
   * The game's clock: the hour of solar time (0–24) and the day of the year. The sun moves with it, night falls and
   * the lights come on, and the village goes to the mosque at the prayers. A light chosen for a picture in Photo
   * Mode takes the clock's place while it is chosen. Cheap enough to call several times a second.
   */
  setClock(hour: number, day: number): void {
    if (!this.clock || this.clock.day !== day) this.clock = { hour, day, times: prayerTimes(day) };
    else this.clock.hour = hour;
    if (this.lightPreview) return;
    const sun = sunAt(day, hour);
    const atm = SEASON_LIGHT[this.season] ?? SEASON_LIGHT[0]!;
    // Daylight from the sun's height: full a little above the horizon, nothing a little below it; the warm colour of
    // a low sun; and a faint blue of the moon and the stars at night, so the valley is dim, never black.
    const up = Math.max(0, Math.min(1, (sun.elevation + 4) / 14));
    const low = Math.max(0, Math.min(1, 1 - sun.elevation / 25));
    this.night = Math.max(0, Math.min(1, (2 - sun.elevation) / 10));
    const dir = sunFrom(sun.azimuth, Math.max(2, sun.elevation));
    this.sunDirection = sun.elevation > 0 ? dir : sunFrom((sun.azimuth + 180) % 360, 35);
    this.sun.color = color([atm.sunColor[0], atm.sunColor[1] * (1 - 0.25 * low), atm.sunColor[2] * (1 - 0.45 * low)]);
    this.sun.intensity = sun.elevation > 0 ? atm.sunIntensity * up * (this.raining ? 0.42 : 1) : 0.35 * this.night;
    if (sun.elevation <= 0) this.sun.color = color([0.55, 0.65, 0.95]);
    this.hemi.intensity = atm.ambientIntensity * (this.raining ? 0.2 : 0.06) * (0.25 + 0.75 * up);
    this.renderer.toneMappingExposure = atm.exposure * (0.45 + 0.55 * up);
    this.sky.sunPosition.value.set(...dir);
    if (this.skyPaint) this.skyPaint.color.setScalar(0.12 + 0.88 * up);
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color = color([atm.fogColor[0] * (0.15 + 0.85 * up), atm.fogColor[1] * (0.17 + 0.83 * up), atm.fogColor[2] * (0.25 + 0.75 * up)]);
    if (this.pose) {
      this.shadowAt = "";
      this.fitShadow(this.pose);
    }
    // The lights: off by day, coming on through dusk. Most windows are lit in the evening, fewer as the night goes on,
    // a few late at night, and some again before the dawn prayer; the mosque's lamps burn from dusk to the night
    // prayer and again for Fajr; the carts' lanterns whenever it is dark.
    const lit = this.night > 0.02;
    this.glows.visible = this.lamps.visible = this.pools.visible = this.lanterns.visible = lit;
    this.glowMat.opacity = this.lampMat.opacity = this.lanternMat.opacity = this.night;
    this.poolMat.opacity = 0.55 * this.night;
    const h = hour < 12 ? hour + 24 : hour;
    const share = !lit ? 0 : h < 21.5 ? 0.85 : h < 23.5 ? 0.6 : h < 26 ? 0.22 : h < 28 ? 0.1 : 0.45;
    const mosqueLit = !lit ? false : (() => {
      const t = this.clock!.times;
      const now = hour;
      return now >= t.maghrib - 0.3 && now <= t.isha + 1 ? true : now >= t.fajr - 0.6 && now <= t.fajr + 0.6;
    })();
    if (Math.abs(share - this.litShare) > 0.01 || mosqueLit !== this.mosqueLit) {
      this.litShare = share;
      this.mosqueLit = mosqueLit;
      const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
      const mosqueFrom = (list: number[]) => list.length - 8;
      const apply = (mesh: THREE.InstancedMesh, ats: number[], mats: THREE.Matrix4[], mosqueTail: boolean) => {
        ats.forEach((at, i) => {
          const isMosque = mosqueTail && i >= mosqueFrom(ats);
          mesh.setMatrixAt(i, (isMosque ? mosqueLit : at < share) ? mats[i]! : hidden);
        });
        mesh.instanceMatrix.needsUpdate = true;
      };
      apply(this.glows, this.lightAt.windows, this.lightMatrices.windows, false);
      apply(this.lamps, this.lightAt.lamps, this.lightMatrices.lamps, true);
      apply(this.pools, this.lightAt.pools, this.lightMatrices.pools, true);
    }
  }

  /** The season's drift is shown, the others hidden; on a day of rain the snow gives way to the rain. */
  private showDrift(): void {
    this.drift.forEach((d, i) => {
      if (d) d.visible = i === this.season;
    });
  }

  /** Shows the valley as the game's state has it. */
  setLook(look: ValleyLook): void {
    this.lastLook = look;    this.setSeason(look.season);
    // A summer day is never overcast, whatever the rules' weather says of the river.
    if (this.season === 1) look = { ...look, rain: false };
    if (look.rain !== this.raining) {
      // A day of rain is overcast: the sun is dimmed, the sky closes over, and the light comes more from all round.
      this.raining = look.rain;
      const atm = SEASON_LIGHT[this.season] ?? SEASON_LIGHT[0]!;
      // An hour's light chosen for a picture keeps its strength whichever of the hour and the rain was chosen first.
      this.sun.intensity = atm.sunIntensity * (this.lightPreview ? HOUR_LIGHT[this.lightPreview].strength : 1) * (look.rain ? 0.42 : 1);
      this.hemi.intensity = atm.ambientIntensity * (look.rain ? 0.2 : 0.06);
      this.sky.cloudCoverage.value = look.rain ? 0.9 : this.skyCover;
      this.applySky();
    }
    // The weather the founder asked for (29 November 2026): rain falls in spring and autumn on the valley's rainy
    // days, summer is always sunny, and in winter the snow falls instead of rain.
    this.rain.visible = look.rain && (this.season === 0 || this.season === 2);
    this.showDrift();
    // The pool rises and falls between its floor and its brim.
    this.poolMesh.position.y = this.poolFloor + 0.5 + 2.6 * Math.max(0, Math.min(1, look.pool));
    this.poolMesh.visible = look.pool > 0.02;
    const flowing = look.pool > 0.02;
    for (const [id, w] of this.channels) {
      const state = id === "intake" || id === "main" ? "flowing" : (look.branches[id] ?? "none");
      w.head.visible = flowing && state !== "none";
      w.tail.visible = flowing && state === "flowing";
    }
    for (const m of this.meadowStone) m.visible = (look.branches.meadow ?? "none") !== "none";
    this.wheelTurns = flowing && (look.branches.west ?? "none") === "flowing";
    this.houses.forEach((meshes, i) => {
      for (const m of meshes) m.visible = i < look.houses;
    });
    for (const m of this.granary) m.visible = look.granary === "built";

    // Scaffolding where something is going up.
    const sites: Array<[number, number, number, number]> = [];
    for (let i = look.houses; i < Math.min(HOUSE_LOTS.length, look.houses + look.housesUnderWay); i++) sites.push([HOUSE_LOTS[i]!.x, HOUSE_LOTS[i]!.z, 8, 7]);
    if (look.granary === "under-way") sites.push([GRANARY[0], GRANARY[1], 13, 7]);
    // What the player has placed: poles round it while it is built, the building itself once it is done.
    const placed = look.placed ?? [];
    for (const p of placed) if (!p.done) sites.push([p.x, p.z, p.r * 0.75, p.r * 0.65]);
    for (const p of placed) {
      if (!p.done || this.placedMeshes.has(p.id)) continue;
      const meshes = placedBuilding(p.what, p.x, p.z, this.options.seed).map((c) => {
        const m = new THREE.Mesh(geometryOf(c.mesh), this.materials.get(c.material as SceneMaterialId)!);
        m.castShadow = true;
        m.receiveShadow = true;
        this.scene.add(m);
        return m;
      });
      this.settleOnGround(meshes);
      this.placedMeshes.set(p.id, meshes);
    }
    for (const [id, meshes] of this.placedMeshes) {
      if (placed.some((p) => p.id === id && p.done)) continue;
      for (const m of meshes) {
        this.scene.remove(m);
        m.geometry.dispose();
      }
      this.placedMeshes.delete(id);
    }

    const sa = this.scaffold.instanceMatrix.array as Float32Array;
    let n = 0;
    for (const [x, z, hw, hd] of sites) {
      for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]] as const) {
        if (n >= 80) break;
        const px = x + dx * hw;
        const pz = z + dz * hd;
        instanceMatrix(sa, n * 16, px, heightAt(px, pz, this.options.seed), pz, 0, 1, 6.5, 1);
        n++;
      }
    }
    this.scaffold.count = n;
    this.scaffold.instanceMatrix.needsUpdate = true;

    // Crops.
    for (const [id, c] of this.crops) {
      const f = look.fields[id];
      const key = f ? `${f.crop}:${Math.round(f.growth * 40)}:${Math.round(f.standing * 60)}:${f.ripe}` : "none";
      if (key === c.shown) continue;
      c.shown = key;
      const place = (im: THREE.InstancedMesh, spots: Float32Array, count: number, yScale: number, tint: Rgb) => {
        const a = im.instanceMatrix.array as Float32Array;
        const col = im.instanceColor!.array as Float32Array;
        const total = spots.length / 5;
        const shown = Math.max(0, Math.min(total, count));
        for (let i = 0; i < shown; i++) {
          const o = i * 5;
          const s = spots[o + 4]!;
          instanceMatrix(a, i * 16, spots[o]!, spots[o + 1]!, spots[o + 2]!, spots[o + 3]!, s, s * yScale, s);
          const v = 0.85 + 0.3 * ((i * 29) % 13) / 13;
          col[i * 3] = tint[0] * v;
          col[i * 3 + 1] = tint[1] * v;
          col[i * 3 + 2] = tint[2] * v;
        }
        im.count = shown;
        im.instanceMatrix.needsUpdate = true;
        im.instanceColor!.needsUpdate = true;
      };
      const g = f?.growth ?? 0;
      const mixed: Rgb = f?.ripe ? GOLD : [GREEN[0] + (GOLD[0] - GREEN[0]) * g * g, GREEN[1] + (GOLD[1] - GREEN[1]) * g * g, GREEN[2] + (GOLD[2] - GREEN[2]) * g * g];
      place(c.wheat, c.wheatSpots, f?.crop === "wheat" ? Math.round((c.wheatSpots.length / 5) * f.standing) : 0, 0.25 + 0.85 * g, mixed);
      place(c.veg, c.vegSpots, f?.crop === "vegetables" ? Math.round((c.vegSpots.length / 5) * f.standing) : 0, 0.3 + 0.9 * g, [0.36, 0.74, 0.26]);
      // The soil: pale stubble where a crop has just been cut, dark and green-rowed where one is growing, plain earth when fallow.
      const [ground, rows]: [Rgb, Rgb] = id === "olive-terrace" ? [[0.4, 0.31, 0.19], [0.46, 0.36, 0.22]] : !f?.crop ? [[0.3, 0.22, 0.14], [0.21, 0.15, 0.1]] : f.ripe || f.standing === 0 ? [[0.56, 0.45, 0.22], [0.68, 0.57, 0.3]] : [[0.24, 0.17, 0.11], [0.16 + 0.04 * g, 0.2 + 0.14 * g, 0.08]];
      c.soil.ground.value.setRGB(ground[0], ground[1], ground[2], THREE.LinearSRGBColorSpace);
      c.soil.rows.value.setRGB(rows[0], rows[1], rows[2], THREE.LinearSRGBColorSpace);
      // The painting answers the crop: bare earth fallow or under the olives, stubble once cut, gold when ripe,
      // green while wheat grows, the vegetable beds for vegetables.
      c.soil.slot.value = id === "olive-terrace" || !f?.crop ? 0 : f.standing === 0 ? 3 : f.ripe ? 2 : f.crop === "vegetables" ? 4 : 1;
    }
    // Olives stay on their trees: the crown greys a little as the fruit ripens and darkens once it is gathered.
    const ol = look.fields["olive-terrace"];
    if (ol) {
      const col = this.olives.instanceColor!.array as Float32Array;
      const laden = ol.ripe && ol.standing > 0;
      for (let i = 0; i < this.oliveSpots.length; i++) col.set(laden ? [0.56, 0.62, 0.42] : [0.6 + 0.08 * ((i * 7) % 5) / 5, 0.68, 0.52], i * 3);
      this.olives.instanceColor!.needsUpdate = true;
    }

    // People walk between the village and wherever there is work.
    this.walkers = Math.max(6, Math.min(WALKERS, look.busy + 6));
    const targets: Array<[number, number]> = [[STORE[0], STORE[1] + 12], [MARKET[0], MARKET[1]], [POOL.x - 44, POOL.z + 30]];
    for (const [id, f] of Object.entries(look.fields)) {
      if (!f.crop) continue;
      const poly = FIELDS[id]!;
      targets.push([(poly[0]![0] + poly[2]![0]) / 2, (poly[0]![1] + poly[2]![1]) / 2]);
      if (f.ripe && f.standing > 0) for (const p of poly) targets.push([(p[0] * 2 + poly[2]![0]) / 3, (p[1] * 2 + poly[2]![1]) / 3]);
    }
    this.walkTargets = targets;
    this.walkRoutes = [];
    for (let i = 0; i < this.walkers; i++) {
      const target = targets[i % Math.max(1, targets.length)] ?? [VILLAGE[0], VILLAGE[1]];
      this.walkRoutes.push(this.wayBetween(this.homeOf(i), target));
    }
    // And each one's way to the mosque's court, north of its hall, for the prayers.
    if (this.mosqueRoutes.length < this.walkers) for (let i = this.mosqueRoutes.length; i < this.walkers; i++) this.mosqueRoutes.push(this.wayBetween(this.homeOf(i), [MOSQUE[0] + ((i * 7) % 11) - 5, MOSQUE[1] - 14 + ((i * 5) % 7) - 3]));

    // A field that is being brought in has people at work in it: pickers at the olive trees, reapers in a line that
    // crosses the corn as it is cut. They are there because the harvest is, and go when it is done.
    const spots: typeof this.workSpots = [];
    const ladderAt: number[][] = [];
    const basketAt: number[][] = [];
    const tint = new THREE.Color();
    for (const [id, f] of Object.entries(look.fields)) {
      // A field just brought in has no crop left in it, and still has its people for the day.
      if (!f.harvesting) continue;
      const poly = FIELDS[id]!;
      const at = (u: number, v: number): [number, number] => {
        const ax = poly[0]![0] + (poly[1]![0] - poly[0]![0]) * u;
        const az = poly[0]![1] + (poly[1]![1] - poly[0]![1]) * u;
        const bx = poly[3]![0] + (poly[2]![0] - poly[3]![0]) * u;
        const bz = poly[3]![1] + (poly[2]![1] - poly[3]![1]) * u;
        return [ax + (bx - ax) * v, az + (bz - az) * v];
      };
      const store: [number, number] = id === "olive-terrace" ? [ESTATE.x - 12, ESTATE.z] : at(0.5, -0.04);
      if (id === "olive-terrace") {
        // The picking has reached the trees nearest the estate: a ladder against each of a dozen, two pickers at each,
        // a basket under it, and carriers going between them and the estate's press.
        const nearest = this.oliveSpots.map((tree, k) => ({ tree, k, d: Math.hypot(tree[0]! - ESTATE.x, tree[2]! - ESTATE.z) })).sort((a, b) => a.d - b.d).slice(0, 12);
        for (const { tree, k } of nearest) {
          if (spots.length >= HARVESTERS - 1) break;
          const a = k * 2.4;
          ladderAt.push([tree[0]! + Math.cos(a) * 1.5, tree[1]!, tree[2]! + Math.sin(a) * 1.5, Math.atan2(-Math.cos(a), -Math.sin(a))]);
          spots.push({ x: tree[0]! + Math.cos(a + 1.9) * 2.1, z: tree[2]! + Math.sin(a + 1.9) * 2.1, yaw: Math.atan2(-Math.cos(a + 1.9), -Math.sin(a + 1.9)), reach: true, carrier: false, to: store });
          spots.push({ x: tree[0]! + Math.cos(a - 1.7) * 2.3, z: tree[2]! + Math.sin(a - 1.7) * 2.3, yaw: Math.atan2(-Math.cos(a - 1.7), -Math.sin(a - 1.7)), reach: true, carrier: k % 3 === 0, to: store });
          basketAt.push([tree[0]! + Math.cos(a + 0.9) * 2.6, tree[1]!, tree[2]! + Math.sin(a + 0.9) * 2.6, 1.5]);
          basketAt.push([tree[0]! + Math.cos(a + 0.4) * 3.1, tree[1]!, tree[2]! + Math.sin(a + 0.4) * 3.1, 1.5]);
        }
        tint.setRGB(0.2, 0.26, 0.12);
      } else {
        // A line of reapers across the field, standing where the cut has reached; binders and carriers behind them.
        // With the last of it cut, they are in the middle of the field, binding and carrying.
        const front = f.standing > 0 ? Math.min(0.96, Math.max(0.04, 1 - f.standing)) : 0.55;
        const facing = Math.atan2(poly[3]![0] - poly[0]![0], poly[3]![1] - poly[0]![1]);
        // Sixteen reapers shoulder to shoulder, three paces apart, in the middle of the field's width; carriers behind.
        const width = Math.hypot(poly[1]![0] - poly[0]![0], poly[1]![1] - poly[0]![1]);
        const pace = 3 / width;
        for (let i = 0; i < 16 && spots.length < HARVESTERS; i++) {
          const u = 0.5 + (i - 7.5) * pace;
          const [x, z] = at(u, front + ((i * 7) % 3) * 0.008);
          spots.push({ x, z, yaw: facing, reach: false, carrier: false, to: store });
          if (i % 4 === 1) {
            const [cx, cz] = at(u, Math.max(0.02, front - 0.06));
            spots.push({ x: cx, z: cz, yaw: facing + Math.PI, reach: false, carrier: true, to: store });
          }
        }
        // Behind them, what they have cut stands in stooks, row after row back to where they began.
        for (let k = 0; k < 40; k++) {
          const v = front - 0.03 - Math.floor(k / 8) * 0.045;
          if (v < 0.02) break;
          const [sx, sz] = at(0.5 + ((k % 8) - 3.5) * pace * 2.2 + (Math.floor(k / 8) % 2) * pace, v);
          basketAt.push([sx, heightAt(sx, sz, this.options.seed), sz, 2.3]);
        }
        tint.setRGB(0.86, 0.68, 0.26);
      }
    }
    for (const s of spots) if (s.carrier) s.walk = this.wayBetween([s.x, s.z], s.to);
    this.workSpots = spots;
    const seedOfLand = this.options.seed;
    this.seedHarvestFigures(spots, seedOfLand);
    const la = this.ladders.instanceMatrix.array as Float32Array;
    ladderAt.slice(0, 16).forEach((l, i) => bendingMatrix(la, i * 16, l[0]!, heightAt(l[0]!, l[2]!, seedOfLand), l[2]!, l[3]!, 0.32, 1));
    this.ladders.count = Math.min(16, ladderAt.length);
    this.ladders.instanceMatrix.needsUpdate = true;
    const ba = this.baskets.instanceMatrix.array as Float32Array;
    basketAt.slice(0, BASKETS).forEach((b, i) => {
      const size = b[3] ?? 1;
      instanceMatrix(ba, i * 16, b[0]!, heightAt(b[0]!, b[2]!, seedOfLand), b[2]!, i * 1.3, size, size, size);
      this.baskets.setColorAt(i, tint);
    });
    this.baskets.count = Math.min(BASKETS, basketAt.length);
    this.baskets.instanceMatrix.needsUpdate = true;
    if (this.baskets.instanceColor) this.baskets.instanceColor.needsUpdate = true;

    // The ring round the chosen field.
    const sel = look.selected ? FIELDS[look.selected] : undefined;
    this.ring.visible = Boolean(sel);
    if (sel) {
      const cx = sel.reduce((a, p) => a + p[0], 0) / sel.length;
      const cz = sel.reduce((a, p) => a + p[1], 0) / sel.length;
      const r = Math.max(...sel.map((p) => Math.hypot(p[0] - cx, p[1] - cz)));
      this.ring.position.set(cx, heightAt(cx, cz, this.options.seed) + 4, cz);
      this.ring.scale.set(r, 1, r * 0.72);
    }
  }

  setCamera(pose: Pose): void {
    const [x, y, z] = eyeOf(pose);
    this.camera.position.set(x, y, z);
    this.camera.lookAt(pose.tx, pose.ty, pose.tz);
    this.sky.position.copy(this.camera.position);
    if (this.skyDome) this.skyDome.position.copy(this.camera.position);
    this.pose = pose;
    this.fitShadow(pose);
    this.fitDetail(pose);
  }

  /**
   * Where the player is thinking of building: a ring on the ground, green and whole where the ground takes it, red
   * where it does not. The words beside the valley say the same, so nothing is told by colour alone.
   */
  setGhost(g: { x: number; z: number; r: number; ok: boolean; mark?: boolean } | null): void {
    for (const m of [this.ghost, this.ghostFill]) {
      m.visible = g !== null;
      if (!g) continue;
      m.position.set(g.x, heightAt(g.x, g.z, this.options.seed) + 0.6, g.z);
      m.scale.set(g.r, 1, g.r);
      // Gold for what has been chosen to look at; green or red for ground being considered to build on.
      (m.material as THREE.MeshBasicMaterial).color.setHex(g.mark ? 0xe8b23a : g.ok ? 0x4fd06a : 0xe0503c);
    }
  }

  /** The point of the land under a place in the window (CSS pixels), or null if the ray leaves the valley. */
  /** With `lift`, the point where the ray meets the land raised by so many metres: where a roof of that height would be struck. */
  landAt(clientX: number, clientY: number, lift = 0): [number, number] | null {
    const r = this.canvas.getBoundingClientRect();
    this.raycaster.setFromCamera(new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, 1 - ((clientY - r.top) / r.height) * 2), this.camera);
    const o = this.raycaster.ray.origin;
    const d = this.raycaster.ray.direction;
    if (d.y > -0.01) return null;
    // March down the ray until it goes under the land, then step back by halves.
    let t = 0;
    for (let i = 0; i < 400; i++) {
      t += 6;
      const x = o.x + d.x * t;
      const z = o.z + d.z * t;
      if (o.y + d.y * t <= heightAt(x, z, this.options.seed) + lift) {
        let lo = t - 6;
        let hi = t;
        for (let k = 0; k < 8; k++) {
          const mid = (lo + hi) / 2;
          if (o.y + d.y * mid <= heightAt(o.x + d.x * mid, o.z + d.z * mid, this.options.seed) + lift) hi = mid;
          else lo = mid;
        }
        return [o.x + d.x * hi, o.z + d.z * hi];
      }
    }
    return null;
  }
  /** The field under a place in the window, or null. */
  fieldAt(clientX: number, clientY: number): string | null {
    const p = this.landAt(clientX, clientY);
    return p ? fieldAt(p[0], p[1]) : null;
  }
  /** Where a point of the valley is in the window (CSS pixels), or null if it is behind the camera. */
  screenOf(x: number, y: number, z: number): [number, number] | null {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    if (v.z > 1) return null;
    const r = this.canvas.getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  }

  render(timeSeconds: number): void {
    const t0 = performance.now();
    const still = this.options.reducedMotion;
    this.waterTime.value = still ? 0 : timeSeconds;
    if (this.rain.visible && !still) this.rain.position.y = -((timeSeconds * 160) % 60);
    // The season's drift falls and sways; the cloud is 240 m tall and wraps, so the fall never runs out. Held still
    // where motion is reduced.
    const d = this.drift[this.season];
    const motion = ValleyRenderer.DRIFT_MOTION[this.season];
    if (d && d.visible && motion && !still) {
      d.position.y = -((timeSeconds * motion.fall) % 120);
      d.position.x = Math.sin(timeSeconds * 0.23) * motion.sway;
      d.rotation.y = Math.sin(timeSeconds * 0.11) * motion.spin * 0.05;
    }
    // People: each goes out from the village to a place of work and back, at a walking pace.
    const body = this.bodies.instanceMatrix.array as Float32Array;
    const seed = this.options.seed;
    if (this.figuresModel && !this.marketSeeded) this.seedMarket(seed);
    if (this.figuresModel && !this.prayerSeeded) this.seedPrayer(seed);
    if (this.figuresModel && this.lastLook) this.seedRoles(this.lastLook, seed);
    const n = this.walkers;
    const at = { x: 0, z: 0, yaw: 0 };
    for (let i = 0; i < n; i++) {
      const walk = this.walkRoutes[i];
      if (!walk) continue;
      // At a prayer, most of the village walks to the mosque before it, stays through it and walks home after it;
      // a few keep at their work. At night, between the last prayer and the first, people are at home.
      const prayer = this.clock ? towardMosque(this.clock.hour, this.clock.times) : null;
      const goes = i % 5 !== 4;
      let heading: number;
      if (prayer && goes && this.mosqueRoutes[i]) {
        const way = this.mosqueRoutes[i]!;
        // Each sets off a little before or after the others, and they gather in the court.
        const stagger = ((i * 0.13) % 0.25);
        const f = Math.max(0, Math.min(1, prayer.going ? (prayer.at - stagger) / (1 - stagger) : prayer.at));
        along(way, f * way.length, at);
        heading = at.yaw + (prayer.going ? 0 : Math.PI);
      } else if (this.night > 0.6 && (!prayer || !goes)) {
        // Indoors: hidden below the ground at home.
        const [hx, hz] = this.homeOf(i);
        walkingMatrix(body, i * 16, hx, heightAt(hx, hz, seed) - 6, hz, 0, 0, 0.001);
        this.strides[i] = 0;
        continue;
      } else {
        // Out along the way and back, at a walking pace of a metre and a half a second, each in its own time.
        const u = ((still ? 0 : timeSeconds) * 1.5) / walk.length + (i * 0.37) % 1;
        const phase = ((u % 2) + 2) % 2;
        along(walk, (phase > 1 ? 2 - phase : phase) * walk.length, at);
        heading = at.yaw + (phase > 1 ? Math.PI : 0);
      }
      const step = timeSeconds * 6 + i;
      const bob = still ? 0 : 0.04 * Math.abs(Math.sin(step));
      walkingMatrix(body, i * 16, at.x, heightAt(at.x, at.z, seed) + 0.05 + bob, at.z, heading, still ? 0 : 0.04 * Math.sin(step), 1.15);
      this.strides[i] = still ? 0 : 0.5 * Math.sin(step);
    }
    // The mosque court's congregation: the muezzin calls through the approach to a prayer,
    // and once it begins the imam and the rows fold through the rak'as facing the qibla —
    // south, toward the hall and its mihrab. Hidden the rest of the day.
    const prayerNow = this.clock ? towardMosque(this.clock.hour, this.clock.times) : null;
    const praying = !!prayerNow && prayerNow.at === 1;
    const calling = !!prayerNow && prayerNow.going;
    for (const a of this.prayActors) a.root.visible = a.muezzin ? calling : praying;
    // The wheel, and the carts going out along the roads and back.
    const dt = this.lastTime ? Math.min(0.1, timeSeconds - this.lastTime) : 0;
    this.lastTime = timeSeconds;
    this.figMixer?.update(still ? 0 : dt);
    // The landing's boats rock gentle on the river, and the market's banners stir — a matrix or a rotation
    // each, nothing per-vertex.
    if (!still && (this.boatParts.length || this.bannerStirrers.length)) {
      const t = timeSeconds;
      const { bob, local, e } = this.bobScratch;
      const touched = new Set<THREE.InstancedMesh>();
      for (const b of this.boatParts) {
        const p = t * 0.9 + b.phase;
        e.set(0.028 * Math.sin(p), 0, 0.02 * Math.sin(p * 0.7 + 1.3), "XYZ");
        local.makeRotationFromEuler(e);
        local.setPosition(0, 0.05 * Math.sin(p * 1.3), 0);
        bob.multiplyMatrices(b.base, local);
        b.im.setMatrixAt(b.index, bob);
        touched.add(b.im);
      }
      for (const m of touched) m.instanceMatrix.needsUpdate = true;
      for (const s of this.bannerStirrers) {
        const p = t * 0.8 + s.phase;
        s.o.rotation.y = s.yaw + 0.03 * Math.sin(p);
        s.o.rotation.x = 0.018 * Math.sin(p * 1.6 + 0.7);
      }
    }
    if (this.wheelTurns && !still) {
      (this.millWheel ?? this.wheel).rotation.z -= dt * 0.7;
      if (this.millWheelLod1) this.millWheelLod1.rotation.z -= dt * 0.7;
    }
    // The noria's and the watermill's wheels turn with the river, which never stops.
    if (!still) for (const wheel of this.worksWheels) wheel.rotation.x -= dt * 0.55;
    // The mill's automatic LOD: past a field and a half the lighter making stands in for the whole one.
    if (this.millModel) {
      const distant = this.camera.position.distanceTo(this.millModel.position) > 140;
      this.millModel.visible = !distant;
      if (this.millModelLod1) this.millModelLod1.visible = distant;
    }
    // Town kit spatial group LOD: each piece's cluster in a cell swaps to its LOD1 making past the threshold.
    // A cluster with no LOD1 made for it is never swapped, so nothing it holds can vanish at distance.
    if (this.townLodActive && this.townInstances.length > 0) {
      const now = performance.now();
      if (now - this.lastLodUpdate > 250) { // Update at most every 250ms
        this.lastLodUpdate = now;
        const threshold = 100; // metres
        const deadBand = 20; // metres of hysteresis so a camera hovering at the line does not flicker
        const units = new Map<string, { lod0: THREE.Mesh[]; lod1: THREE.Mesh[]; center: THREE.Vector3 }>();
        for (const inst of this.townInstances) {
          const key = `${inst.userData.groupKey}|${inst.userData.pieceName}`;
          let unit = units.get(key);
          if (!unit) {
            unit = { lod0: [], lod1: [], center: inst.userData.lodCenter as THREE.Vector3 };
            units.set(key, unit);
          }
          (inst.userData.lod1 ? unit.lod1 : unit.lod0).push(inst);
        }
        for (const unit of units.values()) {
          if (unit.lod1.length === 0) continue;
          const dist = this.camera.position.distanceTo(unit.center);
          if (dist > threshold + deadBand) {
            for (const im of unit.lod0) im.visible = false;
            for (const im of unit.lod1) im.visible = true;
          } else if (dist < threshold - deadBand) {
            for (const im of unit.lod0) im.visible = true;
            for (const im of unit.lod1) im.visible = false;
          }
          // In the dead band the cluster keeps the making it already has.
        }
      }
    }
    const carts = this.carts.instanceMatrix.array as Float32Array;
    for (let i = 0; i < CARTS; i++) {
      const road = this.cartRoads[i % Math.max(1, this.cartRoads.length)];
      if (!road || road.length < 2) continue;
      const last = road.length - 1;
      // Six metres between a road's points, a little over a metre a second: an ox's pace.
      const u = (((still ? 0 : timeSeconds) * 0.2 + i * 17.3) % (2 * last) + 2 * last) % (2 * last);
      const back = u > last;
      const at = back ? 2 * last - u : u;
      const k = Math.min(last - 1, Math.floor(at));
      const a = road[k]!;
      const b = road[k + 1]!;
      const t = at - k;
      const x = a[0] + (b[0] - a[0]) * t;
      const z = a[1] + (b[1] - a[1]) * t;
      const dir = back ? -1 : 1;
      instanceMatrix(carts, i * 16, x, heightAt(x, z, seed) + 0.16, z, Math.atan2((b[0] - a[0]) * dir, (b[1] - a[1]) * dir), 1, 1, 1);
      // The ox walks: legs on one diagonal forward while the other two go back.
      const ox = this.oxLegs.instanceMatrix.array as Float32Array;
      const swing = still ? 0 : 0.32 * Math.sin(timeSeconds * 3.2 + i);
      OX_LEGS.forEach((j, k) => limbMatrix(ox, (i * 4 + k) * 16, carts, i * 16, j[0], j[1], j[2], k === 0 || k === 3 ? swing : -swing));
    }
    // A lantern hangs at the front of each cart; its glow is lit at night.
    {
      const lan = this.lanterns.instanceMatrix.array as Float32Array;
      const cage = this.cartLanterns.instanceMatrix.array as Float32Array;
      const cap = this.cartLanternCaps.instanceMatrix.array as Float32Array;
      const one = new THREE.Matrix4();
      for (let i = 0; i < CARTS; i++) {
        const o = i * 16;
        const fx = carts[o + 8]!, fz = carts[o + 10]!;
        const lx = carts[o + 12]! + fx * 2.2, lz = carts[o + 14]! + fz * 2.2, ly = carts[o + 13]! + 2.05;
        one.compose(new THREE.Vector3(lx, ly, lz), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
        one.toArray(cage, o);
        one.compose(new THREE.Vector3(lx, ly + 0.24, lz), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
        one.toArray(cap, o);
        if (this.lanterns.visible) instanceMatrix(lan, o, lx, carts[o + 13]! + 2.3, lz, 0, 1, 1, 1);
      }
      this.cartLanterns.instanceMatrix.needsUpdate = true;
      this.cartLanternCaps.instanceMatrix.needsUpdate = true;
      if (this.lanterns.visible) this.lanterns.instanceMatrix.needsUpdate = true;
    }
    (this.oxen.instanceMatrix.array as Float32Array).set(carts);
    this.carts.instanceMatrix.needsUpdate = true;
    this.oxen.instanceMatrix.needsUpdate = true;
    this.oxLegs.instanceMatrix.needsUpdate = true;
    this.moveLife(still ? 0 : timeSeconds, seed);
    // People at the harvest: the kit's skinned figures when it is in, else a picker reaches up and down,
    // a reaper stoops and rises, a carrier goes to the store and back drawn from primitives.
    let m = 0;
    const kitFigures = this.figActors.length > 0 || this.roleActors.length > 0;
    if (kitFigures) {
      [...this.figActors, ...this.roleActors].forEach((a, i) => {
        const w = a.spot;
        if (!w?.carrier || !w.walk) return;
        const u = ((still ? 0 : timeSeconds) * 1.3) / w.walk.length + (i * 0.29) % 1;
        const phase = ((u % 2) + 2) % 2;
        along(w.walk, (phase > 1 ? 2 - phase : phase) * w.walk.length, at);
        a.root.position.set(at.x, heightAt(at.x, at.z, seed) + 0.05, at.z);
        a.root.rotation.y = at.yaw + (phase > 1 ? Math.PI : 0);
      });
    }
    for (const w of kitFigures ? [] : this.workSpots) {
      const o = (n + m) * 16;
      const beat = still ? 0 : timeSeconds * (w.reach ? 1.7 : 2.3) + m * 1.9;
      this.strides[n + m] = 0;
      if (w.carrier && w.walk) {
        const u = ((still ? 0 : timeSeconds) * 1.3) / w.walk.length + (m * 0.29) % 1;
        const phase = ((u % 2) + 2) % 2;
        along(w.walk, (phase > 1 ? 2 - phase : phase) * w.walk.length, at);
        const step = timeSeconds * 6 + m;
        walkingMatrix(body, o, at.x, heightAt(at.x, at.z, seed) + 0.05, at.z, at.yaw + (phase > 1 ? Math.PI : 0), still ? 0 : 0.04 * Math.sin(step), 1.15);
        this.strides[n + m] = still ? 0 : 0.5 * Math.sin(step);
      } else if (w.reach) bendingMatrix(body, o, w.x, heightAt(w.x, w.z, seed) + 0.05 + 0.1 * Math.max(0, Math.sin(beat)), w.z, w.yaw + 0.25 * Math.sin(beat * 0.37), -0.12 * Math.max(0, Math.sin(beat)), 1.15);
      else bendingMatrix(body, o, w.x, heightAt(w.x, w.z, seed) + 0.05, w.z, w.yaw + 0.3 * Math.sin(beat * 0.5), 0.5 * (0.5 + 0.5 * Math.sin(beat)), 1.15);
      m++;
    }
    (this.heads.instanceMatrix.array as Float32Array).set(body.subarray(0, (n + m) * 16));
    // Legs: two to each person, at the hips, swinging opposite ways as they step; still for one at work in a field.
    const legs = this.legs.instanceMatrix.array as Float32Array;
    for (let i = 0; i < n + m; i++) {
      const s = this.strides[i]!;
      PERSON_LEGS.forEach((j, side) => limbMatrix(legs, (i * 2 + side) * 16, body, i * 16, j[0], j[1], j[2], side ? -s : s));
    }
    this.legs.count = (n + m) * 2;
    this.legs.instanceMatrix.needsUpdate = true;
    this.bodies.count = n + m;
    this.heads.count = n + m;
    this.bodies.instanceMatrix.needsUpdate = true;
    this.heads.instanceMatrix.needsUpdate = true;
    if (this.pipeline) this.pipeline.render();
    else this.renderer.render(this.scene, this.camera);
    this.cpuMs = performance.now() - t0;
  }

  /** Clones a kit figure rig, plants it, and starts its walk or work loop. Returns null without the kit. */
  private makeFigure(id: string, anim: string, x: number, z: number, yaw: number, seed: number, spot?: { x: number; z: number; yaw: number; reach: boolean; carrier: boolean; to: [number, number]; walk?: Walk }) {
    const src = this.figureRigs.get(id);
    const clip = this.figClips.find((c) => c.name === `${id}-${anim}`) ?? this.figClips.find((c) => c.name === `${id}-walk`);
    if (!src || !clip) return null;
    const root = cloneSkeleton(src);
    root.position.set(x, heightAt(x, z, seed) + 0.05, z);
    root.rotation.y = yaw;
    this.scene.add(root);
    if (!this.figMixer) this.figMixer = new THREE.AnimationMixer(this.scene);
    const action = this.figMixer.clipAction(clip, root);
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.play();
    return { root, action, spot };
  }

  /** The harvest's people as the kit's skinned figures: a picker reaches, a reaper stoops, a carrier walks. */
  private seedHarvestFigures(spots: typeof this.workSpots, seed: number): void {
    // setLook rebuilds the spots on every state change; reseeding clones every rig again and restarts every
    // loop, so the figures only change when the spots themselves do.
    const sig = spots.map((w) => `${w.x.toFixed(1)},${w.z.toFixed(1)},${w.yaw.toFixed(2)},${w.reach ? 1 : 0}${w.carrier ? 1 : 0}`).join(";");
    if (sig === this.lastHarvestSig) return;
    this.lastHarvestSig = sig;
    for (const a of this.figActors) this.scene.remove(a.root);
    this.figActors = [];
    if (!this.figureRigs.size) return;
    for (const w of spots) {
      // The sheets' own roles where they fit: pickers reach into the olives, reapers cut the corn,
      // carriers shoulder what they have cut — the porter of people/granada.
      const id = w.carrier ? "role-porter" : w.reach ? "role-olive-picker" : "role-harvester";
      const anim = w.carrier ? "walk" : w.reach ? "pick" : "cut";
      const a = this.makeFigure(id, anim, w.x, w.z, w.yaw, seed, w);
      if (a) this.figActors.push(a);
    }
  }

  /** The valley's people by role, from people/granada's sheets: farmers and the olive picker at
   * work in the fields, the water carrier between the river and the houses, the mason at a site
   * going up, the merchant at the market and the porter at the landing, the elder sitting by the
   * mosque, the children with their hoop in the street. Reseeds only when what they do changes. */
  private seedRoles(look: ValleyLook, seed: number): void {
    if (!this.figureRigs.size) return;
    const portReady = this.models.includes("granada/port");
    const sig = JSON.stringify([
      Object.values(look.fields).map((f) => [f.crop, Math.round(f.growth * 20), Math.round(f.standing * 40), !!f.harvesting]),
      look.houses, look.housesUnderWay, portReady,
    ]);
    if (sig === this.lastRoleSig) return;
    this.lastRoleSig = sig;
    for (const a of this.roleActors) this.scene.remove(a.root);
    this.roleActors = [];
    const places: Array<{ id: string; anim: string; x: number; z: number; yaw: number; spot?: { x: number; z: number; yaw: number; reach: boolean; carrier: boolean; to: [number, number]; walk?: Walk } }> = [];
    // The fields: a farmer to a field while its crop stands untended by a harvest, the olive picker
    // at the terrace's edge while the grove bears.
    for (const [id, poly] of Object.entries(FIELDS)) {
      const f = look.fields[id];
      if (!f || !f.crop || f.standing <= 0.02 || f.harvesting) continue;
      const at = (u: number, v: number): [number, number] => {
        const ax = poly[0]![0] + (poly[1]![0] - poly[0]![0]) * u;
        const az = poly[0]![1] + (poly[1]![1] - poly[0]![1]) * u;
        const bx = poly[3]![0] + (poly[2]![0] - poly[3]![0]) * u;
        const bz = poly[3]![1] + (poly[2]![1] - poly[3]![1]) * u;
        return [ax + (bx - ax) * v, az + (bz - az) * v];
      };
      const facing = Math.atan2(poly[3]![0] - poly[0]![0], poly[3]![1] - poly[0]![1]);
      if (id === "olive-terrace") {
        if (f.crop === "olives") {
          const [x, z] = at(0.5, -0.05);
          places.push({ id: "role-olive-picker", anim: "pick", x, z, yaw: facing });
        }
      } else {
        const [fx, fz] = at(0.32, -0.05);
        const [gx, gz] = at(0.68, 1.05);
        places.push({ id: "role-farmer-man", anim: "hoe", x: fx, z: fz, yaw: facing });
        places.push({ id: "role-farmer-woman", anim: "hoe", x: gx, z: gz, yaw: facing + Math.PI });
      }
    }
    // The mason where the next house is going up.
    if (look.housesUnderWay > 0 && look.houses < HOUSE_LOTS.length) {
      const lot = HOUSE_LOTS[look.houses]!;
      places.push({ id: "worker-mason", anim: "mason", x: lot.x + 5, z: lot.z + 4, yaw: lot.yaw + 2.4 });
    }
    // The merchant at the market's edge, the elder sitting by the mosque's court.
    places.push({ id: "role-merchant", anim: "sell", x: MARKET[0] - 4, z: MARKET[1] + 2, yaw: 0.9 });
    places.push({ id: "role-elder-man", anim: "sit", x: MOSQUE[0] + 11, z: MOSQUE[1] - 9, yaw: -0.8 });
    // The palace's nobles in the forecourt before the hill palace, when it stands: the man in
    // his turban and gold-bordered robe, the woman in her veil and dark gown, facing the gate.
    if (this.models.includes("granada/palace")) {
      places.push({ id: "role-nobleman", anim: "sway", x: 876, z: -163, yaw: 1.35 });
      places.push({ id: "role-noblewoman", anim: "sway", x: 879, z: -166, yaw: 1.2 });
    }
    // The children with their hoop in the street below the mosque.
    places.push({ id: "role-child-boy", anim: "play", x: VILLAGE[0] - 16, z: VILLAGE[1] + 4, yaw: 0.6 });
    places.push({ id: "role-child-girl", anim: "play", x: VILLAGE[0] - 12, z: VILLAGE[1] + 9, yaw: -0.4 });
    // The water carrier walks the river bank to the village and back, the jar on his shoulder.
    const riverEnd: [number, number] = [30, riverZ(30) + 26];
    const homeEnd: [number, number] = [VILLAGE[0] - 24, VILLAGE[1] + 12];
    const carrierWalk = this.wayBetween(riverEnd, homeEnd);
    places.push({
      id: "role-water-carrier", anim: "carry", x: riverEnd[0], z: riverEnd[1], yaw: 0,
      spot: { x: riverEnd[0], z: riverEnd[1], yaw: 0, reach: false, carrier: true, to: homeEnd, walk: carrierWalk },
    });
    // The porter at the landing, between the quay and the warehouse, when the port kit stands.
    if (portReady) {
      const q: [number, number] = [34, riverZ(34) + 40];
      const w: [number, number] = [34, riverZ(34) + 47];
      const porterWalk = this.wayBetween(q, w);
      places.push({
        id: "role-porter", anim: "carry", x: q[0], z: q[1], yaw: Math.PI,
        spot: { x: q[0], z: q[1], yaw: Math.PI, reach: false, carrier: true, to: w, walk: porterWalk },
      });
    }
    for (const p of places) {
      const a = this.makeFigure(p.id, p.anim, p.x, p.z, p.yaw, seed, p.spot);
      if (a) this.roleActors.push(a);
    }
  }

  /** The mosque court's congregation, seeded once with the kit: the imam in front, the men's
   * rows, then the women's rows behind, all facing the qibla — south, toward the hall. The
   * court's fountain stands east (x 152–157, z 118.5–121.5), so the rows keep west of it.
   * The muezzin waits by the minaret in the court's north-west corner. */
  private seedPrayer(seed: number): void {
    this.prayerSeeded = true;
    const row = (id: string, zs: number, xs: number[], anim = "pray") => {
      xs.forEach((x, i) => {
        const a = this.makeFigure(id, anim, x, zs, Math.PI, seed);
        if (a) {
          a.action.time = (i * 1.71 + zs) % a.action.getClip().duration;
          this.prayActors.push({ root: a.root, action: a.action });
        }
      });
    };
    row("role-imam", 123.6, [150]);
    row("role-worshipper-man-a", 121.9, [143, 145, 147, 149, 151]);
    row("role-worshipper-man-b", 120.1, [143, 145, 147, 149, 151]);
    row("role-worshipper-boy", 123.0, [156.5]);
    row("role-worshipper-woman", 118.4, [143, 145, 147, 149, 151]);
    row("role-worshipper-woman", 116.6, [143, 145, 147, 149, 151]);
    const m = this.makeFigure("role-muezzin", "call", 146.8, 117.6, Math.PI, seed);
    if (m) {
      m.action.time = 3.2;
      this.prayActors.push({ root: m.root, action: m.action, muezzin: true });
    }
  }

  /** The market's people and its banners and goods stalls, seeded once the kit is in. */
  private seedMarket(seed: number): void {
    this.marketSeeded = true;
    const [mx, mz] = MARKET;
    const places: Array<[string, string, number, number, number]> = [
      ["role-merchant", "sell", mx - 5, mz - 4, 0.4],
      ["worker-sell", "sell", mx + 6, mz + 3, -0.8],
      ["town-woman-market", "carry", mx - 8, mz + 5, 1.2],
      ["town-woman-young", "task", mx + 8, mz - 5, -1.6],
      ["town-woman-mother", "task", mx + 2, mz + 7, 2.6],
      ["town-girl-teen", "task", mx - 3, mz - 7, -2.4],
      ["town-man-labourer", "hoe", mx + 10, mz + 6, 0.9],
    ];
    for (const [id, anim, x, z, yaw] of places) {
      const a = this.makeFigure(id, anim, x, z, yaw, seed);
      if (a) this.marketActors.push(a);
    }
    // Banners on poles at the square's edge and the goods stalls among the pitches.
    const props: Array<[string, number, number, number]> = [
      ["banner-geometric-red", mx - 12, mz - 9, 0.3],
      ["banner-geometric-blue", mx + 12, mz - 8, -0.4],
      ["banner-geometric-gold", mx - 11, mz + 9, 2.8],
      ["banner-plain-linen", mx + 13, mz + 8, -2.2],
      ["stall-jars", mx - 4, mz + 1, 0.2],
      ["stall-oranges", mx + 4, mz - 1, -0.3],
      ["stall-silk", mx + 1, mz + 5, 1.4],
    ];
    this.bannerStirrers = [];
    for (const [name, x, z, yaw] of props) {
      const src = this.figStatic.get(name);
      if (!src) continue;
      const o = src.clone();
      o.position.set(x, heightAt(x, z, seed), z);
      o.rotation.y = yaw;
      this.scene.add(o);
      if (name.startsWith("banner-")) this.bannerStirrers.push({ o, yaw, phase: this.bannerStirrers.length * 1.3 });
    }
  }

  /** Where walker i lives: a place in the village, the same each time. */
  private homeOf(i: number): [number, number] {
    return [VILLAGE[0] + ((i * 37) % 90) - 30 + Math.sin(i * 1.7) * 2, VILLAGE[1] + ((i * 53) % 40) - 6 + Math.cos(i * 2.3) * 2];
  }

  /** The way from one place to another round what stands between; a straight line if the valley has no grid. */
  private wayBetween(from: readonly [number, number], to: readonly [number, number]): Walk {
    const g = this.walkable;
    if (!g) return walkOf([from, to]);
    const key = `${Math.round(to[0])},${Math.round(to[1])}`;
    let field = this.fields.get(key);
    if (!field) {
      field = fieldTo(g, to);
      this.fields.set(key, field);
    }
    return walkOf(route(g, field, from, to) ?? [from, from]);
  }

  /**
   * The valley's other living things, each where the time of the clock puts it: nothing here is remembered from one
   * frame to the next, so a picture taken at a given second is the same picture every time, and with motion reduced
   * (time held at nought) they stand still where they are.
   */
  private moveLife(t: number, seed: number): void {
    // Flocks: each animal ambles about a spot of its own inside the pasture, and now and then lowers its head to graze.
    const flock = this.flocks.instanceMatrix.array as Float32Array;
    const sheepLegs = this.sheepLegs.instanceMatrix.array as Float32Array;
    const goats = this.goats.instanceMatrix.array as Float32Array;
    const goatLegs = this.goatLegs.instanceMatrix.array as Float32Array;
    this.pastures.forEach((p, f) => {
      for (let k = 0; k < FLOCK; k++) {
        const i = f * FLOCK + k;
        const a = i * 2.399;
        const r = p[2]! * (0.25 + 0.75 * ((i * 0.618) % 1));
        const drift = t * 0.05 + i;
        const x = p[0]! + Math.cos(a) * r + Math.sin(drift * 0.9 + i) * 2.4;
        const z = p[1]! + Math.sin(a) * r + Math.cos(drift * 0.7 + i * 1.3) * 2.4;
        const heading = Math.atan2(Math.cos(drift * 0.9 + i) * 0.9, -Math.sin(drift * 0.7 + i * 1.3) * 0.7);
        const size = 0.9 + ((i * 13) % 7) * 0.05;
        const bodies = this.flockGoat[i] ? goats : flock;
        const legs = this.flockGoat[i] ? goatLegs : sheepLegs;
        const slot = this.flockSlot[i]!;
        instanceMatrix(bodies, slot * 16, x, heightAt(x, z, seed) + 0.02, z, heading, size, size, size);
        const amble = t === 0 ? 0 : 0.3 * Math.sin(t * 2.4 + i * 1.3);
        SHEEP_LEGS.forEach((j, q) => limbMatrix(legs, (slot * 4 + q) * 16, bodies, slot * 16, j[0], j[1], j[2], q === 0 || q === 3 ? amble : -amble));
      }
    });
    this.flocks.instanceMatrix.needsUpdate = true;
    this.sheepLegs.instanceMatrix.needsUpdate = true;
    this.goats.instanceMatrix.needsUpdate = true;
    this.goatLegs.instanceMatrix.needsUpdate = true;
    // The donkeys graze with them, slower and less far about.
    const donkeys = this.donkeys.instanceMatrix.array as Float32Array;
    const donkeyLegs = this.donkeyLegs.instanceMatrix.array as Float32Array;
    this.pastures.forEach((p, i) => {
      const drift = t * 0.03 + i * 2.7;
      const x = p[0]! + Math.cos(i * 2.1 + 0.7) * p[2]! * 0.3 + Math.sin(drift + i) * 1.7;
      const z = p[1]! + Math.sin(i * 2.1 + 0.7) * p[2]! * 0.3 + Math.cos(drift * 0.8 + i * 1.4) * 1.7;
      const heading = Math.atan2(Math.cos(drift + i) * 0.8, -Math.sin(drift * 0.8 + i * 1.4) * 0.6);
      instanceMatrix(donkeys, i * 16, x, heightAt(x, z, seed) + 0.02, z, heading, 1, 1, 1);
      const amble = t === 0 ? 0 : 0.2 * Math.sin(t * 1.7 + i * 1.9);
      HORSE_LEGS.forEach((j, q) => limbMatrix(donkeyLegs, (i * 4 + q) * 16, donkeys, i * 16, j[0], j[1], j[2], q === 0 || q === 3 ? amble : -amble));
    });
    this.donkeys.instanceMatrix.needsUpdate = true;
    this.donkeyLegs.instanceMatrix.needsUpdate = true;
    // Camels: a slow caravan pace along the roads, on the side away from the riders, legs swinging easy.
    const camels = this.camels.instanceMatrix.array as Float32Array;
    const camelLegs = this.camelLegs.instanceMatrix.array as Float32Array;
    for (let i = 0; i < CAMELS; i++) {
      const road = this.riderRoads[i % Math.max(1, this.riderRoads.length)];
      if (!road || road.length < 2) continue;
      const last = road.length - 1;
      const u = ((t * 0.16 + i * 31.7) % (2 * last) + 2 * last) % (2 * last);
      const back = u > last;
      const at = back ? 2 * last - u : u;
      const k = Math.min(last - 1, Math.floor(at));
      const a = road[k]!;
      const b = road[k + 1]!;
      const s = at - k;
      const dir = back ? -1 : 1;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const x = a[0] + (b[0] - a[0]) * s + ((b[1] - a[1]) / l) * dir * 3.4;
      const z = a[1] + (b[1] - a[1]) * s - ((b[0] - a[0]) / l) * dir * 3.4;
      const heading = Math.atan2((b[0] - a[0]) * dir, (b[1] - a[1]) * dir);
      instanceMatrix(camels, i * 16, x, heightAt(x, z, seed) + 0.02, z, heading, 1, 1, 1);
      const amble = t === 0 ? 0 : 0.26 * Math.sin(t * 2.1 + i * 2.3);
      CAMEL_LEGS.forEach((j, q) => limbMatrix(camelLegs, (i * 4 + q) * 16, camels, i * 16, j[0], j[1], j[2], q === 0 || q === 3 ? amble : -amble));
    }
    this.camels.instanceMatrix.needsUpdate = true;
    this.camelLegs.instanceMatrix.needsUpdate = true;
    // Riders: out along a road and back at a trot, the rider seated on the horse's back.
    const horses = this.horses.instanceMatrix.array as Float32Array;
    const riders = this.riderBodies.instanceMatrix.array as Float32Array;
    for (let i = 0; i < RIDERS; i++) {
      const road = this.riderRoads[i % Math.max(1, this.riderRoads.length)];
      if (!road || road.length < 2) continue;
      const last = road.length - 1;
      const u = ((t * 0.62 + i * 23.7) % (2 * last) + 2 * last) % (2 * last);
      const back = u > last;
      const at = back ? 2 * last - u : u;
      const k = Math.min(last - 1, Math.floor(at));
      const a = road[k]!;
      const b = road[k + 1]!;
      const s = at - k;
      const dir = back ? -1 : 1;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      // They keep to one side of the road, as the carts keep to its middle.
      const x = a[0] + (b[0] - a[0]) * s - ((b[1] - a[1]) / l) * dir * 2.6;
      const z = a[1] + (b[1] - a[1]) * s + ((b[0] - a[0]) / l) * dir * 2.6;
      const heading = Math.atan2((b[0] - a[0]) * dir, (b[1] - a[1]) * dir);
      const rise = Math.abs(Math.sin(t * 7 + i)) * 0.07;
      const y = heightAt(x, z, seed) + 0.05 + rise;
      instanceMatrix(horses, i * 16, x, y, z, heading, 1, 1, 1);
      // A trot: the legs move in diagonal pairs.
      const trot = t === 0 ? 0 : 0.42 * Math.sin(t * 7 + i);
      const hl = this.horseLegs.instanceMatrix.array as Float32Array;
      HORSE_LEGS.forEach((j, k) => limbMatrix(hl, (i * 4 + k) * 16, horses, i * 16, j[0], j[1], j[2], k === 0 || k === 3 ? trot : -trot));
      instanceMatrix(riders, i * 16, x, y + 0.86, z, heading, 0.95, 0.82, 0.95);
    }
    this.horses.instanceMatrix.needsUpdate = true;
    this.horseLegs.instanceMatrix.needsUpdate = true;
    (this.riderHeads.instanceMatrix.array as Float32Array).set(riders);
    this.riderBodies.instanceMatrix.needsUpdate = true;
    this.riderHeads.instanceMatrix.needsUpdate = true;
    // The watch: a man paces his stretch of the wall and turns at its ends; two stand at the gate.
    const watch = this.watchBodies.instanceMatrix.array as Float32Array;
    this.guardWalks.forEach((w, i) => {
      const l = Math.hypot(w[2]! - w[0]!, w[3]! - w[1]!) || 1;
      const u = ((t * 0.9) / l + i * 0.31) % 2;
      const back = u > 1;
      // He keeps clear of the towers at the two ends.
      const s = 0.12 + 0.76 * (back ? 2 - u : u);
      const x = w[0]! + (w[2]! - w[0]!) * s;
      const z = w[1]! + (w[3]! - w[1]!) * s;
      instanceMatrix(watch, i * 16, x, heightAt(x, z, seed) + WALL_WALK, z, Math.atan2((w[2]! - w[0]!) * (back ? -1 : 1), (w[3]! - w[1]!) * (back ? -1 : 1)), 1.15, 1.15, 1.15);
    });
    this.gatePosts.forEach((g, j) => instanceMatrix(watch, (this.guardWalks.length + j) * 16, g[0]!, heightAt(g[0]!, g[1]!, seed) + 0.05, g[1]!, g[2]!, 1.15, 1.15, 1.15));
    (this.watchHeads.instanceMatrix.array as Float32Array).set(watch);
    const wl = this.watchLegs.instanceMatrix.array as Float32Array;
    for (let i = 0; i < this.guardWalks.length + this.gatePosts.length; i++) {
      // Those on the wall pace; those at the gate stand.
      const s = t === 0 || i >= this.guardWalks.length ? 0 : 0.45 * Math.sin(t * 5 + i);
      PERSON_LEGS.forEach((j, side) => limbMatrix(wl, (i * 2 + side) * 16, watch, i * 16, j[0], j[1], j[2], side ? -s : s));
    }
    this.watchLegs.instanceMatrix.needsUpdate = true;
    (this.watchGear.instanceMatrix.array as Float32Array).set(watch);
    this.watchBodies.instanceMatrix.needsUpdate = true;
    this.watchHeads.instanceMatrix.needsUpdate = true;
    this.watchGear.instanceMatrix.needsUpdate = true;
    // Birds: slow circles high over the river and the fields, a few over the hill.
    const birds = this.birds.instanceMatrix.array as Float32Array;
    for (let i = 0; i < BIRDS; i++) {
      const overHill = i % 4 === 3;
      const cx = overHill ? 900 : 120 + ((i * 97) % 420) - 160;
      const cz = overHill ? -140 : -60 + ((i * 53) % 260) - 90;
      const r = 30 + (i % 5) * 14;
      const a = t * (0.22 - (i % 3) * 0.04) * (i % 2 ? 1 : -1) + i * 1.9;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      const size = 1.6 + (i % 3) * 0.5;
      instanceMatrix(birds, i * 16, x, heightAt(cx, cz, seed) + 55 + (i % 4) * 9 + Math.sin(a * 0.5) * 3, z, Math.atan2(-Math.sin(a) * (i % 2 ? 1 : -1), Math.cos(a) * (i % 2 ? 1 : -1)), size, size * (0.7 + 0.5 * Math.sin(t * 5 + i)), size);
    }
    this.birds.instanceMatrix.needsUpdate = true;
  }

  resize(): void {
    const w = Math.max(1, this.canvas.clientWidth);
    const h = Math.max(1, this.canvas.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.pixelRatioCap));
    this.renderer.setSize(w, h, false);
    this.aspect = w / h;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
  }

  /** Sets the light by hand, over the season's own. For the capture tool, to compare settings side by side. */
  tune(o: { environment?: number; ambient?: number; sun?: number; exposure?: number; fog?: number }): void {
    if (o.environment !== undefined) this.scene.environmentIntensity = o.environment;
    if (o.ambient !== undefined) this.hemi.intensity = o.ambient;
    if (o.sun !== undefined) this.sun.intensity = o.sun;
    if (o.exposure !== undefined) this.renderer.toneMappingExposure = o.exposure;
    if (o.fog !== undefined) (this.scene.fog as THREE.FogExp2).density = o.fog;
  }

  /** Draws fewer pixels: used when frames come too slowly. Returns the new limit, or null if it is already at its lowest. */
  easePixels(): number | null {
    if (this.pixelRatioCap <= 1) return null;
    this.pixelRatioCap = Math.max(1, this.pixelRatioCap - 0.25);
    this.resize();
    return this.pixelRatioCap;
  }

  info(): { drawCalls: number; triangles: number; geometries: number | null; textures: number | null; cpuRenderMs: number; engine: string; pixels: [number, number]; walkers: number; atWork: number; kitFigures: number; praying: boolean; models: string[]; modelFailures: string[] } {
    const r = this.renderer.info.render as unknown as { drawCalls: number; triangles: number };
    // What the renderer says it is holding. Null where this renderer does not keep the count.
    const held = (this.renderer.info as unknown as { memory?: { geometries?: number; textures?: number } }).memory;
    return { drawCalls: r.drawCalls, triangles: r.triangles, geometries: held?.geometries ?? null, textures: held?.textures ?? null, cpuRenderMs: this.cpuMs, engine: `three r${THREE.REVISION} webgpu`, pixels: [this.canvas.width, this.canvas.height], walkers: this.walkers, atWork: this.workSpots.length, kitFigures: this.figActors.length + this.marketActors.length + this.roleActors.length + this.prayActors.length, praying: this.prayActors.some((a) => a.root.visible && !a.muezzin), models: [...this.models], modelFailures: [...this.modelFailures] };
  }

  /** Read-only debug info for standing gates. Active only on localhost/127.0.0.1 with ?debug=1. */
  debug(): { buildings: Array<{ name: string; position: [number, number, number]; boundingBox: { min: [number, number, number]; max: [number, number, number] }; baseHeight: number; groundY: number }>; lod: { active: boolean; lod0Visible: number; lod0Hidden: number; lod1Visible: number; lod1Hidden: number }; shadows: { enabled: boolean; sunCasts: boolean; mapSize: [number, number] | null } } | null {
    const isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    const hasDebug = new URLSearchParams(location.search).has("debug");
    if (!isLocal || !hasDebug) return null;

    const buildings: Array<{ name: string; position: [number, number, number]; boundingBox: { min: [number, number, number]; max: [number, number, number] }; baseHeight: number; groundY: number }> = [];

    const pushBox = (name: string, meshes: THREE.Object3D[]) => {
      const box = new THREE.Box3();
      let pos: THREE.Vector3 | null = null;
      for (const mesh of meshes) {
        box.union(new THREE.Box3().setFromObject(mesh));
        if (!pos) pos = mesh.getWorldPosition(new THREE.Vector3());
      }
      if (!pos || box.isEmpty()) return;
      buildings.push({
        name,
        position: [pos.x, pos.y, pos.z],
        boundingBox: {
          min: [box.min.x, box.min.y, box.min.z],
          max: [box.max.x, box.max.y, box.max.z],
        },
        baseHeight: box.min.y,
        groundY: heightAt(pos.x, pos.z, this.options.seed),
      });
    };

    // Collect houses (authored buildings): one entry per house, its parts' boxes joined.
    this.houses.forEach((meshes, i) => pushBox(`house-${i}`, meshes));

    // Collect placed meshes (buildings placed during play)
    for (const [id, meshes] of this.placedMeshes) pushBox(`placed-${id}`, meshes);

    // Town kit LOD state: how many instanced clusters stand in each making right now.
    const lod = { active: this.townLodActive, lod0Visible: 0, lod0Hidden: 0, lod1Visible: 0, lod1Hidden: 0 };
    for (const im of this.townInstances) {
      if (im.userData.lod1) {
        if (im.visible) lod.lod1Visible++;
        else lod.lod1Hidden++;
      } else if (im.visible) lod.lod0Visible++;
      else lod.lod0Hidden++;
    }

    const shadows = { enabled: this.renderer.shadowMap.enabled, sunCasts: this.sun?.castShadow ?? false, mapSize: this.sun ? [this.sun.shadow.mapSize.x, this.sun.shadow.mapSize.y] as [number, number] : null };

    return { buildings, lod, shadows };
  }

  dispose(): void {
    this.disposed = true;
    for (const meshes of this.placedMeshes.values()) for (const m of meshes) m.geometry.dispose();
    this.placedMeshes.clear();
    if (this.millModel) disposeModel(this.millModel);
    if (this.millModelLod1) disposeModel(this.millModelLod1);
    if (this.townModel) disposeModel(this.townModel);
    if (this.landmarksModel) disposeModel(this.landmarksModel);
    for (const m of this.candidateModels) disposeModel(m);
    disposeSharedMaterials();
    for (const d of this.disposables) d.dispose();
    this.pipeline?.dispose();
    this.renderer.dispose();
  }
}
