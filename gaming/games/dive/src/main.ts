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
import { Diver, touches, type Kick, type Solid, type Waters } from "./ui/diver";
import { Help } from "./ui/help";
import { does, kickOf } from "./ui/keys";
import { Plaques, type Strings } from "./ui/plaques";
import { Sound } from "./ui/sound";
import { GROUND_PHOTOGRAPHS } from "./view/floor";
import { Media } from "./view/media";
import { Life } from "./view/life/life";
import { Reef } from "./view/reef/reef";
import { QUALITY, Stage, type Pose, type Tier } from "./view/stage";
import { furnish } from "./view/gardens";
import { Court } from "./view/court/court";
import { Hoard } from "./view/court/hoard";
import { Landmarks } from "./view/landmarks";
import { Things } from "./view/things";
import { startRoom } from "./room";
import { ARCH, ARRIVAL } from "./arrival";

interface Hook {
  ready: boolean;
  error?: string;
  stage?: Stage;
  setPose(p: Partial<Pose> & { above?: number }): Promise<void> | void;
  freeze(t: number | null): void;
  frame(): void;
  /**
   * for the film tool (tools/film.ts): one frame of a film. The sea's time goes on by exactly `dt` seconds whatever
   * the clock says (or is set to `at`), the camera stands where it is told, and the page's own loop draws nothing
   * more until `film(null)`. Nothing is drawn differently: it is the same frame a visitor's browser would draw there.
   */
  film?(p: (Partial<Pose> & { above?: number }) | null, dt?: number, at?: number, quiet?: boolean): void;
  /** for checks: kick for so many seconds, in steps of a sixtieth, and say where the diver came to */
  swim?(kick: Partial<Kick>, seconds: number): { x: number; y: number; z: number; speed: number; floor: number; entered: number };
  beside?(kind: string, distance: number, nth?: number): Promise<{ animal: number[]; pose: number[] } | null>;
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
/** where the hoard lies, from the middle of the court (metres east, metres south): on the open sand before the portico */
const HOARD: readonly [number, number] = [2.5, 10.5];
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
    bommies: courtAt ? Court.bommies({ x: courtAt.p[0], z: courtAt.p[2] }) : undefined, against: courtAt ? Court.against(terrain, { x: courtAt.p[0], z: courtAt.p[2] }, world.seed) : undefined, arch: query.get("arch") !== "off" ? { x: ARCH.x, z: ARCH.z } : undefined, crust: query.get("crust") === "off" ? false : undefined,
    rockReach: Math.min(130, stage.quality.reach * 0.4),
    lifeReach: quality.tier === "ultra" || quality.tier === "high" ? 70 : 45,
    clearings: world.signatures.filter((s) => s.e === "reef").map((s) => ({ x: s.p[0], z: s.p[2], r: 12.5 })),
    corals: query.get("corals") !== "off",
  });
  // where the reef's rock stands as a body of its own, the painted ground is sunk out of sight beneath it
  if (reef.crust) stage.floor.setUnder(reef.crust.bounds);
  // the reef's landmark: the Court of Patterns, where the clearing was kept
  const court = courtAt ? await Court.create(terrain, media.flagship ? media : undefined, stage.medium, { x: courtAt.p[0], z: courtAt.p[2] }, world.seed, quality.tier === "mobile" ? 1024 : 2048) : undefined;
  if (court) {
    stage.scene.add(court.group);
    reef.settle(court.footings(world.seed));
  }
  // what lies on the sand before it: the hoard, two chests of gold and jewels and, beside them, books bound in gold
  // (?hoard=off leaves the sand bare)
  const hoard = courtAt && query.get("hoard") !== "off" ? new Hoard(terrain, stage.medium, { x: courtAt.p[0] + HOARD[0], z: courtAt.p[2] + HOARD[1] }, world.seed) : undefined;
  if (hoard) stage.scene.add(hoard.group);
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
  // (a press with the pointer gives the keyboard back to the sea: Space is the diver's, not the button's)
  soundButton.addEventListener("click", (e) => {
    toggleSound();
    if (e.detail > 0) canvas.focus({ preventScroll: true });
  });
  // the card of controls and the "?" that brings it back (ui/help.ts). It opens by itself as the sea first shows
  // and closes after a few seconds: not in a photograph (time frozen with ?t=) and not with ?help=off; ?help=open
  // keeps it open, for a picture of it
  const help = new Help(t, lang, live, canvas);
  const greets = withHud && !query.has("t") && query.get("help") !== "off" && query.get("help") !== "open";
  if (query.get("help") === "open") help.show();
  bar.append(chip, soundButton, help.button);
  const top = document.createElement("div");
  top.className = "hud-top";
  top.append(bar, help.card);
  hud.append(top);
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
  // a visitor arrives at the mouth of the groove that leads through the reef to the court (arrival.ts)
  const pose: Pose = { x: ARRIVAL.x, y: ARRIVAL.y, z: ARRIVAL.z, yaw: 0, pitch: 0 };
  const num = (k: string, v: number) => (query.has(k) ? Number(query.get(k)) : v);
  pose.x = num("x", pose.x);
  pose.y = num("y", pose.y);
  pose.z = num("z", pose.z);
  pose.yaw = (num("yaw", ARRIVAL.yaw) * Math.PI) / 180;
  pose.pitch = (num("pitch", ARRIVAL.pitch) * Math.PI) / 180;
  // for telling causes apart (never for a picture that is shown as the game): ?water=clear takes the water's
  // absorption and scattering away, ?water=noscatter only its own light, ?water=noloss only the loss of daylight
  const water = query.get("water");
  if (water === "clear") { stage.medium.kd.value.set(0, 0, 0); stage.medium.c.value.set(1e-5, 1e-5, 1e-5); stage.medium.scatter.value.set(0, 0, 0); }
  if (water === "noscatter") stage.medium.scatter.value.set(0, 0, 0);
  if (water === "noloss") stage.medium.kd.value.set(0, 0, 0);
  let frozen: number | null = query.has("t") ? Number(query.get("t")) : null;
  // (a film is drawn a frame at a time by its tool, not by the clock: `film` below)
  let filming = false;
  let heard = 0;
  let last = performance.now();
  const keys = new Set<string>();
  addEventListener("keydown", (e: KeyboardEvent) => {
    // (on a button or a link, Space and Enter press it: they are not the diver's there)
    const pressing = (e.code === "Space" || e.code === "Enter") && e.target instanceof Element && e.target.closest("button, a") !== null;
    if (!pressing) keys.add(e.code);
    // (only from the sea itself: in the card, Enter is the card's own)
    if (e.target === canvas || e.target === document.body) {
      if (does("card", e.code, e.key)) plaques?.toggle();
      if (does("sound", e.code, e.key)) toggleSound();
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (does("help", e.code, e.key) || e.key === "?" || e.key === "؟") help.toggle();
    else if (e.code === "Escape" && help.open) help.close();
  });
  addEventListener("keyup", (e: KeyboardEvent) => keys.delete(e.code));
  // (a key held when the window loses the keyboard is never seen to rise)
  addEventListener("blur", () => keys.clear());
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
  // The diver is a body in the water (ui/diver.ts): it gathers speed and glides, and the seabed, the rock of the
  // reef, the masonry of the court and the spans of the passage are solid to it.
  const diver = new Diver();
  const masonry = [...(court?.solids() ?? []), ...(hoard?.solids() ?? [])];
  const close: Solid[] = [];
  const waters: Waters = {
    floor: (x, z) => Math.max(stage.floorAt(x, z), court?.floorAt(x, z) ?? -1e9, reef.floorAt(x, z)),
    solids: () => close,
  };
  const move = (kick: Kick, dt: number) => {
    if (kick.f === 0 && kick.s === 0 && kick.u === 0 && diver.speed === 0) return;
    // what stands within reach of this step (a diver under tow covers well under a metre in one)
    close.length = 0;
    const reach = 2.5;
    for (const m of masonry) if (Math.abs(m.x - pose.x) < reach + m.rx + m.rz && Math.abs(m.y - pose.y) < reach + m.ry && Math.abs(m.z - pose.z) < reach + m.rx + m.rz) close.push(m);
    reef.solids(pose.x, pose.y, pose.z, reach, close);
    diver.step(pose, kick, dt, waters);
  };
  // (which key does what is one table, ui/keys.ts: the card of controls is written from the same one)
  const step = (dt: number) => move(kickOf(keys), dt);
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
  reef.fill(pose.x, pose.z);
  stage.fillFloor();
  stage.settle();
  window.__DV__ = {
    ready: false,
    stage,
    setPose: (p) => {
      Object.assign(pose, p);
      diver.rest();
      // `above`: metres over the sea surface as it stands at this moment, instead of a height on the map
      const above = (p as { above?: number }).above;
      if (above !== undefined) { stage.time = frozen ?? stage.time; pose.y = stage.surfaceAt(pose.x, pose.z).y + above; }
      stage.setPose(pose);
      place();
      reef.fill(pose.x, pose.z);
      stage.fillFloor();
      stage.settle();
      return (shelve(pose.x, pose.z) ?? Promise.resolve()).then(() => place());
    },
    freeze: (t) => {
      frozen = t;
      last = performance.now();
    },
    frame: () => frame(performance.now()),
    film: (p, dt = 0, at, quiet = false) => {
      if (p === null) { filming = false; last = performance.now(); return; }
      filming = true;
      frozen = null;
      stage.time = at ?? stage.time + dt;
      const { above, ...where } = p;
      Object.assign(pose, where);
      if (above !== undefined) pose.y = stage.surfaceAt(pose.x, pose.z).y + above;
      stage.setPose(pose);
      place();
      // (a visitor's page builds the reef and the floor newly in reach a little each frame; a film frame waits for all of it)
      reef.fill(pose.x, pose.z);
      stage.fillFloor();
      const cp = Math.cos(pose.pitch);
      court?.update(stage.time, pose);
      plaques?.update(pose);
      life?.update(dt, stage.time, { x: pose.x, y: pose.y, z: pose.z, fx: Math.sin(pose.yaw) * cp, fy: Math.sin(pose.pitch), fz: -Math.cos(pose.yaw) * cp });
      // (quiet: the sea and its animals go on by the step and nothing is drawn, for the seconds before a shot begins)
      if (!quiet) stage.render(dt);
    },
    swim: (kick, seconds) => {
      // `entered`: in how many of the steps the mask itself was inside rock, masonry or a coral's body (it should be none)
      let entered = 0;
      for (let t = 0; t < seconds - 1e-9; t += 1 / 60) {
        move({ f: 0, s: 0, u: 0, fast: false, ...kick }, 1 / 60);
        if (close.some((s) => touches(s, pose.x, pose.y, pose.z, 0))) entered++;
      }
      stage.setPose(pose);
      place();
      return { x: pose.x, y: pose.y, z: pose.z, speed: diver.speed, floor: waters.floor(pose.x, pose.z), entered };
    },
    // Sets the camera down beside the nth nearest animal of a kind: so many metres off, on its flank where there
    // is open water, looking at it. (Animals move, and where they are depends on what was visited before: a
    // picture of one is taken by going to the animal, not to where it once was.)
    beside: async (kind, distance, nth = 0) => {
      const rad = Math.PI / 180;
      if (kind.startsWith("coral:")) {
        // A colony of the reef: the nth nearest of its kind that is big enough to be worth a picture. It does not
        // move, so the same colony is found again after its shape has been changed. The camera stands off it by
        // so many times its own size (`distance`), a little above its crown, wherever there is open water.
        for (const c of reef.colonies(kind, pose.x, pose.y, pose.z, 0.45).slice(nth, nth + 8)) {
          const off = Math.max(0.35, distance * c.size);
          // (a third of the way up it: its size is what the eye judges it by, and a colony is seldom taller than that)
          const aim = c.y + c.size * 0.3;
          const about: Solid[] = [];
          reef.solids(c.x, aim, c.z, off + 1.5, about);
          // (the colony's own body is in the way of nothing: it is what is looked at)
          const others = about.filter((s) => Math.hypot(s.x - c.x, s.z - c.z) > c.size * 0.6);
          for (const lift of [22, 38, 8, 55])
            for (let turn = 0; turn < 360; turn += 30) {
              const way = turn * rad;
              const level = off * Math.cos(lift * rad);
              const x = c.x + Math.sin(way) * level;
              const y = aim + off * Math.sin(lift * rad);
              const z = c.z - Math.cos(way) * level;
              if (y > -0.4 || y < waters.floor(x, z) + 0.25) continue;
              if (others.some((s) => touches(s, x, y, z, 0.25) || touches(s, (x + c.x) / 2, (y + aim) / 2, (z + c.z) / 2, 0.05))) continue;
              const yaw = Math.atan2(c.x - x, z - c.z);
              const pitch = Math.atan2(aim - y, level);
              await window.__DV__!.setPose({ x, y, z, yaw, pitch });
              return { animal: [+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2), +c.size.toFixed(2)], pose: [+x.toFixed(2), +y.toFixed(2), +z.toFixed(2), +(yaw / rad).toFixed(1), +(pitch / rad).toFixed(1)] };
            }
        }
        return null;
      }
      const told = (life?.info() ?? {}) as { species?: Record<string, { at?: number[][] }>; wanderers?: Record<string, unknown> };
      const list = told.species?.[kind]?.at ?? (told.wanderers?.[kind] as { at?: number[][] } | undefined)?.at ?? [];
      // (the one asked for, or failing open water beside it the next few of its kind)
      for (const a of list.slice(nth, nth + 6)) {
        const [ax, ay, az] = a as [number, number, number];
        const bearing = a[3] ?? 0;
        const reach = distance + 1.5;
        const about: Solid[] = [];
        for (const m of masonry) if (Math.abs(m.x - ax) < reach + m.rx + m.rz && Math.abs(m.y - ay) < reach + m.ry && Math.abs(m.z - az) < reach + m.rx + m.rz) about.push(m);
        reef.solids(ax, ay, az, reach, about);
        // the flank first (it is what shows an animal's build), then nearer its head or tail, then from higher up
        for (const lift of [6, 20, 38])
          for (const turn of [90, -90, 62, -62, 118, -118, 34, -34, 146, -146]) {
            const way = (bearing + turn) * rad;
            const level = distance * Math.cos(lift * rad);
            const x = ax + Math.sin(way) * level;
            const y = ay + distance * Math.sin(lift * rad);
            const z = az - Math.cos(way) * level;
            if (y > -0.4 || y < waters.floor(x, z) + 0.3) continue;
            // open water where the camera stands and on the way to the animal
            if (about.some((s) => touches(s, x, y, z, 0.3) || touches(s, (x + ax) / 2, (y + ay) / 2, (z + az) / 2, 0.05))) continue;
            const yaw = Math.atan2(ax - x, z - az);
            const pitch = Math.atan2(ay - y, level);
            await window.__DV__!.setPose({ x, y, z, yaw, pitch });
            return { animal: [ax, ay, az, bearing], pose: [+x.toFixed(2), +y.toFixed(2), +z.toFixed(2), +(yaw / rad).toFixed(1), +(pitch / rad).toFixed(1)] };
          }
      }
      return null;
    },
    info: () => ({ ...stage.info(), lang, help: help.open, plaque: plaques && plaques.shown >= 0 ? court!.plaques()[plaques.shown]!.id : null, media: media.describe(), reef: reef.info(), court: court?.info() ?? null, hoard: hoard?.info() ?? null, life: life?.info() ?? { off: true }, pose, world: world.digest.slice(0, 16), records: world.counts.records, near: things.near.length, props: props.near.length, gardens: gardens.length, landmarkTriangles: landmarks.triangles }),
  };
  stage.renderer.setAnimationLoop((now: number) => {
    if (filming) return;
    frame(now);
    if (!window.__DV__!.ready) {
      window.__DV__!.ready = true;
      boot.classList.add("leaving");
      setTimeout(() => (boot.hidden = true), 950);
      if (greets) help.greet();
    }
  });
}

// `?room=…` opens the test room instead of the sea: one asset alone, in the lights it is judged in (src/room.ts)
const begin = (): Promise<void> => {
  if (!query.has("room")) return start();
  document.getElementById("hud")!.hidden = true;
  return startRoom({ canvas, data: DATA, query, shown: () => { boot.classList.add("leaving"); setTimeout(() => (boot.hidden = true), 950); } });
};
begin().catch((e: unknown) => {
  const message = e instanceof Error ? `${e.message}\n${e.stack ?? ""}` : String(e);
  window.__DV__ = { ready: false, error: message, setPose: () => {}, freeze: () => {}, frame: () => {}, info: () => ({ error: message }) };
  bootText.textContent = message;
  console.error(e);
});
