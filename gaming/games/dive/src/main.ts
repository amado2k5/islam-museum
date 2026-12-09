// DIVE's page: loads the compiled ocean, starts the stage and hands the frame loop to the layers.
// (First light: the sea, the floor and a free camera. The records, the instruments and the words come next.)
import { resolveLang } from "@im/platform/host";
import ar from "../i18n/ar.json";
import en from "../i18n/en.json";
import es from "../i18n/es.json";
import fr from "../i18n/fr.json";
import id from "../i18n/id.json";
import tr from "../i18n/tr.json";
import ur from "../i18n/ur.json";
import { Store } from "./data/store";
import { Terrain } from "./data/terrain";
import { ECOS, LANGS, type Chunk, type Lang, type WorldIndex, type WorldManifest } from "./data/types";
import { Plaques, type Strings } from "./ui/plaques";
import { Sound } from "./ui/sound";
import { GROUND_PHOTOGRAPHS } from "./view/floor";
import { Media } from "./view/media";
import { Life } from "./view/life/life";
import { Reef } from "./view/reef/reef";
import { QUALITY, Stage, type Pose, type Tier } from "./view/stage";
import { furnish } from "./view/gardens";
import { Court } from "./view/court/court";
import { Landmarks } from "./view/landmarks";
import { Things } from "./view/things";

interface Hook {
  ready: boolean;
  error?: string;
  stage?: Stage;
  setPose(p: Partial<Pose> & { above?: number }): Promise<void> | void;
  freeze(t: number | null): void;
  frame(): void;
  info(): unknown;
}
declare global {
  interface Window {
    __DV__?: Hook;
  }
}

const query = new URLSearchParams(location.search);
// the diver's language: the address, then the choice kept by the museum, then the browser's, then English
const TABLES = { ar, en, ur, fr, es, tr, id } as unknown as Record<Lang, Strings>;
const lang = resolveLang(LANGS) as Lang;
const t = TABLES[lang];
document.documentElement.lang = lang;
document.documentElement.dir = lang === "ar" || lang === "ur" ? "rtl" : "ltr";
const boot = document.getElementById("boot")!;
const bootText = document.getElementById("boot-text")!;
const canvas = document.getElementById("sea") as HTMLCanvasElement;
/** Where the compiled ocean is served from: beside the page while developing, a snapshot folder in a release. */
const DATA = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_DIVE_DATA ?? "./data/generated/";

