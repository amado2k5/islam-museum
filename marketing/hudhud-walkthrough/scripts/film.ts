// Plays Hudhud: The Atlas of Wonders from its first screen to the end of the journey and films it, frame by frame,
// timed to the narrator's voice.
//   npx tsx scripts/film.ts <ar|en> [--dry] [base=http://127.0.0.1:4345]
// The host is the games Worker over a local release built with its media (npm --prefix gaming run
// build:release:media, then gaming/tools/local-host.ts); any other address is refused (founder rule, 28 November
// 2026). The recorder is the place-walkthrough's frame-exact one: the page's clock is stepped one frame at a time and
// a screenshot taken after each. The play is the game's own: the opening story read panel by panel, the explorer
// chosen on the Atlas, the journey begun, and in each of the thirteen rooms the bird flown to people and things the
// way the list under the picture flies it (the hook's goTo, as gaming/tools/hudhud-play.ts does), every talk read
// line by line at a reading pace, every puzzle solved, and the bird flown through the lit door to the next room.
//
// The narration is placed at named beats (rooms.ts calls h.beat). A beat with a line in script/<lang>.json is said
// there; a beat without one passes in silence, so the game and the music are left to themselves while she works.
// With --dry no frame is kept and no line is said: a still is written at every beat (footage/<lang>/beats/), which is
// what the lines are written from.
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { Rec, FPS } from "../../place-walkthrough/scripts/rec.mjs";
import { ROOMS, ORDER, type H } from "./rooms";

const ROOT = new URL("..", import.meta.url).pathname;
const args = process.argv.slice(2);
const dry = args.includes("--dry");
const [lang, base = "http://127.0.0.1:4345"] = args.filter((a) => !a.startsWith("--"));
if (lang !== "ar" && lang !== "en") throw new Error("usage: film.ts <ar|en> [--dry] [base]");
if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(base).hostname)) throw new Error(`${base} is not this machine; films are recorded from the local games host only`);
const only = process.env.ROOMS ? process.env.ROOMS.split(",") : null; // for trying a few rooms: ROOMS=workshop,couple

type Line = { id: string; show: string; say?: string; after?: number; dur: number };
const dur = (f: string) => +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim();
const scriptFile = `${ROOT}script/${lang}.json`;
const lines: Record<string, Line> = {};
if (!dry && existsSync(scriptFile)) for (const l of JSON.parse(readFileSync(scriptFile, "utf8")).lines as Line[]) lines[l.id] = { ...l, dur: dur(`${ROOT}voice/${lang}/${l.id}.wav`) };
// The room's conversations, spoken (founder's note, 30 November 2026: the films stood silent while each talk was read).
// A dry run writes every talk line shown, with its speaker, to script/<lang>-talk.json; export_talk.mjs sends them to
// be recorded; a line whose recording is in voice/<lang>/<id>.wav is then said while it is shown, and a line without
// one is still held for reading, as before.
const talkFile = `${ROOT}script/${lang}-talk.json`;
const talkId = (who: string, text: string) => `talk-${createHash("sha1").update(`${lang}|${who}|${text}`).digest("hex").slice(0, 10)}`;
const talkSeen: { id: string; who: string; text: string; room: string }[] = [];
if (!dry && existsSync(talkFile))
  for (const l of JSON.parse(readFileSync(talkFile, "utf8")).lines as { id: string; who: string; text: string }[])
    if (existsSync(`${ROOT}voice/${lang}/${l.id}.wav`)) lines[l.id] = { id: l.id, show: `${l.who}: ${l.text}`, dur: dur(`${ROOT}voice/${lang}/${l.id}.wav`) };

