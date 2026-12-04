// Plays Granada (gaming/games/granada/) from its opening card to the end of the year and films it, frame by frame,
// timed to the narrator's voice.
//   npx tsx scripts/film.ts <ar|en> [--dry] [base=http://127.0.0.1:4371]
//   SCENES=opening,dusk,economy npx tsx scripts/film.ts en      (a few scenes only: a trial or the dry run)
// The host is the games Worker over a local release built with its media (gaming/tools/build.ts with --models-base,
// served by gaming/tools/local-host.ts); any other address is refused (founder rule, 28 November 2026).
//
// The recorder is the place-walkthrough's frame-exact one (../place-walkthrough/scripts/rec.mjs): the page's clock is
// stepped one frame at a time and a screenshot taken after each, so the game's own clock, its days and its dusk run
// at film speed whatever the machine does. Granada's valley is drawn with WebGPU, which a headless Chrome does not
// give, so the browser here is a windowed Chrome (as gaming/tools/granada-*.ts open it); the Rec object is built
// around it by hand, with the same fields Rec.open sets.
//
// The play is in scenes.ts. Each scene has a planned length (PLAN); when its actions are done, the camera drifts over
// the valley until the plan is met, so the film comes out at about an hour whatever the voice does. The narration is
// placed at named beats (h.beat). A beat with a line in script/<lang>.json is said there; a beat without one passes in
// silence. With --dry no film is kept and no line is said: a still and the page's text are written at every beat
// (footage/<lang>/beats/), which is what the lines are checked against.
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";
import { Rec, FPS } from "../../place-walkthrough/scripts/rec.mjs";
import { SCENES, ORDER, PLAN, type H, type Pose } from "./scenes";

const ROOT = new URL("..", import.meta.url).pathname;
const args = process.argv.slice(2);
const dry = args.includes("--dry");
const [lang, base = "http://127.0.0.1:4371"] = args.filter((a) => !a.startsWith("--"));
if (lang !== "ar" && lang !== "en") throw new Error("usage: film.ts <ar|en> [--dry] [base]");
if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(base).hostname)) throw new Error(`${base} is not this machine; films are recorded from the local games host only`);
const only = process.env.SCENES ? process.env.SCENES.split(",") : null;
// A trial may shorten every scene's plan (FILL=0.2 keeps a fifth of each drift); the final films leave it at 1.
const FILL = Number(process.env.FILL ?? 1);

type Line = { id: string; show: string; say?: string; after?: number; dur: number };
const dur = (f: string) => +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim();
const lines: Record<string, Line> = {};
const SHORT = process.env.SHORT === "1"; // the short film: its own lines (script/<lang>-short.json), and no waits longer than 2.5 s
const scriptFile = `${ROOT}script/${lang}${SHORT ? "-short" : ""}.json`;
if (!dry && existsSync(scriptFile))
  for (const l of JSON.parse(readFileSync(scriptFile, "utf8")).lines as Line[]) {
    const f = `${ROOT}voice/${lang}/${l.id}.wav`;
    if (existsSync(f)) lines[l.id] = { ...l, dur: dur(f) };
  }

// ------------------------------------------------------------------ the browser
const W = 1920, HT = 1080;
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", `--window-size=${W + 40},${HT + 80}`, "--window-position=0,0", "--force-device-scale-factor=1", "--force-color-profile=srgb", "--hide-scrollbars", "--enable-unsafe-webgpu"] });
const context = await browser.newContext({ viewport: { width: W, height: HT }, deviceScaleFactor: 1, colorScheme: "dark", reducedMotion: "no-preference", locale: lang === "ar" ? "ar" : "en-US", hasTouch: false, bypassCSP: true });
// The recorder's pointer and its seek of CSS animations, as Rec.open installs them (rec.mjs does not export them, so
// their source is read from it).
const recSrc = readFileSync(new URL("../../place-walkthrough/scripts/rec.mjs", import.meta.url), "utf8");
const inits = recSrc.slice(recSrc.indexOf("function seekAnimations"), recSrc.indexOf("const ease"));
await context.addInitScript(`${inits}\npointerInit(["mouse", seekAnimations.toString()]);`);
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
const r: any = new (Rec as any)();
Object.assign(r, { browser, context, page, cdp, width: W, height: HT, dpr: 1, kind: "mouse", quality: 90, t: 0, x: -200, y: -200, dir: null, n: 0, ring: -1, log: [], speed: 1 });
await page.clock.install({ time: new Date("2026-11-30T09:00:00Z") });

