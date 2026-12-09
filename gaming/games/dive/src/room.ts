// DIVE's test room: one asset alone (a kind of coral, or a piece of the court), in the conditions it is judged in before it is trusted in the sea
// (docs/gaming/dive/review-2026-12-08-chatgpt.md, section 4). In the sea the water, the haze and the waves' light
// flatter a thing; here it stands by itself on level sand five metres down, and is seen in plain light with no
// water, in the light of the shallows, by the diver's lamp alone, and from very close.
//
// It is a mode of the page (`?room=1`), not a second program: the stage, the materials, the shapes and the code
// that sets a colony on its footing are the sea's own, so nothing is judged here that a visitor will not see.
// The picture tool `tools/room.ts` drives it through the page's test hook.
import * as THREE from "three/webgpu";
import { Terrain } from "./data/terrain";
import { Court, PIECES, type Piece, type PieceName } from "./view/court/court";
import { ANIMALS, type AnimalName, type Specimen, specimens } from "./view/life/specimens";
import type { WorldManifest } from "./data/types";
import { GROUND_PHOTOGRAPHS } from "./view/floor";
import { Media } from "./view/media";
import { type CoralSet, coralSet, specimen } from "./view/reef/corals";
import { type Item, Scatter } from "./view/reef/scatter";
import { type Light, type Pose, QUALITY, Stage, type Tier } from "./view/stage";

/** Where the room is: on the reef terrace (so its sand is drawn as the reef's sand), with its floor five metres down. */
export const ROOM = { x: 3, z: 362, floor: -5 } as const;

/** The room's ground: level sand at one depth, everywhere. */
export class Level extends Terrain {
  constructor(readonly level: number) {
    super(1, []);
  }
  override height(): number {
    return this.level;
  }
  override rock(): number {
    return 0;
  }
  override normal(): [number, number, number] {
    return [0, 1, 0];
  }
}

/**
 * The four conditions of the review record, and two this room adds: very close in plain light, and from above
 * (which is how a diver sees most of what grows on a reef).
 */
export const PICTURES = ["studio", "shallow", "lamp", "close", "close-studio", "above"] as const;
export type Picture = (typeof PICTURES)[number];
export const LIGHT_OF: Record<Picture, Light> = { studio: "studio", shallow: "sea", lamp: "night", close: "sea", "close-studio": "raked", above: "sea" };

/**
 * The three colonies of a kind that the room shows: the oldest (the greatest of its kind), a middling one and a
 * young one (the least), each in another colour of the kind's palette and another of its shapes.
 */
export const THREE_AGES = [
  { grown: 1, colour: 0, variant: 0 },
  { grown: 0.45, colour: 1, variant: 1 },
  { grown: 0, colour: 2, variant: 2 },
] as const;
export interface Standing {
  /** metres east of the middle of the room */
  dx: number;
  /** how wide it stands, metres */
  wide: number;
}
/**
 * Where the three stand, given how wide each was measured to be: the oldest in the middle, the middling one to
 * the west of it and the young one to the east, each clear of its neighbour by a hand's breadth and more.
 */
export function standings(wide: readonly [number, number, number]): [Standing, Standing, Standing] {
  const gap = 0.25;
  const [old, mid, young] = wide;
  return [
    { dx: 0, wide: old },
    { dx: -(old / 2 + gap + mid / 2), wide: mid },
    { dx: old / 2 + gap + young / 2, wide: young },
  ];
}

const FOV = (62 * Math.PI) / 180;
/**
 * Where the camera stands for a picture. It is south of the colonies looking north, so that the sun (in the
 * south-east) is over its right shoulder: lit from the front and a little from the side, with shadow to tell shape.
 * `whole` takes in all three; `arm` is the oldest from an arm's length; `close` is as near as an eye can focus;
 * `above` looks down on the oldest from over it, steeply, from an arm's length or as far as takes it in.
 */