const W = 1920, HT = 1080;
const r = await Rec.open({ width: W, height: HT, dpr: 1, lang, kind: "mouse", quality: 90, channel: "chrome", asBrowser: true });
const page = r.page;
const errors: string[] = [];
page.on("pageerror", (e: Error) => errors.push(String(e)));
const OUT = `${ROOT}footage/${lang}/`;
mkdirSync(`${OUT}beats`, { recursive: true });
const cues: { id: string; t: number; dur: number; show: string }[] = [];
const beats: { id: string; t: number; said: boolean }[] = [];
let speaking: { id: string; end: number } | null = null;
let room = "start";

const hk = <T = unknown>(body: string): Promise<T> => page.evaluate(`(() => { const h = window.__HH__; ${body} })()`) as Promise<T>;
const test = (expr: string) => hk<boolean>(`return !!(${expr});`);
const wait = (s: number) => r.hold(s);
/** Steps the film until the expression holds (a guard of `limit` film seconds). */
async function until(expr: string, limit = 20): Promise<void> {
  const end = r.n + limit * FPS;
  while (!(await test(expr))) {
    if (r.n > end) throw new Error(`${room}: waited ${limit} s for ${expr}`);
    await r.frame();
  }
}
const center = async (loc: ReturnType<typeof page.locator>): Promise<[number, number]> => {
  await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  if (!b) throw new Error(`${room}: no box for a control`);
  return [b.x + b.width / 2, b.y + b.height / 2];
};
/** Moves the pointer to a control and clicks it, at a hand's pace. */
async function click(loc: ReturnType<typeof page.locator> | string, after = 0.3): Promise<void> {
  const l = typeof loc === "string" ? page.locator(loc).first() : loc;
  const [x, y] = await center(l);
  await r.move(x, y, 0.55);
  await r.hold(0.15);
  await r.click();
  await r.hold(after);
}
/** Reading time for a text on screen: a child reading along, not a speed-reader. */
const readTime = (text: string) => Math.min(7, 1.2 + text.length * (lang === "ar" ? 0.05 : 0.045));
/** The talk of the current room or the workshop: open while a .talk box is shown. */
const talkOpen = () => test("[...document.querySelectorAll('.talk')].some((t) => t.offsetParent !== null)");
/** Reads a talk through, line by line; at a choice clicks the option whose text matches the next pick (else the last). */
async function talk(picks: (string | number)[] = [], scope = ""): Promise<void> {
  const want = [...picks];
  for (let i = 0; i < 30 && (await talkOpen()); i++) {
    const box = page.locator(`${scope} .talk`).filter({ visible: true }).first();
    const text = ((await box.textContent()) ?? "").trim();
    const who = ((await box.locator(".who").first().textContent().catch(() => "")) ?? "").trim();
    const said = ((await box.locator(".visually-hidden").first().textContent().catch(() => "")) ?? "").trim();
    const id = said ? talkId(who, said) : "";
    if (dry && id && !talkSeen.some((s) => s.id === id)) talkSeen.push({ id, who, text: said, room });
    const nb = await narrateBeatInTalk(text);
    if (nb) await r.hold(0.4);
    else if (id && lines[id]) await say(id, 0.3);
    else await r.hold(readTime(text));
    const choices = box.locator(".choices button");
    const n = await choices.count();
    if (n > 0) {
      const p = want.shift();
      const target = typeof p === "number" ? choices.nth(p) : p ? choices.filter({ hasText: p }).first() : choices.nth(n - 1);
      await click(target, 0.5);
    } else {
      await page.keyboard.press("Enter");
      await r.hold(0.25);
    }
  }
  await r.hold(0.4);
}
// A talk may carry its own beat: a line keyed `<room>.talk:<first words>` is said while that talk line is shown.
async function narrateBeatInTalk(text: string): Promise<boolean> {
  const key = Object.keys(lines).find((k) => k.startsWith(`${room}.talk:`) && text.includes(k.slice(room.length + 6)));
  if (!key || cues.some((c) => c.id === key)) return false;
  await say(key);
  return true;
}
/** Flies the bird to a thing (what the list under the picture does) and waits until `done` holds. */
async function fly(id: string, done: string, limit = 25): Promise<void> {
  await hk(`h.goTo(${JSON.stringify(id)});`);
  await until(done, limit);
  await r.hold(0.35);
}
/** Holds a key for a number of seconds, frame by frame. */
async function hold(key: string, seconds: number): Promise<void> {
  await page.keyboard.down(key);
  await r.hold(seconds);
  await page.keyboard.up(key);
}
async function say(id: string, gap = 0.4): Promise<void> {
  const l = lines[id];
  if (!l) return;
  if (speaking) await r.until(speaking.end / FPS);
  cues.push({ id, t: +(r.n / FPS).toFixed(3), dur: l.dur, show: l.show });
  speaking = { id, end: r.n + Math.round((l.dur + gap) * FPS) };
  await r.until(speaking.end / FPS);
  speaking = null;
  if (l.after) await r.hold(l.after);
}
/** A named point of the play. Its line, if any, is said here while the game waits; in a dry run a still is kept. */
async function beat(name: string, opts: { during?: boolean } = {}): Promise<void> {
  const id = `${room}.${name}`;
  beats.push({ id, t: +(r.n / FPS).toFixed(3), said: !!lines[id] });
  if (dry) {
    await page.screenshot({ path: `${OUT}beats/${String(beats.length).padStart(3, "0")}-${id}.png` });
    writeFileSync(`${OUT}beats/${String(beats.length).padStart(3, "0")}-${id}.txt`, await page.evaluate(() => document.body.innerText));
    return;
  }
  if (!lines[id]) return;
  if (opts.during) {
    // Start the line and go on playing; the next line waits for it.
    if (speaking) await r.until(speaking.end / FPS);
    cues.push({ id, t: +(r.n / FPS).toFixed(3), dur: lines[id].dur, show: lines[id].show });
    speaking = { id, end: r.n + Math.round((lines[id].dur + 0.4) * FPS) };
    return;
  }
  await say(id);
}
const finishSpeaking = async () => { if (speaking) { await r.until(speaking.end / FPS); speaking = null; } };

