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
import { Graphics, deviceOf, store as kept } from "./ui/graphics";
import { Help } from "./ui/help";
import { does, kickOf } from "./ui/keys";
import { Plaques, type Strings } from "./ui/plaques";
import { Sound } from "./ui/sound";
import { mergeKicks, TouchInput } from "./ui/touch";
import { TouchControls } from "./ui/touch-controls";
import { GROUND_PHOTOGRAPHS } from "./view/floor";
import { Media } from "./view/media";
import { Governor, Screen } from "./view/govern";
import { Pace } from "./view/pace";
import { RECOMMENDED, TIERS, learn, plan as planOf, recommend, tierOf, type Settings } from "./view/quality";
import { Life } from "./view/life/life";
import { Seabed } from "./view/life/seabed";
import { Reef } from "./view/reef/reef";
import { Stage, type Pose } from "./view/stage";
import { furnish } from "./view/gardens";
import { Court } from "./view/court/court";
import { type Place, Radar } from "./ui/radar";
import { Hoard } from "./view/court/hoard";
import { Observatory } from "./view/observatory/observatory";
import { LAMP_MODES } from "./view/lamp";
import { KEY as OBSERVATORY } from "./view/observatory/plan";
import { Noria } from "./view/noria/noria";
import { KEY as WHEEL_OF_WATERS } from "./view/noria/plan";
import { MeasuringWell } from "./view/measure/measure";
import { KEY as WELL_OF_MEASURE } from "./view/measure/plan";
import { DarkChamber } from "./view/chamber/chamber";
import { KEY as DARK_CHAMBER } from "./view/chamber/plan";
import { WindMill } from "./view/mill/mill";
import { KEY as MILL_OF_WINDS } from "./view/mill/plan";
import { LightTower } from "./view/beacon/beacon";
import { KEY as LIGHT_TOWER } from "./view/beacon/plan";
import { seaDusk } from "./view/dusk";
import { Boats } from "./view/boats/boats";
import { Landmarks } from "./view/landmarks";
import { Things } from "./view/things";
import { startRoom } from "./room";
import { BootProgress, Stopped } from "./ui/boot";
import { diveHere, takeLease } from "./ui/lease";
import { ARCH, ARRIVAL } from "./arrival";