const errors: string[] = [];
page.on("pageerror", (e: Error) => errors.push(String(e)));
const OUT = `${ROOT}footage/${lang}/`;
mkdirSync(`${OUT}beats`, { recursive: true });
const cues: { id: string; t: number; dur: number; show: string }[] = [];
const beats: { id: string; t: number; said: boolean }[] = [];
const scenes: { name: string; from: number; to: number; plan: number }[] = [];
let speaking: { id: string; end: number } | null = null;
let scene = "start";

const game = <T = unknown>(expr: string): Promise<T> => page.evaluate(`(() => { const g = window.__GR__; return (${expr}); })()`) as Promise<T>;
const test = (expr: string) => game<boolean>(`!!(${expr})`);
async function until(expr: string, limit = 30): Promise<void> {
  const end = r.n + limit * FPS;
  while (!(await test(expr))) {
    if (r.n > end) throw new Error(`${scene}: waited ${limit} s for ${expr}`);
    await r.frame();
  }
}
async function click(sel: string, after = 0.4): Promise<void> {
  const l = page.locator(sel).first();
  await l.scrollIntoViewIfNeeded();
  const b = await l.boundingBox();
  if (!b) throw new Error(`${scene}: no box for ${sel}`);
  await r.move(b.x + b.width / 2, b.y + b.height / 2, 0.55);
  await r.hold(0.15);
  await r.click();
  await r.hold(after);
}
const pose = () => game<Pose>("g.stage().getPose()");
const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
/** Moves the camera from where it is to `to` over `seconds`, a frame at a time. */
async function glide(to: Partial<Pose>, seconds = 4): Promise<void> {
  if (SHORT) seconds *= 0.6; // the short film moves the camera faster
  if (!(await test("g.threeD === 'on' && g.view() === '3d'"))) return r.hold(seconds);
  const from = await pose();
  const goal = { ...from, ...to };
  // Turn the short way round.
  let dy = goal.yaw - from.yaw;
  while (dy > Math.PI) dy -= 2 * Math.PI;
  while (dy < -Math.PI) dy += 2 * Math.PI;
  const k = Math.max(1, Math.round(seconds * FPS));
  for (let i = 1; i <= k; i++) {
    const u = ease(i / k);
    const p = { tx: from.tx + (goal.tx - from.tx) * u, ty: from.ty + (goal.ty - from.ty) * u, tz: from.tz + (goal.tz - from.tz) * u, yaw: from.yaw + dy * u, pitch: from.pitch + (goal.pitch - from.pitch) * u, distance: from.distance + (goal.distance - from.distance) * u };
    await page.evaluate(`window.__GR__.stage().setPose(${JSON.stringify(p)}, true)`);
    await r.frame();
  }
}
/**
 * The camera's move for the stretches between and under the lines. Founder's note (30 November 2026): not only a
 * slow pan from far off, so the moves take turns: come in close and low over the ground, pull back and up to see
 * the whole, slide across to a neighbouring part, and turn round the point in view. Each move is one of a fixed
 * cycle, so a film is the same every time it is made. setPose keeps every pose inside the camera's limits.
 */
