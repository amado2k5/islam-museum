// Meets DIVE's card of controls in real Chrome, as a visitor does, and says what it found.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/controls.ts <out dir> [--q balanced] [--headed]
//
// It opens the page and checks, one after another: that the card opens by itself as the sea first shows and names
// the keys the page really swims by; that the diver can swim while it is open; that it closes by itself after its
// few seconds; that the "?" brings it back and it then stays; that Space swims and does not press the button last
// clicked; that H, "?" and Esc open and close it; that the keyboard alone can open it, reach the way back to the
// museum and close it; that it waits while the pointer is on it; that it reads in each of the seven languages
// and fits the window; that on a French keyboard it shows the letters printed there; and, on a narrow screen
// that is touched, that it fits, a finger turns the view, and the stick and buttons swim.
// Pictures of the card and the report go to <out dir> (controls.json). The exit code is 1 if anything failed.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import { serveWorkspace } from "../../../tools/serve";
import { AFTER, GREETING } from "../src/ui/help";
import { KEYS } from "../src/ui/keys";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};
const outArg = args[0];
if (!outArg || outArg.startsWith("--")) throw new Error("usage: controls.ts <out dir> [--q balanced] [--headed]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const q = opt("q", "balanced");
const LANGS = ["en", "ar", "ur", "fr", "es", "tr", "id"] as const;

const checks: { what: string; ok: boolean; found: unknown }[] = [];
const check = (what: string, ok: boolean, found: unknown = ""): void => {
  checks.push({ what, ok, found });
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : `: ${JSON.stringify(found)}`}`);
};
const errors: string[] = [];

const served = await serveWorkspace();
// Chrome without a window, unless --headed is given: a window stands on a desk where somebody's own pointer may
// move over the card, and the card rightly waits for a pointer that does
const headed = args.includes("--headed");
const browser = await chromium.launch({ channel: "chrome", headless: !headed, args: ["--window-size=1320,900", "--window-position=0,0", "--enable-unsafe-webgpu", "--ignore-gpu-blocklist"] });

const READY = `(() => { const d = window.__DV__; return !!(d && (d.ready || d.error)); })()`;
/** what the page says of itself (given as text: the page does not know this file's helpers) */
const STATE = `(() => {
  const d = window.__DV__.info();
  const card = document.getElementById("help");
  const button = document.querySelector(".hud-help");
  const a = document.activeElement;
  return {
    help: d.help,
    hidden: card.hidden,
    expanded: button.getAttribute("aria-expanded"),
    pose: { x: d.pose.x, y: d.pose.y, z: d.pose.z, yaw: d.pose.yaw, pitch: d.pose.pitch },
    focus: a ? (a.id || a.className || a.tagName) : null,
    sound: document.querySelector(".hud-button").getAttribute("aria-pressed"),
  };
})()`;
const CARD = `(() => {
  const card = document.getElementById("help");
  const box = card.getBoundingClientRect();
  return {
    dir: document.documentElement.dir,
    lang: document.documentElement.lang,
    title: card.querySelector(".help-title").textContent,
    lines: [...card.querySelectorAll(".help-keys > div")].map((l) => ({
      keys: [...l.querySelectorAll("dt > *")].map((k) => k.textContent),
      does: l.querySelector("dd").textContent,
      // where each key stands in the window: its left edge and its top
      at: [...l.querySelectorAll("dt > *")].map((k) => { const b = k.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)]; }),
    })),
    touch: card.querySelector(".help-touch")?.textContent ?? null,
    museum: card.querySelector(".help-museum").href,
    museumText: card.querySelector(".help-museum").textContent,
    close: card.querySelector(".help-close").textContent,
    hint: card.querySelector(".help-hint").textContent,
    button: { text: document.querySelector(".hud-help").textContent, label: document.querySelector(".hud-help").getAttribute("aria-label") },
    box: { left: Math.round(box.left), top: Math.round(box.top), right: Math.round(box.right), bottom: Math.round(box.bottom) },
    window: { w: innerWidth, h: innerHeight },
    scrolls: card.scrollHeight > card.clientHeight + 1,
    wide: document.documentElement.scrollWidth > innerWidth,
  };
})()`;
interface State {
  help: boolean;
  hidden: boolean;
  expanded: string;
  pose: { x: number; y: number; z: number; yaw: number; pitch: number };
  focus: string | null;
  sound: string;
}
interface Card {
  dir: string;
  lang: string;
  title: string;
  lines: { keys: string[]; does: string; at: [number, number][] }[];
  touch: string | null;
  museum: string;
  museumText: string;
  close: string;
  hint: string;
  button: { text: string; label: string };
  box: { left: number; top: number; right: number; bottom: number };
  window: { w: number; h: number };
  scrolls: boolean;
  wide: boolean;
}
const state = (page: Page): Promise<State> => page.evaluate(STATE) as Promise<State>;
const card = (page: Page): Promise<Card> => page.evaluate(CARD) as Promise<Card>;
const open = async (page: Page, query: string): Promise<void> => {
  // (the pointer is put on open sea first: the card waits for as long as a pointer rests on it, and the window
  // stands on a desk where somebody's own pointer may be)
  await page.mouse.move(220, 620);
  await page.goto(`${served.base}/games/dive/index.html?q=${q}&${query}`);
  await page.waitForFunction(READY, undefined, { timeout: 120000, polling: 50 });
};
const watch = (page: Page): void => {
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
};
/** seconds until the card has gone, or −1 if it is still there after `limit` */
const untilGone = async (page: Page, limit: number): Promise<number> => {
  const from = Date.now();
  while (Date.now() - from < limit * 1000) {
    if (!(await state(page)).help) return (Date.now() - from) / 1000;
    await page.waitForTimeout(100);
  }
  return -1;
};

type Told = [number, string][];
/**
 * When the card should have closed by its own rule, given what pointers did to it, beside when it did (seconds on
 * the page's clock). The window of this check stands on a desk where somebody's own pointer may cross the card,
 * and the card rightly waits for it: so the rule is worked out from what the page wrote down, not from a guess
 * that nothing touched it.
 */
const due = (told: Told): { shown: number; due: number; closed: number; pointers: number } => {
  const shown = told.find(([, w]) => /greeting/.test(w))?.[0] ?? -1;
  const closed = told.find(([, w]) => /leaving/.test(w) || w === "gone")?.[0] ?? -1;
  let left = GREETING;
  let since = shown;
  let held = false;
  let pointers = 0;
  for (const [t, w] of told) {
    if (closed >= 0 && t >= closed) break;
    if (w === "pointer on it" && !held) {
      left = Math.max(0, left - (t - since));
      held = true;
      pointers++;
    } else if (w === "pointer left it" && held) {
      held = false;
      left = Math.max(left, AFTER);
      since = t;
    }
  }
  return { shown, due: held ? -1 : +(since + left).toFixed(2), closed, pointers };
};
const events = (page: Page): Promise<Told> => page.evaluate("window.__card") as Promise<Told>;

// ---- a visitor at a desk: the card as the sea first shows
const desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
// what happens to the card is written down by the page as it happens, with its time: the report keeps it
await desk.addInitScript(`
  window.__card = [];
  addEventListener("DOMContentLoaded", () => {
    const t0 = performance.now();
    const note = (what) => window.__card.push([Math.round(performance.now() - t0) / 1000, what]);
    const seen = new MutationObserver(() => {
      const card = document.getElementById("help");
      if (!card || card.__watched) return;
      card.__watched = true;
      // (a pointer is "on" the card from its first move or press there until it leaves: that is the card's own rule)
      let on = false;
      for (const e of ["pointermove", "pointerdown"]) card.addEventListener(e, () => { if (!on) { on = true; note("pointer on it"); } });
      card.addEventListener("pointerleave", () => { if (on) note("pointer left it"); on = false; });
      card.addEventListener("pointerenter", () => note("pointer over it, not yet moved"));
      for (const e of ["focusin", "focusout"]) card.addEventListener(e, () => note(e));
      new MutationObserver(() => note(card.hidden ? "gone" : card.className)).observe(card, { attributes: true, attributeFilter: ["hidden", "class"] });
    });
    seen.observe(document.body, { childList: true, subtree: true });
    addEventListener("keydown", (e) => note("key " + e.code + " " + JSON.stringify(e.key)));
  });
