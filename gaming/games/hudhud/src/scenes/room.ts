// The room engine: what every walkable room of Hudhud has, pulled out of Ibn al-Haytham's workshop (27 November 2026)
// so that each scene can become a complete room with its own figures. Phaser gives the canvas, the WebGL renderer,
// the scene's life (create, update, shutdown), tweens and pointer input; what happens is decided elsewhere (sim/),
// and a room only draws it.
//
// What the engine does, for every room: textures (painted once, uploaded in columns of at most 2048 pixels, sized by
// the effects preset), the layers and the camera with its parallax, the bird and the explorer who follows it,
// movement by the shared rules (sim/move.ts), touching the nearest thing and the ring that marks it, carrying the bird
// to a thing (goTo), the lit door and reaching it, sparks, the frame-time record and the measurements (info), and
// letting everything go when the room is left. A room adds its own data (world, floor, perches, things, door, where
// the bird and the explorer begin) and a handful of hooks: how it paints itself, its own figures, which things can be
// touched now, where the bird stands to touch a thing, where its people stand (so that the explorer never stops in
// front of one, sim/follow.ts), and what its own pictures do each frame. A room's movement starts only once the movement
// keys have been let go after it began, so that a key held through the last room's door does not carry the bird on.
//
// Why a base class and not a set of functions: Phaser's scenes are classes with a life of their own (init, create,
// update, the shutdown event), and a room is one of them; the hooks are the few methods a room overrides.
import * as Phaser from "phaser";
import { FrameRecorder } from "@im/kernel/framestats";
import { Rng } from "@im/kernel/prng";
import { hudhud as paintHudhud, keeper as paintKeeper, portrait } from "../art/cast";
import { DOOR_ART, doorArt } from "../art/corridor";
import { glow, type Painted } from "../art/kit";
import { BIRD_FEET, PAINTED_ON, ROOM_ART, TALK_FADE, birdFrame, castKeeperFrame, talkPose, fitProp, keeperFrame, roomAtlases, roomFiles } from "../art/painted";
import * as props from "../art/props";
import type { Cue } from "../audio/cues";
import type { Mood } from "../narrative/dialogue";
import type { Keeper, Quality } from "../save/save";
import { distance, landing } from "../sim/door";
import { followStep, settleIntent, type Spot, type Standing } from "../sim/follow";
import { advance, newMover, type Intent, type Mover, type Room } from "../sim/move";

/** What a room asks of the page around it. A room's own host adds what its rules hold (the workshop's `state`). */
export interface RoomHost {
  intent(): Intent;
  /** A talk, a pause or a sheet is up: the world waits. */
  frozen(): boolean;
  touch(id: string): void;
  /** The thing the bird is near enough to touch changed ("door" for the lit door). */
  near(id: string | null): void;
  /** The bird reached the lit door, or touched it: the room is left for the next scene. */
  through(): void;
  sound(c: Cue): void;
  speaking(): { who: string; mood: Mood } | null;
  look(): { quality: Quality; reducedMotion: boolean; style: string; keeper: Keeper };
  /** Faces for the words: data URLs of the portraits, made from the same parts as the figures. */
  portraits(urls: Record<string, string>): void;
}

/** A thing in a room that the bird can fly to and touch. */
export interface RoomThing {
  id: string;
  kind: string;
  x: number;
  y: number;
  /** How near the bird must be, in world pixels. */
  reach: number;
  /** The string that names it, for the list a screen reader reads. */
  name: string;
}

/** A room as data: its size and floor, its perches, its door, and where the bird and the explorer begin. */
export interface RoomLayout {
  world: { width: number; height: number; floor: number; view: { width: number; height: number } };
  room: Room;
  door: { x: number; y: number; reach: number };
  start: { hudhud: number; keeper: number };
  /** What each way of playing adds to the bird (Story: more flaps, a slower glide). */
  assist: Record<string, { extraFlaps: number; slowFall: number }>;
  /** The seed of the room's cosmetic randomness (stars, motes, blinks, sparks). */
  seed: string;
}

export const QUALITY: Record<Quality, { texture: number; pixelRatio: number; motes: number; stars: number; shafts: boolean; sway: boolean }> = {
  low: { texture: 1, pixelRatio: 1, motes: 0, stars: 0, shafts: false, sway: false },
  medium: { texture: 1.5, pixelRatio: 1.5, motes: 26, stars: 14, shafts: false, sway: true },
  high: { texture: 2, pixelRatio: 2, motes: 60, stars: 30, shafts: true, sway: true },
};
/** No texture is wider than this many pixels: a picture that would be is cut into columns. */
export const MAX_TEXTURE = 2048;

export type Img = Phaser.GameObjects.Image;
export type Box = Phaser.GameObjects.Container;
export const ADD = Phaser.BlendModes.ADD;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const SENT = Symbol("portraits");

export abstract class RoomScene<H extends RoomHost = RoomHost> extends Phaser.Scene {
  protected host!: H;
  protected q = QUALITY.medium;
  protected rs = 1;
  protected root!: Box;
  protected far!: Box;
  protected mid!: Box;
  protected main!: Box;
  protected front!: Box;
  private pictures = new Map<string, Painted>();
  /** Every texture handed to the graphics card, with its size in pixels. */
  private uploaded = new Map<string, [number, number]>();
  private columns = new Map<string, { key: string; x: number }[]>();
  protected mover!: Mover;
  private carry = 0;
  protected camX = 0;
  protected t = 0;
  protected readonly rng: Rng;
  private readonly frames = new FrameRecorder(40000);
  private nearId: string | null = null;
  private pilot: { id: string; from: { x: number; y: number }; to: { x: number; y: number }; t: number } | null = null;
  private last = { hops: 0, flaps: 0, landings: 0 };

