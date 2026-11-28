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
 * from the pictures' own transparency. The flying frames are centred on the body instead. */
export const BIRD_FEET: Record<string, number> = {
  "crest-down": 0.851,
  "crest-raised": 0.917,
  happy: 0.953,
  thinking: 0.933,
  surprised: 0.926,
  peck: 0.774,
  "walk-1": 0.907,
  "walk-2": 0.884,
  "walk-3": 0.886,
  "walk-4": 0.867,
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
  workshop: { folder: "ibn-al-haytham-workshop", backdrop: false, mid: false, props: {} },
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
  },
  // The observatory's and the study's middle layers hold rings, weights and a balance that look like the things the
  // player touches: they are left out, so that nothing on screen seems to be a thing it is not.
  tusi: { folder: "al-tusi-observatory", backdrop: true, mid: false, props: {} },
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
  },
};

/** Every painted file a room may load, by its texture key. */
export function roomFiles(scene: string, keeper: Keeper): Record<string, string> {
  const files: Record<string, string> = {};
  for (const f of BIRD_FRAMES) files[`pa:bird:${f}`] = paintedUrl(`bird/${f}.webp`);
  const look = keeperLook(keeper);
  for (const f of KEEPER_FRAMES) files[`pa:keeper:${f}`] = paintedUrl(`keeper/${look}-${f}.webp`);
  const room = ROOM_ART[scene];
  if (room) {
    const at = (n: string) => paintedUrl(`rooms/${room.folder}/${n}.webp`);
    files["pa:door-closed"] = at("door-closed");
    files["pa:door-lit"] = at("door-lit");
    if (room.backdrop) for (const n of ["background-far", ...(room.mid ? ["background-mid"] : []), "foreground"]) files[`pa:${n}`] = at(n);
    if (Object.keys(room.props).length) files["pa:props"] = at("props-sheet");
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