`);
const page = await desk.newPage();
watch(page);
const told: Record<string, unknown> = {};
await open(page, "lang=en");
const first = await state(page);
check("the card is open as the sea first shows", first.help && !first.hidden && first.expanded === "true", first);
const en = await card(page);
const caps = (code: string): string => ({ ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Space: "Space", ShiftLeft: "Shift", ShiftRight: "Shift", Enter: "Enter" })[code] ?? code.slice(3);
const line = (n: number): string[] => en.lines[n]?.keys ?? [];
check("it names the keys that swim forward and back", KEYS.forward.every((k) => line(0).includes(caps(k))) && KEYS.back.every((k) => line(1).includes(caps(k))), [line(0), line(1)]);
check("it names the keys that rise and dive", KEYS.up.every((k) => line(3).includes(caps(k))) && KEYS.down.every((k) => line(4).includes(caps(k))), [line(3), line(4)]);
check("it says the mouse looks around", en.lines[6]?.keys[0] === "Mouse" && /drag/.test(en.lines[6]?.does ?? ""), en.lines[6]);
check("it has ten lines and no line for a touch screen at a desk", en.lines.length === 10 && en.touch === null, { lines: en.lines.length, touch: en.touch });
check("its way back goes to the museum in the reader's language", en.museum === "https://islam.museum/en/", en.museum);
check("it stands under the bar, inside the window, without a scroll bar", en.box.top > 40 && en.box.right <= en.window.w && en.box.bottom <= en.window.h && !en.scrolls, en.box);
await page.waitForTimeout(700);
await page.screenshot({ path: resolve(out, "controls-first-en.png") });
// the diver swims while the card is open
await page.keyboard.down("KeyW");
await page.waitForTimeout(1500);
await page.keyboard.up("KeyW");
const swum = await state(page);
const went = Math.hypot(swum.pose.x - first.pose.x, swum.pose.z - first.pose.z);
check("the diver swims while it is open", went > 0.3 && swum.help, { metres: +went.toFixed(2), help: swum.help });
const gone = await untilGone(page, GREETING + 35);
const firstly = due(await events(page));
told.firstShowing = { ...firstly, stayedSeconds: +(firstly.closed - firstly.shown).toFixed(2), events: await events(page) };
check(
  `it closes by itself after its ${GREETING} seconds${firstly.pointers ? ` (a pointer of the desk crossed it ${firstly.pointers} time(s) and it waited, as it should: closed when its rule says)` : ""}`,
  gone >= 0 && firstly.due >= 0 && Math.abs(firstly.closed - firstly.due) < 0.4 && (firstly.pointers > 0 || Math.abs(firstly.closed - firstly.shown - GREETING) < 0.4),
  { ...firstly, stayedSeconds: +(firstly.closed - firstly.shown).toFixed(2) },
);
// (a pointer of the desk left resting on the card would keep it: the rest of the check needs it closed)
if (gone < 0) await page.keyboard.press("Escape");
await page.waitForTimeout(600);
const after = await state(page);
check("when it has gone the card is out of the page's reading and the button says so", after.hidden && after.expanded === "false", after);
await page.screenshot({ path: resolve(out, "controls-gone-en.png") });

// ---- the "?" brings it back, and then it stays
await page.locator(".hud-help").click();
const again = await state(page);
check("the ? opens it again, and the keyboard is given back to the sea", again.help && again.expanded === "true" && again.focus === "sea", again);
await page.mouse.move(300, 500);
await page.waitForTimeout((GREETING + 3) * 1000);
check("asked for, it stays", (await state(page)).help);
await page.screenshot({ path: resolve(out, "controls-again-en.png") });
const below = await state(page);
await page.keyboard.down("Space");
await page.waitForTimeout(1200);
await page.keyboard.up("Space");
const risen = await state(page);
check("Space floats the diver up and does not press the button last clicked", risen.pose.y > below.pose.y + 0.05 && risen.help, { rose: +(risen.pose.y - below.pose.y).toFixed(2), help: risen.help });
await page.keyboard.down("KeyC");
await page.waitForTimeout(1200);
await page.keyboard.up("KeyC");
const sunk = await state(page);
check("C dives", sunk.pose.y < risen.pose.y - 0.05, { fell: +(risen.pose.y - sunk.pose.y).toFixed(2) });
// the sound button, pressed with the pointer, does not keep the keyboard either
await page.locator(".hud-button").first().click();
await page.keyboard.press("Space");
await page.waitForTimeout(300);
const sounding = await state(page);
check("after the sound is turned on with the pointer, Space does not turn it off", sounding.sound === "true" && sounding.focus === "sea", sounding);
await page.keyboard.press("KeyM");
await page.waitForTimeout(300);
await page.keyboard.press("Escape");
await page.waitForTimeout(500);
check("Esc closes it", !(await state(page)).help);
await page.keyboard.press("KeyH");
check("H opens it", (await state(page)).help);
await page.keyboard.press("Shift+Slash");
await page.waitForTimeout(500);
check("? on the keyboard closes it", !(await state(page)).help);

// ---- the keyboard alone
await page.locator(".hud-help").focus();
await page.keyboard.press("Enter");
const byKey = await state(page);
check("Enter on the ? opens it and the keyboard stays on the button", byKey.help && /hud-help/.test(byKey.focus ?? ""), byKey);
await page.keyboard.press("Tab");
const onLink = await state(page);
await page.keyboard.press("Tab");
const onClose = await state(page);
check("Tab goes from the ? to the way back to the museum, then to Close", onLink.focus === "help-museum" && onClose.focus === "help-close", [onLink.focus, onClose.focus]);
await page.keyboard.press("Enter");
await page.waitForTimeout(500);
const closed = await state(page);
check("Close, pressed from the keyboard, closes it and puts the keyboard back on the ?", !closed.help && /hud-help/.test(closed.focus ?? ""), closed);

// ---- it waits while the pointer is on it
await open(page, "lang=en");
const box = (await card(page)).box;
await page.waitForTimeout(2500);
await page.mouse.move((box.left + box.right) / 2, (box.top + box.bottom) / 2);
await page.mouse.move((box.left + box.right) / 2 + 6, (box.top + box.bottom) / 2 + 4, { steps: 3 });
await page.waitForTimeout((GREETING + 2) * 1000);
const held = await state(page);
check("it waits while the pointer is on it", held.help, held);
await page.mouse.move(200, 600);
const left = await untilGone(page, GREETING + 35);
const waiting = due(await events(page));
told.waiting = { ...waiting, stayedSeconds: +(waiting.closed - waiting.shown).toFixed(2), events: await events(page) };
check("and closes once the pointer has left it, after the time it still had", left >= 0 && waiting.pointers > 0 && waiting.due >= 0 && Math.abs(waiting.closed - waiting.due) < 0.4 && waiting.closed - waiting.shown > GREETING + 2, waiting);

// ---- with ?help=off it does not open by itself, and the ? still opens it
await open(page, "lang=en&help=off");
await page.waitForTimeout(800);
const quiet = await state(page);
await page.keyboard.press("KeyH");
check("with ?help=off it does not open by itself, and H still opens it", !quiet.help && (await state(page)).help, quiet);

// ---- each language: the card held open for its picture (?help=open), in a photograph of the sea (?t=)
const languages: Record<string, Card> = {};
for (const lang of LANGS) {
  await open(page, `lang=${lang}&help=open&t=12`);
  await page.waitForTimeout(600);
  const c = await card(page);
  languages[lang] = c;
  const rtl = lang === "ar" || lang === "ur";
  const full = c.lines.length === 10 && c.lines.every((l) => l.keys.length > 0 && l.does.trim().length > 0) && c.title.trim() && c.museumText.trim() && c.close.trim() && c.hint.trim() && c.button.label.trim();
  check(`${lang}: the card is whole, reads ${rtl ? "right to left" : "left to right"}, fits the window and links to the museum in ${lang}`,
    !!full && c.lang === lang && c.dir === (rtl ? "rtl" : "ltr") && !c.scrolls && !c.wide && c.box.left >= 0 && c.box.right <= c.window.w && c.box.bottom <= c.window.h && c.museum === `https://islam.museum/${lang}/` && c.button.text === (rtl ? "؟" : "?"),
    { dir: c.dir, box: c.box, scrolls: c.scrolls, wide: c.wide, museum: c.museum, lines: c.lines.length });
  // the keys stand as on the keyboard in every direction of writing: A, D, the left arrow, the right arrow, on one line
  const side = c.lines[2];
  check(`${lang}: A, D and the two arrows stand in the keyboard's order, on one line`,
    side?.keys.join(" ") === "A D ← →" && side.at.every(([x, y], k) => (k === 0 || x > side.at[k - 1]![0]) && y === side.at[0]![1]),
    side);
  await page.screenshot({ path: resolve(out, `controls-${lang}.png`) });
}
await desk.close();