const h: H = { page, r, lang, hk, test, until, wait, click, talk, fly, hold, beat, finishSpeaking, readTime };

await r.goto(`${base}/hudhud/?lang=${lang}&q=high&style=explorer&music=off`, { waitFor: "window.__HH__ && (window.__HH__.ready || window.__HH__.error)", settle: 2500 });
if (await test("h.error")) throw new Error("the game would not start here: " + (await hk("return h.error;")));
if (!dry) r.begin(`${OUT}frames`);
else (r.dir = null);
await r.hold(1);
for (const name of ORDER) {
  if (only && !only.includes(name) && name !== "opening" && name !== "atlas") {
    // Skipping a room in a trial: go through it without filming it.
    continue;
  }
  room = name;
  const t0 = r.n;
  await ROOMS[name](h);
  console.log(`${name}: ${((r.n - t0) / FPS).toFixed(1)} s`);
}
room = "end";
await finishSpeaking();
await r.hold(2);
const seconds = r.n / FPS;
if (!dry) r.end(`${OUT}film.mp4`);
await r.close();
if (dry) writeFileSync(talkFile, JSON.stringify({ lang, lines: talkSeen }, null, 1) + "\n");
writeFileSync(`${OUT}${dry ? "beats" : "cues"}.json`, JSON.stringify({ lang, fps: FPS, seconds: +seconds.toFixed(3), view: { width: W, height: HT }, cues, beats, errors }, null, 1));
const missing = Object.keys(lines).filter((id) => !cues.some((c) => c.id === id));
console.log(`${lang}${dry ? " (dry)" : ""}: ${seconds.toFixed(1)} s, ${beats.length} beats, ${cues.length} lines${missing.length ? ", NOT SAID: " + missing.join(" ") : ""}${errors.length ? ", page errors: " + errors.join(" | ") : ""}`);
process.exit(errors.length ? 1 : 0);
