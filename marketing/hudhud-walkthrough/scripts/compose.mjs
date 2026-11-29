// Composes the Hudhud films of one language from the recording and the voice, with ffmpeg; cards and captions are
// HTML drawn by Chromium.
//   node scripts/compose.mjs <ar|en> [wide] [tall]
// Reads footage/<lang>/film.mp4 and cues.json, voice/<lang>/<id>.wav (or, once they have come, the outside voice's
// files: VOICE_DIR=<dir with <lang>-NNN.mp3> and map.json, see export_jsonl.mjs), and the museum's game soundtrack
// (gaming/media/music/, the six tracks the games play; Hudhud opens with "The First Light"). Writes renders/<lang>/:
//   - hudhud-walkthrough-<lang>-16x9.mp4: the whole journey, the page as the player sees it, no captions burned in;
//   - hudhud-walkthrough-<lang>-9x16.mp4: a highlights cut under three minutes, the stage only, captions burned in;
//   - an .srt for each, a thumbnail and the end cards.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const ROOT = new URL("..", import.meta.url).pathname;
const BRAND = new URL("../../place-walkthrough/assets/", import.meta.url).href;
const FONTS = new URL("../../arabiyya-walkthrough/assets/fonts/", import.meta.url).href;
const MUSIC_DIR = new URL("../../../gaming/media/music/", import.meta.url).pathname;
const [lang, ...want] = process.argv.slice(2);
const shapes = want.length ? want : ["wide", "tall"];
const AR = lang === "ar";
const script = JSON.parse(readFileSync(`${ROOT}script/${lang}.json`, "utf8"));
const rec = JSON.parse(readFileSync(`${ROOT}footage/${lang}/cues.json`, "utf8"));
const BUILD = `${ROOT}build/${lang}/`, OUT = `${ROOT}renders/${lang}/`;
mkdirSync(BUILD + "cards", { recursive: true }); mkdirSync(OUT, { recursive: true });
const END = 8;
const total = +(rec.seconds + END).toFixed(3);
const PLAY = `games.islam.museum/hudhud/?lang=${lang}`;
const DISCLOSE_EN = "Narration: AI-generated voice; a dramatised play-through.";
const DISCLOSE_AR = "السرد: صوت مولَّد بالذكاء الاصطناعي؛ جولة لعب مُمثَّلة.";
const TITLE = AR ? "هدهد: أطلس العجائب" : "Hudhud: The Atlas of Wonders";
const ff = (args) => { const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { encoding: "utf8", maxBuffer: 1 << 26 }); if (r.status !== 0) throw new Error(r.stderr.slice(-2000)); };
const dur = (f) => +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim();

// The voice file of each cue: the outside voice's if VOICE_DIR is given, else the local one.
const outside = process.env.VOICE_DIR ? Object.fromEntries(Object.entries(JSON.parse(readFileSync(`${process.env.VOICE_DIR}/../map.json`, "utf8"))).map(([k, v]) => [v, `${process.env.VOICE_DIR}/${k}.mp3`])) : null;
const voiceOf = (id) => (outside ? outside[id] : `${ROOT}voice/${lang}/${id}.wav`);