interface Hook {
  ready: boolean;
  error?: string;
  /** frames drawn since the page began (for the tools: a picture is being drawn) */
  presented?: number;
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
  /** put the diver elsewhere without making the sea ready there first; and whether any of the reef or seabed is still being made */
  jump?(p: Partial<Pose>): void;
  making?(): boolean;
  /** which level is drawn and why, the levers as they stand, and what the governor has done (view/quality.ts, view/govern.ts) */
  graphics?(): unknown;
  /** what is in the sea to be drawn, counted by what it is (Stage.census) */
  census?(): unknown;
  /** what stands in the reef within so many metres of the diver, as counts and a sum (Reef.planted) */
  planted?(r: number): unknown;
  /** the page's account of its frames since it was last asked to begin again (view/pace.ts); `reset` begins again */
  pace?(reset?: boolean): unknown;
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
// what is read under the diver's helmet while the visit is made ready (the helmet itself is drawn in index.html)
bootText.textContent = t.loading;
// and, beneath it, which step the start is on and how far along it is, with what a visitor should know while they
// wait: that it takes time and the browser may seem to stop, to stay on the tab, and to close it when done (ui/boot.ts)
const el = (id: string): HTMLElement => document.getElementById(id)!;
for (const [id, key] of [["boot-note", "load_note"], ["boot-tabs", "load_tabs"], ["boot-close", "load_close"]] as const) el(id).textContent = t[key] ?? "";
let mediaFiles: { asked: number; done: number; failed: number } | undefined;
const progress = new BootProgress({ text: bootText, bar: el("boot-bar"), meter: el("boot-meter"), step: el("boot-step") }, t as unknown as Record<string, string | undefined>, () => mediaFiles ?? { asked: 0, done: 0 });
// ---- Where the dive stands in this page (the fifth outside review, D5-01 to D5-08). One record, written from the
// first moment: the dive can be stopped for good (the graphics lost, or the dive taken by another tab) at any point
// of the start or after it, and whatever is still to come of the start then stops at its next step or pause (ui/boot.ts,
// `Stopped`) instead of going on to draw over the notice.
type Over = "lost" | "moved" | "busy";
const dive = {
  over: undefined as Over | undefined,
  /** where the diver is, once known, and the ocean's digest that it is kept under */
  pose: undefined as { x: number; y: number; z: number; yaw: number; pitch: number } | undefined,
  world: undefined as string | undefined,
  /** what the page lets go of when the dive stops: its frames, its sound, and where it moved, its graphics */
  release: [] as ((why: Over) => void)[],
  /** the timer that hides the loading screen after the first picture: cancelled if the dive stops meanwhile */
  fade: undefined as ReturnType<typeof setTimeout> | undefined,
};
/** Keep where the diver is in this tab: true if it was kept. */
const keepPlace = (): boolean => (dive.pose ? kept.leave(dive.pose, dive.world) : false);
/** The dive stops in this page, once: the start is stopped, what the page holds is let go of, and the visitor is
 * told why, with one button. It never reloads by itself: Chrome refuses 3D to a page whose graphics fail twice in two
 * minutes. */
function stopDive(why: Over, message: string, button: { label: string; run: () => void }): void {
  if (dive.over) return;
  dive.over = why;
  if (dive.fade) clearTimeout(dive.fade);
  progress.stop(why);
  for (const f of dive.release.splice(0)) {
    try {
      f(why);
    } catch (e) {
      console.error(e);
    }
  }
  if (window.__DV__) window.__DV__.error = `dive stopped: ${why}`;
  boot.hidden = false;
  boot.classList.remove("leaving");
  boot.classList.add("failed");
  bootText.textContent = message;
  boot.querySelector(".boot-again")?.remove();
  const again = document.createElement("button");
  again.type = "button";
  again.className = "hud-button boot-again";
  again.textContent = button.label;
  let pressed = false;
  again.addEventListener("click", () => {
    if (pressed) return;
    pressed = true;
    again.disabled = true;
    button.run();
  });
  boot.append(again);
  again.focus();
}
/** The graphics device or context was lost (from before the renderer started: view/stage.ts, `onLost`). Where the
 * diver was is kept first, so that the notice says whether it was. */
function deviceLost(): void {
  if (dive.over) return;
  const keptIt = keepPlace();
  stopDive("lost", (keptIt ? t.device_lost : t.device_lost_unkept) ?? "", { label: t.device_lost_restart ?? "", run: () => location.reload() });
}
/** Another tab took the dive (ui/lease.ts). */
function moved(): void {
  keepPlace();
  stopDive("moved", t.dive_moved ?? "", { label: t.dive_here ?? "", run: diveHere });
}
const canvas = document.getElementById("sea") as HTMLCanvasElement;
/** Where the compiled ocean is served from: beside the page while developing, a snapshot folder in a release. */
/** where the hoard lies, from the middle of the court (metres east, metres south): on the open sand before the portico */
const HOARD: readonly [number, number] = [2.5, 10.5];
const DATA = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_DIVE_DATA ?? "./data/generated/";

async function start(): Promise<void> {
  // one dive at a time in this browser (ui/lease.ts; ?lease=off for a tool that must open two)
  const lease = query.get("lease") === "off" ? "none" : await takeLease(moved);
  if (lease === "busy") {
    stopDive("busy", t.dive_elsewhere ?? "", { label: t.dive_here ?? "", run: diveHere });
    throw new Stopped("busy");
  }
  // (the screen is listened to while the page starts and nothing is drawn: view/govern.ts, `Screen`)
  const screen = new Screen();
  const stopListening = screen.listen();
  el("boot-meter").hidden = false;
  el("boot-advice").hidden = false;
  await progress.step("load_map");
  const world = (await (await fetch(`${DATA}world.json`)).json()) as WorldManifest;
  dive.world = world.digest.slice(0, 16);
  const terrain = new Terrain(world.seed, world.clusters);
  // Which graphics level is drawn (view/quality.ts). A level named in the address (?q=, as every tool names one)
  // stands exactly as its table says: nothing is governed, nothing is read from or kept on the device. Otherwise it
  // is the visitor's own choice, kept on this device, and "Auto" unless they chose a level.
  const address = tierOf(query.get("q"));
  await progress.step("load_device");
  const device = await deviceOf();
  // (a browser without WebGPU is drawn through the older interface, WebGL 2, at the lightest level: view/quality.ts,
  // `recommend`. ?backend=webgl2 draws through it on a browser that has WebGPU, to see what such a browser is given.)
  let settings: Settings = address ? { ...RECOMMENDED } : kept.settings();
  let remembered = address ? {} : kept.remembered();
  let drawn = planOf(settings, device, remembered, address);
  const quality = drawn.quality;
  if (!address) {
    // After starts that never reached a steady picture the page has begun at its lightest level. Where the level
    // was left to the page, the level that never started is not tried again.
    const failed = remembered.unfinishedAt;
    if (drawn.why === "recovery" && settings.level === "auto" && failed && (!remembered.ceiling || TIERS.indexOf(failed) > TIERS.indexOf(remembered.ceiling))) remembered.ceiling = failed;
    // (this start is counted as unfinished until the picture is steady: see the first frames, below)
    kept.remember({ ...remembered, unfinished: drawn.why === "recovery" ? 1 : (remembered.unfinished ?? 0) + 1, unfinishedAt: drawn.tier });
  }
  // the photographs and scans, when this host has them (?media=off draws the fallback on purpose)
  await progress.step("load_seabed");
  const media = await Media.open(quality.media, quality.anisotropy, query.get("media") === "off" ? "about:blank/" : undefined);
  mediaFiles = media.files;
  await media.loadPairs(GROUND_PHOTOGRAPHS);
  await progress.step("load_sea");
  const stage = await Stage.create(canvas, terrain, { quality, seed: world.seed, comfort: query.has("comfort"), media, motes: query.get("motes") !== "off", webgl: query.get("backend") === "webgl2", onLost: deviceLost });
  dive.release.push((why) => {
    stage.renderer.setAnimationLoop(null);
    // (where the dive went to another tab, its graphics are let go of here: the other tab needs them)
    if (why === "moved") stage.renderer.dispose();
  });
  await progress.step("load_records");
  const index = (await (await fetch(`${DATA}index.json`)).json()) as WorldIndex;
  const sight = Math.min(190, stage.quality.reach * 0.45);
  const recordNo = new Map(index.ids.map((id, i) => [id, i]));
  // The reef is the vertical slice: nothing of the first blockout stands in it. Its landmark, its records and its
  // ground are made by the reef's own layers (view/reef/); the other slopes keep their first forms until the
  // slice's standard is carried to them.
  const reefNo = ECOS.indexOf("reef");
  const surfaceNo = ECOS.indexOf("surface");
  const inSlice = (i: number) => { const eco = Math.floor(index.meta[i]! / 8); return eco === reefNo || eco === surfaceNo; };
  // (a landmark of the reef stands for its record wherever that record's own slope is: the record is not drawn again as a thing)
  const landmarks = new Landmarks(world.signatures.filter((s) => s.e !== "reef"), (id) => recordNo.get(id) ?? -1, stage.medium);
  const things = new Things(index, stage.medium, sight, new Set([...landmarks.list.map((l) => l.record).filter((i) => i >= 0), ...index.ids.map((_, i) => i).filter(inSlice), ...world.signatures.filter((sig) => sig.e === "reef" && sig.id).map((sig) => recordNo.get(sig.id!) ?? -1)]));
  const { index: furniture, gardens } = furnish(world.clusters.filter((c) => c.e !== "reef" && c.e !== "surface"), terrain, world.seed);
  const props = new Things(furniture, stage.medium, sight);
  // the reef's own layers: rock, and what lives on it; a court is kept clear where the reef's landmark will stand
  const courtAt = query.get("court") !== "off" ? world.signatures.find((s) => s.key === "rosette-reef") : undefined;
  await progress.step("load_reef");
  const reef = await Reef.create(terrain, world.seed, media, stage.medium, {
    bommies: courtAt ? Court.bommies({ x: courtAt.p[0], z: courtAt.p[2] }) : undefined, against: courtAt ? Court.against(terrain, { x: courtAt.p[0], z: courtAt.p[2] }, world.seed) : undefined, arch: query.get("arch") !== "off" ? { x: ARCH.x, z: ARCH.z } : undefined,
    // (the crust's squares are made off this thread: two workers, or one where the machine has few cores; ?workers=0 makes them here, as before)
    workers: query.has("workers") ? Number(query.get("workers")) : Math.max(1, Math.min(3, (navigator.hardwareConcurrency ?? 4) - 2)),
    rockReach: quality.rockReach,
    lifeReach: quality.lifeReach,
    shapes: { rock: quality.shapes[0], coral: quality.shapes[1] },
    detail: quality.detail,
    // (?crust=off leaves the rocky ground as the painted slope it was, for telling what the crust adds)
    crust: query.get("crust") === "off" ? false : { fine: quality.crust[0], coarse: quality.crust[1], keep: 150 },
    clearings: world.signatures.filter((s) => s.e === "reef").map((s) => ({ x: s.p[0], z: s.p[2], r: 12.5 })),
    corals: query.get("corals") !== "off",
  });
  // where the reef's rock stands as a body of its own, the painted ground is sunk out of sight beneath it
  if (reef.crust) stage.floor.setUnder(reef.crust.bounds, reef.crust.boundsData);
  // (and its squares, like the crust's, are made off this thread while the diver swims)
  if (!query.has("workers") || Number(query.get("workers")) > 0) stage.floor.work();
  // the reef's landmark: the Court of Patterns, where the clearing was kept
  if (courtAt) await progress.step("load_court");
  const court = courtAt ? await Court.create(terrain, media.flagship ? media : undefined, stage.medium, { x: courtAt.p[0], z: courtAt.p[2] }, world.seed, quality.court, () => progress.pause()) : undefined;
  if (court) {
    stage.scene.add(court.group);
    reef.settle(court.footings(world.seed));
  }
  // what lies on the sand before it: the hoard, two chests of gold and jewels and, beside them, books bound in gold
  // (?hoard=off leaves the sand bare)
  const hoard = courtAt && query.get("hoard") !== "off" ? new Hoard(terrain, stage.medium, { x: courtAt.p[0] + HOARD[0], z: courtAt.p[2] + HOARD[1] }, world.seed) : undefined;
  if (hoard) stage.scene.add(hoard.group);
  // the second historic place: the Observatory of the Meridian, on a shelf of the reef's wall, deeper than the court
  // and on the other side of the arrival from it (view/observatory/; ?observatory=off leaves the shelf bare)
  const observatoryAt = query.get("observatory") !== "off" ? world.signatures.find((s) => s.key === OBSERVATORY) : undefined;
  const observatory = observatoryAt ? new Observatory(terrain, stage.medium, { x: observatoryAt.p[0], z: observatoryAt.p[2] }, world.seed) : undefined;
  if (observatory) {
    stage.scene.add(observatory.group);
    reef.settle(observatory.footings(world.seed));
  }
  // the third historic place: the Wheel of Waters, a great water wheel and its aqueduct on a deeper shelf to the
  // west, with al-Jazari's pump in its basin (view/noria/; ?wheel=off leaves the shelf bare)
  const noriaAt = query.get("wheel") !== "off" ? world.signatures.find((s) => s.key === WHEEL_OF_WATERS) : undefined;
  const noria = noriaAt ? new Noria(terrain, stage.medium, { x: noriaAt.p[0], z: noriaAt.p[2] }, world.seed) : undefined;
  if (noria) {
    stage.scene.add(noria.group);
    reef.settle(noria.footings(world.seed));
  }
  // the fourth historic place: the Well of Measure, a measuring shaft a diver can go down inside, to the east and a
  // little deeper again, with al-Khazini's balance on its top (view/measure/; ?well=off leaves the floor bare)
  const wellAt = query.get("well") !== "off" ? world.signatures.find((s) => s.key === WELL_OF_MEASURE) : undefined;
  const well = wellAt ? new MeasuringWell(terrain, stage.medium, { x: wellAt.p[0], z: wellAt.p[2] }, world.seed) : undefined;
  if (well) {
    stage.scene.add(well.group);
    reef.settle(well.footings(world.seed));
  }
  // the fifth historic place: the Dark Chamber, Ibn al-Haytham's room with one hole and the lamps outside it, on a
  // terrace to the west and a little deeper again (view/chamber/; ?chamber=off leaves the slope bare)
  const chamberAt = query.get("chamber") !== "off" ? world.signatures.find((s) => s.key === DARK_CHAMBER) : undefined;
  const chamber = chamberAt ? new DarkChamber(terrain, stage.medium, { x: chamberAt.p[0], z: chamberAt.p[2] }, world.seed) : undefined;
  if (chamber) {
    stage.scene.add(chamber.group);
    reef.settle(chamber.footings(world.seed));
  }
  // (these places are deep and in the shade of the wall: the day is dim there, and the diver's lamp comes on)
  // the sixth historic place: the Mill of the Winds, three wheels of upright vanes that the sea's current turns, on
  // a terrace due south and a little deeper again (view/mill/; ?mill=off leaves the slope bare)
  const millAt = query.get("mill") !== "off" ? world.signatures.find((s) => s.key === MILL_OF_WINDS) : undefined;
  const mill = millAt ? new WindMill(terrain, stage.medium, { x: millAt.p[0], z: millAt.p[2] }, world.seed) : undefined;
  if (mill) {
    stage.scene.add(mill.group);
    reef.settle(mill.footings(world.seed));
  }
  // ---- the seventh place: the Light Tower, DIVE's own after the lighthouse of Alexandria as al-Idrisi described
  // it, on a terrace to the west-south-west, the deepest place of all, in the pitch dark (view/beacon/;
  // ?tower=off leaves the slope bare)
  const towerAt = query.get("tower") !== "off" ? world.signatures.find((s) => s.key === LIGHT_TOWER) : undefined;
  const tower = towerAt ? new LightTower(terrain, stage.medium, { x: towerAt.p[0], z: towerAt.p[2] }, world.seed, stage.eye) : undefined;
  if (tower) {
    stage.scene.add(tower.group);
    reef.settle(tower.footings(world.seed));
  }
  // ---- the sailing boats on the surface, with nobody in them: the museum's own, with its mark on their sails and
  // its addresses on their sides (view/boats/; ?boats=off leaves the surface bare)
  const boats = query.get("boats") !== "off" ? new Boats(stage.medium, world.seed, { x: ARRIVAL.x, z: ARRIVAL.z }, { boat_volunteer: t.boat_volunteer ?? "", boat_history: t.boat_history ?? "", boat_shop: t.boat_shop ?? "" }, getComputedStyle(document.body).fontFamily || "sans-serif", lang === "ar" || lang === "ur") : undefined;
  if (boats) stage.scene.add(boats.group);
  // the dusk: the sea's own by depth (dusk.ts), or a place's where that is deeper (?dusk=off leaves the sea's out)
  const deepDusk = query.get("dusk") !== "off";
  stage.dusk = (x, z, y) => Math.max(deepDusk ? seaDusk(-y) : 0, observatory?.dusk(x, z) ?? 0, noria?.dusk(x, z) ?? 0, well?.dusk(x, z) ?? 0, chamber?.dusk(x, z) ?? 0, mill?.dusk(x, z) ?? 0, tower?.dusk(x, z, y) ?? 0);
  // ---- the words: the museum's records where the diver meets them, and the few controls there are so far
  // (?hud=off leaves the sea alone, for photographs of it)
  const hud = document.getElementById("hud")!;
  const live = document.getElementById("live")!;
  const withHud = query.get("hud") !== "off";
  hud.hidden = !withHud;
  const store = new Store(DATA, world, index);
  await store.setLang(lang);
  // (a card opens only for a record this ocean holds: a place whose record was not compiled has no card)
  const cards = [...(court?.plaques() ?? []), ...(observatory?.plaques() ?? []), ...(noria?.plaques() ?? []), ...(well?.plaques() ?? []), ...(chamber?.plaques() ?? []), ...(mill?.plaques() ?? []), ...(tower?.plaques() ?? [])].filter((p) => store.no(p.id) >= 0);
  const plaques = cards.length && withHud ? new Plaques(store, hud, live, t, cards, canvas) : undefined;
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
  // the helmet lamp: left to itself it comes on in dim water and goes out in bright (view/lamp.ts); the button
  // takes it in hand, round from automatic to on to off and back
  const lampButton = document.createElement("button");
  lampButton.type = "button";
  lampButton.className = "hud-button hud-lamp";
  let lampShown = false;
  const showLamp = (): void => {
    const mode = stage.lampMode;
    // (left to itself, the button also says what the lamp is doing now)
    lampShown = stage.lampState().lit;
    lampButton.textContent = (mode === "auto" ? `${t.lamp_auto} · ${lampShown ? t.lamp_lit : t.lamp_out}` : mode === "on" ? t.lamp_on : t.lamp_off) ?? "";
    lampButton.classList.toggle("lit", lampShown);
    lampButton.setAttribute("aria-pressed", mode === "auto" ? "mixed" : String(mode === "on"));
    lampButton.dataset.mode = mode;
  };
  const toggleLamp = (): void => {
    stage.lampMode = LAMP_MODES[(LAMP_MODES.indexOf(stage.lampMode) + 1) % LAMP_MODES.length]!;
    showLamp();
  };
  // (?lamp=on or ?lamp=off sets it from the address, for a picture)
  const asked = query.get("lamp");
  if (asked === "on" || asked === "off") stage.lampMode = asked;
  showLamp();
  lampButton.addEventListener("click", (e) => {
    toggleLamp();
    if (e.detail > 0) canvas.focus({ preventScroll: true });
  });
  // the card of controls and the "?" that brings it back (ui/help.ts). It opens by itself as the sea first shows
  // and closes after a few seconds: not in a photograph (time frozen with ?t=) and not with ?help=off; ?help=open
  // keeps it open, for a picture of it
  const help = new Help(t, lang, live, canvas);
  const greets = withHud && !query.has("t") && query.get("help") !== "off" && query.get("help") !== "open";
  if (query.get("help") === "open") help.show();
  // The card of graphics settings (ui/graphics.ts): not where the address names the level, for then the level is
  // not the visitor's to change and nothing is kept.
  const rebuild = (s: Settings): void => {
    kept.keep(s);
    keepPlace();
    location.reload();
  };
  const graphics = withHud && !address ? new Graphics(t, live, canvas, settings, drawn, { live: (s) => relever(s), rebuild }) : undefined;
  bar.append(chip, soundButton, lampButton, ...(graphics ? [graphics.button] : []), help.button);
  const top = document.createElement("div");
  top.className = "hud-top";
  top.append(bar, ...(graphics ? [graphics.notice] : []), help.card, ...(graphics ? [graphics.card] : []));
  hud.append(top);
  // the radar, bottom left: the diver in the middle, north on the rim, and the places of the ocean, so that a diver
  // always knows which way the court lies. Shown at every level and by default; the graphics card can hide it for this
  // visit only (?radar=off leaves it out, for photographs)
  const places: Place[] = [
    ...(courtAt ? [{ key: "court", name: t.radar_court ?? "", x: courtAt.p[0], z: courtAt.p[2], icon: "court" } as const] : []),
    ...(observatoryAt ? [{ key: "observatory", name: t.radar_observatory ?? "", x: observatoryAt.p[0], z: observatoryAt.p[2], icon: "observatory" } as const] : []),
    ...(noriaAt ? [{ key: "wheel", name: t.radar_wheel ?? "", x: noriaAt.p[0], z: noriaAt.p[2], icon: "wheel" } as const] : []),
    ...(wellAt ? [{ key: "well", name: t.radar_well ?? "", x: wellAt.p[0], z: wellAt.p[2], icon: "well" } as const] : []),
    ...(chamberAt ? [{ key: "chamber", name: t.radar_chamber ?? "", x: chamberAt.p[0], z: chamberAt.p[2], icon: "chamber" } as const] : []),
    ...(millAt ? [{ key: "mill", name: t.radar_mill ?? "", x: millAt.p[0], z: millAt.p[2], icon: "mill" } as const] : []),
    ...(towerAt ? [{ key: "tower", name: t.radar_tower ?? "", x: towerAt.p[0], z: towerAt.p[2], icon: "tower" } as const] : []),
  ];
  const radar = withHud && places.length && query.get("radar") !== "off" ? new Radar(t, places) : undefined;
  if (radar) {
    hud.append(radar.element);
    graphics?.addShown("radar", t.gfx_radar!, true, (on) => (radar.visible = on));
  }
  // the touch controls, on a phone at once and on another touch screen after its first touch. The radar keeps the
  // corner above the stick rather than being hidden by it.
  const touch = new TouchInput();
  let touchControls: TouchControls | undefined;
  const showTouchControls = (): void => {
    if (!withHud || touchControls) return;
    touchControls = new TouchControls(hud, touch, t);
    hud.classList.add("with-touch");
  };
  if (matchMedia("(pointer: coarse)").matches) showTouchControls();
  else {
    const firstTouch = (e: PointerEvent): void => {
      if (e.pointerType !== "touch") return;
      showTouchControls();
      removeEventListener("pointerdown", firstTouch, true);
    };
    addEventListener("pointerdown", firstTouch, { capture: true, passive: true });
  }
  // the animals: they are told where the rock is, and which rocks are homes (?life=off leaves the sea empty of them)
  await progress.step("load_life");
  const life = query.get("life") === "off" ? undefined : await Life.create({
    terrain,
    seed: world.seed,
    medium: stage.medium,
    quality: stage.quality,
    obstacles: (x, z, r) => reef.near(x, z, r).map((p) => ({ x: p.item.x, y: p.item.y, z: p.item.z, r: p.item.size * 0.5 })),
    homes: (x, z, r) => reef.near(x, z, r).filter((p) => p.cover >= 0.85 && p.wide >= 3).map((p) => ({ x: p.item.x, y: p.top, z: p.item.z, r: p.wide * 0.5, kind: p.kind })),
    // a shoal rests by day in the shelter of each of the old places: inside the observatory's drum beside the arc,
    // and under the middle arch of the aqueduct
    shelters: [...(observatory ? [observatory.shelter()] : []), ...(noria ? [noria.shelter()] : []), ...(well ? [well.shelter()] : []), ...(chamber ? [chamber.shelter()] : []), ...(mill ? [mill.shelter()] : [])],
   }, () => progress.pause());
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
  // the page's own account of its frames: the gap before each, and what of the page's work filled it (view/pace.ts)
  const pace = new Pace();
  reef.pace = pace;
  const place = (): void => {
    const t0 = performance.now();
    things.update(pose.x, pose.y, pose.z);
    props.update(pose.x, pose.y, pose.z);
    landmarks.update(pose.x, pose.y, pose.z, sight);
    pace.add("records", performance.now() - t0);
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
  // (the page was reloaded in this tab: to build the sea again at another level, after a lost graphics device, or
  // after Chrome discarded the tab. The diver is where they were last kept, whatever place the address names.)
  const resumed = address ? undefined : kept.resume(dive.world);
  if (resumed) Object.assign(pose, resumed);
  dive.pose = pose;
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
      if (does("lamp", e.code, e.key)) toggleLamp();
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (does("help", e.code, e.key) || e.key === "?" || e.key === "؟") help.toggle();
    else if (e.code === "Escape" && help.open) help.close();
  });
  addEventListener("keyup", (e: KeyboardEvent) => keys.delete(e.code));
  // (input held when the window loses the keyboard, or a touch is never seen to end, is never seen to rise)
  let drag: { id: number; x: number; y: number } | null = null;
  addEventListener("blur", () => {
    keys.clear();
    touch.reset();
    drag = null;
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (drag || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  const endDrag = (e: PointerEvent): void => {
    if (drag?.id === e.pointerId) drag = null;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("lostpointercapture", endDrag);
  canvas.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    pose.yaw += (e.clientX - drag.x) * 0.004;
    pose.pitch = Math.max(-1.5, Math.min(1.5, pose.pitch - (e.clientY - drag.y) * 0.004));
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  addEventListener("resize", () => stage.resize());
  // The diver is a body in the water (ui/diver.ts): it gathers speed and glides, and the seabed, the rock of the
  // reef, the masonry of the court and the spans of the passage are solid to it.
  const diver = new Diver();
  const masonry = [...(court?.solids() ?? []), ...(hoard?.solids() ?? []), ...(observatory?.solids() ?? []), ...(noria?.solids() ?? []), ...(well?.solids() ?? []), ...(chamber?.solids() ?? []), ...(mill?.solids() ?? []), ...(tower?.solids() ?? []), ...(boats?.solids() ?? [])];
  const close: Solid[] = [];
  const waters: Waters = {
    floor: (x, z) => Math.max(stage.floorAt(x, z), court?.floorAt(x, z) ?? -1e9, observatory?.floorAt(x, z) ?? -1e9, noria?.floorAt(x, z) ?? -1e9, well?.floorAt(x, z) ?? -1e9, chamber?.floorAt(x, z) ?? -1e9, mill?.floorAt(x, z) ?? -1e9, tower?.floorAt(x, z) ?? -1e9, reef.floorAt(x, z)),
    solids: () => close,
  };
  // the small animals of the bottom (view/life/seabed.ts): on the bare seabed and the old paving, never where a
  // rock, a coral head or masonry stands
  const bare = (x: number, z: number): number => Math.max(stage.floorAt(x, z), court?.floorAt(x, z) ?? -1e9, observatory?.floorAt(x, z) ?? -1e9, noria?.floorAt(x, z) ?? -1e9, well?.floorAt(x, z) ?? -1e9, chamber?.floorAt(x, z) ?? -1e9, mill?.floorAt(x, z) ?? -1e9);
  const walled = (x: number, z: number): boolean => masonry.some((m) => {
    const c = Math.cos(m.yaw ?? 0), sn = Math.sin(m.yaw ?? 0);
    const dx = x - m.x, dz = z - m.z;
    return Math.abs(dx * c - dz * sn) < m.rx + 0.2 && Math.abs(dx * sn + dz * c) < m.rz + 0.2;
  });
  const seabed = life ? new Seabed({
    seed: world.seed,
    tier: stage.quality.tier,
    ground: bare,
    built: (x, z) => bare(x, z) > stage.floorAt(x, z) + 0.01,
    covered: (x, z) => reef.floorAt(x, z) > bare(x, z) + 0.03 || walled(x, z),
    obstacles: (x, z, r) => reef.near(x, z, r).map((p) => ({ x: p.item.x, y: p.item.y, z: p.item.z, r: p.item.size * 0.5 })),
  }) : undefined;
  if (seabed) stage.scene.add(seabed.group);
  const move = (kick: Kick, dt: number) => {
    if (kick.f === 0 && kick.s === 0 && kick.u === 0 && diver.speed === 0) return;
    // what stands within reach of this step (a diver under tow covers well under a metre in one)
    close.length = 0;
    const reach = 2.5;
    for (const m of masonry) if (Math.abs(m.x - pose.x) < reach + m.rx + m.rz && Math.abs(m.y - pose.y) < reach + m.ry && Math.abs(m.z - pose.z) < reach + m.rx + m.rz) close.push(m);
    reef.solids(pose.x, pose.y, pose.z, reach, close);
    diver.step(pose, kick, dt, waters);
  };
  // (which key does what is one table, ui/keys.ts: the card of controls is written from the same one; touch joins it here)
  const step = (dt: number) => move(mergeKicks(kickOf(keys), touch.kick()), dt);
  // ---- the levers that move while the diver swims, and the governor that moves them when the level is left to
  // the page (view/govern.ts). A lever the visitor set by hand stays where they set it.
  let governor = drawn.governed ? new Governor(drawn.target, drawn.free) : undefined;
  const levers = (): { scale: number; detail: number; density: number } => {
    const g = governor?.levers;
    return { scale: drawn.free.scale && g ? g.scale : drawn.scale, detail: drawn.free.detail && g ? g.detail : drawn.detail, density: drawn.free.density && g ? g.density : drawn.density };
  };
  const pull = (): void => {
    const l = levers();
    stage.setScale(l.scale);
    reef.setLevers(l.detail, l.density);
    const g = governor?.levers;
    graphics?.levers(l, { scale: !!g && drawn.free.scale && g.scale < 1, detail: !!g && drawn.free.detail && g.detail < 1, density: !!g && drawn.free.density && g.density < 1 });
  };
  /** The visitor changed a setting that needs nothing built again: taken up at once (the level drawn stays the one the sea was built at). */
  function relever(s: Settings): void {
    settings = s;
    const next = planOf(s, device, remembered);
    drawn = { ...drawn, free: next.free, scale: next.scale, detail: next.detail, density: next.density, target: next.target };
    governor = drawn.governed ? new Governor(drawn.target, drawn.free) : undefined;
    pull();
  }
  pull();
  const sat = performance.now();
  /** What this sitting showed of the device is kept for the next (on the device alone): the level it held at full, or one that was too much. */
  const keepWhatWasLearnt = (): void => {
    if (!governor || address) return;
    remembered = learn(remembered, drawn.tier, { governed: true, seconds: (performance.now() - sat) / 1000, settled: governor.settled, rungs: governor.rungs.length });
    kept.remember(remembered);
  };
  // A hidden tab is left quiet and ready to be let go (docs/gaming/dive/browser-safety.md, section 4). Nothing is
  // drawn while it is hidden, for the browser sends no frames; the sound is suspended, so that Chrome may discard
  // the tab if the machine needs its memory; and where the diver is is kept in the tab's own storage, as it is every
  // few seconds while swimming, so that a discarded tab starts again at the same place. Shown again, or brought back
  // from the browser's back-forward cache, the sound comes back if it was on.
  const away = (): void => {
    keepWhatWasLearnt();
    keepPlace();
    sound.quiet();
  };
  addEventListener("pagehide", away);
  addEventListener("pageshow", (e) => {
    if ((e as PageTransitionEvent).persisted && !document.hidden && !dive.over) sound.wake();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return away();
    if (!dive.over) sound.wake();
  });
  // When the dive stops (deviceLost, moved, above): the sound is silenced, and a level Auto chose is noted as too much
  // for this device after a lost device, so that the next start is a level lighter. A level the visitor chose is theirs.
  dive.release.push((why) => {
    sound.quiet();
    if (why === "lost" && drawn.governed && !address && (!remembered.ceiling || TIERS.indexOf(drawn.tier) > TIERS.indexOf(remembered.ceiling))) {
      remembered = { ...remembered, ceiling: drawn.tier };
      kept.remember(remembered);
    }
  });
  let advised = false;
  /** The governor has reached the end of what it can do at this level: the visitor is told, and may go to another level (a short reload). */
  const advise = (kind: "lower" | "raise"): void => {
    if (!governor) return;
    remembered = learn(remembered, drawn.tier, { governed: true, seconds: 1e6, settled: kind === "lower" ? governor.rungs.length - 1 : 0, rungs: governor.rungs.length });
    kept.remember(remembered);
    const next = recommend(device, remembered).tier;
    if (next === drawn.tier || !graphics) return;
    graphics.say(t[kind === "lower" ? "gfx_advise_lower" : "gfx_advise_raise"]!, { label: t[kind === "lower" ? "gfx_go_lower" : "gfx_go_higher"]!.replace("{level}", graphics.name(next)), run: () => rebuild(settings) });
  };
  if (drawn.why === "recovery") graphics?.say(t.gfx_why_recovery!, { label: t.gfx_use_mine!, run: () => { delete remembered.unfinished; delete remembered.unfinishedAt; kept.remember(remembered); rebuild(settings); } });
  let steady = 0;
  const frame = (now: number) => {
    pace.frame(now);
    if (governor && frozen === null && !filming) {
      const moved = governor.frame(pace.gapMs, now / 1000, screen.refresh);
      if (moved) {
        pull();
        pace.note(`the governor: ${moved.why}, rung ${moved.from} to ${moved.to} (a second's frames averaged ${moved.mean} ms against ${moved.target})`);
      }
      if (governor.advice && !advised) {
        advised = true;
        advise(governor.advice);
      }
    }
    // (a hundred and twenty frames drawn: this start reached a steady picture, and is no longer counted as unfinished)
    if (!address && ++steady === 120) {
      delete remembered.unfinished;
      delete remembered.unfinishedAt;
      kept.remember(remembered);
    }
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (frozen === null) stage.time += dt;
    else stage.time = frozen;
    pace.time("swim", () => step(dt));
    stage.setPose(pose);
    place();
    const cp = Math.cos(pose.pitch);
    if (stage.lampState().lit !== lampShown) showLamp();
    pace.time("court", () => { court?.update(stage.time, pose); observatory?.update(stage.time, pose); noria?.update(stage.time, pose); well?.update(stage.time, pose); chamber?.update(stage.time, pose); mill?.update(stage.time, pose); tower?.update(stage.time, pose); boats?.update(stage.time, (x, z) => stage.surfaceAt(x, z).y); plaques?.update(pose); });
    radar?.update(now, pose);
    if (sound.on) {
      sound.update({ x: pose.x, y: pose.y, z: pose.z, fx: Math.sin(pose.yaw) * cp, fy: Math.sin(pose.pitch), fz: -Math.cos(pose.yaw) * cp });
      if (++heard % 90 === 0) sound.setHeads(reef.info().heads as [number, number, number, number][]);
    }
    pace.time("animals", () => {
      const eye = { x: pose.x, y: pose.y, z: pose.z, fx: Math.sin(pose.yaw) * cp, fy: Math.sin(pose.pitch), fz: -Math.cos(pose.yaw) * cp };
      life?.update(frozen === null ? dt : 0, stage.time, eye);
      seabed?.update(frozen === null ? dt : 0, stage.time, eye);
    });
    // (the page's own part of drawing: laying out the frame and handing it to the graphics chip, not the chip's work)
    pace.time("draw", () => stage.render(dt));
    // (of which: the seabed newly made, the ripples and the light they gather, and the picture itself)
    pace.add("draw: seabed made", stage.parts.floor);
    pace.add("draw: ripples and their light", stage.parts.light);
    pace.add("draw: the picture", stage.parts.picture);
    stage.parts.floor = stage.parts.light = stage.parts.picture = 0;
    // (a material made ready for the graphics chip for the first time: said, so that a long frame can name it)
    const fresh = stage.takeFresh();
    if (fresh.things.length) pace.note(`made ready to draw: ${fresh.things.slice(0, 8).join("; ")}${fresh.things.length > 8 ? ` and ${fresh.things.length - 8} more` : ""}`);
  };
  stage.setPose(pose);
  place();
  // the reef and the seabed around the diver, made before the first picture: in slices, with the loading screen
  // brought up to date between them, so that the page's thread is never held for seconds at a time (ui/boot.ts)
  await progress.step("load_place");
  // (?slices=off makes them whole, as before 9 December 2026, to tell that the slices change nothing that is made)
  if (query.get("slices") === "off") {
    reef.fill(pose.x, pose.z);
    stage.fillFloor();
  } else {
    await reef.fillGently(pose.x, pose.z, () => progress.pause());
    await stage.fillFloorGently(() => progress.pause());
  }
  stage.settle();
  // (everything in the sea is made ready to draw now, behind the page's opening, not when the diver first turns to it)
  await progress.step("load_picture");
  await stage.warmGently();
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
      observatory?.update(stage.time, pose);
      noria?.update(stage.time, pose);
      well?.update(stage.time, pose);
      chamber?.update(stage.time, pose);
      mill?.update(stage.time, pose); tower?.update(stage.time, pose); boats?.update(stage.time, (x, z) => stage.surfaceAt(x, z).y);
      plaques?.update(pose);
      life?.update(dt, stage.time, { x: pose.x, y: pose.y, z: pose.z, fx: Math.sin(pose.yaw) * cp, fy: Math.sin(pose.pitch), fz: -Math.cos(pose.yaw) * cp });
      seabed?.update(dt, stage.time, { x: pose.x, y: pose.y, z: pose.z, fx: Math.sin(pose.yaw) * cp, fy: Math.sin(pose.pitch), fz: -Math.cos(pose.yaw) * cp });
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
    census: () => stage.census(),
    planted: (r: number) => reef.planted(pose.x, pose.z, r),
    graphics: () => ({ chosen: settings.level, level: drawn.tier, why: drawn.why, governed: drawn.governed, free: drawn.free, holdMs: drawn.target, screenMs: Math.round(screen.refresh * 10) / 10, levers: levers(), governor: governor?.state() ?? null, moves: governor?.moves ?? [], device, remembered }),
    // (the diver put elsewhere with nothing made ready for it: the reef and the seabed arrive as they do for a
    // visitor who swims, a little each frame. The hardest case there is for the making of the reef off the frame.)
    jump: (p) => {
      Object.assign(pose, p);
      diver.rest();
      stage.setPose(pose);
      place();
    },
    making: () => reef.making || stage.floor.waiting,
    pace: (reset = false) => {
      if (reset) { pace.reset(); return null; }
      return pace.report();
    },
    info: () => ({ ...stage.info(), lang, boot: progress.times, help: help.open, plaque: plaques && plaques.shown >= 0 ? cards[plaques.shown]!.id : null, media: media.describe(), reef: reef.info(), seabed: seabed?.info() ?? null, court: court?.info() ?? null, observatory: observatory?.info() ?? null, noria: noria?.info() ?? null, well: well?.info() ?? null, chamber: chamber?.info() ?? null, mill: mill?.info() ?? null, tower: tower?.info() ?? null, boats: boats?.info() ?? null, hoard: hoard?.info() ?? null, life: life?.info() ?? { off: true }, pose, world: world.digest.slice(0, 16), records: world.counts.records, near: things.near.length, props: props.near.length, gardens: gardens.length, landmarkTriangles: landmarks.triangles }),
  };
  // ?diag on this machine's own address: the page's account of itself, for whoever is building it (it is not for
  // visitors, is not offered on the museum's host, and so is not written in the museum's languages)
  const here = location.hostname;
  const diag = query.has("diag") && (here === "localhost" || here === "127.0.0.1" || here === "[::1]" || here.endsWith(".localhost")) ? document.createElement("pre") : undefined;
  if (diag) {
    diag.className = "diag";
    diag.dir = "ltr";
    diag.setAttribute("aria-hidden", "true");
    document.getElementById("app")!.append(diag);
    setInterval(() => {
      const l = levers();
      const g = governor?.state() as { rung: number; of: number; targetMs: number; stalls: number; onTrial: boolean; waitBeforeTrialS: number; advice: string | null; lastMove: { t: number; from: number; to: number; why: string; mean: number; target: number } | null } | undefined;
      const r = pace.recent(300, 33.4);
      const info = stage.info() as { size: number[]; pixelRatio: number; triangles: number; drawCalls: number; seabed: { worker: boolean } };
      const q = reef.info() as { queue: { rock: number; coral: number; growing: string | null }; late: { plans: number; coral: number; coralMetres: number; rock: number }; crust: { waiting?: number; workers?: number } | null };
      const pct = (v: number): string => `${Math.round(v * 100)}%`;
      diag.textContent = [
        `level ${drawn.tier} (${settings.level === "auto" && !address ? "auto" : "set"}: ${drawn.why}) · ${governor ? `governed, rung ${g!.rung} of ${g!.of - 1}${g!.onTrial ? ", on trial" : ""}` : "not governed"}`,
        `levers  pixels ${pct(l.scale)}${drawn.free.scale ? "" : " (set)"} · fineness ${pct(l.detail)}${drawn.free.detail ? "" : " (set)"} · reach ${pct(l.density)}${drawn.free.density ? "" : " (set)"}`,
        `picture ${Math.round(info.size[0]! * info.pixelRatio)}×${Math.round(info.size[1]! * info.pixelRatio)} (${info.pixelRatio.toFixed(2)} a CSS pixel) · held to ${drawn.target ? `${drawn.target.toFixed(1)} ms` : "the screen"} · screen ${screen.refresh.toFixed(1)} ms`,
        `frames  last ${r.frames}: mean ${r.meanMs.toFixed(1)} ms · over 33 ms ${(r.shareOver * 100).toFixed(1)}% · stalls ${g?.stalls ?? "-"}`,
        `changed ${g?.lastMove ? `${g.lastMove.why}: rung ${g.lastMove.from} to ${g.lastMove.to} at ${g.lastMove.t} s (${g.lastMove.mean} ms against ${g.lastMove.target})` : "nothing yet"}${g?.advice ? ` · advice: ${g.advice}` : ""}`,
        `making  rock ${q.queue.rock} · coral ${q.queue.coral}${q.queue.growing ? ` (growing ${q.queue.growing})` : ""} · crust ${q.crust?.waiting ?? 0} with ${q.crust?.workers ?? 0} workers · seabed ${stage.floor.waiting ? 1 : 0}${info.seabed.worker ? "" : " (no worker)"} · late ${q.late.coral + q.late.rock} of ${q.late.plans}`,
        `drawn   ${(info.triangles / 1e6).toFixed(1)} M triangles · ${info.drawCalls} calls`,
      ].join("\n");
    }, 500);
  }
  let shownAt = -1e9;
  stopListening();
  // (a dive stopped while the last of the start ran does not begin to draw over its notice)
  if (dive.over) throw new Stopped(dive.over);
  let lastKept = performance.now();
  stage.renderer.setAnimationLoop((now: number) => {
    if (filming || dive.over) return;
    // (where fewer frames are asked for than the screen shows, ticks are passed over so that the frames come evenly)
    screen.tick(now);
    if (!screen.draws(drawn.target, now - shownAt)) return;
    shownAt = now;
    frame(now);
    window.__DV__!.presented = (window.__DV__!.presented ?? 0) + 1;
    // where the diver is, kept every five seconds while swimming (a crash keeps the last of these)
    if (now - lastKept > 5000) {
      lastKept = now;
      keepPlace();
    }
    if (!window.__DV__!.ready) {
      window.__DV__!.ready = true;
      progress.done();
      boot.classList.add("leaving");
      dive.fade = setTimeout(() => {
        if (!dive.over) boot.hidden = true;
      }, 950);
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
  // (a dive stopped on purpose has already said why)
  if (e instanceof Stopped || dive.over) return;
  const message = e instanceof Error ? `${e.message}\n${e.stack ?? ""}` : String(e);
  window.__DV__ = { ready: false, error: message, setPose: () => {}, freeze: () => {}, frame: () => {}, info: () => ({ error: message }) };
  // A visitor is told in their own language that DIVE could not start and what it is made for; what the page
  // reported is kept beneath in small type, for whoever is asked about it.
  progress.stop();
  boot.classList.add("failed");
  bootText.textContent = t.start_failed ?? message;
  const report = document.createElement("pre");
  report.className = "boot-report";
  report.dir = "ltr";
  report.textContent = message;
  boot.append(report);
  console.error(e);
});
