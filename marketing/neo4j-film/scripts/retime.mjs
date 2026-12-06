// Times the whole film from the voice. Reads the recorded lines (assets/audio/voice/lines.json, words.json) and the
// pacing in script/<lang>.json, works out when every line, cut, word-timed picture and sound effect falls, and writes
// those times into script/timeline.json, script/<lang>.json (each line's `at`), index.html and compositions/*.html.
// Run from this folder after scripts/voice.mjs and before scripts/build-beat.mjs and scripts/build-audio.mjs:
//   node scripts/retime.mjs [--lang en]
//
// The pacing (script file, `pace`): `open` is the breath between the opening lines, `shot` the silence between the
// lines of two product shots, `lead` how long a shot is on screen before its line starts, `hold` the end card.
// Cuts after the drop fall on the music's eighth notes (the beat is 120 a minute, anchored on the drop).
// Each composition holds its times in one object, `const T = /*T*/{...}/*T*/;`, which this script rewrites.
import { readFileSync, writeFileSync } from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const lang = arg("lang", "en"), r2 = (x) => Math.round(x * 100) / 100;
const script = JSON.parse(readFileSync(`script/${lang}.json`, "utf8"));
const lines = JSON.parse(readFileSync("assets/audio/voice/lines.json", "utf8")), heard = JSON.parse(readFileSync("assets/audio/voice/words.json", "utf8"));
const P = { open: [0.55, 0.6, 0.65, 0.55], drop: 0.5, shot: { l06: 1.6, l07: 1.6, l08: 1.2, l09: 1.3, l10: 1.2, l11: 1.0, l12: 1.0, l13: 0.8 }, lead: 0.3, url: 0.55, hold: 5.2, ...(script.pace ?? {}) };
const dur = (id) => lines[id].seconds;

// When a word starts inside its line (scripts/voice.mjs has already moved any word a recogniser put inside a pause).
const norm = (w) => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
const W = Object.fromEntries(script.lines.map((l) => [l.id, heard[l.id].map(([w, t]) => [norm(w), t])]));
const word = (id, re, nth = 1) => {
  const hit = W[id].filter(([w]) => new RegExp(`^(${re})$`, "i").test(w))[nth - 1];
  if (!hit) throw new Error(`${id}: the word "${re}" (${nth}) was not heard in: ${W[id].map((w) => w[0]).join(" ")}`);
  return hit[1];
};

// --- the lines and the cuts --------------------------------------------------------------------------------------
const at = {}, end = (id) => at[id] + dur(id);
at.l01 = 0.25;
["l02", "l03", "l04", "l05"].forEach((id, i) => { at[id] = r2(end(`l0${i + 1}`) + P.open[i]); });
const DROP = r2(end("l05") + P.drop), grid = (t) => r2(DROP + Math.round((t - DROP) / 0.25) * 0.25);
at.l06 = r2(DROP + 0.1);
const cut = { open: 0, scale: r2(at.l04 - 0.2), v3d: DROP };
const ORDER = [["whole", "l07"], ["years", "l08"], ["grid", "l09"], ["chain", "l10"], ["positions", "l11"], ["arabic", "l12"], ["agents", "l13"], ["end", "l14"]];
let prev = "l06";
for (const [scene, id] of ORDER) { cut[scene] = grid(end(prev) + P.shot[prev] - P.lead); at[id] = r2(cut[scene] + P.lead); prev = id; }
at.l15 = r2(end("l14") + P.url);
const DUR = Math.ceil((at.l15 + P.hold) * 2) / 2;
const scenes = ["open", "scale", "v3d", "whole", "years", "grid", "chain", "positions", "arabic", "agents", "end"];
const span = Object.fromEntries(scenes.map((s, i) => [s, [cut[s], r2((i + 1 < scenes.length ? cut[scenes[i + 1]] : DUR) - cut[s])]]));
const film = (id, re, nth) => r2(at[id] + word(id, re, nth)), local = (scene, id, re, nth) => r2(film(id, re, nth) - cut[scene]), len = (s) => span[s][1];

// --- what each composition is timed to (seconds from its own start) -------------------------------------------------
const T = {};
T.open = { a1: film("l01", "most"), a2: film("l01", "store"), a3: film("l01", "rows"), b0: r2(at.l02 - 0.08), b1: film("l02", "neo.*"), b2: film("l02", "stores"), b3: film("l02", "relationships"),
  c0: r2(at.l03 - 0.1), c1: film("l03", "how"), c2: film("l03", "think"), d0: r2(film("l03", "and") - 0.06), d1: film("l03", "what"), d2: film("l03", "and", 2), d3: film("l03", "facts"), dur: len("open") };