  protected bird!: { box: Box; inner: Box; tail: Img; body: Img; wing: Img; wingOpen: Img; head: Img; crest: Img; legs: Img; crestOpen: number; blink: number; squash: number };
  protected child!: { box: Box; legA: Img; legB: Img; body: Img; arm: Img; head: Img; x: number; blink: number; walk: number };
  private ring!: Img;
  protected sparks: Img[] = [];
  private doorLit!: Img;
  private doorDark!: Img;
  /** The painted art (art/painted.ts), each part true once its pictures have loaded; until then the drawn look stays. */
  protected painted = { bird: false, keeper: false, backdrop: false, doors: false, props: [] as string[], faces: [] as string[] };
  private birdPaint: Img | null = null;
  private keeperPaint: Img | null = null;
  /** The room's own figures, by the speaker they talk as, for the painted cast to take their place once loaded. */
  private figures: Record<string, { box: Box; rest: string; paint: Img | null; byWidth: boolean }> = {};
  /** A room names the box of each of its figures (its scholar, its cat), and the frame it rests in. */
  protected registerFigure(speaker: string, box: Box, rest = "idle", byWidth = false): void {
    this.figures[speaker] = { box, rest, paint: null, byWidth };
  }
  /** The explorer is drawn from the painted cast's atlas (every pose), not the earlier three pictures. */
  private keeperCast = false;
  /** Each painted speaker's pose, the pose it is fading from, and when the fade began; and when it began to speak. */
  private gestures = new Map<Img, { pose: string; prev: string; at: number; since: number | null; over: Img | null }>();
  /**
   * Shows `frame` on a painted figure, fading into it from the frame before over TALK_FADE seconds: the new pose is
   * laid over the old one on a twin picture whose alpha rises, and becomes the figure's own frame once the fade ends.
   * With movement kept still, the change is immediate.
   */
  private showPose(img: Img, frame: string, now: number, calm: boolean): void {
    let g = this.gestures.get(img);
    if (!g) {
      g = { pose: frame, prev: frame, at: -1e9, since: null, over: null };
      this.gestures.set(img, g);
    }
    if (frame !== g.pose) {
      g.prev = g.pose;
      g.pose = frame;
      g.at = now;
    }
    const mix = calm ? 1 : Math.min(1, (now - g.at) / TALK_FADE);
    if (mix >= 1) {
      img.setFrame(g.pose);
      this.castOrigin(img);
      if (g.over) g.over.setVisible(false);
      return;
    }
    img.setFrame(g.prev);
    this.castOrigin(img);
    if (!g.over) {
      g.over = this.add.image(img.x, img.y, img.texture.key, g.pose);
      (img.parentContainer ?? null)?.addAt(g.over, (img.parentContainer!.getIndex(img) as number) + 1);
    }
    const o = g.over;
    o.setTexture(img.texture.key, g.pose).setPosition(img.x, img.y).setScale(img.scaleX, img.scaleY).setFlip(img.flipX, img.flipY).setVisible(true).setAlpha(mix);
    this.castOrigin(o);
  }
  /** A cast frame stands on its own feet line, measured into the atlas (its pivot). */
  private castOrigin(img: Img): void {
    const pivot = (img.frame.customData as { pivot?: { x: number; y: number } } | undefined)?.pivot;
    if (pivot) img.setOrigin(pivot.x, pivot.y);
  }
  /** Seconds left of the peck the bird shows after touching something. */
  private peckT = 0;
  private loaded = new Set<string>();
  /** The faces the room gave the talk, and the painted ones put in their place (by speaker). */
  private faces: Record<string, string> = {};
  private paintedFaces: Record<string, string> | null = null;
  private gone = false;
  private doorGlow!: Img;
  private doorLine!: Img;
  private doorShown = 0;
  /** The bird has gone through the door: it is told once. */
  private went = false;
  /** The movement keys have been let go since the room began (sim/follow.ts settleIntent): until then the bird stands still. */
  private armed = false;

  constructor(key: string, protected readonly layout: RoomLayout) {
    super(key);
    this.rng = new Rng(layout.seed);
  }
  init(data: { host: H }): void {
    this.host = data.host;
    // The faces the room gives the talk are kept, so that the painted ones can be put in their place once loaded.
    const host = data.host as H & { [SENT]?: (urls: Record<string, string>) => void };
    if (!host[SENT]) {
      const send = host.portraits.bind(host);
      host[SENT] = send;
      host.portraits = (urls) => {
        this.faces = urls;
        send(this.paintedFaces ? { ...urls, ...this.paintedFaces } : urls);
      };
    }
    // The room is started again on the same object (a new play): the door is closed and not yet gone through.
    this.went = false;
    this.doorShown = 0;
    this.armed = false;
  }

