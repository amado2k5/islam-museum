// The painted art (AI-made, imagined: gaming/art/manifest.json "hudhud/art"), placed over the code-drawn look of
// 28 November 2026. It is media, served beside the release like the other games' models (VITE_MODELS_BASE), never
// part of the release itself: without it the game keeps the look drawn by code (./cast.ts, ./kit.ts and the room
// painters), with no empty frame and no error. Each picture is used only once it has loaded (scenes/room.ts).
//
// What is here is data and choice only, so that it can be tested without a canvas: where each file is, which frame
// the bird and the explorer show for what they are doing, which look of the explorer each choice on the first screen
// gives, which rooms have their painted layers, and which painted objects stand for which drawn ones.
import type { Mood } from "../narrative/dialogue";
import type { Keeper } from "../save/save";

const ENV = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const BASE = ENV?.VITE_MODELS_BASE ?? "/media/models/";
/** Whether the painted art is asked for at all ("off" or empty: the release was built without media). */
export const PAINTED_ON = BASE !== "off" && BASE !== "";
/** The address of a painted file, under the game's own folder of the media. */
export const paintedUrl = (path: string): string => `${BASE.endsWith("/") ? BASE : `${BASE}/`}hudhud/${path}`;

/** The bird's frames, and where its feet are in each (a fraction of the picture's height, from the top), measured
 * from the pictures' own transparency by gaming/art/hudhud/bird.py (ChatGPT's storybook hoopoe of 29 November 2026,
 * every frame on one baseline). The flying frames are centred on the body instead. */
export const BIRD_FEET: Record<string, number> = {
  "crest-down": 0.918,
  "crest-raised": 0.918,
  happy: 0.916,
  thinking: 0.916,
  surprised: 0.916,
  peck: 0.918,
  "walk-1": 0.916,
  "walk-2": 0.918,
  "walk-3": 0.918,
  "walk-4": 0.918,
};
export const BIRD_FLY = ["fly-1", "fly-2", "fly-3", "fly-4", "fly-5", "fly-6"] as const;
export const BIRD_FRAMES = [...Object.keys(BIRD_FEET), ...BIRD_FLY] as const;

export interface BirdNow {
  air: boolean;
  gliding: boolean;
  running: boolean;
  /** Movement is kept still (the player's setting or the system's): no cycling, one still pose. */
  calm: boolean;
  t: number;
  /** The bird is speaking, with this mood; or null. */
  mood: Mood | null;
  /** The crest is up (just landed, in the air, or alarmed). */
  crest: boolean;
  /** The bird has just touched something. */
  peck: boolean;
}
/** Which painted frame the bird shows now. */
export function birdFrame(b: BirdNow): string {
  if (b.air) return b.calm || b.gliding ? "fly-3" : BIRD_FLY[Math.floor(b.t * 14) % 6]!;
  if (b.calm) return "crest-down";
  if (b.running) return `walk-${1 + (Math.floor(b.t * 8) % 4)}`;
  if (b.peck) return "peck";
  if (b.mood === "glad") return "happy";
  if (b.mood === "think") return "thinking";
  if (b.mood === "alarm") return "surprised";
  return b.crest ? "crest-raised" : "crest-down";
}

