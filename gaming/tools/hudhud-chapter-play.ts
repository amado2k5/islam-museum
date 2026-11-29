// Plays Hudhud's Chapter 1, the whole journey of thirteen rooms, from a fresh save to its end, with the keyboard alone,
// on this machine's local games host (tools/local-host.ts over dist/release; never a hosted address). Every action is a
// key: a control is given focus and Enter is pressed, as a keyboard player does after Tab; the bird flies to a thing
// when its button in the room's list is pressed. The game's test hook is only read, to know what the puzzle needs.
//
// In each room it asks the figure both questions, answers the young helper kindly, finds the feather, solves the puzzle
// and goes through the door to the next room. After every action it checks that focus is on a control and not on the
// page body, that every visible text has a contrast of 4.5:1 or more, that every control is at least 24×24 CSS pixels
// (WCAG 2.2 target size), that the page does not scroll sideways, and that no console error was written. After every
// room it loads the page again and goes on from the saved journey. axe-core (wcag2a, wcag2aa, wcag21aa, wcag22aa) runs on
// each room's first screen and after its first move.
//
// Hudhud's door refuses phones and headless browsers, so this runs a visible Chrome, as tools/atlas-play.ts does.
// Usage: npx tsx --tsconfig tsconfig.json tools/hudhud-chapter-play.ts <out dir>
//   HH_LANGS=ar,en (default all seven)   HH_SIZES=1440x900,1280x800 (default both)   HH_SCHEMES=light,dark (default both)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import { startLocalHost } from "./local-host";
import { leaveOpening } from "./hudhud-opening";
import { solve, type LightPuzzle } from "../games/hudhud/src/sim/light";
import { slipsOf } from "../games/hudhud/src/sim/collate";
import { JOURNEY } from "../games/hudhud/src/content/journey";

