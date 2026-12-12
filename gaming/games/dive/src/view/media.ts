// The media pack: photographs of real ground and stone, scanned rocks and scanned coral specimens.
//
// None of it is in the repository (the museum's rule: media lives on the media host, never in git). The pack is
// made on a machine that has the tools (gaming/art/dive/), listed with its licences and checksums in
// gaming/art/dive/manifest.json, and reaches a release only through the founder's own media upload. A page that
// cannot find the pack still runs: every user of this file has a drawn fallback, and `Media.flagship` says which of
// the two a picture was made with, so a fallback picture is never mistaken for the intended one.
import * as THREE from "three/webgpu";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export interface Pair {
  /** base colour, sRGB, with the photograph's own occlusion already in it */
  c: THREE.Texture;
  /** data: red and green the normal's x and y (OpenGL), blue the roughness */
  n: THREE.Texture;
}
export interface ModelInfo {
  triangles: number[];
  /** width, height, depth in metres */
  bbox_m: [number, number, number];
  height_m: number;
  scientific_name?: string;
  growth_form?: string;
}
export interface Model {
  id: string;
  /** finest first */
  lods: THREE.BufferGeometry[];
  /** which fineness `lods[0]` is: 0, unless the level fetched nothing finer than a coarser one */
  first: number;
  pair: Pair;
  info: ModelInfo;
}
export type Resolution = "2k" | "1k";

/** A model's shape of fineness `n` (0 the finest), or the nearest to it that was fetched. */
export const shapeOf = (m: Model, n: number): THREE.BufferGeometry => m.lods[Math.max(0, Math.min(m.lods.length - 1, n - m.first))]!;

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
/** Where the pack is served from: beside the workspace while developing, beside the game on the games host. */
export const MEDIA_BASE = env?.VITE_DIVE_MEDIA ?? "../../media/dive/";

export class Media {
  private readonly pairs = new Map<string, Pair>();
  private readonly models = new Map<string, Model>();
  private readonly textures = new THREE.TextureLoader();
  private readonly gltf = new GLTFLoader();
  /** what was asked for and could not be had */
  readonly missing: string[] = [];
  /** how many files have been asked for and how many have come (or failed), for the loading screen's count */
  readonly files = { asked: 0, done: 0, failed: 0 };
  private counted<T>(p: Promise<T>): Promise<T> {
    this.files.asked++;
    // (`done` counts every request settled, `failed` those of them that did not come: the loading screen shows both)
    return p.then(
      (v) => {
        this.files.done++;
        return v;
      },
      (e: unknown) => {
        this.files.done++;
        this.files.failed++;
        throw e;
      },
    );
  }
  private infos: Record<"rock" | "coral", Record<string, ModelInfo>> = { rock: {}, coral: {} };

  private constructor(readonly base: string, readonly resolution: Resolution, private readonly anisotropy: number) {}

  /** Look for the pack. Resolves either way; `flagship` is false when there is none. */
  static async open(resolution: Resolution, anisotropy: number, base = MEDIA_BASE): Promise<Media> {
    const media = new Media(base, resolution, anisotropy);
    try {
      // one list for every scanned model; a coral is told from a rock by the species it carries
      const res = await fetch(`${base}models/_info.json`);
      if (res.ok) {
        const all = (await res.json()) as Record<string, ModelInfo & { kind?: "rock" | "coral" }>;
        for (const [id, info] of Object.entries(all)) media.infos[info.kind ?? (info.scientific_name ? "coral" : "rock")][id] = info;
      }
    } catch {
      /* no pack: the drawn fallback serves */
    }
    return media;
  }

  /** True when at least the ground photographs were found: the picture is the intended one, not the fallback. */
  get flagship(): boolean {
    return this.pairs.size > 0;
  }
  ids(kind: "rock" | "coral"): string[] {
    return Object.keys(this.infos[kind]).sort();
  }
  info(kind: "rock" | "coral", id: string): ModelInfo | undefined {
    return this.infos[kind][id];
  }

  private async image(url: string, colour: boolean): Promise<THREE.Texture> {
    const t = await this.counted(this.textures.loadAsync(url));
    t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = this.anisotropy;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
  }
  private async loadPair(stem: string, resolution: Resolution): Promise<Pair> {
    const suffix = resolution === "1k" ? ".1k.webp" : ".webp";
    const [c, n] = await Promise.all([this.image(`${stem}_c${suffix}`, true), this.image(`${stem}_n${suffix}`, false)]);
    return { c, n };
  }

  /** Load ground and stone photographs by name. A name that fails is recorded in `missing` and left out. */
  async loadPairs(ids: readonly string[], resolution = this.resolution): Promise<void> {
    await Promise.all(
      ids.map(async (id) => {
        if (this.pairs.has(id)) return;
        try {
          this.pairs.set(id, await this.loadPair(`${this.base}tex/${id}`, resolution));
        } catch {
          this.missing.push(`tex/${id}`);
        }
      }),
    );
  }
  pair(id: string): Pair | undefined {
    return this.pairs.get(id);
  }

  /** Load scanned models with their own photographs. */
  async loadModels(kind: "rock" | "coral", ids: readonly string[], resolution = this.resolution, first = 0): Promise<void> {
    await Promise.all(
      ids.map(async (id) => {
        const key = `${kind}/${id}`;
        const info = this.infos[kind][id];
        if (this.models.has(key) || !info) return;
        try {
          const stem = `${this.base}models/${kind}/${id}`;
          // (a level that draws nothing finer than a coarser shape does not fetch the finer ones: Low fetches a twentieth of the shapes)
          const from = Math.max(0, Math.min(first, info.triangles.length - 1));
          const wanted = info.triangles.map((_, l) => l).filter((l) => l >= from);
          const [pair, ...scenes] = await Promise.all([this.loadPair(stem, resolution), ...wanted.map((l) => this.counted(this.gltf.loadAsync(`${stem}.lod${l}.glb`)))]);
          const lods = scenes.map((g) => {
            let found: THREE.BufferGeometry | undefined;
            g.scene.traverse((o) => {
              const mesh = o as THREE.Mesh;
              if (!found && mesh.isMesh) found = mesh.geometry;
            });
            if (!found) throw new Error(`no mesh in ${key}`);
            return found;
          });
          // scanned models keep the texture's first row at the top
          pair.c.flipY = false;
          pair.n.flipY = false;
          this.models.set(key, { id, lods, first: from, pair, info });
        } catch {
          this.missing.push(key);
        }
      }),
    );
  }
  model(kind: "rock" | "coral", id: string): Model | undefined {
    return this.models.get(`${kind}/${id}`);
  }
  /** The models that came, in the order of their names (never in the order they happened to arrive: the world is grown from this list, and must be the same world every time). */
  loaded(kind: "rock" | "coral"): Model[] {
    return [...this.models.entries()].filter(([k]) => k.startsWith(`${kind}/`)).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([, m]) => m);
  }

  describe(): Record<string, unknown> {
    return { flagship: this.flagship, base: this.base, resolution: this.resolution, photographs: [...this.pairs.keys()].sort(), rocks: this.loaded("rock").map((m) => m.id), corals: this.loaded("coral").map((m) => m.id), missing: this.missing };
  }
}