export type View = "whole" | "arm" | "close" | "above";
export const DOWN = (55 * Math.PI) / 180;
export function viewsOf(stand: readonly Standing[], tall: number, aspect: number): Record<View, Pose> {
  const left = Math.min(...stand.map((s) => s.dx - s.wide / 2));
  const right = Math.max(...stand.map((s) => s.dx + s.wide / 2));
  const half = Math.atan(Math.tan(FOV / 2) * aspect);
  const mid = (left + right) / 2;
  const look = (x: number, back: number, eye: number, aim: number): Pose => ({ x: ROOM.x + x, y: ROOM.floor + eye, z: ROOM.z + back, yaw: 0, pitch: Math.atan2(aim - eye, back) });
  // (a margin of a sixth round the three, and never so near that the tallest leaves the picture)
  const back = Math.max(((right - left) / 2 / Math.tan(half)) * 1.18, (tall / 2 / Math.tan(FOV / 2)) * 1.5, 0.6) + stand[0]!.wide / 2;
  const old = stand[0]!;
  // (far enough to take in its breadth, and to be over the top of a tall one)
  const far = Math.max(0.7, old.wide * 0.62, tall * 0.62);
  return {
    above: { x: ROOM.x + old.dx, y: ROOM.floor + tall * 0.6 + far * Math.sin(DOWN), z: ROOM.z + far * Math.cos(DOWN), yaw: 0, pitch: -DOWN },
    whole: look(mid, back, Math.max(0.3, tall * 0.75), tall * 0.42),
    arm: look(old.dx + old.wide * 0.1, old.wide / 2 + 0.7, Math.max(0.25, tall * 0.8), tall * 0.5),
    close: look(old.dx + old.wide * 0.12, old.wide / 2 + 0.3, Math.max(0.2, tall * 0.7), tall * 0.55),
  };
}
/**
 * Where the camera stands for a picture of a piece of the court (a column, a bay, a length of wall). It faces the
 * piece from the south, as it faces the corals. `whole` takes it in; `arm` and `close` are of the part named as
 * its detail, from an arm's length and from as near as an eye can focus; and the picture that for a coral is taken
 * from above is taken aslant, from where a diver sees masonry: from under a cornice, along a wall.
 */
export function pieceViews(piece: Pick<Piece, "wide" | "tall" | "detail" | "aslant">, aspect: number): Record<View, Pose> {
  const half = Math.atan(Math.tan(FOV / 2) * aspect);
  const back = Math.max((piece.wide / 2 / Math.tan(half)) * 1.15, (piece.tall / 2 / Math.tan(FOV / 2)) * 1.15) + piece.detail.out;
  const east = piece.detail.x ?? 0;
  const at = (off: number): Pose => ({ x: ROOM.x + east, y: ROOM.floor + piece.detail.y, z: ROOM.z + piece.detail.out + off, yaw: 0, pitch: 0 });
  const rad = Math.PI / 180;
  const yaw = piece.aslant.yaw * rad;
  const pitch = piece.aslant.pitch * rad;
  // (the eye is set back from the detail along the line it looks down)
  const far = piece.aslant.far;
  return {
    whole: { x: ROOM.x, y: ROOM.floor + piece.tall / 2, z: ROOM.z + back, yaw: 0, pitch: 0 },
    arm: at(0.7),
    close: at(0.3),
    above: { x: ROOM.x + east - Math.sin(yaw) * Math.cos(pitch) * far, y: ROOM.floor + piece.detail.y - Math.sin(pitch) * far, z: ROOM.z + piece.detail.out + Math.cos(yaw) * Math.cos(pitch) * far, yaw, pitch },
  };
}
/**
 * The nearest the room's camera comes to an animal, metres: a little outside the nearest thing the sea's own camera
 * can draw (its near plane, 0.12 m), so the room shows no animal closer than a visitor can ever see it.
 */
export const CLOSEST = 0.2;
/** How high over the sand an animal's own origin hangs in the room: clear of the sand by half its depth, and by a hand at least. */
export const hoverOf = (a: Pick<Specimen, "box">): number => a.box.down + Math.max(0.25, 0.5 * (a.box.up + a.box.down));
/** How near the nearest picture of an animal is taken: a hand's breadth and a half for a small fish, 0.3 m for a large animal. */
export const nearOf = (a: Pick<Specimen, "size">): number => Math.min(0.3, Math.max(CLOSEST, 0.6 * a.size));
/**
 * Where the camera stands for a picture of an animal. It heads east and the camera is south of it, so it is seen
 * from its side. `whole` takes in its length; `arm` and `close` are of its eye, from an arm's length and from as
 * near as the animal's size makes worth while; and the picture that for a coral is taken from above is taken from
 * ahead of it and above, looking back along it, as a diver meets an animal that swims toward them.
 */