// ---- a French keyboard: the browser is told that the key in W's place types Z, and so on
const french = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await french.addInitScript(`
  const azerty = new Map([["KeyW", "z"], ["KeyA", "q"], ["KeyQ", "a"], ["KeyS", "s"], ["KeyD", "d"], ["KeyE", "e"], ["KeyC", "c"], ["KeyF", "f"], ["KeyH", "h"], ["KeyM", ","]]);
  Object.defineProperty(navigator, "keyboard", { configurable: true, value: { getLayoutMap: () => Promise.resolve(azerty) } });
`);
const azerty = await french.newPage();
watch(azerty);
await open(azerty, "lang=fr&help=open&t=12");
await azerty.waitForTimeout(600);
const fr = await card(azerty);
const printed = fr.lines.map((l) => l.keys.join(" "));
check("on a French keyboard the card shows the letters printed there: Z to swim forward, Q and D to the sides, A to dive, and M still M",
  printed[0] === "Z ↑" && printed[1] === "S ↓" && printed[2] === "Q D ← →" && printed[3] === "Espace E" && printed[4] === "C A" && printed[8] === "M" && printed[9] === "? H", printed);
await azerty.screenshot({ path: resolve(out, "controls-fr-azerty.png") });
await french.close();
// (what this browser itself says of the keyboard it stands at, for the record)
const board = { own: null as unknown };