T.world = { neo: T.open.b1, dim: r2(T.open.c0 - 0.05), road: T.open.d3, pull: at.l04, drop: DROP, end: cut.end, dur: DUR };
// The two counts are heard as figures ("95,000") or as words, and they change with every sync of the database:
// match any ninety-something thousand and any hundred-and-something thousand, not one day's figure.
{ const n1 = local("scale", "l05", "9\\d.*|ninety.*"), nodes = local("scale", "l05", "nodes"), n2 = local("scale", "l05", "1\\d\\d.*|a|one|hundred"), rels = local("scale", "l05", "relationships");
  T.scale = { a1: local("scale", "l04", "14|fourteen"), a2: local("scale", "l04", "of"), a3: r2(local("scale", "l04", "into") - 0.25), b0: r2(at.l05 - 0.15 - cut.scale), n1, n1d: r2(Math.max(0.5, nodes - 0.1 - n1)), n1l: nodes, n2, n2d: r2(Math.max(0.5, rels - 0.1 - n2)), n2l: rels, dur: len("scale") }; }
{ const fact = r2(at.l06 - DROP + word("l06", "in") + 0.3), leg = r2(fact + 0.5);
  T.v3d = { click: 0.3, push: 0.75, h1: r2(at.l06 - DROP), h2: local("v3d", "l06", "in"), fact, leg, legStep: r2(Math.min(0.5, Math.max(0.12, (len("v3d") - 0.35 - leg) / 4))), dur: len("v3d") }; }
{ const enter = Math.max(2, local("whole", "l07", "fly")), vid = r2(enter - 1.9); // the recording presses Enter 1.9 s in, and clicks the field at 1.0 s
  T.whole = { vid, click: r2(vid + 1), enter, a1: local("whole", "l07", "see"), a2: local("whole", "l07", "records"), a3: local("whole", "l07", "at"), swap: r2(enter - 0.08), bfact: r2(enter + 0.45), dur: len("whole") }; }
T.years = { h1: local("years", "l08", "lay"), h2: local("years", "l08", "along"), dur: len("years") };
{ const c = r2(local("grid", "l09", "or") - 0.06), b2 = local("grid", "l09", "whole");
  T.grid = { cut: c, a1: local("grid", "l09", "read"), a2: local("grid", "l09", "grid"), b1: r2(c + 0.08), b2, bfact: r2(c + 0.3), bars: r2(Math.min(len("grid") - 1.4, b2 + 1.0)), dur: len("grid") }; }
T.chain = { h1: local("chain", "l10", "ask"), h2: local("chain", "l10", "scholars"), h3: local("chain", "l10", "connected"), travel: r2(local("chain", "l10", "and") - 0.1),
  s1: local("chain", "l10", "step.*"), fact: local("chain", "l10", "with"), dur: len("chain") };
{ const or = (f, d) => { try { return f(); } catch { return d; } }; // "step by step" may be heard as one word
  T.chain.s2 = or(() => local("chain", "l10", "by"), r2(T.chain.s1 + 0.3)); T.chain.s3 = or(() => local("chain", "l10", "step.*", 2), r2(T.chain.s1 + 0.55)); }
{ const no = local("positions", "l11", "no");
  T.positions = { h1: local("positions", "l11", "each"), h2: local("positions", "l11", "position"), travel: r2(no - 0.6), h3: no, ring: r2(no + 0.1), fact: r2(local("positions", "l11", "each") + 0.3), dur: len("positions") }; }
T.arabic = { h1: r2(local("arabic", "l12", "seven") - 0.04), h2: local("arabic", "l12", "languages"), dur: len("arabic") };
T.agents = { h1: local("agents", "l13", "ai"), h2: local("agents", "l13", "ask"), h3: r2(local("agents", "l13", "graph") + 0.15), ans: local("agents", "l13", "ask"), chips: local("agents", "l13", "through"), dur: len("agents") };
{ const b0 = r2(at.l15 - 0.15 - cut.end);
  T.end = { a1: local("end", "l14", "open"), a2: local("end", "l14", "open", 2), a3: local("end", "l14", "free"), b0, dur: len("end") }; }

// --- the clips inside each composition, and the sounds: [start, duration] by element id -----------------------------
const clip = { "world-canvas": [0, DUR],
  "op-a": [0, T.open.b0], "op-b": [T.open.b0, r2(T.open.c0 - T.open.b0)], "op-c": [T.open.c0, r2(T.open.d0 - T.open.c0)], "op-d": [T.open.d0, r2(len("open") - T.open.d0)],
  "sc-a": [0, T.scale.b0], "sc-b": [T.scale.b0, r2(len("scale") - T.scale.b0)],
  "v3d-film": [0, len("v3d")], "v3d-shade": [0, len("v3d")], "v3d-type": [0, len("v3d")], "v3d-point": [0, r2(T.v3d.click + 0.8)],
  "whole-still": [0, T.whole.vid], "whole-film": [T.whole.vid, r2(len("whole") - T.whole.vid)], "whole-shade": [0, len("whole")], "whole-ta": [0, T.whole.swap], "whole-tb": [T.whole.swap, r2(len("whole") - T.whole.swap)], "whole-point": [r2(T.whole.click - 0.7), 1.6],
  "years-page": [0, len("years")], "years-shade": [0, len("years")], "years-type": [0, len("years")],
  "grid-pagea": [0, T.grid.cut], "grid-pageb": [T.grid.cut, r2(len("grid") - T.grid.cut)], "grid-shade": [0, len("grid")], "grid-ta": [0, T.grid.cut], "grid-tb": [T.grid.cut, r2(len("grid") - T.grid.cut)],
  "chain-page": [0, len("chain")], "chain-shade": [0, len("chain")], "chain-type": [0, len("chain")], "chain-marks": [r2(T.chain.s1 - 0.1), r2(len("chain") - T.chain.s1 + 0.1)],
  "pos-page": [0, len("positions")], "pos-shade": [0, len("positions")], "pos-type": [0, len("positions")], "pos-mark": [r2(T.positions.ring - 0.08), r2(len("positions") - T.positions.ring + 0.08)],
  "ar-page": [0, len("arabic")], "ar-shade": [0, len("arabic")], "ar-type": [0, len("arabic")],
  "ag-type": [0, len("agents")], "ag-term": [0.1, r2(len("agents") - 0.1)],
  "en-a": [0, T.end.b0], "en-b": [T.end.b0, r2(len("end") - T.end.b0)] };