// ---- The painted cast (ChatGPT's storybook sets of 29 November 2026, packed by gaming/art/hudhud/cast.py) ---------
// One 2048 atlas per character, with every pose and four head-and-shoulders pictures, under hudhud/cast/. They take
// the place of the drawn figures and of the earlier painted explorer once loaded; without them nothing changes.
/** The characters whose atlases exist in the media. A character is added here when Devin's pack of it lands. */
export const CAST_READY: ReadonlySet<string> = new Set(["storykeeper-a", "storykeeper-b", "storykeeper-c", "cat", "ibn-al-haytham", "al-jazari", "nasir-al-din-al-tusi", "al-khwarizmi", "al-kindi", "al-idrisi", "al-razi", "karima-al-marwaziyya", "al-jahiz", "ibn-battuta", "apprentice", "messenger", "helper", "girl", "boy", "maker", "archivist", "waterkeeper"]);
export const castUrl = (id: string, ext: "webp" | "json"): string => paintedUrl(`cast/${id}.${ext}`);
/** The three explorers, as the first screen offers them: A in teal, B in red, C in green. */
export const EXPLORERS = [
  { id: "storykeeper-a", outfit: 0, kind: 0 },
  { id: "storykeeper-b", outfit: 1, kind: 1 },
  { id: "storykeeper-c", outfit: 2, kind: 1 },
] as const;
/** The explorer a saved look plays as: by its outfit, which is the explorer the first screen chose. */
export const explorerOf = (k: Keeper): string => EXPLORERS[((k.outfit % 3) + 3) % 3]!.id;
/** In each room, the speakers whose painted character has come, by the character's id. */
export const ROOM_CAST: Record<string, Record<string, string>> = {
  workshop: { scholar: "ibn-al-haytham", cat: "cat" },
  jazari: { jazari: "al-jazari", apprentice: "apprentice" },
  tusi: { tusi: "nasir-al-din-al-tusi", girl: "girl" },
  khwarizmi: { khwarizmi: "al-khwarizmi" },
  kindi: { kindi: "al-kindi", messenger: "messenger" },
  idrisi: { idrisi: "al-idrisi", helper: "helper" },
  razi: { razi: "al-razi" },
  karima: { karima: "karima-al-marwaziyya", boy: "boy" },
  battuta: { ibn: "ibn-battuta" },
  samarkand: { maker: "maker" },
  // The children of the last three rooms take the painted girl and boy (invented townspeople, as they are).
  jahiz: { voice: "al-jahiz", kid: "girl" },
  coffee: { voice: "archivist", kid: "boy" },
  alhambra: { voice: "waterkeeper", kid: "girl" },
};
/** Every atlas a room may load, by texture key: the explorer, and the room's characters that have come. */
export function roomAtlases(scene: string, keeper: Keeper): Record<string, { image: string; json: string }> {
  const out: Record<string, { image: string; json: string }> = {};
  const atlas = (id: string) => ({ image: castUrl(id, "webp"), json: castUrl(id, "json") });
  const me = explorerOf(keeper);
  if (CAST_READY.has(me)) out["pa:cast:keeper"] = atlas(me);
  for (const [speaker, id] of Object.entries(ROOM_CAST[scene] ?? {})) if (CAST_READY.has(id)) out[`pa:cast:${speaker}`] = atlas(id);
  return out;
}
/** One frame of a character's atlas as a picture for the page (the first screen's choice), or null without it. */
export async function castFrameUrl(id: string, frame: string): Promise<string | null> {
  if (!PAINTED_ON || !CAST_READY.has(id) || typeof fetch !== "function") return null;
  try {
    const map = (await (await fetch(castUrl(id, "json"))).json()) as { frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }> };
    const f = map.frames[frame]?.frame;
    const img = await paintedImage(castUrl(id, "webp"));
    if (!f || !img) return null;
    const canvas = document.createElement("canvas");
    canvas.width = f.w;
    canvas.height = f.h;
    canvas.getContext("2d")!.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    return canvas.toDataURL("image/webp", 0.9);
  } catch {
    return null;
  }
}
/**
 * A speaking figure's pose, `elapsed` seconds after it began to speak. Founder's note (30 November 2026): the hands
 * jumped, because a speaker swapped its two talking pictures five times a second. Now a line opens with a gesture,
 * and the figure then rests and gestures in turn, each pose held 1 to 1.6 seconds (the lengths vary by `seed`, so two
 * speakers are not in step), and the room fades from one pose into the next over TALK_FADE seconds.
 * "rest" means the figure's own resting frame.
 */
export const TALK_FADE = 0.18;
const TALK_ORDER = ["talk-a", "rest", "talk-b", "talk-a", "rest", "talk-b", "rest"] as const;
export type TalkPose = (typeof TALK_ORDER)[number];
export function talkPose(elapsed: number, seed: number): TalkPose {
  let t = 0;
  for (let i = 0; i < 400; i++) {
    const f = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    t += 1 + 0.6 * (f - Math.floor(f));
    if (elapsed < t) return TALK_ORDER[i % TALK_ORDER.length]!;
  }
  return "rest";
}
/** The explorer's painted frame now: standing, a four-step walk, or talking (by talkPose); still where movement is kept still. */
export function castKeeperFrame(walking: boolean, walk: number, calm: boolean, talking: boolean, talkElapsed: number): string {
  if (walking && !calm) return `walk-${1 + (Math.floor(((walk % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 2)) % 4)}`;
  if (talking && !calm) {
    const p = talkPose(talkElapsed, 7);
    return p === "rest" ? "idle" : p;
  }
  return "idle";
}