let driftN = 0;
async function drift(seconds: number, turn = 0.05): Promise<void> {
  if (seconds <= 0) return;
  if (!(await test("g.threeD === 'on' && g.view() === '3d' && g.stage()"))) return r.hold(seconds);
  // A long stretch is made of several moves, each 4 to 8 seconds.
  const parts = Math.max(1, Math.round(seconds / 6));
  for (let i = 0; i < parts; i++) {
    const s = seconds / parts;
    const p = await pose();
    const dir = (driftN % 2 === 0 ? 1 : -1) * Math.sign(turn || 1);
    switch (driftN++ % 4) {
      case 0: // in, close and low
        await glide({ distance: Math.max(110, p.distance * 0.45), pitch: Math.max(0.14, p.pitch - 0.12), yaw: p.yaw + 0.25 * dir }, s);
        break;
      case 1: // back out, higher, to see the whole
        await glide({ distance: Math.min(900, Math.max(420, p.distance * 2.2)), pitch: Math.min(0.95, p.pitch + 0.18), yaw: p.yaw + 0.15 * dir }, s);
        break;
      case 2: // across to a neighbouring part of the valley
        await glide({ tx: p.tx + Math.cos(p.yaw) * 70 * dir, tz: p.tz + Math.sin(p.yaw) * 70 * dir, distance: Math.max(160, p.distance * 0.75) }, s);
        break;
      default: // a turn round the point in view
        await glide({ yaw: p.yaw + Math.max(0.35, Math.abs(turn) * s * 4) * dir }, s);
    }
  }
}
async function say(id: string, gap = 0.5): Promise<void> {
  const l = lines[id];
  if (!l) return;
  if (speaking) await r.until(speaking.end / FPS);
  cues.push({ id, t: +(r.n / FPS).toFixed(3), dur: l.dur, show: l.show });
  speaking = { id, end: r.n + Math.round((l.dur + gap) * FPS) };
}
/** A named point of the play. Its line starts here and the play goes on under it (the next line waits for it). */
async function beat(name: string, opts: { wait?: boolean } = {}): Promise<void> {
  const id = `${scene}.${name}`;
  beats.push({ id, t: +(r.n / FPS).toFixed(3), said: !!lines[id] });
  if (dry) {
    const n = String(beats.length).padStart(3, "0");
    await page.screenshot({ path: `${OUT}beats/${n}-${id}.png` });
    writeFileSync(`${OUT}beats/${n}-${id}.txt`, await page.evaluate(() => document.body.innerText));
    return;
  }
  await say(id);
  if (opts.wait) await finishSpeaking();
}
const finishSpeaking = async () => {
  if (!speaking) return;
  // In the short film the camera keeps moving while a line is said, so that the picture is never still under the voice.
  if (SHORT) while (speaking.end - r.n > 1.5 * FPS) await drift(Math.min(6, (speaking.end - r.n) / FPS - 0.5));
  await r.until(speaking.end / FPS);
  speaking = null;
};

const h: H = { page, r, lang, game, test, until, wait: (s) => r.hold(SHORT ? Math.min(s, 2.5) : s), click, glide, drift, pose, beat, finishSpeaking, key: async (k, after = 0.4) => { await page.keyboard.press(k); await r.hold(after); } };

// ------------------------------------------------------------------ the film
// Graphics High and the music off (the soundtrack is laid in compose.mjs); a fresh game with a fixed seed, so every
// take of the film plays the same valley and the same weather.
await page.clock.resume();
await page.goto(`${base}/granada/?lang=${lang}&q=high&music=off&fresh=1&seed=7&difficulty=medium`, { waitUntil: "load", timeout: 90000 });
await page.waitForFunction("window.__GR__ && (window.__GR__.ready || window.__GR__.error)", null, { timeout: 90000 });
if (await page.evaluate("!!window.__GR__.error")) throw new Error("the game would not start here: " + (await page.evaluate("window.__GR__.error")));
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2500);
await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);
if (!dry) r.begin(`${OUT}frames`);
else r.dir = null;
await r.hold(0.5);
for (const name of ORDER) {
  if (only && !only.includes(name)) continue;
  scene = name;
  const t0 = r.n;
  await SCENES[name](h);
  // Fill the rest of the scene's planned length with the camera's drift, so the hour holds.
  const planned = PLAN[name] * FILL;
  const left = planned - (r.n - t0) / FPS;
  if (left > 0) await drift(left);
  await finishSpeaking();
  scenes.push({ name, from: +(t0 / FPS).toFixed(2), to: +(r.n / FPS).toFixed(2), plan: PLAN[name] });
  console.log(`${name}: ${((r.n - t0) / FPS).toFixed(1)} s (plan ${PLAN[name]} s)`);
}
scene = "end";
await finishSpeaking();
await r.hold(1.5);
const seconds = r.n / FPS;
if (!dry) await r.end(`${OUT}film.mp4`);
await browser.close();
writeFileSync(`${OUT}${dry ? "beats" : "cues"}.json`, JSON.stringify({ lang, fps: FPS, seconds: +seconds.toFixed(3), view: { width: W, height: HT }, scenes, cues, beats, errors }, null, 1));
const missing = Object.keys(lines).filter((id) => (!only || only.includes(id.split(".")[0])) && !cues.some((c) => c.id === id));
console.log(`${lang}${dry ? " (dry)" : ""}: ${seconds.toFixed(1)} s, ${beats.length} beats, ${cues.length} lines${missing.length ? ", NOT SAID: " + missing.join(" ") : ""}${errors.length ? ", page errors: " + errors.join(" | ") : ""}`);
process.exit(errors.length ? 1 : 0);