export function animalViews(a: Pick<Specimen, "size" | "box" | "eye">, aspect: number): Record<View, Pose> {
  const half = Math.atan(Math.tan(FOV / 2) * aspect);
  const hover = hoverOf(a);
  const long = a.box.fore + a.box.aft;
  const deep = a.box.up + a.box.down;
  const mid = { x: ROOM.x + (a.box.fore - a.box.aft) / 2, y: ROOM.floor + hover + (a.box.up - a.box.down) / 2, z: ROOM.z };
  const back = Math.max((long / 2 / Math.tan(half)) * 1.15, (deep / 2 / Math.tan(FOV / 2)) * 1.4, CLOSEST);
  const at = (off: number): Pose => ({ x: ROOM.x + a.eye.fore, y: ROOM.floor + hover + a.eye.up, z: ROOM.z + a.eye.out + off, yaw: 0, pitch: 0 });
  const rad = Math.PI / 180;
  const yaw = -42 * rad;
  const pitch = -24 * rad;
  // (far enough ahead that the animal's own head is not nearer than the camera can see)
  const far = Math.max((back + a.box.half) * 0.8, long / 2 + CLOSEST);
  return {
    whole: { x: mid.x, y: mid.y, z: ROOM.z + a.box.half + back, yaw: 0, pitch: 0 },
    arm: at(0.7),
    close: at(nearOf(a)),
    above: { x: mid.x - Math.sin(yaw) * Math.cos(pitch) * far, y: mid.y - Math.sin(pitch) * far, z: mid.z + Math.cos(yaw) * Math.cos(pitch) * far, yaw, pitch },
  };
}
export const VIEW_OF: Record<Picture, View> = { studio: "whole", shallow: "whole", lamp: "arm", close: "close", "close-studio": "close", above: "above" };

export interface RoomHook {
  /** every kind the room can show, as the reef names them */
  list(): string[];
  /** put a kind in the room and set the light and the camera for one of its pictures; null if there is no such kind */
  show(name: string, picture: Picture): { name: string; picture: Picture; light: Light; pose: number[]; wide: number[]; tall: number; as?: string } | null;
}