/** The explorer's four painted looks: a girl (c) and three boys, by the outfit chosen (teal, red, green). */
export function keeperLook(k: Keeper): "a" | "b" | "c" | "d" {
  if (k.kind === 1) return "c";
  return (["b", "d", "a"] as const)[((k.outfit % 3) + 3) % 3]!;
}
export const KEEPER_FRAMES = ["stand", "walk-1", "walk-2"] as const;
/** Which painted frame the explorer shows now: a still stand unless walking, and no stepping when movement is kept still. */
export function keeperFrame(walking: boolean, walk: number, calm: boolean): (typeof KEEPER_FRAMES)[number] {
  if (!walking || calm) return "stand";
  return Math.sin(walk) >= 0 ? "walk-1" : "walk-2";
}

/** A painted object on a room's sheet: its box, in the sheet's pixels (1254 square). */
export interface PropBox {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface RoomArt {
  folder: string;
  /** The painted far, middle and front layers replace the drawn wall, floor and window (the room is drawn bare). */
  backdrop: boolean;
  /** The painted middle layer is used too: only where it is scenery, never where it repeats a thing the player touches. */
  mid: boolean;
  /** Drawn textures (by key) repainted with a painted object from the sheet, in the same frame. */
  props: Record<string, PropBox>;
  /** Drawn textures (by key) repainted with a whole painted picture (an animal), cut to the box given (in its pixels). */
  sprites?: Record<string, { path: string; box: PropBox }>;
  /** Painted faces for the talk, by speaker key: the room's scholar painted at work and seen from behind (so no face
   * of a named person is shown), and a helper or an animal where a painted one of the same kind has come. */
  faces?: Record<string, string>;
}
/**
 * The rooms whose painted art has come, by scene key. Judged by Claude on 28 November 2026 (founder's authorisation of
 * that day): the backdrop goes in where the drawn room's wall, floor and window are only scenery; objects go in only
 * where the painted one does the drawn one's work in the same shape (a part that is carried, a weight, the scoop).
 * Ibn al-Haytham's workshop keeps its drawn backdrop: the dark room, the garden seen through the arch and the picture
 * thrown on the wall are the puzzle itself. Its flat turning mirrors, al-Tusi's levers and crank (which turn on their
 * bases) and al-Jazari's lever arm keep their drawn shapes for the same reason.
 */
export const ROOM_ART: Record<string, RoomArt> = {
  workshop: { folder: "ibn-al-haytham-workshop", backdrop: false, mid: false, props: {}, faces: { scholar: "figures/ibn-al-haytham", cat: "animals/cat" } },
  jazari: {
    folder: "al-jazari-workshop",
    backdrop: true,
    // Its middle layer is the elephant clock and a desk, scenery behind the frame the rules use.
    mid: true,
    props: {
      "part-falcon": { x: 104, y: 46, w: 237, h: 342 },
      "part-dragon": { x: 451, y: 34, w: 348, h: 346 },
      "part-vessel": { x: 894, y: 61, w: 287, h: 335 },
    },
    faces: { jazari: "figures/al-jazari", apprentice: "helpers/helper-1" },
  },
  // The observatory's and the study's middle layers hold rings, weights and a balance that look like the things the
  // player touches: they are left out, so that nothing on screen seems to be a thing it is not.
  tusi: { folder: "al-tusi-observatory", backdrop: true, mid: false, props: {}, faces: { tusi: "figures/al-tusi", girl: "helpers/helper-3" } },
  khwarizmi: {
    folder: "al-khwarizmi-study",
    backdrop: true,
    mid: false,
    props: {
      // The weight for things is a box and the weight for the number a coin (art/khwarizmi.ts paintWeight).
      "weight-things": { x: 531, y: 129, w: 192, h: 208 },
      "weight-number": { x: 147, y: 86, w: 151, h: 263 },
      scoop: { x: 497, y: 473, w: 285, h: 293 },
    },
    faces: { khwarizmi: "figures/al-khwarizmi" },
  },
  // The nine later rooms (28 November 2026): the far layer, the front layer and the doors. Their middle layers repeat
  // the tables, shelves, stands, rings, boards and benches the rules use, and their objects lack the signs, dots and
  // states the rules give the drawn ones, so neither is used; the drawn ones stay. A helper gets a painted face only where
  // one of the same kind has come (the girls, the apprentice, the boy who carries the copies, the young helper); the
  // children whose painted look has not come keep their drawn faces.
  kindi: { faces: { kindi: "figures/al-kindi" }, folder: "al-kindi-library", backdrop: true, mid: false, props: {} },
  idrisi: { faces: { idrisi: "figures/al-idrisi", helper: "helpers/helper-2" }, folder: "al-idrisi-map-room", backdrop: true, mid: false, props: {} },
  razi: { faces: { razi: "figures/al-razi" }, folder: "al-razi-study", backdrop: true, mid: false, props: {} },
  karima: { faces: { karima: "figures/karima", boy: "helpers/helper-4" }, folder: "karima-copying-room", backdrop: true, mid: false, props: {} },
  // The camel resting in the inn's last arch: the painted camel, standing, in the drawn one's frame.
  battuta: { faces: { ibn: "figures/ibn-battuta" }, folder: "ibn-battuta-inn", backdrop: true, mid: false, props: {}, sprites: { camel: { path: "animals/camel", box: { x: 23, y: 51, w: 1211, h: 1115 } } } },
  coffee: { folder: "coffee-room", backdrop: true, mid: false, props: {} },
  jahiz: { faces: { voice: "figures/al-jahiz", kid: "helpers/helper-3" }, folder: "al-jahiz-room", backdrop: true, mid: false, props: {} },
  alhambra: { faces: { kid: "helpers/helper-3" }, folder: "palace-court", backdrop: true, mid: false, props: {} },
  samarkand: { folder: "samarkand-paper-workshop", backdrop: true, mid: false, props: {} },
};

/** Every painted file a room may load, by its texture key. */
export function roomFiles(scene: string, keeper: Keeper): Record<string, string> {
  const files: Record<string, string> = {};
  for (const f of BIRD_FRAMES) files[`pa:bird:${f}`] = paintedUrl(`bird/${f}.webp`);
  const look = keeperLook(keeper);
  for (const f of KEEPER_FRAMES) files[`pa:keeper:${f}`] = paintedUrl(`keeper/${look}-${f}.webp`);
  files["pa:face:hudhud"] = paintedUrl("bird/portrait.webp");
  files["pa:face:keeper"] = paintedUrl(`keeper/${look}-portrait.webp`);
  const room = ROOM_ART[scene];
  if (room) {
    const at = (n: string) => paintedUrl(`rooms/${room.folder}/${n}.webp`);
    files["pa:door-closed"] = at("door-closed");
    files["pa:door-lit"] = at("door-lit");
    if (room.backdrop) for (const n of ["background-far", ...(room.mid ? ["background-mid"] : []), "foreground"]) files[`pa:${n}`] = at(n);
    if (Object.keys(room.props).length) files["pa:props"] = at("props-sheet");
    for (const [speaker, path] of Object.entries(room.faces ?? {})) files[`pa:face:${speaker}`] = paintedUrl(`${path}.webp`);
    for (const [key, sp] of Object.entries(room.sprites ?? {})) files[`pa:sprite:${key}`] = paintedUrl(`${sp.path}.webp`);
  }
  return files;
}

/** Where a painted object goes in a drawn object's frame: as large as fits, standing on its bottom edge, centred. */
export function fitProp(box: PropBox, w: number, h: number): { x: number; y: number; w: number; h: number } {
  const k = Math.min(w / box.w, h / box.h);
  const dw = box.w * k;
  const dh = box.h * k;
  return { x: (w - dw) / 2, y: h - dh, w: dw, h: dh };
}

/** The sky of a world (1 to 10), shown for a moment as the journey goes on to a room of that world. */
// ChatGPT's wide strips of each world's land and sky (29 November 2026), made for the flight between rooms.
export const journeySky = (world: number): string => paintedUrl(`frame/sky-${world}.webp`);
/** The painted pieces of the page around the game: the talk's frame, the main buttons' frame and the Atlas's medallion. */
export const UI_ART = {
  frame: () => paintedUrl("ui/dialogue-frame.webp"),
  button: () => paintedUrl("ui/button.webp"),
  medallion: () => paintedUrl("ui/medallion.webp"),
} as const;
/** The frame of the journey (ChatGPT's storybook pictures of 29 November 2026, AI-made, draft): the five panels of the
 * opening, the Atlas's hall dark and restored, and the end of Chapter 1 (each world's strip of sky is journeySky). */
export const FRAME_ART = {
  prologue: (n: number) => paintedUrl(`frame/prologue-${n}.webp`),
  hall: (restored: boolean) => paintedUrl(`frame/${restored ? "atlas-hall-restored" : "atlas-hall"}.webp`),
  end: () => paintedUrl("frame/chapter-1-end.webp"),
} as const;
/** A painted picture for the page, once it has loaded; null when the media are off or it did not come. */
export function paintedImage(url: string): Promise<HTMLImageElement | null> {
  if (!PAINTED_ON || typeof Image !== "function") return Promise.resolve(null);
  return new Promise((done) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = url;
  });
}