async function start(): Promise<void> {
  bootText.textContent = "…";
  const world = (await (await fetch(`${DATA}world.json`)).json()) as WorldManifest;
  const terrain = new Terrain(world.seed, world.clusters);
  const tier = (query.get("q") as Tier | null) ?? "high";
  const quality = QUALITY[tier] ?? QUALITY.high;
  // the photographs and scans, when this host has them (?media=off draws the fallback on purpose)
  const media = await Media.open(quality.tier === "ultra" || quality.tier === "high" ? "2k" : "1k", quality.tier === "mobile" ? 2 : 8, query.get("media") === "off" ? "about:blank/" : undefined);
  if (quality.tier !== "mobile") await media.loadPairs(GROUND_PHOTOGRAPHS);
  const stage = await Stage.create(canvas, terrain, { quality, seed: world.seed, comfort: query.has("comfort"), media, motes: query.get("motes") !== "off" });
  const index = (await (await fetch(`${DATA}index.json`)).json()) as WorldIndex;
  const sight = Math.min(190, stage.quality.reach * 0.45);
  const recordNo = new Map(index.ids.map((id, i) => [id, i]));
  // The reef is the vertical slice: nothing of the first blockout stands in it. Its landmark, its records and its
  // ground are made by the reef's own layers (view/reef/); the other slopes keep their first forms until the
  // slice's standard is carried to them.
  const reefNo = ECOS.indexOf("reef");
  const surfaceNo = ECOS.indexOf("surface");
  const inSlice = (i: number) => { const eco = Math.floor(index.meta[i]! / 8); return eco === reefNo || eco === surfaceNo; };
  const landmarks = new Landmarks(world.signatures.filter((s) => s.e !== "reef"), (id) => recordNo.get(id) ?? -1, stage.medium);
  const things = new Things(index, stage.medium, sight, new Set([...landmarks.list.map((l) => l.record).filter((i) => i >= 0), ...index.ids.map((_, i) => i).filter(inSlice)]));
  const { index: furniture, gardens } = furnish(world.clusters.filter((c) => c.e !== "reef" && c.e !== "surface"), terrain, world.seed);
  const props = new Things(furniture, stage.medium, sight);
  // the reef's own layers: rock, and what lives on it; a court is kept clear where the reef's landmark will stand
  const courtAt = query.get("court") !== "off" ? world.signatures.find((s) => s.key === "rosette-reef") : undefined;
  const reef = await Reef.create(terrain, world.seed, media, stage.medium, {
    bommies: courtAt ? Court.bommies({ x: courtAt.p[0], z: courtAt.p[2] }) : undefined, arch: query.get("arch") !== "off" ? { x: -7.5, z: 464 } : undefined,
    rockReach: Math.min(130, stage.quality.reach * 0.4),
    lifeReach: quality.tier === "ultra" || quality.tier === "high" ? 70 : 45,
    clearings: world.signatures.filter((s) => s.e === "reef").map((s) => ({ x: s.p[0], z: s.p[2], r: 12.5 })),
    corals: query.get("corals") !== "off",
  });
  // the reef's landmark: the Court of Patterns, where the clearing was kept
  const court = courtAt ? await Court.create(terrain, media.flagship ? media : undefined, stage.medium, { x: courtAt.p[0], z: courtAt.p[2] }, world.seed, quality.tier === "mobile" ? 1024 : 2048) : undefined;
  if (court) {
    stage.scene.add(court.group);
    reef.settle(court.footings(world.seed));
  }
  // ---- the words: the museum's records where the diver meets them, and the few controls there are so far
  // (?hud=off leaves the sea alone, for photographs of it)
  const hud = document.getElementById("hud")!;
  const live = document.getElementById("live")!;
  const withHud = query.get("hud") !== "off";
  hud.hidden = !withHud;
  const store = new Store(DATA, world, index);
  await store.setLang(lang);
  const plaques = court && withHud ? new Plaques(store, hud, live, t, court.plaques()) : undefined;
  const sound = new Sound();
  const bar = document.createElement("div");
  bar.className = "hud-bar";
  const chip = document.createElement("p");
  chip.className = "hud-chip";
  chip.textContent = `${t.title} · ${t.prototype}`;
  const soundButton = document.createElement("button");
  soundButton.type = "button";
  soundButton.className = "hud-button";
  soundButton.textContent = t.sound_on!;
  soundButton.setAttribute("aria-pressed", "false");
  const toggleSound = (): void => {
    void sound.toggle().then((on) => {
      soundButton.textContent = on ? t.sound_off! : t.sound_on!;
      soundButton.setAttribute("aria-pressed", String(on));
      if (on) sound.setHeads(reef.info().heads as [number, number, number, number][]);
    });
  };
  soundButton.addEventListener("click", toggleSound);
  bar.append(chip, soundButton);
  hud.append(bar);
  // the animals: they are told where the rock is, and which rocks are homes (?life=off leaves the sea empty of them)
  const life = query.get("life") === "off" ? undefined : await Life.create({
    terrain,
    seed: world.seed,
    medium: stage.medium,
    quality: stage.quality,
    obstacles: (x, z, r) => reef.near(x, z, r).map((p) => ({ x: p.item.x, y: p.item.y, z: p.item.z, r: p.item.size * 0.5 })),
    homes: (x, z, r) => reef.near(x, z, r).filter((p) => p.cover >= 0.85 && p.wide >= 3).map((p) => ({ x: p.item.x, y: p.top, z: p.item.z, r: p.wide * 0.5, kind: p.kind })),
  });
  stage.scene.add(things.group, props.group, landmarks.group, reef.group);
  if (life) stage.scene.add(life.group);
  // the Stacks are shelved the first time the diver comes within sight of the great hall
  const hall = world.signatures.find((s) => s.key === "great-hall");
  let stacks: Promise<void> | null = null;
  const shelve = (x: number, z: number): Promise<void> | null => {
    if (!hall || stacks || Math.hypot(hall.p[0] - x, hall.p[2] - z) > 520) return stacks;
    const keys = world.chunks.filter((c) => c.spines > 0).map((c) => c.key);
    stacks = Promise.all(keys.map(async (k) => (await (await fetch(`${DATA}chunks/${k}.json`)).json()) as Chunk)).then((chunks) => landmarks.shelve(chunks.flatMap((c) => c.spines ?? [])));
    return stacks;
  };
  const place = (): void => {
    things.update(pose.x, pose.y, pose.z);
    props.update(pose.x, pose.y, pose.z);
    landmarks.update(pose.x, pose.y, pose.z, sight);
    reef.update(pose.x, pose.y, pose.z);
    void shelve(pose.x, pose.z);
  };
  // a visitor arrives over the reef terrace, looking down the slope toward the court of the Rosette Reef
  const pose: Pose = { x: 3, y: -8.3, z: 362, yaw: -0.14, pitch: -0.02 };
  const num = (k: string, v: number) => (query.has(k) ? Number(query.get(k)) : v);
  pose.x = num("x", pose.x);
  pose.y = num("y", pose.y);
  pose.z = num("z", pose.z);
  pose.yaw = (num("yaw", 180) * Math.PI) / 180;
  pose.pitch = (num("pitch", -6) * Math.PI) / 180;
  // for telling causes apart (never for a picture that is shown as the game): ?water=clear takes the water's
  // absorption and scattering away, ?water=noscatter only its own light, ?water=noloss only the loss of daylight
  const water = query.get("water");
  if (water === "clear") { stage.medium.kd.value.set(0, 0, 0); stage.medium.c.value.set(1e-5, 1e-5, 1e-5); stage.medium.scatter.value.set(0, 0, 0); }
  if (water === "noscatter") stage.medium.scatter.value.set(0, 0, 0);
  if (water === "noloss") stage.medium.kd.value.set(0, 0, 0);
  let frozen: number | null = query.has("t") ? Number(query.get("t")) : null;
  let heard = 0;
  let last = performance.now();
  const keys = new Set<string>();
  addEventListener("keydown", (e: KeyboardEvent) => {
    keys.add(e.code);
    // (only from the sea itself: in the card, Enter is the card's own)
    if (e.target === canvas || e.target === document.body) {
      if (e.code === "Enter" || e.code === "KeyF") plaques?.toggle();
      if (e.code === "KeyM") toggleSound();
    }
  });
  addEventListener("keyup", (e: KeyboardEvent) => keys.delete(e.code));
  let drag: { x: number; y: number } | null = null;
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointerup", () => (drag = null));
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    pose.yaw += (e.clientX - drag.x) * 0.004;
    pose.pitch = Math.max(-1.5, Math.min(1.5, pose.pitch - (e.clientY - drag.y) * 0.004));
    drag = { x: e.clientX, y: e.clientY };
  });
  addEventListener("resize", () => stage.resize());
  const step = (dt: number) => {
    const f = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
    const s = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
    const u = (keys.has("Space") || keys.has("KeyE") ? 1 : 0) - (keys.has("KeyC") || keys.has("KeyQ") ? 1 : 0);
    const v = (keys.has("ShiftLeft") ? 22 : 7) * dt;
    const cp = Math.cos(pose.pitch);
    pose.x += (Math.sin(pose.yaw) * cp * f + Math.cos(pose.yaw) * s) * v;
    pose.z += (-Math.cos(pose.yaw) * cp * f + Math.sin(pose.yaw) * s) * v;
    pose.y += (Math.sin(pose.pitch) * f + u) * v;
    pose.y = Math.max(stage.floorAt(pose.x, pose.z) + 1.2, Math.min(3, pose.y));
  };
  const frame = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (frozen === null) stage.time += dt;
    else stage.time = frozen;
    step(dt);
    stage.setPose(pose);
    place();
    const cp = Math.cos(pose.pitch);
    court?.update(stage.time, pose);
    plaques?.update(pose);
    if (sound.on) {
      sound.update({ x: pose.x, y: pose.y, z: pose.z, fx: Math.sin(pose.yaw) * cp, fy: Math.sin(pose.pitch), fz: -Math.cos(pose.yaw) * cp });
      if (++heard % 90 === 0) sound.setHeads(reef.info().heads as [number, number, number, number][]);
    }
    life?.update(frozen === null ? dt : 0, stage.time, { x: pose.x, y: pose.y, z: pose.z, fx: Math.sin(pose.yaw) * cp, fy: Math.sin(pose.pitch), fz: -Math.cos(pose.yaw) * cp });
    stage.render(dt);
  };
  stage.setPose(pose);
  place();
  stage.fillFloor();
  stage.settle();
  window.__DV__ = {
    ready: false,
    stage,
    setPose: (p) => {
      Object.assign(pose, p);
      // `above`: metres over the sea surface as it stands at this moment, instead of a height on the map
      const above = (p as { above?: number }).above;
      if (above !== undefined) { stage.time = frozen ?? stage.time; pose.y = stage.surfaceAt(pose.x, pose.z).y + above; }
      stage.setPose(pose);
      place();
      stage.fillFloor();
      stage.settle();
      return (shelve(pose.x, pose.z) ?? Promise.resolve()).then(() => place());
    },
    freeze: (t) => {
      frozen = t;
      last = performance.now();
    },
    frame: () => frame(performance.now()),
    info: () => ({ ...stage.info(), lang, plaque: plaques && plaques.shown >= 0 ? court!.plaques()[plaques.shown]!.id : null, media: media.describe(), reef: reef.info(), court: court?.info() ?? null, life: life?.info() ?? { off: true }, pose, world: world.digest.slice(0, 16), records: world.counts.records, near: things.near.length, props: props.near.length, gardens: gardens.length, landmarkTriangles: landmarks.triangles }),
  };
  stage.renderer.setAnimationLoop((now: number) => {
    frame(now);
    if (!window.__DV__!.ready) {
      window.__DV__!.ready = true;
      boot.classList.add("leaving");
      setTimeout(() => (boot.hidden = true), 950);
    }
  });
}

start().catch((e: unknown) => {
  const message = e instanceof Error ? `${e.message}\n${e.stack ?? ""}` : String(e);
  window.__DV__ = { ready: false, error: message, setPose: () => {}, freeze: () => {}, frame: () => {}, info: () => ({ error: message }) };
  bootText.textContent = message;
  console.error(e);
});