/** Start the page as the test room. `shown` is called at the first frame. */
export async function startRoom(env: { canvas: HTMLCanvasElement; data: string; query: URLSearchParams; shown(): void }): Promise<void> {
  const { canvas, query } = env;
  const world = (await (await fetch(`${env.data}world.json`)).json()) as WorldManifest;
  const terrain = new Level(ROOM.floor);
  const tier = (query.get("q") as Tier | null) ?? "high";
  const quality = QUALITY[tier] ?? QUALITY.high;
  const media = await Media.open(quality.tier === "ultra" || quality.tier === "high" ? "2k" : "1k", quality.tier === "mobile" ? 2 : 8, query.get("media") === "off" ? "about:blank/" : undefined);
  if (quality.tier !== "mobile") await media.loadPairs(GROUND_PHOTOGRAPHS);
  await media.loadModels("coral", media.ids("coral"), "2k");
  const stage = await Stage.create(canvas, terrain, { quality, seed: world.seed, comfort: false, media, motes: query.get("motes") !== "off" });
  const set: CoralSet = coralSet(media.loaded("coral"), stage.medium, world.seed);
  const scatter = new Scatter(set.kinds, 60, 0.5);
  stage.scene.add(scatter.group);
  // the court's pieces: each built once, and shown one at a time
  const pieces = await Court.pieces(media, stage.medium, { x: ROOM.x, z: ROOM.z }, ROOM.floor, world.seed, quality.tier === "mobile" ? 1024 : 2048);
  for (const piece of Object.values(pieces)) {
    piece.group.visible = false;
    stage.scene.add(piece.group);
  }
  // the animals: each built once, and shown one at a time, swimming in place
  const animals = specimens(stage.medium, world.seed);
  for (const animal of Object.values(animals)) stage.scene.add(animal.group);
  let animal: Specimen | undefined;
  const names = [...set.species.map((s) => set.kinds[s.kind]!.name), ...PIECES, ...ANIMALS];

  const pose: Pose = { x: ROOM.x, y: ROOM.floor + 1, z: ROOM.z + 3, yaw: 0, pitch: -0.1 };
  let frozen: number | null = query.has("t") ? Number(query.get("t")) : null;
  let last = performance.now();
  let shown: Item[] = [];
  // a colony as it stands in the room: the box of its finest shape, carried to where it was set
  const matrix = new THREE.Matrix4();
  const boxOf = (item: Item): THREE.Box3 => {
    const shape = set.kinds[item.kind]!.lods[0]!;
    if (!shape.boundingBox) shape.computeBoundingBox();
    return shape.boundingBox!.clone().applyMatrix4(matrix.fromArray(item.matrix));
  };
  const draw = (dt: number): void => {
    if (frozen !== null) stage.time = frozen;
    else stage.time += dt;
    stage.setPose(pose);
    scatter.update(pose.x, pose.y, pose.z);
    for (const a of Object.values(animals)) a.set(ROOM.x, ROOM.floor + hoverOf(a), ROOM.z, stage.time, a === animal);
    stage.render(dt);
  };
  const room: RoomHook = {
    list: () => [...names],
    show: (name, picture) => {
      const rad = Math.PI / 180;
      const said = (): number[] => [+pose.x.toFixed(2), +pose.y.toFixed(2), +pose.z.toFixed(2), +(pose.yaw / rad).toFixed(1), +(pose.pitch / rad).toFixed(1)];
      for (const piece of Object.values(pieces)) piece.group.visible = false;
      animal = (ANIMALS as readonly string[]).includes(name) ? animals[name as AnimalName] : undefined;
      if (animal) {
        scatter.remove("room");
        shown = [];
        const light = LIGHT_OF[picture];
        Object.assign(pose, animalViews(animal, canvas.clientWidth / Math.max(1, canvas.clientHeight))[VIEW_OF[picture]]);
        stage.setPose(pose);
        stage.light(light);
        scatter.update(pose.x, pose.y, pose.z, true);
        stage.fillFloor();
        stage.settle();
        const b = animal.box;
        return { name, picture, light, pose: said(), wide: [+(b.fore + b.aft).toFixed(2)], tall: +(b.up + b.down).toFixed(2), ...(picture === "above" ? { as: "ahead" } : {}) };
      }
      const piece = (PIECES as readonly string[]).includes(name) ? pieces[name as PieceName] : undefined;
      if (piece) {
        scatter.remove("room");
        shown = [];
        piece.group.visible = true;
        piece.prepare?.();
        const light = LIGHT_OF[picture];
        Object.assign(pose, pieceViews(piece, canvas.clientWidth / Math.max(1, canvas.clientHeight))[VIEW_OF[picture]]);
        stage.setPose(pose);
        stage.light(light);
        scatter.update(pose.x, pose.y, pose.z, true);
        stage.fillFloor();
        stage.settle();
        return { name, picture, light, pose: said(), wide: [+piece.wide.toFixed(2)], tall: +piece.tall.toFixed(2), ...(picture === "above" ? { as: "aslant" } : {}) };
      }
      const sp = set.species.find((s) => set.kinds[s.kind]!.name === name);
      if (!sp) return null;
      // (made once where they are to be measured, then again where their widths say they should stand: a colony
      // is the same colony wherever it is set)
      const make = (dx: readonly number[]): Item[] => THREE_AGES.map((age, i) => specimen(set, name, { x: ROOM.x + dx[i]!, y: ROOM.floor, z: ROOM.z }, age, world.seed)!);
      const wide = make([0, 0, 0]).map((item) => { const b = boxOf(item); return Math.max(b.max.x - b.min.x, b.max.z - b.min.z); }) as [number, number, number];
      const stand = standings(wide);
      scatter.remove("room");
      shown = make(stand.map((s) => s.dx));
      scatter.add("room", shown);
      // how tall the oldest stands over the sand (what of it is under the sand is not seen)
      const tall = Math.max(0.05, boxOf(shown[0]!).max.y - ROOM.floor);
      const light = LIGHT_OF[picture];
      Object.assign(pose, viewsOf(stand, tall, canvas.clientWidth / Math.max(1, canvas.clientHeight))[VIEW_OF[picture]]);
      stage.setPose(pose);
      stage.light(light);
      scatter.update(pose.x, pose.y, pose.z, true);
      stage.fillFloor();
      stage.settle();
      return { name, picture, light, pose: said(), wide: wide.map((n) => +n.toFixed(2)), tall: +tall.toFixed(2) };
    },
  };
  stage.setPose(pose);
  stage.fillFloor();
  stage.settle();
  // the kind the address names is shown at once (`?room=coral:fan&picture=studio`); `?room=1` waits for the tool
  const asked = query.get("room") ?? "";
  if (names.includes(asked)) room.show(asked, (PICTURES as readonly string[]).includes(query.get("picture") ?? "") ? (query.get("picture") as Picture) : "shallow");
  addEventListener("resize", () => stage.resize());
  const hook = {
    ready: false,
    stage,
    setPose: (p: Partial<Pose>) => {
      Object.assign(pose, p);
      stage.setPose(pose);
      scatter.update(pose.x, pose.y, pose.z, true);
      stage.fillFloor();
      stage.settle();
    },
    freeze: (time: number | null) => {
      frozen = time;
      if (time !== null) stage.time = time;
    },
    frame: () => draw(0),
    info: () => ({ ...stage.info(), room: { kinds: names.length, shown: shown.length, drawn: scatter.drawn }, media: media.describe() }),
    room,
  };
  (window as unknown as { __DV__?: unknown }).__DV__ = hook;
  stage.renderer.setAnimationLoop((now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    draw(dt);
    if (!hook.ready) {
      hook.ready = true;
      env.shown();
    }
  });
}
