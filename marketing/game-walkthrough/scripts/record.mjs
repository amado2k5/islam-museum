// Record one game's play-through from the games host on this machine, timed to the player's voice.
//   node scripts/record.mjs <game> [base=http://127.0.0.1:4340]
// The host is the games Worker over a local build (npm --prefix gaming run build:release, then
// gaming/tools/local-host.ts); any other address is refused (founder rule, 28 November 2026). The recorder is the
// place-walkthrough's frame-exact one (real clicks and keys, a stepped clock, a screenshot per frame). Each line of
// the script starts when the choreography reaches it and the next one waits until it has been said, so the voice
// cannot overlap itself and every action lands while its line is heard. Writes footage/<game>/film.mp4 and cues.json.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { Rec, FPS } from "../../place-walkthrough/scripts/rec.mjs";
import { FILMS } from "./films.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const [game, base = "http://127.0.0.1:4340"] = process.argv.slice(2);
if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(base).hostname)) throw new Error(`${base} is not this machine; films are recorded from the local games host only`);
const script = JSON.parse(readFileSync(`${ROOT}script/${game}.json`, "utf8"));
const dur = (f) => +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim();
const lines = Object.fromEntries(script.lines.map((l) => [l.id, { ...l, dur: dur(`${ROOT}voice/${game}/${l.id}.wav`) }]));

export const VIEW = { width: 540, height: 760, dpr: 2 };
const r = await Rec.open({ ...VIEW, kind: "mouse", lang: "en" });
const page = r.page;
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const cues = [];
let speaking = null; // the line being said: { id, end } in frames

// The helpers a choreography uses.
const h = {
  r, page,
  // Say a line; `fn` runs while it is heard. The call returns once the line has been said and `gap` seconds passed.
  async say(id, fn, gap = 0.35) {
    if (!lines[id]) throw new Error("no line " + id);
    if (speaking) await r.until(speaking.end / FPS);
    const start = r.n;
    cues.push({ id, t: +(start / FPS).toFixed(3), dur: lines[id].dur, show: lines[id].show });
    speaking = { id, end: start + Math.round((lines[id].dur + gap) * FPS) };
    if (fn) await fn();
    await r.until(speaking.end / FPS);
    speaking = null;
  },
  // Start a line and go on at once; the next say() waits for it.
  async start(id, gap = 0.35) {
    if (speaking) await r.until(speaking.end / FPS);
    cues.push({ id, t: +(r.n / FPS).toFixed(3), dur: lines[id].dur, show: lines[id].show });
    speaking = { id, end: r.n + Math.round((lines[id].dur + gap) * FPS) };
  },
  hold: (s) => r.hold(s),
  // Scroll (by hand, frame by frame) so that the element sits in view, `at` of the way down the window.
  async reveal(sel, { at = 0.35, seconds = 0.9, nth = 0, force = false } = {}) {
    const loc = typeof sel === "string" ? page.locator(sel).nth(nth) : sel;
    await loc.waitFor({ state: "visible", timeout: 10000 });
    const { top, bottom, y, max } = await loc.evaluate((e) => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, y: scrollY, max: document.documentElement.scrollHeight - innerHeight }; });
    if (!force && top > 70 && bottom < VIEW.height - 70) return;
    const target = Math.max(0, Math.min(max, y + top - VIEW.height * at));
    if (Math.abs(target - y) > 4) await r.scrollTo(target, seconds);
  },
  async scrollBy(dy, seconds = 1.2) { const y = await page.evaluate(() => scrollY); await r.scrollTo(Math.max(0, y + dy), seconds); },
  async point(sel, { seconds = 0.6, nth = 0, dx = 0, dy = 0 } = {}) {
    const loc = typeof sel === "string" ? page.locator(sel).nth(nth) : sel;
    await h.reveal(loc);
    const [x, y] = await r.center(loc, { dx, dy });
    await r.move(x, y, seconds);
  },
  async click(sel, opt = {}) {
    await h.point(sel, opt);
    await r.hold(opt.pause ?? 0.12);
    await r.click();
    await r.hold(opt.after ?? 0.25);
  },
  key: (label) => page.locator(".keys button").filter({ hasText: new RegExp(`^${label}$`, "i") }),
  button: (name) => page.getByRole("button", { name, exact: false }),
};

await r.goto(`${base}/${game}/?lang=en${script.date ? "&date=" + script.date : ""}`, { waitFor: "Boolean(window.__DAILY__)", settle: 1500 });
mkdirSync(`${ROOT}footage/${game}`, { recursive: true });
r.begin(`${ROOT}footage/${game}/frames`);
await r.hold(0.8);
await FILMS[game](h);
if (speaking) await r.until(speaking.end / FPS);
await r.hold(1.6);
const res = r.end(`${ROOT}footage/${game}/film.mp4`);
await r.close();
const missing = script.lines.filter((l) => !cues.some((c) => c.id === l.id)).map((l) => l.id);
writeFileSync(`${ROOT}footage/${game}/cues.json`, JSON.stringify({ game, fps: FPS, frames: res.frames, seconds: +(res.frames / FPS).toFixed(3), view: VIEW, cues, errors }, null, 1));
console.log(`${game}: ${res.frames} frames, ${(res.frames / FPS).toFixed(1)} s, ${cues.length} lines${missing.length ? ", NOT SAID: " + missing.join(" ") : ""}${errors.length ? ", page errors: " + errors.join(" | ") : ""}`);
process.exit(missing.length || errors.length ? 1 : 0);