  // ------------------------------------------------------------------------------------------ a room's hooks
  /** Every thing in the room that may be touched. */
  protected abstract things(): readonly RoomThing[];
  /** Paints the room into its layers. Called once from create(), after the layers' root exists; the room makes its
   * own layers (layers()) when it is ready for them, and places the door, the ring, the cast and the sparks itself, so
   * that what is drawn over what is the room's choice. */
  protected abstract build(look: ReturnType<RoomHost["look"]>): void;
  /** The quest is done: the door is lit, and is the only thing the bird can reach. */
  protected abstract lit(): boolean;
  /** Whether a thing can be touched now (a mirror this way of playing does not have, a feather already found). */
  protected touchable(_t: RoomThing): boolean {
    return true;
  }
  /** Where the bird stands to touch a thing, across from it: in front of a mirror, beside a person. */
  protected approach(_t: RoomThing): number {
    return 0;
  }
  /** A press on the picture itself, in world pixels. */
  protected tap(_x: number, _y: number): void {}
  /** Called once the room is built and the bird stands in it. */
  protected ready(): void {}
  /** The people of the room (its figure and its helper), where they stand: the explorer stops short of them, never in front of them (and short of every thing that can be touched, sim/follow.ts). */
  protected people(): readonly Standing[] {
    return [];
  }
  /**
   * What the explorer keeps clear of besides the room's people: every thing that can be touched, and whatever else a room
   * stands at the explorer's height that it must not hide (the sorting rooms' trays and shelves, empty or not, since
   * 27 November 2026: the lead agent saw the explorer stop in front of an empty tray in al-Jahiz's room).
   */
  protected standClear(): readonly Spot[] {
    return this.things();
  }
  /** The thing within the bird's reach now ("door" for the lit door), or null. */
  protected nearNow(): string | null {
    return this.nearId;
  }
  /** What the room's own pictures do this frame. */
  protected animateRoom(_dt: number, _mv: Mover, _calm: boolean): void {}
  /** Lets go of what the room keeps of its own when the room is left. */
  protected releaseRoom(): void {}
  /** The room drawn bare, without its wall, floor and window (the painted backdrop shows behind it): the key it was
   * uploaded under with wide(), and the painter. Null for a room that keeps its drawn backdrop. */
  protected bareRoom(): { key: string; paint: () => Painted } | null {
    return null;
  }
  /** The painted backdrop has replaced the drawn one: hide what belonged to the drawn window (its twinkling stars). */
  protected backdropShown(): void {}
  /** Paints a wide picture again into the columns it was uploaded as (a painted wall that came after the room was built). */
  protected repaintWide(key: string, p: Painted): void {
    const ts = this.q.texture;
    for (const col of this.columns.get(key) ?? []) {
      const tex = this.textures.get(col.key) as Phaser.Textures.CanvasTexture;
      const ctx = tex.getContext();
      ctx.clearRect(0, 0, tex.width, tex.height);
      ctx.drawImage(p.canvas, Math.round(col.x * ts), 0, tex.width, tex.height, 0, 0, tex.width, tex.height);
      tex.refresh();
    }
  }