// ------------------------------------------------------------------ captions
function chunks(text, max = AR ? 48 : 56) {
  const parts = text.split(/(?<=[.!?…؟]["”]?)\s+/).map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) {
    if (out.length && (out[out.length - 1] + " " + p).length <= max * 0.75) { out[out.length - 1] += " " + p; continue; }
    if (p.length <= max) { out.push(p); continue; }
    let cur = "";
    for (const w of p.split(/\s+/)) { if ((cur + " " + w).trim().length > max && cur) { out.push(cur.trim()); cur = w; } else cur = (cur + " " + w).trim(); }
    if (cur) out.push(cur);
  }
  return out;
}
const capsOf = (cues) => {
  const caps = [];
  for (const c of cues) {
    const pieces = chunks(c.show), len = pieces.reduce((a, p) => a + p.length, 0);
    let t = c.t;
    for (const p of pieces) { caps.push({ text: p, from: +t.toFixed(3), to: +(c.t + c.dur + 0.3).toFixed(3) }); t += (c.dur * p.length) / len; }
  }
  for (let i = 0; i < caps.length - 1; i++) caps[i].to = Math.min(caps[i].to, caps[i + 1].from);
  return caps;
};
const srtTime = (s) => { const ms = Math.round(s * 1000); return `${String(Math.floor(ms / 3600000)).padStart(2, "0")}:${String(Math.floor(ms / 60000) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
const srtOf = (caps, end) => caps.map((c, i) => `${i + 1}\n${srtTime(c.from)} --> ${srtTime(c.to)}\n${c.text}\n`).join("\n")
  + `\n${caps.length + 1}\n${srtTime(end + 0.3)} --> ${srtTime(end + END - 0.2)}\n${AR ? DISCLOSE_AR : DISCLOSE_EN}\n`;

// ------------------------------------------------------------------ the highlights of the vertical cut
// Each highlight is a stretch of play around one of her lines: from a little before it to a little after, so that
// what she speaks of is seen happening. The choice is by line id, the same in both languages.
const HIGH = ["opening.panel-2", "atlas.explorer", "workshop.first-flight", "workshop.solved", "couple.solved", "clock.clock-running", "clock.solved",
  "algebra.solved", "cipher.solved", "sheets.solved", "leaves.solved", "collate.solved", "route.puzzle-start", "route.solved", "coffee.room-open",
  "channels.puzzle-middle", "channels.solved", "sort.solved", "paper.room-open", "paper.solved", "end.end"];
const segs = [];
for (const id of HIGH) {
  const c = rec.cues.find((k) => k.id === id);
  if (!c) continue;
  const from = Math.max(0, c.t - (id.endsWith("solved") ? 4 : 1.2)), to = Math.min(rec.seconds, c.t + c.dur + 1.6);
  segs.push({ from, to, cues: [c] });
}
// Under three minutes with its end card: while too long, the highlights in DROP are left out, in that order.
const DROP = ["clock.clock-running", "algebra.solved", "collate.solved", "leaves.solved", "channels.puzzle-middle", "coffee.room-open", "sort.solved", "cipher.solved"];
for (const id of DROP) {
  if (segs.reduce((a, s) => a + s.to - s.from, 0) + END <= 178) break;
  const i = segs.findIndex((s) => s.cues[0].id === id);
  if (i >= 0) segs.splice(i, 1);
}
let tallLen = 0;
const tallCues = [];
for (const s of segs) { for (const c of s.cues) tallCues.push({ ...c, t: tallLen + (c.t - s.from) }); tallLen += s.to - s.from; }
tallLen = +tallLen.toFixed(3);

const capsWide = capsOf(rec.cues), capsTall = capsOf(tallCues);
writeFileSync(`${OUT}hudhud-walkthrough-${lang}-16x9.${lang}.srt`, srtOf(capsWide, rec.seconds));
writeFileSync(`${OUT}hudhud-walkthrough-${lang}-9x16.${lang}.srt`, srtOf(capsTall, tallLen));

// ------------------------------------------------------------------ cards
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const CSS = `@font-face{font-family:Inter;font-weight:500;src:url(${BRAND}fonts/inter-latin-500-normal.woff2)}
@font-face{font-family:Inter;font-weight:600;src:url(${BRAND}fonts/inter-latin-600-normal.woff2)}
@font-face{font-family:Serif;font-weight:600;src:url(${BRAND}fonts/source-serif-4-latin-600-normal.woff2)}
@font-face{font-family:Naskh;font-weight:600;src:url(${FONTS}noto-naskh-arabic-arabic-600-normal.woff2)}
@font-face{font-family:Naskh;font-weight:700;src:url(${FONTS}noto-naskh-arabic-arabic-700-normal.woff2)}
*{margin:0;box-sizing:border-box} body{font-family:Inter,Naskh,sans-serif;color:#f3ecdc;background:transparent;-webkit-font-smoothing:antialiased}
.ar{font-family:Naskh,serif;direction:rtl}
.bg{background:#0d1b33 radial-gradient(ellipse at 70% 20%,#1d3358 0%,#0b1528 65%)}
.lattice{position:absolute;inset:0;opacity:.07;background:url(${BRAND}brand/lattice.svg);background-size:120px}
.k{color:#f2b544;letter-spacing:.14em;text-transform:uppercase;font-weight:600}
h1{font-family:Serif,Naskh,serif;font-weight:600;line-height:1.1}
.cap{display:inline-block;background:rgba(8,14,28,.88);border:2px solid rgba(242,181,68,.6);border-radius:22px;font-weight:600;line-height:1.35}`;
const endCard = (w, hgt) => {
  const big = w > hgt;
  const lines = AR
    ? `<h1 class="ar" style="font-size:${big ? 86 : 96}px;margin-top:30px">${TITLE}</h1>
       <div class="ar" style="font-size:${big ? 36 : 42}px;margin-top:16px;color:#d9d3c3">لعبة مجانية في المتصفح من islam.museum، صنعها وكلاء ذكاء اصطناعي. نموذج أولي: بُنيت ثلاث عشرة صفحة من خمسين.</div>`
    : `<h1 style="font-size:${big ? 84 : 92}px;margin-top:30px">${TITLE}</h1>
       <div style="font-size:${big ? 34 : 40}px;margin-top:16px;color:#d9d3c3">A free browser game from islam.museum, made with AI agents. A prototype: 13 of its 50 pages are built.</div>`;
  return `<div class="bg" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 ${big ? 180 : 70}px"><div class="lattice"></div>
    <img src="${BRAND}brand/mark-512.png" style="width:${big ? 140 : 180}px;position:relative">
    <div style="position:relative">${lines}</div>
    <div style="font-size:${big ? 42 : 46}px;margin-top:34px;color:#f2b544;font-weight:600;position:relative">${PLAY}</div>
    <div style="font-size:${big ? 30 : 34}px;margin-top:${big ? 50 : 80}px;padding:18px 30px;border:2px solid rgba(242,181,68,.6);border-radius:16px;position:relative;line-height:1.5">
      ${AR ? `<div class="ar">${DISCLOSE_AR}</div>` : ""}<div>${DISCLOSE_EN}</div></div>
    <div style="font-size:${big ? 22 : 26}px;margin-top:24px;color:#a9b0bf;position:relative">${AR ? '<span class="ar">سُجِّلت من نسخة محلية من اللعبة. الموسيقى: موسيقى ألعاب المتحف.</span><br>' : ""}Recorded from a local build of the game. Music: the museum's own game soundtrack.</div>
  </div>`;
};
const pages = {
  "end-wide": [1920, 1080, endCard(1920, 1080)],
  "end-tall": [1080, 1920, endCard(1080, 1920)],
  "bg-tall": [1080, 1920, `<div class="bg" style="position:absolute;inset:0"><div class="lattice"></div>
    <div style="position:absolute;left:0;right:0;top:120px;text-align:center"><div class="k" style="font-size:28px">islam.museum · ${AR ? "ألعاب المتحف" : "museum games"}</div>
    <h1 class="${AR ? "ar" : ""}" style="font-size:${AR ? 80 : 70}px;margin-top:14px">${TITLE}</h1>
    <div class="${AR ? "ar" : ""}" style="font-size:38px;margin-top:12px;color:#d9d3c3">${AR ? "الرحلة كلها: ثلاث عشرة غرفة" : "The whole journey: thirteen rooms"}</div></div></div>`],
  thumb: [1280, 720, `<div class="bg" style="position:absolute;inset:0"><div class="lattice"></div>
    <img src="THUMB" style="position:absolute;right:40px;top:60px;width:760px;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 0 3px rgba(242,181,68,.6)">
    <div style="position:absolute;left:50px;top:110px;width:430px" class="${AR ? "ar" : ""}">
      <div class="k" style="font-size:22px">islam.museum</div>
      <h1 style="font-size:${AR ? 72 : 62}px;margin-top:14px">${AR ? "هدهد" : "Hudhud"}</h1>
      <div style="font-size:${AR ? 36 : 30}px;margin-top:10px;color:#d9d3c3">${AR ? "أطلس العجائب" : "The Atlas of Wonders"}</div>
      <div style="font-size:${AR ? 40 : 34}px;margin-top:30px;font-weight:600;color:#f2b544">${AR ? "الرحلة كلها: ثلاث عشرة غرفة" : "All 13 rooms, played through"}</div>
      <div style="font-size:18px;margin-top:40px;color:#a9b0bf">${AR ? "صوت مولَّد بالذكاء الاصطناعي · نموذج أولي" : "AI-generated voice · prototype"}</div>
    </div></div>`],
};
const browser = await chromium.launch({ headless: true });
async function draw(name, w, hgt, body, transparent = false) {
  const p = await browser.newPage({ viewport: { width: w, height: hgt } });
  writeFileSync(`${BUILD}cards/${name}.html`, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${CSS}</style></head><body style="width:${w}px;height:${hgt}px;position:relative;overflow:hidden">${body}</body></html>`);
  await p.goto(`file://${BUILD}cards/${name}.html`, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${BUILD}cards/${name}.png`, omitBackground: transparent });
  await p.close();
}
const thumbAt = rec.cues.find((c) => c.id === "channels.solved") ?? rec.cues[Math.floor(rec.cues.length * 0.8)];
ff(["-ss", String(thumbAt.t + 1), "-i", `${ROOT}footage/${lang}/film.mp4`, "-frames:v", "1", "-vf", "crop=1296:740:312:42", `${BUILD}cards/thumb-frame.png`]);
for (const [name, [w, hgt, body]] of Object.entries(pages)) await draw(name, w, hgt, body.replace("THUMB", "file://" + BUILD + "cards/thumb-frame.png"));
spawnSync("cp", [`${BUILD}cards/thumb.png`, `${OUT}hudhud-walkthrough-${lang}-thumbnail.png`]);
const [CW, CH, CS] = [1020, 330, AR ? 54 : 46];
if (shapes.includes("tall")) {
  await draw("cap-blank", CW, CH, "", true);
  for (let i = 0; i < capsTall.length; i++)
    await draw(`cap-${i}`, CW, CH, `<div style="width:${CW}px;height:${CH}px;display:flex;align-items:flex-start;justify-content:center"><div class="cap ${AR ? "ar" : ""}" style="font-size:${CS}px;padding:20px 30px;text-align:center;max-width:${CW}px">${esc(capsTall[i].text)}</div></div>`, true);
}
await browser.close();

// ------------------------------------------------------------------ sound
// The voice at its cues; under it the soundtrack, the six tracks one after another from "The First Light", looped as
// long as the film, at a level that is heard in the silences and ducked while she speaks.
function voiceTrack(cues, len, file) {
  const vin = [], vf = [];
  cues.forEach((c, i) => { vin.push("-i", voiceOf(c.id)); vf.push(`[${i}:a]aresample=48000,aformat=channel_layouts=mono,adelay=${Math.round(c.t * 1000)}:all=1[v${i}]`); });
  // amix of very many inputs is slow; mix in groups of 32.
  const groups = [];
  for (let g = 0; g < cues.length; g += 32) { const ids = cues.slice(g, g + 32).map((_, k) => `[v${g + k}]`); vf.push(`${ids.join("")}amix=inputs=${ids.length}:normalize=0:dropout_transition=0[g${groups.length}]`); groups.push(`[g${groups.length}]`); }
  vf.push(`${groups.join("")}amix=inputs=${groups.length}:normalize=0:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000,apad=whole_dur=${len}[out]`);
  ff([...vin, "-filter_complex", vf.join(";"), "-map", "[out]", "-ac", "2", "-t", String(len), file]);
}
const tracks = ["03-the-first-light", "02-the-ancient-library", "04-threshold-of-the-unknown", "05-the-unbroken-seals", "01-fourteen-centuries", "06-leaving-the-museum"].map((n) => `${MUSIC_DIR}${n}.m4a`);
for (const t of tracks) if (!existsSync(t)) throw new Error("no music at " + t);
const bedLen = tracks.reduce((a, t) => a + dur(t), 0);
const loops = Math.ceil(total / bedLen);
writeFileSync(`${BUILD}music.txt`, Array.from({ length: loops }, () => tracks.map((t) => `file '${t}'`).join("\n")).join("\n") + "\n");
function mix(voice, len, playEnd, file) {
  ff(["-f", "concat", "-safe", "0", "-i", `${BUILD}music.txt`, "-i", voice, "-filter_complex",
    `[0:a]aresample=48000,loudnorm=I=-16:LRA=5:TP=-2,volume='if(lt(t,${playEnd}),0.34,0.34+0.4*min(1,(t-${playEnd})/1.5))':eval=frame,afade=t=in:d=1.5,afade=t=out:st=${(len - 2.5).toFixed(2)}:d=2.5,atrim=0:${len}[m];` +
    `[1:a]asplit[v][key];[m][key]sidechaincompress=threshold=0.025:ratio=6:attack=40:release=600:makeup=1[md];` +
    `[v][md]amix=inputs=2:normalize=0,alimiter=limit=0.79[out]`, "-map", "[out]", "-ac", "2", "-ar", "48000", "-t", String(len), file]);
}

// ------------------------------------------------------------------ pictures
const enc = ["-c:v", "libx264", "-preset", "medium", "-crf", "19", "-profile:v", "high", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"];
if (shapes.includes("wide")) {
  voiceTrack(rec.cues, total, `${BUILD}voice-wide.wav`);
  mix(`${BUILD}voice-wide.wav`, total, rec.seconds, `${BUILD}mix-wide.wav`);
  const out = `${OUT}hudhud-walkthrough-${lang}-16x9.mp4`;
  ff(["-i", `${ROOT}footage/${lang}/film.mp4`, "-loop", "1", "-framerate", "30", "-t", String(END), "-i", `${BUILD}cards/end-wide.png`, "-i", `${BUILD}mix-wide.wav`,
    "-filter_complex", `[0:v]fps=30,format=yuv420p,setsar=1[f];[1:v]fps=30,format=yuv420p,setsar=1,fade=t=in:d=0.8[e];[f][e]concat=n=2:v=1:a=0[v]`,
    "-map", "[v]", "-map", "2:a", ...enc, "-t", String(total), out]);
  console.log("wide", out, total.toFixed(1), "s");
}
if (shapes.includes("tall")) {
  const tTotal = +(tallLen + END).toFixed(3);
  voiceTrack(tallCues, tTotal, `${BUILD}voice-tall.wav`);
  mix(`${BUILD}voice-tall.wav`, tTotal, tallLen, `${BUILD}mix-tall.wav`);
  const list = []; let t = 0;
  capsTall.forEach((c, i) => {
    if (c.from > t + 0.001) list.push(`file '${BUILD}cards/cap-blank.png'`, `duration ${(c.from - t).toFixed(3)}`);
    list.push(`file '${BUILD}cards/cap-${i}.png'`, `duration ${(c.to - c.from).toFixed(3)}`); t = c.to;
  });
  list.push(`file '${BUILD}cards/cap-blank.png'`, `duration ${(tTotal - t).toFixed(3)}`, `file '${BUILD}cards/cap-blank.png'`);
  writeFileSync(`${BUILD}caps-tall.txt`, list.join("\n") + "\n");
  // The stage of the page (x 312–1608), a little wider than the vertical frame, scaled to its width.
  const cut = `[1:v]split=${segs.length}${segs.map((_, i) => `[i${i}]`).join("")};` + segs.map((s, i) => `[i${i}]trim=${s.from.toFixed(3)}:${s.to.toFixed(3)},setpts=PTS-STARTPTS,crop=1296:740:312:42,scale=1080:-2:flags=lanczos,fade=t=in:d=0.25,setsar=1[s${i}]`).join(";");
  const out = `${OUT}hudhud-walkthrough-${lang}-9x16.mp4`;
  ff(["-loop", "1", "-framerate", "30", "-t", String(tallLen), "-i", `${BUILD}cards/bg-tall.png`, "-i", `${ROOT}footage/${lang}/film.mp4`,
    "-f", "concat", "-safe", "0", "-i", `${BUILD}caps-tall.txt`, "-loop", "1", "-framerate", "30", "-t", String(END), "-i", `${BUILD}cards/end-tall.png`, "-i", `${BUILD}mix-tall.wav`,
    "-filter_complex", cut + ";" + `${segs.map((_, i) => `[s${i}]`).join("")}concat=n=${segs.length}:v=1:a=0[film];` +
      `[0:v][film]overlay=0:520:eof_action=pass[a];[2:v]fps=30,format=rgba[c];[a][c]overlay=30:1260:eof_action=pass,trim=0:${tallLen},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[main];` +
      `[3:v]fps=30,format=yuv420p,setsar=1,fade=t=in:d=0.6[e];[main][e]concat=n=2:v=1:a=0[v]`,
    "-map", "[v]", "-map", "4:a", ...enc, "-t", String(tTotal), out]);
  console.log("tall", out, tTotal.toFixed(1), "s,", segs.length, "highlights");
}