// ---- a narrow screen that is touched
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const small = await phone.newPage();
watch(small);
await open(small, "lang=en&help=open");
await small.waitForTimeout(600);
const narrow = await card(small);
check("on a narrow screen it fits the width and can be read to its end", !narrow.wide && narrow.box.left >= 0 && narrow.box.right <= narrow.window.w && narrow.box.bottom <= narrow.window.h, { box: narrow.box, window: narrow.window, scrolls: narrow.scrolls });
check("on a narrow screen no line's keys break onto a second line", narrow.lines.every((l) => l.at.every(([, y]) => y === l.at[0]![1])), narrow.lines.filter((l) => !l.at.every(([, y]) => y === l.at[0]![1])));
check("on a screen that is touched it says how a finger looks around and how the stick and buttons swim", !!narrow.touch && /finger/.test(narrow.touch) && /stick/.test(narrow.touch) && /buttons/.test(narrow.touch) && !/keyboard/.test(narrow.touch), narrow.touch);
await small.screenshot({ path: resolve(out, "controls-narrow-en.png") });
await small.keyboard.press("Escape");
await small.waitForTimeout(500);
const before = await state(small);
const touch = await phone.newCDPSession(small);
const finger = (type: string, x: number, y: number): Promise<unknown> => touch.send("Input.dispatchTouchEvent", { type: type as "touchStart", touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
await finger("touchStart", 120, 620);
for (let k = 1; k <= 12; k++) {
  await finger("touchMove", 120 + k * 12, 620);
  await small.waitForTimeout(16);
}
await finger("touchEnd", 264, 620);
await small.waitForTimeout(200);
const turned = await state(small);
check("a finger dragged across the sea turns the view", Math.abs(turned.pose.yaw - before.pose.yaw) > 0.2, { yaw: [+before.pose.yaw.toFixed(2), +turned.pose.yaw.toFixed(2)] });
const stickBox = await small.locator(".touch-stick").boundingBox();
const flightButtons = await small.locator(".touch-button").count();
check("the stick and the rise, dive and tow buttons are there", !!stickBox && flightButtons === 3, { stick: !!stickBox, buttons: flightButtons });
if (!stickBox) throw new Error("the touch stick is missing");
const stickAt = { x: stickBox.x + stickBox.width / 2, y: stickBox.y + stickBox.height / 2 };
await finger("touchStart", stickAt.x, stickAt.y);
await finger("touchMove", stickAt.x, stickAt.y - stickBox.height * 0.38);
await small.waitForTimeout(800);
await finger("touchEnd", stickAt.x, stickAt.y);
await small.waitForTimeout(200);
const swumByStick = await state(small);
const stickWent = Math.hypot(swumByStick.pose.x - turned.pose.x, swumByStick.pose.z - turned.pose.z);
check("a finger pushed up on the stick swims the diver", stickWent > 0.2, { metres: +stickWent.toFixed(2) });
const upBox = await small.locator(".touch-up").boundingBox();
if (!upBox) throw new Error("the rise button is missing");
await finger("touchStart", upBox.x + upBox.width / 2, upBox.y + upBox.height / 2);
await small.waitForTimeout(800);
await finger("touchEnd", upBox.x + upBox.width / 2, upBox.y + upBox.height / 2);
await small.waitForTimeout(200);
const risenByButton = await state(small);
check("the rise button lifts the diver", risenByButton.pose.y > swumByStick.pose.y + 0.1, { metres: +(risenByButton.pose.y - swumByStick.pose.y).toFixed(2) });
board.own = await small.evaluate("navigator.keyboard && navigator.keyboard.getLayoutMap ? navigator.keyboard.getLayoutMap().then((m) => ({ KeyW: m.get('KeyW'), KeyA: m.get('KeyA'), KeyQ: m.get('KeyQ'), KeyM: m.get('KeyM') }), (e) => String(e)) : 'the browser has no map of the keyboard'");
const lastInfo = await small.evaluate("(() => { const d = window.__DV__.info(); return { backend: d.backend, tier: d.tier }; })()");
await phone.close();

check("the page reported no error", errors.length === 0, errors);
const failed = checks.filter((c) => !c.ok);
const backend = (lastInfo as { backend?: unknown } | null)?.backend ?? null;
writeFileSync(resolve(out, "controls.json"), JSON.stringify({ taken: new Date().toISOString(), tier: q, window: headed ? "a window on the desk" : "none (headless Chrome)", backend, thisKeyboardAsTheBrowserTellsIt: board.own, greetingSeconds: GREETING, checks, whatHappenedToTheCard: told, languages, narrow, errors }, null, 1));
console.log(JSON.stringify({ out, checks: checks.length, failed: failed.map((c) => c.what), told }, null, 1));
await browser.close();
await served.close();
process.exit(failed.length ? 1 : 0);