  // ------------------------------------------------------------------------------------------ building
  protected tex(key: string, make: () => Painted): string {
    if (!this.pictures.has(key)) {
      const p = make();
      this.pictures.set(key, p);
      this.upload(key, p.canvas);
    }
    return key;
  }
  private upload(key: string, canvas: HTMLCanvasElement): void {
    this.textures.addCanvas(key, canvas);
    this.uploaded.set(key, [canvas.width, canvas.height]);
  }
  /**
   * A picture too wide for one texture, painted once and uploaded as columns of at most 2048 pixels, each lapping
   * the next by one game pixel so that no seam shows. Returns the picture itself, for a painter that draws from it.
   */
  protected wide(key: string, make: () => Painted): Painted {
    const had = this.pictures.get(key);
    if (had) return had;
    const p = make();
    this.pictures.set(key, p);
    const ts = p.canvas.width / p.w;
    const step = Math.floor(MAX_TEXTURE / ts / 2) * 2 - 2; // game pixels a column, even, with room for the lap
    const cols: { key: string; x: number }[] = [];
    for (let x = 0, i = 0; x < p.w; x += step, i++) {
      const w = Math.min(step + 1, p.w - x);
      const tile = document.createElement("canvas");
      tile.width = Math.round(w * ts);
      tile.height = p.canvas.height;
      tile.getContext("2d")!.drawImage(p.canvas, Math.round(x * ts), 0, tile.width, tile.height, 0, 0, tile.width, tile.height);
      this.upload(`${key}#${i}`, tile);
      cols.push({ key: `${key}#${i}`, x });
    }
    this.columns.set(key, cols);
    return p;
  }
  protected putWide(parent: Box, key: string, x: number, y: number, oy: number): void {
    for (const c of this.columns.get(key)!) this.put(parent, c.key, x + c.x, y, 0, oy);
  }
  protected put(parent: Box, key: string, x: number, y: number, ox = 0.5, oy = 0.5): Img {
    const im = this.add.image(x, y, key).setOrigin(ox, oy).setScale(1 / this.q.texture);
    parent.add(im);
    return im;
  }
  protected layer(parent?: Box): Box {
    const c = this.add.container(0, 0);
    parent?.add(c);
    return c;
  }
  /** The four layers under the root, back to front: far and middle (they move less than the camera), the room, and
   * the foreground (it moves more). Whatever the room put on the root before this call is behind them all. */
  protected layers(): void {
    this.far = this.layer(this.root);
    this.mid = this.layer(this.root);
    this.main = this.layer(this.root);
    this.front = this.layer(this.root);
  }
  /** The door at the room's far end: dark until the quest is done, then lit, with a glow behind it and a line of light
   * under it. Shape and light both change, not only colour. */
  protected buildDoor(m: Box): void {
    const ts = this.q.texture;
    const { door, world } = this.layout;
    this.tex("glow", () => glow(256, ts));
    this.doorGlow = this.put(m, "glow", door.x, world.floor - DOOR_ART.h / 2).setBlendMode(ADD).setScale(1.9 / ts, 2.5 / ts).setAlpha(0);
    this.doorDark = this.put(m, this.tex("door-dark", () => doorArt(ts, false)), door.x, world.floor + 4, 0.5, 1);
    this.doorLit = this.put(m, this.tex("door-lit", () => doorArt(ts, true)), door.x, world.floor + 4, 0.5, 1).setAlpha(0);
    this.doorLine = this.put(m, "glow", door.x, world.floor + 2).setBlendMode(ADD).setScale(0.9 / ts, 0.12 / ts).setTint(0xfff1c4).setAlpha(0);
  }
  /** The ring that marks the thing within reach. */
  protected buildRing(m: Box): void {
    this.tex("glow", () => glow(256, this.q.texture));
    this.ring = this.put(m, "glow", 0, 0).setBlendMode(ADD).setScale(0.7 / this.q.texture).setTint(0xfff0b0).setAlpha(0);
  }
  /** The player's explorer, who walks after the bird along the floor. */
  protected buildKeeper(m: Box, look: Keeper, urls: Record<string, string>): void {
    const ka = paintKeeper(this.q.texture, look);
    for (const [k, p] of Object.entries(ka)) this.tex(`keeper-${k}`, () => p);
    const x = this.layout.start.keeper;
    const kBox = this.layer(m).setPosition(x, this.layout.world.floor).setScale(0.8);
    const legA = this.put(kBox, "keeper-leg", -14, -68, 0.5, 0);
    const legB = this.put(kBox, "keeper-leg", 14, -68, 0.5, 0);
    this.put(kBox, "keeper-satchel", -30, -118);
    const kBody = this.put(kBox, "keeper-body", 0, -180, 0.5, 0);
    const kArm = this.put(kBox, "keeper-arm", 18, -170, 0.5, 0.06);
    const kHead = this.put(kBox, "keeper-head", 2, -212, 0.5, 0.54);
    this.child = { box: kBox, legA, legB, body: kBody, arm: kArm, head: kHead, x, blink: 2, walk: 0 };
    urls.keeper = portrait(1, { back: ka.body, head: ka.head }, "#3fa39b").canvas.toDataURL("image/png");
  }
  /** Hudhud. */
  protected buildBird(m: Box, urls: Record<string, string>): void {
    const ha = paintHudhud(this.q.texture);
    for (const [k, p] of Object.entries(ha)) this.tex(`bird-${k}`, () => p);
    const box = this.layer(m).setScale(1.2);
    const inner = this.layer(box);
    const legs = this.put(inner, "bird-legs", 2, 2, 0.5, 1);
    const tail = this.put(inner, "bird-tail", -24, -36, 1, 0.5).setAngle(-8);
    const body = this.put(inner, "bird-body", 0, -40);
    const wing = this.put(inner, "bird-wing", -6, -42);
    const wingOpen = this.put(inner, "bird-wingOpen", -8, -46, 0.42, 0.98).setVisible(false);
    const crest = this.put(inner, "bird-crest", 18, -80, 0.5, 0.96);
    const head = this.put(inner, "bird-head", 22, -68, 24 / 92, 26 / 50);
    this.bird = { box, inner, tail, body, wing, wingOpen, head, crest, legs, crestOpen: 1, blink: 2.4, squash: 0 };
    urls.hudhud = portrait(1, { head: ha.head, extra: ha.crest }, "#f08a24").canvas.toDataURL("image/png");
  }
  /** A small store of sparks for bursts. */
  protected buildSparks(m: Box, n = 14): void {
    this.tex("sparkle", () => props.sparkle(this.q.texture));
    for (let i = 0; i < n; i++) this.sparks.push(this.put(m, "sparkle", 0, 0).setBlendMode(ADD).setVisible(false));
  }