const outArg = process.argv[2];
if (!outArg) throw new Error("usage: hudhud-chapter-play.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const LANGS = (process.env.HH_LANGS ?? "ar,en,ur,fr,es,tr,id").split(",");
const SIZES = (process.env.HH_SIZES ?? "1440x900,1280x800").split(",").map((s) => s.split("x").map(Number) as [number, number]);
const SCHEMES = (process.env.HH_SCHEMES ?? "light,dark").split(",") as ("light" | "dark")[];
const SHOTS = new Set((process.env.HH_SHOTS ?? "ar,en").split(","));
const axe = readFileSync(resolve(import.meta.dirname, "../node_modules/axe-core/axe.min.js"), "utf8");
const strings = (l: string) => JSON.parse(readFileSync(resolve(import.meta.dirname, `../games/hudhud/i18n/${l}.json`), "utf8")) as Record<string, string>;
const EN = strings("en") as Record<string, unknown>;
const SAVE = "im.hudhud.save.v1";

const host = await startLocalHost();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1460,1000", "--window-position=0,0", "--force-device-scale-factor=1"] });
const problems: string[] = [];
const runs: Record<string, unknown>[] = [];
const axeFindings: Record<string, unknown>[] = [];

/** The checks made after every action: focus, contrast, target size and sideways scroll. */
const LOOK = `(() => {
  const rgb = (c) => { const m = (c.match(/[\\d.]+/g) || []).map(Number); if (m.length < 3) return null; return c.startsWith("color(") ? [m[0] * 255, m[1] * 255, m[2] * 255, m.length > 3 ? m[3] : 1] : [m[0], m[1], m[2], m.length > 3 ? m[3] : 1]; };
  const lum = (m) => { const v = m.slice(0, 3).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const mix = (f, b, a) => [f[0] * a + b[0] * (1 - a), f[1] * a + b[1] * (1 - a), f[2] * a + b[2] * (1 - a)];
  const bodyBg = () => { const c = rgb(getComputedStyle(document.body).backgroundColor); return c && c[3] > 0 ? c : rgb(getComputedStyle(document.documentElement).backgroundColor) || [255, 255, 255, 1]; };
  // The colour behind a text: every background up the tree, painted from the page up.
  const bg = (e) => { const layers = []; for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 0.99) break; } } let col = bodyBg(); for (let i = layers.length - 1; i >= 0; i--) col = [...mix(layers[i], col, layers[i][3]), 1]; return col; };
  const opacity = (e) => { let o = 1; for (let n = e; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o; };
  let worst = 99, where = "";
  for (const e of document.querySelectorAll("body *")) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (e.closest('[aria-hidden="true"], [hidden]')) continue;
    if ((e.tagName === "BUTTON" || e.tagName === "INPUT" || e.tagName === "SELECT") && e.disabled) continue;
    if (e.closest("button:disabled")) continue;
    const r = e.getBoundingClientRect(); if (r.width <= 1 || r.height <= 1) continue;
    const cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.display === "none") continue;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const fg = rgb(cs.color); if (!fg) continue;
    const back = bg(e);
    const shown = mix(fg, back, fg[3] * opacity(e));
    const a = lum(shown), b = lum(back);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < worst) { worst = ratio; where = e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().replace(/\\s+/g, ".") : "") + " " + JSON.stringify(e.textContent.trim().slice(0, 40)) + " " + cs.color + " on rgb(" + back.slice(0, 3).map(Math.round).join(",") + ")"; }
  }
  const small = [...document.querySelectorAll("button, input, select, a[href], [role=button], [tabindex]:not([tabindex='-1'])")].filter((e) => {
    if (e.closest('[hidden], [aria-hidden="true"]')) return false;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false;
    // A link inside a sentence is exempt from the target size (WCAG 2.5.8, "inline").
    if (e.tagName === "A" && e.closest("p, li") && getComputedStyle(e).display === "inline") return false;
    return r.width < 24 || r.height < 24;
  }).map((e) => e.tagName.toLowerCase() + " " + JSON.stringify((e.textContent || e.getAttribute("aria-label") || e.id || "").trim().slice(0, 30)) + " " + Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height));
  const a = document.activeElement;
  const focus = !a || a === document.body || a === document.documentElement ? "body" : a.tagName.toLowerCase() + (a.className && typeof a.className === "string" ? "." + a.className.trim().split(/\\s+/)[0] : "") + " " + JSON.stringify((a.textContent || a.getAttribute("aria-label") || "").trim().slice(0, 30));
  return { worst: Math.round(worst * 100) / 100, where, small, focus, wide: document.documentElement.scrollWidth > innerWidth + 1 };
})()`;

for (const scheme of SCHEMES)
  for (const [w, h] of SIZES)
    for (const lang of LANGS) {
      const tag = `${lang} ${w}x${h} ${scheme}`;
      const L = strings(lang);
      /** Every way this language says the lines of the game that begin with an English line (rooms share openings). */
      const sayAll = (english: string): RegExp => {
        const keys = Object.keys(EN).filter((k) => typeof EN[k] === "string" && (EN[k] as string).startsWith(english));
        const alts = keys.map((k) => (typeof L[k] === "string" ? L[k]! : (EN[k] as string))).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
        return new RegExp(alts.length ? alts.join("|") : english);
      };
      /** The words a player sees for an English line of the game, in this language. */
      const say = (english: string): string => {
        const key = Object.keys(EN).find((k) => EN[k] === english) ?? Object.keys(EN).find((k) => typeof EN[k] === "string" && (EN[k] as string).startsWith(english));
        return key && typeof L[key] === "string" ? L[key]! : english;
      };
      const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: scheme, bypassCSP: true });
      await context.addInitScript({ content: axe });
      const page: Page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      const hk = <T>(body: string): Promise<T> => page.evaluate(`(() => { const h = window.__HH__; ${body} })()`) as Promise<T>;
      const until = (cond: string, timeout = 15000) => page.waitForFunction(`(() => { const h = window.__HH__; try { return ${cond}; } catch { return false; } })()`, undefined, { timeout });
      let actions = 0, worst = 99, where = "";
      const onBody: string[] = [];
      const small = new Set<string>();
      let wide = false;
      let room = "start";
      let axeNext = false;
      const look = async (what: string) => {
        actions++;
        const r = (await page.evaluate(LOOK)) as { worst: number; where: string; small: string[]; focus: string; wide: boolean };
        if (r.worst < worst) { worst = r.worst; where = `${room}: ${r.where}`; }
        for (const x of r.small) small.add(`${room}: ${x}`);
        if (r.focus === "body") onBody.push(`${room}: ${what}`);
        if (r.wide) wide = true;
      };
      const runAxe = async (state: string) => {
        const res = (await page.evaluate(`window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }, resultTypes: ["violations"] })`)) as { violations: { id: string; impact: string | null; help: string; nodes: { target: string[]; html: string; failureSummary?: string }[] }[] };
        for (const v of res.violations) for (const n of v.nodes) axeFindings.push({ tag, room, state, rule: v.id, impact: v.impact, help: v.help, element: n.target.join(" "), html: n.html.slice(0, 200), summary: (n.failureSummary ?? "").replace(/\s+/g, " ").slice(0, 240) });
      };
      /** Focus a control and press Enter, as a keyboard player does. */
      const press = async (selector: string | ReturnType<Page["locator"]>, what: string) => {
        const loc = typeof selector === "string" ? page.locator(selector).filter({ visible: true }).first() : selector;
        await loc.focus({ timeout: 8000 });
        await page.keyboard.press("Enter");
        await page.waitForTimeout(120);
        await look(what);
      };
      /** A thing in the room, touched by its button in the room's list: the bird flies there. */
      const touch = async (id: string, cond: string, timeout = 15000) => {
        await press(`button[data-thing="${id}"]`, `touch ${id}`);
        await until(cond, timeout);
        await page.waitForTimeout(150);
        await look(`after ${id}`);
        if (axeNext) {
          axeNext = false;
          await runAxe("after one move");
        }
      };
      /** Goes through a conversation with Enter, choosing the asked-for answers in order (the last choice otherwise). */
      const talk = async (state: string, picks: (string | number)[] = []) => {
        const left = [...picks];
        for (let i = 0; i < 40 && (await hk<boolean>(`return ${state}.talk !== null;`)); i++) {
          await page.waitForTimeout(300);
          const choices = page.locator(".talk .choices button").filter({ visible: true });
          const n = await choices.count();
          if (n > 0) {
            const want = left.shift();
            const pick = typeof want === "number" ? choices.nth(want) : want ? choices.filter({ hasText: sayAll(want) }).first() : choices.last();
            if (want !== undefined && typeof want === "string" && (await pick.count()) === 0) throw new Error(`no choice "${say(want)}" (${want})`);
            await press(pick, "a choice in a talk");
          } else {
            const next = page.locator(".talk button.primary").filter({ visible: true }).first();
            if ((await next.count()) === 0) { await page.waitForTimeout(300); continue; }
            await press(next, "next line");
          }
        }
        await page.waitForTimeout(200);
      };
      const door = async () => {
        await press(page.locator("button").filter({ visible: true, hasText: say("Go through the door") }).first(), "the door");
      };
      /** The hook each room is read through, by its quest. */
      const HOOK: Record<string, string> = {
        "w03q1-ibn-al-haytham": "h.state()",
        "w01q3-al-tusi": "h.tusi()",
        "w02q1-al-jazari": "h.jazari()",
        "w02q2-al-khwarizmi": "h.khwarizmi()",
        "w02q3-al-kindi": "h.kindi()",
        "w03q4-al-idrisi": "h.idrisi()",
        "w04q4-al-razi": "h.razi()",
        "w05q3-karima-al-marwaziyya": "h.karima()",
        "w06q1-ibn-battuta": "h.battuta()",
        "w07q3-coffee": "h.coffeeRoom()",
        "w08q2-alhambra": "h.alhambra()",
        "w09q1-al-jahiz": "h.jahizRoom()",
        "w10q5-samarqand": "h.samarkand()",
      };
      const opened = (quest: string) => (quest === JOURNEY[0] ? "h.where() !== null && h.state().done === false" : `${HOOK[quest]} !== null && h.where() !== null`);
      /** The figure's two questions, the kind answer to the helper, and the feather. */
      const people = async (s: string, figure: string, asks: string[], helper: string, kind: string, feather: string) => {
        await touch(figure, `${s}.talk !== null`);
        await talk(s, asks);
        await touch(helper, `${s}.talk !== null`);
        await talk(s, [kind]);
        await touch(feather, `${s}.flags.includes('feather')`);
        await talk(s);
      };
      const PLAY: Record<string, (s: string) => Promise<void>> = {
        async "w03q1-ibn-al-haytham"(s) {
          await touch("scholar", `${s}.talk !== null`);
          await talk(s, [0, 0, 1]);
          await touch("cat", `${s}.talk !== null`);
          await talk(s);
          const plan = solve(await hk<LightPuzzle>("return h.state().puzzle;"));
          for (const id of plan.ids) {
            const turns = await hk<number>("return h.state().turns;");
            await touch(`mirror-${id}`, `h.state().turns === ${turns + 1}`);
          }
          await until("h.state().restored", 15000);
          await page.waitForTimeout(1300);
          await talk(s);
          await touch("cord", "true");
          await page.waitForTimeout(1200);
          await talk(s);
          await touch("cord", "true");
          await page.waitForTimeout(600);
          await touch("feather", "h.goals().feather === true || h.state().flags.includes('feather')", 20000).catch(() => undefined);
          await talk(s);
          await touch("page", "h.state().done");
          await page.waitForTimeout(700);
          await talk(s);
        },
        async "w01q3-al-tusi"(s) {
          await people(s, "tusi", ["Ask why he looked for a model", "Ask about the observatory"], "girl", "Do not be afraid", "shelf");
          await touch("lever-speed", `${s}.setting.k === 2`);
          await touch("lever-dir", `${s}.setting.d === -1`);
          await touch("crank", `${s}.turned === 1`);
          await until(`${s}.doorLit`, 20000);
          await page.waitForTimeout(600);
          await talk(s);
        },
        async "w02q1-al-jazari"(s) {
          await people(s, "jazari", ["Ask about the float", "Ask about the balls"], "apprentice", "It is all right", "box");
          type Jr = { puzzle: { places: (string | null)[]; parts: { id: string }[] }; moves: number };
          for (const [place, part] of ["float", "falcon", "dragon", "vessel", "bowl"].entries()) {
            const st = await hk<Jr>(`return ${s};`);
            if (st.puzzle.places[place] === part) continue;
            const at = st.puzzle.places.indexOf(part);
            const spares = st.puzzle.parts.map((x) => x.id).filter((id) => !st.puzzle.places.includes(id));
            await touch(at >= 0 ? `place-${at + 1}` : `spare-${spares.indexOf(part) + 1}`, `${s}.carrying === ${JSON.stringify(part)}`);
            await touch(`place-${place + 1}`, `${s}.moves === ${st.moves + 1}`);
          }
          await touch("lever", `${s}.last !== null`);
          await until(`${s}.doorLit`, 20000);
          await page.waitForTimeout(600);
          await talk(s);
        },
        async "w02q2-al-khwarizmi"(s) {
          await people(s, "khwarizmi", ["Ask how he wrote problems", "Ask about the two operations"], "child", "It is all right", "box");
          await touch("restore-left-number", `${s}.moves === 1`);
          await touch("weight-things", `${s}.moves === 2`);
          await touch("scoop", `${s}.done`);
          await until(`${s}.doorLit`, 20000);
          await page.waitForTimeout(600);
          await talk(s);
        },
        async "w02q3-al-kindi"(s) {
          await people(s, "kindi", ["Ask how to begin", "Ask about short messages"], "messenger", "It is all right", "page");
          const key = await hk<Record<string, string>>(`return ${s}.puzzle.key;`);
          for (const [mark, sign] of Object.entries(key)) {
            if ((await hk<Record<string, string>>(`return ${s}.guess;`))[mark] === sign) continue;
            await touch(`token-${sign}`, `${s}.carrying === ${JSON.stringify(sign)}`);
            await touch(`slot-${mark}`, `${s}.carrying === null && ${s}.guess[${JSON.stringify(mark)}] === ${JSON.stringify(sign)}`);
          }
          await touch("bell", `${s}.done`);
          await until(`${s}.doorLit`, 20000);
          await page.waitForTimeout(600);
          await talk(s);
        },
        async "w03q4-al-idrisi"(s) {
          await people(s, "idrisi", ["Ask about his book", "Ask about the maps"], "helper", "It is all right", "stack");
          type Is = { grid: string[]; solution: string[]; moves: number; done: boolean; style: string };
          for (let i = 0; i < 30; i++) {
            const st = await hk<Is>(`return ${s};`);
            if (st.done) break;
            const p = st.grid.findIndex((id, k) => id !== st.solution[k]);
            if (p < 0) break;
            await touch(`place-${p}`, `${s}.lifted === ${p}`);
            await touch(`place-${st.grid.indexOf(st.solution[p]!)}`, `${s}.moves === ${st.moves + 1} || ${s}.done`);
          }
          if ((await hk<Is>(`return ${s};`)).style === "challenge") await touch("lamp", `${s}.done`);
          await until(`${s}.doorLit`, 20000);
          await page.waitForTimeout(600);
          await talk(s);
        },
        async "w04q4-al-razi"(s) {
          await people(s, "razi", ["Ask about his notebooks", "Ask about what he saw himself"], "child", "It is all right", "bundle");
          await rowOrder(s, "frame");
        },
        async "w05q3-karima-al-marwaziyya"(s) {
          await people(s, "karima", ["Ask who Karima was", "Ask about her book"], "boy", "You spoiled nothing.", "stack");
          const slips = slipsOf((await hk<{ puzzle: Parameters<typeof slipsOf>[0] }>(`return ${s};`)).puzzle);
          for (const x of slips) {
            const n = await hk<number>(`return ${s}.marks.length;`);
            await touch(`sign-${x.copy}-${x.place}`, `${s}.marks.length === ${n + 1} || ${s}.done`);
          }
          await until(`${s}.doorLit`, 20000);
          await page.waitForTimeout(600);
          await talk(s);
        },
        async "w06q1-ibn-battuta"(s) {
          await people(s, "ibn", ["Ask when he set out", "Ask who wrote his journey down"], "child", "Do not be afraid.", "saddlebag");
          for (let i = 0; i < 40 && !(await hk<boolean>(`return ${s}.doorLit;`)); i++) {
            const st = await hk<{ at: number; stage: { road: string[] }; done: boolean }>(`return ${s};`);
            if (st.done || st.at >= st.stage.road.length) { await page.waitForTimeout(500); continue; }
            await touch(`bead-${st.stage.road[st.at]}`, `${s}.at === ${st.at + 1} || ${s}.doorLit || ${s}.stage.road[0] !== ${JSON.stringify(st.stage.road[0])}`);
          }
          await until(`${s}.doorLit`, 20000);
          await page.waitForTimeout(600);
          await talk(s);
        },
        async "w07q3-coffee"(s) {
          await people(s, "keeper", ["Ask who brought coffee", "Ask about the tree and the name"], "child", "It is all right.", "box");
          await sortAll(s);
        },
        async "w08q2-alhambra"(s) {
          await people(s, "waterkeeper", ["Ask about the water", "Ask about the courts"], "girl", "Yes. We will turn the pieces together until the water runs.", "rim");
          type Ah = { moves: number; done: boolean; cells: { kind: string; turn: number }[]; wet: Record<string, number> };
          const per = (k: string) => (k === "cross" || k === "blank" ? 1 : k === "straight" ? 2 : 4);
          for (let i = 0; i < 60; i++) {
            const st = await hk<Ah>(`return ${s};`);
            const p = st.cells.findIndex((c, k) => st.wet[String(k)] !== undefined && c.turn % per(c.kind) !== st.wet[String(k)]);
            if (p < 0 || st.done) break;
            await touch(`place-${p}`, `${s}.moves === ${st.moves + 1}`);
          }
          await until(`${s}.doorLit`, 20000);
          await page.waitForTimeout(1200);
          await talk(s);
        },
        async "w09q1-al-jahiz"(s) {
          await people(s, "jahiz", ["Ask about his division of animals", "Ask about the birds"], "girl", "It is all right.", "basket");
          await sortAll(s);
        },
        async "w10q5-samarqand"(s) {
          await people(s, "maker", ["Ask about the old report", "Ask how paper was made"], "child", "It is all right", "mould");
          await rowOrder(s, "bell");
        },
      };
      /** The two row rooms (al-Razi's leaves, the paper of Samarkand): the order each takes what the one before gives. */
      async function rowOrder(s: string, ring: string) {
        type Rz = { places: string[]; moves: number; puzzle: { start: string; parts: { id: string; takes: string; gives: string }[] } };
        const st0 = await hk<Rz>(`return ${s};`);
        const want: string[] = [];
        let carrying = st0.puzzle.start;
        for (let i = 0; i < st0.places.length; i++) {
          const part = st0.puzzle.parts.find((p) => p.takes === carrying && !want.includes(p.id))!;
          want.push(part.id);
          carrying = part.gives;
        }
        for (let i = 0; i < 20; i++) {
          const st = await hk<Rz>(`return ${s};`);
          const p = st.places.findIndex((id, k) => id !== want[k]);
          if (p < 0) break;
          await touch(`place-${p}`, `${s}.lifted === ${p}`);
          await touch(`place-${st.places.indexOf(want[p]!)}`, `${s}.moves === ${st.moves + 1}`);
        }
        await touch(ring, `${s}.runs >= 1`);
        await until(`${s}.doorLit`, 25000);
        await page.waitForTimeout(600);
        await talk(s);
      }
      /** The two sorting rooms (coffee, al-Jahiz): every card carried to its place, then the bell. */
      async function sortAll(s: string) {
        const st = await hk<{ items: string[]; answer: Record<string, string> }>(`return ${s};`);
        for (const item of st.items) {
          await touch(`card-${item}`, `${s}.carrying === ${JSON.stringify(item)}`);
          await touch(`group-${st.answer[item]}`, `${s}.carrying === null && ${s}.placed[${JSON.stringify(item)}] === ${JSON.stringify(st.answer[item])}`);
        }
        await touch("bell", `${s}.doorLit`);
        await page.waitForTimeout(600);
        await talk(s);
      }

      const url = `${host.base}/hudhud/?lang=${lang}&music=off`;
      const load = async () => {
        await page.goto(url);
        await until("h && (h.ready || h.error)", 60000);
        const err = await hk<string | null>("return h.error;");
        if (err) throw new Error(`the game did not start: ${err}`);
        await leaveOpening(page);
      };
      const savedAt = () => page.evaluate(`(() => { const s = JSON.parse(localStorage.getItem(${JSON.stringify(SAVE)}) || "null"); return s ? (s.slots[s.slot]?.journey?.at ?? null) : null; })()`) as Promise<number | null>;
      const finished: string[] = [];
      const reloads: { after: string; at: number | null; resumed: boolean }[] = [];
      const t0 = Date.now();
      try {
        await load();
        const dir = await page.evaluate("document.documentElement.dir");
        if (dir !== (lang === "ar" || lang === "ur" ? "rtl" : "ltr")) problems.push(`${tag}: the page's direction is ${dir}`);
        await look("the Atlas");
        await runAxe("the Atlas");
        await press(".hub .journey-btn", "begin the journey");
        for (const [i, quest] of JOURNEY.entries()) {
          room = quest;
          const s = HOOK[quest]!;
          await until(opened(quest), 30000);
          await page.waitForTimeout(900);
          await look("room open");
          await runAxe("first screen");
          await talk(s);
          const before = actions;
          axeNext = true;
          await PLAY[quest]!(s);
          if (actions === before) throw new Error("nothing was played");
          if (!(await hk<boolean>(`return ${quest === JOURNEY[0] ? "h.state().done" : `${s}.doorLit`};`))) throw new Error("the room is not finished");
          if (SHOTS.has(lang) && ((w === 1440 && scheme === "light") || (w === 1280 && scheme === "dark"))) await page.screenshot({ path: resolve(out, `hudhud-${lang}-${w}x${h}-${scheme}-${String(i + 1).padStart(2, "0")}-${quest}.png`) });
          await door();
          finished.push(quest);
          if (i + 1 < JOURNEY.length) {
            // The save survives a reload: the page is loaded again and the journey goes on from the next room.
            await until(opened(JOURNEY[i + 1]!), 30000);
            const at = await savedAt();
            await load();
            let resumed = false;
            if (!(await hk<boolean>(`return ${opened(JOURNEY[i + 1]!)};`))) {
              await press(".hub .journey-btn", "continue the journey");
              resumed = true;
            }
            reloads.push({ after: quest, at, resumed });
            if (at !== i + 1) problems.push(`${tag}: after ${quest} and a reload the journey stood at ${at}, not ${i + 1}`);
          }
        }
        await until("!document.querySelector('.hub').hidden", 20000);
        await look("the end of the journey");
        if (SHOTS.has(lang)) await page.screenshot({ path: resolve(out, `hudhud-${lang}-${w}x${h}-${scheme}-end.png`) });
        const at = await savedAt();
        await load();
        if ((await savedAt()) !== at || at !== JOURNEY.length) problems.push(`${tag}: at the end the saved journey stood at ${at}`);
      } catch (e) {
        problems.push(`${tag}: in ${room}: ${String(e).split("\n")[0]}`);
        await page.screenshot({ path: resolve(out, `hudhud-${lang}-${w}x${h}-${scheme}-failure.png`) }).catch(() => undefined);
      }
      if (finished.length !== JOURNEY.length) problems.push(`${tag}: ${finished.length} of ${JOURNEY.length} rooms finished`);
      if (onBody.length) problems.push(`${tag}: focus on the page body ${onBody.length} times: ${[...new Set(onBody)].slice(0, 8).join("; ")}`);
      if (worst < 4.5) problems.push(`${tag}: contrast ${worst} at ${where}`);
      if (small.size) problems.push(`${tag}: targets under 24px: ${[...small].slice(0, 8).join("; ")}`);
      if (wide) problems.push(`${tag}: the page scrolls sideways`);
      if (errors.length) problems.push(`${tag}: console: ${[...new Set(errors)].slice(0, 5).join(" | ")}`);
      runs.push({ tag, rooms: finished.length, actions, contrast: worst, focusOnBody: onBody.length, reloads: reloads.length, seconds: Math.round((Date.now() - t0) / 1000) });
      console.log(JSON.stringify(runs.at(-1)));
      await context.close();
    }
await browser.close();
await host.close();
const axeByRule: Record<string, number> = {};
for (const f of axeFindings) axeByRule[f.rule as string] = (axeByRule[f.rule as string] ?? 0) + 1;
const report = { base: host.base, ran: new Date().toISOString(), machine: `${process.platform} ${process.arch}`, runs: runs.length, problems, axe: { findings: axeFindings.length, byRule: axeByRule }, detail: runs, axeFindings };
writeFileSync(resolve(out, "hudhud-chapter-play.json"), `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify({ runs: runs.length, problems, axe: report.axe }, null, 1));
process.exit(problems.length || axeFindings.length ? 1 : 0);