const host = { world: [0, DUR], ...span, "a-bed": [0, DUR] };
for (const l of script.lines) host[`v-${l.id}`] = [at[l.id], r2(dur(l.id) + 0.02)];
// effects: each starts so that its peak (given in seconds after its start) lands a frame after its picture
const fx = (id, t, peak, d) => { host[id] = [r2(Math.max(0, t - peak + 0.03)), d]; };
fx("a-rows", T.open.a3, 0.05, 2.1); fx("a-neo4j", T.open.b1, 0.36, 2.59);
fx("a-nodes", cut.scale + T.scale.n1 + T.scale.n1d, 0.1, 0.7); fx("a-rels", cut.scale + T.scale.n2 + T.scale.n2d, 0.1, 0.7);
fx("a-into-views", DROP, 0.16, 0.57); fx("a-click-turn", DROP + T.v3d.click, 0.03, 0.36); fx("a-click-find", cut.whole + T.whole.click, 0.03, 0.36);
fx("a-into-bench", cut.chain, 0.16, 0.57); fx("a-tools", cut.agents + T.agents.chips, 0.1, 0.7);
fx("a-riser", cut.end, 3.96, 4.4); fx("a-open", cut.end, 0.05, 2.1); fx("a-mark", at.l15, 0.36, 2.59);

// --- write ------------------------------------------------------------------------------------------------------
const setTimes = (html, map, file) => {
  for (const [id, [s, d]] of Object.entries(map)) {
    let n = 0;
    html = html.replace(new RegExp(`(<[^>]*\\bid="${id}"[^>]*?\\bdata-start=")[^"]*("[^>]*?\\bdata-duration=")[^"]*(")`), (m, a, b, c) => { n++; return `${a}${s}${b}${d}${c}`; });
    if (!n) throw new Error(`${file}: no element "${id}" with data-start and data-duration`);
  }
  return html;
};
const FILES = { world: ["world-canvas"], open: ["op-"], scale: ["sc-"], v3d: ["v3d-"], whole: ["whole-"], years: ["years-"], grid: ["grid-"], chain: ["chain-"], positions: ["pos-"], arabic: ["ar-"], agents: ["ag-"], end: ["en-"] };
for (const [name, prefixes] of Object.entries(FILES)) {
  const file = `compositions/${name}.html`; let html = readFileSync(file, "utf8");
  if (!/\/\*T\*\/[\s\S]*?\/\*T\*\//.test(html)) throw new Error(`${file}: no /*T*/ block`);
  html = html.replace(/\/\*T\*\/[\s\S]*?\/\*T\*\//, `/*T*/${JSON.stringify(T[name])}/*T*/`);
  html = setTimes(html, Object.fromEntries(Object.entries(clip).filter(([id]) => prefixes.some((p) => id.startsWith(p)))), file);
  writeFileSync(file, html);
}
{ let html = readFileSync("index.html", "utf8");
  html = setTimes(html, host, "index.html");
  html = html.replace(/(data-composition-id="main" data-start="0" data-duration=")[^"]*(")/, `$1${DUR}$2`).replace(/tl\.to\(\{\}, \{ duration: [\d.]+ \}, 0\);/, `tl.to({}, { duration: ${DUR} }, 0);`);
  writeFileSync("index.html", html); }
for (const l of script.lines) l.at = at[l.id];
script.seconds = DUR;
writeFileSync(`script/${lang}.json`, JSON.stringify(script, null, 2) + "\n");
const gaps = script.lines.slice(0, -1).map((l, i) => r2(at[script.lines[i + 1].id] - end(l.id)));
writeFileSync("script/timeline.json", JSON.stringify({ seconds: DUR, drop: DROP, lift: cut.chain, brk: cut.end, hit: at.l15, neo: T.open.b1, cuts: cut, lines: at, gaps, T }, null, 2) + "\n");
console.log(`film ${DUR} s; drop at ${DROP}; cuts ${scenes.map((s) => `${s} ${cut[s]}`).join(", ")}`);
console.log("lines:", script.lines.map((l) => `${l.id} ${at[l.id]}-${r2(end(l.id))}`).join("  "));
console.log("gaps between lines:", gaps.join(" "));