  create(): void {
    const look = this.host.look();
    this.q = QUALITY[look.quality];
    this.rs = this.scale.width / this.layout.world.view.width;
    this.root = this.layer().setScale(this.rs);
    this.build(look);
    this.mover = newMover(this.layout.start.hudhud, this.layout.world.floor);
    this.child.x = this.layout.start.keeper;
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => this.tap(p.x / this.rs + this.camX, p.y / this.rs));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.release());
    this.gone = false;
    this.ready();
    this.loadPainted(look);
  }

  // ------------------------------------------------------------------------------------------ the painted art
  /** Asks for the painted pictures (art/painted.ts) and puts each part in once all its pictures have come. A picture
   * that does not come (no media, an error) leaves the drawn look as it is. */
  private loadPainted(look: ReturnType<RoomHost["look"]>): void {
    if (!PAINTED_ON) return;
    const files = roomFiles(this.sys.settings.key, look.keeper);
    for (const [key, url] of Object.entries(files)) if (!this.textures.exists(key)) this.load.image(key, url);
    // The painted cast: one atlas per character (the explorer, and the room's own characters that have come).
    for (const [key, a] of Object.entries(roomAtlases(this.sys.settings.key, look.keeper))) {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.load.atlas(key, a.image, a.json);
      files[key] = a.image;
    }
    this.load.on(Phaser.Loader.Events.FILE_COMPLETE, (key: string) => this.loaded.add(key));
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      if (!this.gone) this.applyPainted(files);
    });
    this.load.start();
  }
  private applyPainted(files: Record<string, string>): void {
    const keys = Object.keys(files);
    const have = (k: string) => this.textures.exists(k) && this.textures.get(k).key !== "__MISSING";
    const all = (prefix: string) => keys.filter((k) => k.startsWith(prefix)).every(have);
    const room = ROOM_ART[this.sys.settings.key];
    // Hudhud: one picture in place of the drawn parts, inside the box that squashes and turns.
    if (all("pa:bird:")) {
      const b = this.bird;
      this.birdPaint = this.add.image(0, 2, "pa:bird:crest-down").setOrigin(0.5, BIRD_FEET["crest-down"]).setScale(190 / 512);
      b.inner.add(this.birdPaint);
      for (const part of [b.tail, b.body, b.wing, b.wingOpen, b.head, b.crest, b.legs]) part.setAlpha(0);
      this.painted.bird = true;
    }
    // The explorer: the painted cast's own atlas where it has come (every pose, on its feet line), or else the earlier
    // painted picture, in place of the drawn parts.
    if (have("pa:cast:keeper")) {
      const c = this.child;
      // The cast figure is 250 px tall in its frame; the explorer stands about 290 px in the room, about twice the bird (founder, 29 November 2026).
      this.keeperPaint = this.add.image(0, -4, "pa:cast:keeper", "idle").setScale(290 / 250);
      this.castOrigin(this.keeperPaint);
      this.keeperCast = true;
      c.box.add(this.keeperPaint);
      for (const part of c.box.list as Img[]) if (part !== this.keeperPaint) part.setAlpha(0);
      this.painted.keeper = true;
    } else if (all("pa:keeper:")) {
      const c = this.child;
      this.keeperPaint = this.add.image(0, -4, "pa:keeper:stand").setOrigin(0.5, 0.985).setScale(262 / 512);
      c.box.add(this.keeperPaint);
      for (const part of c.box.list as Img[]) if (part !== this.keeperPaint) part.setAlpha(0);
      this.painted.keeper = true;
    }
    // The room's figures: each character whose painted atlas has come stands in place of the drawn cut-out, as tall as
    // the drawn one stood, on its own feet line.
    for (const [speaker, f] of Object.entries(this.figures)) {
      const key = `pa:cast:${speaker}`;
      if (!have(key) || !this.textures.get(key).has(f.rest)) continue;
      const drawn = f.box.getBounds();
      const img = this.add.image(0, 0, key, f.rest);
      this.castOrigin(img);
      const pivot = (img.frame.customData as { pivot?: { y: number } } | undefined)?.pivot?.y ?? 0.94;
      // A standing figure fills its frame from near the top to its feet line, and is sized by height; one lying down
      // (the cat asleep) is low and wide, and is sized by width.
      const k = f.byWidth ? drawn.width / Math.max(0.01, f.box.scaleX) / (img.frame.width * 0.8) : drawn.height / Math.max(0.01, f.box.scaleY) / (img.frame.height * (pivot - 0.08));
      img.setScale(Math.max(0.2, k));
      for (const part of f.box.list as Img[]) part.setAlpha(0);
      f.box.add(img);
      f.paint = img;
    }
    // Faces for the talk: the bird's head, the explorer's, and the room's figure seen from behind; and where the painted
    // cast has come, each character's own head-and-shoulders picture, cut from its atlas.
    const faces: Record<string, string> = {};
    for (const [key, url] of Object.entries(files)) if (key.startsWith("pa:face:") && have(key)) faces[key.slice(8)] = url;
    for (const key of Object.keys(files)) {
      if (!key.startsWith("pa:cast:") || !have(key)) continue;
      const speaker = key.slice(8);
      const bust = this.textures.get(key).has("bust-smiling") ? "bust-smiling" : "bust-neutral";
      if (!this.textures.get(key).has(bust)) continue;
      const url = this.textures.getBase64(key, bust);
      if (url) faces[speaker] = url;
      // The explorer speaks in the talk as the child.
      if (url && speaker === "keeper") faces.child = url;
    }
    if (Object.keys(faces).length) {
      this.paintedFaces = faces;
      this.painted.faces = Object.keys(faces);
      (this.host as H & { [SENT]: (urls: Record<string, string>) => void })[SENT]({ ...this.faces, ...faces });
    }
    if (!room) return;
    // The doors: the room's own, closed and lit, standing where the drawn door stood.
    if (have("pa:door-closed") && have("pa:door-lit")) {
      for (const [img, key] of [[this.doorDark, "pa:door-closed"], [this.doorLit, "pa:door-lit"]] as const) img.setTexture(key).setDisplaySize(200, 300);
      this.painted.doors = true;
    }
    // The backdrop: the room drawn bare, the painted far and middle layers behind it (moving less than the camera, as
    // the drawn far layers do), and the painted front layer framing the view.
    const bare = this.bareRoom();
    if (room.backdrop && bare && all("pa:background-") && have("pa:foreground")) {
      const ts = this.q.texture;
      const p = bare.paint();
      for (const col of this.columns.get(bare.key) ?? []) {
        const tex = this.textures.get(col.key) as Phaser.Textures.CanvasTexture;
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, tex.width, tex.height);
        ctx.drawImage(p.canvas, Math.round(col.x * ts), 0, tex.width, tex.height, 0, 0, tex.width, tex.height);
        tex.refresh();
      }
      const { view, width } = this.layout.world;
      const span = (k: number) => view.width + (width - view.width) * k + 8;
      // The far layer moves by 0.12 of the camera and starts 60 pixels left (update()); the middle one by 0.3 and 80.
      const far = this.add.image(60, view.height, "pa:background-far").setOrigin(0, 1);
      far.setScale(span(0.12) / far.width);
      this.far.addAt(far, 0);
      if (room.mid) {
        const mid = this.add.image(80, view.height + 40, "pa:background-mid").setOrigin(0, 1);
        mid.setScale(span(0.3) / mid.width);
        this.mid.addAt(mid, 0);
      }
      const front = this.add.image(0, 0, "pa:foreground").setOrigin(0, 0);
      front.setScale(view.width / front.width, view.height / front.height);
      this.root.add(front);
      this.painted.backdrop = true;
      this.backdropShown();
    }
    // Animals: a whole painted picture drawn into the drawn one's own texture, in the same way as the objects below.
    for (const [key, sp] of Object.entries(room.sprites ?? {})) {
      if (!have(`pa:sprite:${key}`) || !this.textures.exists(key)) continue;
      const tex = this.textures.get(key) as Phaser.Textures.CanvasTexture;
      if (typeof tex.getContext !== "function") continue;
      const img = this.textures.get(`pa:sprite:${key}`).getSourceImage() as HTMLImageElement;
      const k = img.width / 1254;
      const at = fitProp(sp.box, tex.width, tex.height);
      const ctx = tex.getContext();
      ctx.clearRect(0, 0, tex.width, tex.height);
      ctx.drawImage(img, sp.box.x * k, sp.box.y * k, sp.box.w * k, sp.box.h * k, at.x, at.y, at.w, at.h);
      tex.refresh();
      this.painted.props.push(key);
    }
    // Objects: the painted one drawn into the drawn one's own texture, so that every picture that shows it (and every
    // later change of picture) shows the painted one, at the same size and standing on the same spot.
    if (have("pa:props")) {
      const sheet = this.textures.get("pa:props").getSourceImage() as HTMLImageElement;
      const k = sheet.width / 1254;
      for (const [key, box] of Object.entries(room.props)) {
        if (!this.textures.exists(key)) continue;
        const tex = this.textures.get(key) as Phaser.Textures.CanvasTexture;
        if (typeof tex.getContext !== "function") continue;
        const ctx = tex.getContext();
        const at = fitProp(box, tex.width, tex.height);
        ctx.clearRect(0, 0, tex.width, tex.height);
        ctx.drawImage(sheet, box.x * k, box.y * k, box.w * k, box.h * k, at.x, at.y, at.w, at.h);
        tex.refresh();
        this.painted.props.push(key);
      }
    }
  }

  protected thing(id: string): RoomThing {
    return this.things().find((t) => t.id === id)!;
  }
  protected burst(at: { x: number; y: number }, n: number): void {
    if (this.host.look().reducedMotion) n = Math.min(n, 3);
    for (let i = 0; i < n; i++) {
      const s = this.sparks.find((k) => !k.visible);
      if (!s) return;
      const a = this.rng.range(0, Math.PI * 2);
      const d = this.rng.range(30, 90);
      s.setVisible(true).setPosition(at.x, at.y).setAlpha(1).setScale(this.rng.range(0.5, 1) / this.q.texture);
      this.tweens.add({ targets: s, x: at.x + Math.cos(a) * d, y: at.y + Math.sin(a) * d - 20, alpha: 0, angle: 120, duration: 700, ease: "Cubic.easeOut", onComplete: () => s.setVisible(false) });
    }
  }

  // ------------------------------------------------------------------------------------------ the player
  /** Carries the bird to a thing and touches it: what the list under the picture and a screen reader's user do. */
  goTo(id: string): void {
    const t = this.things().find((k) => k.id === id);
    if (!t || this.host.frozen()) return;
    const to = landing(t, this.layout.room, this.approach(t));
    if (this.host.look().reducedMotion) {
      this.mover = { ...newMover(to.x, to.y), facing: t.x >= to.x ? 1 : -1 };
      this.host.touch(id);
      return;
    }
    this.pilot = { id, from: { x: this.mover.x, y: this.mover.y }, to, t: 0 };
  }
  /** The touch button or key: touch whatever is near. */
  touchNear(): void {
    if (!this.nearId || this.host.frozen()) return;
    if (this.nearId === "door") this.goThrough();
    else (this.host.touch(this.nearId), (this.peckT = 0.35));
  }
  private goThrough(): void {
    if (this.went) return;
    this.went = true;
    this.host.through();
  }
  /** The door: lit once the quest is done; where it stands. */
  door(): { lit: boolean; where: { x: number; y: number; reach: number } } {
    return { lit: this.lit(), where: { ...this.layout.door } };
  }
  where(): { x: number; y: number; grounded: boolean; near: string | null } {
    return { x: this.mover.x, y: this.mover.y, grounded: this.mover.grounded, near: this.nearId };
  }
  /** Where the explorer stands on the floor, and the people of the room, for the browser checks. */
  standing(): { explorer: number; people: { x: number }[]; armed: boolean } {
    // `armed`: whether the room has seen every movement key let go since it began (sim/follow.ts settleIntent), for the
    // browser checks, which wait for it rather than for a fixed time before pressing a key again.
    return { explorer: this.child.x, people: this.people().map((p) => ({ x: p.x })), armed: this.armed };
  }

  override update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 100) / 1000;
    this.frames.tick(performance.now());
    this.t += dt;
    const look = this.host.look();
    const frozen = this.host.frozen();
    const calm = look.reducedMotion;
    const { room, world, door } = this.layout;

    if (this.pilot) {
      const p = this.pilot;
      p.t = Math.min(1, p.t + dt / 0.7);
      const e = p.t * p.t * (3 - 2 * p.t);
      const arc = Math.sin(Math.PI * e) * Math.min(120, Math.abs(p.to.x - p.from.x) * 0.3 + 40);
      this.mover = { ...this.mover, x: lerp(p.from.x, p.to.x, e), y: lerp(p.from.y, p.to.y, e) - arc, vx: 0, vy: p.t < 1 ? -1 : 0, grounded: p.t >= 1, facing: p.to.x >= p.from.x ? 1 : -1, gliding: p.t < 1 };
      if (p.t >= 1) {
        this.pilot = null;
        this.mover = { ...newMover(p.to.x, p.to.y), facing: this.thing(p.id).x >= p.to.x ? 1 : -1 };
        this.host.touch(p.id);
        this.peckT = 0.35;
      }
    } else {
      // The keys are read even while the world waits, so that letting them go during a talk counts.
      const settled = settleIntent(this.armed, this.host.intent());
      this.armed = settled.armed;
      const input: Intent = frozen ? { dir: 0, jump: false, down: false } : settled.intent;
      const r = advance(this.mover, room, input, dt, this.carry, this.layout.assist[look.style]);
      this.mover = r.mover;
      this.carry = r.carry;
    }
    const mv = this.mover;
    if (mv.hops !== this.last.hops) (this.host.sound("hop"), (this.bird.squash = 0.16));
    if (mv.flapsMade !== this.last.flaps) this.host.sound("flap");
    if (mv.landings !== this.last.landings) (this.host.sound("land"), (this.bird.squash = -0.18));
    this.last = { hops: mv.hops, flaps: mv.flapsMade, landings: mv.landings };

    // What can be touched from here.
    let near: string | null = null;
    let best = Infinity;
    if (!frozen && !this.pilot && this.lit()) {
      // Once the quest is done only the door can be reached, and reaching it is going through it.
      if (distance(door, mv) < door.reach) near = "door";
    } else if (!frozen && !this.pilot) {
      for (const t of this.things()) {
        if (!this.touchable(t)) continue;
        const d = distance(t, mv);
        if (d < t.reach && d < best) (best = d), (near = t.id);
      }
    }
    if (near !== this.nearId) {
      this.nearId = near;
      this.host.near(near);
    }
    if (near === "door") this.goThrough();
    const nt = near === "door" ? door : near ? this.thing(near) : null;
    this.ring.setAlpha(lerp(this.ring.alpha, nt ? 0.55 + (calm ? 0 : Math.sin(this.t * 5) * 0.15) : 0, 0.2));
    if (nt) this.ring.setPosition(nt.x, nt.y);

    // The camera follows the bird; the far layers move less, the front one more.
    const want = Math.min(world.width - world.view.width, Math.max(0, mv.x - world.view.width / 2));
    this.camX = calm ? want : lerp(this.camX, want, 1 - Math.exp(-dt * 6));
    this.main.x = -this.camX;
    this.far.x = -this.camX * 0.12 - 60;
    this.mid.x = -this.camX * 0.3 - 80;
    this.front.x = -this.camX * (calm ? 1 : 1.22);

    this.animateCast(dt, mv, calm);
    this.animateRoom(dt, mv, calm);
    // The door lights when the quest is done, and its light breathes gently unless movement is kept still.
    const lit = this.lit();
    this.doorShown = calm ? (lit ? 1 : 0) : lerp(this.doorShown, lit ? 1 : 0, 1 - Math.exp(-dt * 3));
    const pulse = calm ? 1 : 0.85 + Math.sin(this.t * 2.2) * 0.15;
    this.doorLit.setAlpha(this.doorShown);
    this.doorGlow.setAlpha(this.doorShown * pulse);
    this.doorLine.setAlpha(this.doorShown * pulse);
  }

  /** A figure's eyes close now and then. */
  protected blink(o: { blink: number }, img: Img, open: string, shut: string, dt: number): void {
    o.blink -= dt;
    if (o.blink < -0.12) o.blink = this.rng.range(2.2, 5);
    img.setTexture(o.blink < 0 ? shut : open);
  }

  private animateCast(dt: number, mv: Mover, calm: boolean): void {
    const t = this.t;
    const speaking = this.host.speaking();
    const floor = this.layout.world.floor;

    // Hudhud.
    const b = this.bird;
    b.box.setPosition(mv.x, mv.y);
    b.box.scaleX = 1.2 * mv.facing;
    const air = !mv.grounded;
    const running = mv.grounded && Math.abs(mv.vx) > 30;
    b.squash = lerp(b.squash, 0, 1 - Math.exp(-dt * 10));
    b.inner.setScale(1 - b.squash * 0.6, 1 + b.squash);
    b.inner.y = running ? -Math.abs(Math.sin(t * 16)) * 5 : calm ? 0 : Math.sin(t * 2.4) * 1.2;
    b.wing.setVisible(!air);
    b.wingOpen.setVisible(air);
    b.legs.setVisible(!air);
    if (air) b.wingOpen.scaleY = (mv.gliding ? 0.9 + Math.sin(t * 6) * 0.06 : Math.sin(t * 24) * 0.6 + 0.4) / this.q.texture;
    const alarm = speaking?.who === "hudhud" && speaking.mood === "alarm";
    b.crestOpen = lerp(b.crestOpen, air || alarm || b.squash < -0.02 ? 1 : 0.35, 1 - Math.exp(-dt * 9));
    b.crest.scaleX = (0.5 + 0.5 * b.crestOpen) / this.q.texture;
    b.crest.setAngle(-34 * (1 - b.crestOpen) - 8 + (calm ? 0 : Math.sin(t * 3) * 2));
    b.tail.setAngle(-8 + (running ? Math.sin(t * 16) * 8 : air ? 14 : Math.sin(t * 2) * 3));
    b.head.setAngle(speaking?.who === "hudhud" ? Math.sin(t * 9) * 5 : running ? Math.sin(t * 16) * 4 : 0);
    this.blink(b, b.head, "bird-head", "bird-headBlink", dt);
    this.peckT = Math.max(0, this.peckT - dt);
    if (this.birdPaint) {
      const f = birdFrame({ air, gliding: mv.gliding, running, calm, t, mood: speaking?.who === "hudhud" ? speaking.mood : null, crest: b.crestOpen > 0.7, peck: this.peckT > 0 });
      const flying = f.startsWith("fly-");
      this.birdPaint.setTexture(`pa:bird:${f}`).setOrigin(0.5, flying ? 0.5 : BIRD_FEET[f]!).setPosition(0, flying ? -44 : 2);
      // The picture moves by itself: the drawn bird's bob and tilt are left out, but not its squash.
      if (!running) b.inner.y = 0;
    }

    // The explorer walks after the bird along the floor and looks up at it, and stops short of a person, a thing that can
    // be touched, or a group's place in a sorting room, rather than in front of one (sim/follow.ts).
    const c = this.child;
    const step = followStep(c.x, mv, this.people(), this.layout.world.width, dt, this.host.frozen(), this.standClear(), floor);
    const walking = step.walking;
    c.x = step.x;
    c.walk = walking ? c.walk + dt * 10 : lerp(c.walk % (Math.PI * 2), 0, 0.2);
    c.box.setPosition(c.x, floor + 8);
    c.box.scaleX = 0.8 * (mv.x >= c.x ? 1 : -1);
    c.legA.setAngle(walking ? Math.sin(c.walk) * 26 : 0);
    c.legB.setAngle(walking ? -Math.sin(c.walk) * 26 : 0);
    c.arm.setAngle(walking ? -Math.sin(c.walk) * 30 : speaking?.who === "keeper" ? -40 + Math.sin(t * 6) * 10 : calm ? 0 : Math.sin(t * 1.6) * 3);
    c.body.y = -180 + (walking ? Math.abs(Math.sin(c.walk)) * -3 : calm ? 0 : Math.sin(t * 1.8) * 1);
    c.head.y = -212 + (c.body.y + 180);
    c.head.setAngle(Math.max(-14, Math.min(4, (mv.y - 30 - (floor - 170)) / 26)) + (speaking?.who === "keeper" ? Math.sin(t * 8) * 3 : 0));
    this.blink(c, c.head, "keeper-head", "keeper-headBlink", dt);
    // A painted figure talks while it is the one speaking, and rests otherwise.
    const now = this.time.now / 1000;
    const who = this.host.speaking?.()?.who;
    let seed = 1;
    for (const [speaker, f] of Object.entries(this.figures)) {
      seed++;
      if (!f.paint) continue;
      const talking = !calm && who === speaker && f.paint.texture.has("talk-a");
      const g = this.gestures.get(f.paint);
      const since = talking ? (g?.since ?? now) : null;
      const pose = talking ? talkPose(now - since!, seed) : "rest";
      this.showPose(f.paint, pose === "rest" ? f.rest : pose, now, calm);
      this.gestures.get(f.paint)!.since = since;
    }
    if (this.keeperPaint && this.keeperCast) {
      const talking = who === "child" || who === "keeper";
      const g = this.gestures.get(this.keeperPaint);
      const since = talking ? (g?.since ?? now) : null;
      this.showPose(this.keeperPaint, castKeeperFrame(walking, c.walk, calm, talking, talking ? now - since! : 0), now, calm || walking);
      this.gestures.get(this.keeperPaint)!.since = since;
    } else if (this.keeperPaint) this.keeperPaint.setTexture(`pa:keeper:${keeperFrame(walking, c.walk, calm)}`);
  }

  // ------------------------------------------------------------------------------------------ measuring, leaving
  info(): Record<string, unknown> {
    const pics = [...this.uploaded.entries()].map(([key, [width, height]]) => ({ key, width, height, bytes: width * height * 4 }));
    return {
      renderer: this.game.renderer.type === Phaser.WEBGL ? "webgl" : "canvas",
      canvas: [this.game.canvas.width, this.game.canvas.height],
      pixelRatio: this.rs,
      textures: pics.length,
      textureKeys: pics.map((p) => p.key),
      textureBytes: pics.reduce((n, p) => n + p.bytes, 0),
      largestTextures: pics.sort((a, b) => b.bytes - a.bytes).slice(0, 5),
      objects: this.children.length + [this.root, this.main, this.far, this.mid, this.front].reduce((n, c) => n + c.length, 0),
      tweens: this.tweens.getTweens().length,
      frames: this.frames.summary(),
      painted: { ...this.painted, props: [...this.painted.props], faces: [...this.painted.faces] },
    };
  }
  resetFrames(): void {
    this.frames.reset();
  }
  private release(): void {
    this.gone = true;
    this.load.off(Phaser.Loader.Events.FILE_COMPLETE);
    for (const key of this.loaded) if (this.textures.exists(key)) this.textures.remove(key);
    this.loaded.clear();
    this.birdPaint = null;
    this.keeperPaint = null;
    this.keeperCast = false;
    this.figures = {};
    this.painted = { bird: false, keeper: false, backdrop: false, doors: false, props: [], faces: [] };
    this.paintedFaces = null;
    this.input.removeAllListeners();
    this.tweens.killAll();
    for (const key of this.uploaded.keys()) this.textures.remove(key);
    this.uploaded.clear();
    this.columns.clear();
    this.pictures.clear();
    this.sparks = [];
    this.releaseRoom();
  }
}
