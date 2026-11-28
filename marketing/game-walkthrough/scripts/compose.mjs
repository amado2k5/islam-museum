// Compose one game's film in both shapes from its recording and voice, with ffmpeg (no HyperFrames needed: the
// frames, the captions and the cards are plain images laid over each other).
//   node scripts/compose.mjs <game> [wide|tall ...]
// Reads footage/<game>/film.mp4 and cues.json, voice/<game>/*.wav and the music bed (MUSIC=<file>, default the
// founder's "Fourteen Centuries"). Writes renders/<game>/: the 16:9 and 9:16 MP4s, one .srt for both, a thumbnail
// and description.txt. The cards and captions are drawn as HTML by Chromium (build/<game>/cards/).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const ROOT = new URL("..", import.meta.url).pathname;
const BRAND = new URL("../../place-walkthrough/assets/", import.meta.url).href;
const [game, ...want] = process.argv.slice(2);
const shapes = want.length ? want : ["wide", "tall"];
const script = JSON.parse(readFileSync(`${ROOT}script/${game}.json`, "utf8"));
const rec = JSON.parse(readFileSync(`${ROOT}footage/${game}/cues.json`, "utf8"));
const BUILD = `${ROOT}build/${game}/`, OUT = `${ROOT}renders/${game}/`;
mkdirSync(BUILD + "cards", { recursive: true }); mkdirSync(OUT, { recursive: true });
const END = 7; // seconds of end card
const total = +(rec.seconds + END).toFixed(3);
const PLAY = `https://games.islam.museum/${game}/`;
const DISCLOSE = "Narration: AI-generated voice; a dramatised first play-through.";
const ff = (args) => { const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { encoding: "utf8", maxBuffer: 1 << 26 }); if (r.status !== 0) throw new Error(r.stderr.slice(-2000)); };

// Captions: each line is cut at sentence and clause breaks into pieces of at most ~62 characters, and its time is
// shared out among them by length.
function chunks(text, max = 62) {
  const parts = text.split(/(?<=[.!?…]["”]?)\s+/).map((s) => s.trim()).filter(Boolean); // a dot inside a word (islam.museum) is not a break
  const out = [];
  for (const p of parts) {
    if (out.length && (out[out.length - 1] + " " + p).length <= max * 0.75) { out[out.length - 1] += " " + p; continue; }
    if (p.length <= max) { out.push(p); continue; }
    let cur = "";
    for (const w of p.split(/(?<=,)\s+|\s+/)) {
      if ((cur + " " + w).trim().length > max && cur) { out.push(cur.trim()); cur = w; } else cur = (cur + " " + w).trim();
    }
    if (cur) out.push(cur);
  }
  return out;
}
// Each piece starts when its first word is heard: voice_check.py writes when every heard word starts, and a piece's
// first word is found by its place among the line's words. Without those timings, time is shared out by length.
const caps = [];
for (const c of rec.cues) {
  const pieces = chunks(c.show), len = pieces.reduce((a, p) => a + p.length, 0);
  const wf = `${ROOT}voice/${game}/${c.id}.words.json`, heard = existsSync(wf) ? JSON.parse(readFileSync(wf, "utf8")) : null;
  const nWords = pieces.reduce((a, p) => a + p.split(/\s+/).length, 0);
  let t = c.t, k = 0;
  pieces.forEach((p, i) => {
    const from = heard && heard.length && i > 0 ? c.t + heard[Math.min(heard.length - 1, Math.round((k / nWords) * heard.length))].start : t;
    caps.push({ text: p, from: +from.toFixed(3), to: +(c.t + c.dur + 0.25).toFixed(3) });
    t += (c.dur * p.length) / len; k += p.split(/\s+/).length;
  });
}
for (let i = 0; i < caps.length - 1; i++) caps[i].to = Math.min(caps[i].to, caps[i + 1].from);
const srtTime = (s) => { const ms = Math.round(s * 1000); return `${String(Math.floor(ms / 3600000)).padStart(2, "0")}:${String(Math.floor(ms / 60000) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
const srt = caps.map((c, i) => `${i + 1}\n${srtTime(c.from)} --> ${srtTime(c.to)}\n${c.text}\n`).join("\n")
  + `\n${caps.length + 1}\n${srtTime(rec.seconds + 0.3)} --> ${srtTime(total - 0.2)}\n${DISCLOSE}\n`;
writeFileSync(`${OUT}${game}-walkthrough.en.srt`, srt);

// The cards, drawn as HTML.
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const CSS = `@font-face{font-family:Inter;font-weight:500;src:url(${BRAND}fonts/inter-latin-500-normal.woff2)}
@font-face{font-family:Inter;font-weight:600;src:url(${BRAND}fonts/inter-latin-600-normal.woff2)}
@font-face{font-family:Serif;font-weight:600;src:url(${BRAND}fonts/source-serif-4-latin-600-normal.woff2)}
*{margin:0;box-sizing:border-box} body{font-family:Inter,sans-serif;color:#f3ecdc;background:transparent;-webkit-font-smoothing:antialiased}
.bg{background:#15130f radial-gradient(ellipse at 70% 20%,#2a2218 0%,#15130f 60%)}
.lattice{position:absolute;inset:0;opacity:.07;background:url(${BRAND}brand/lattice.svg);background-size:120px}
.k{color:#c5a059;letter-spacing:.14em;text-transform:uppercase;font-weight:600}
h1{font-family:Serif,serif;font-weight:600;line-height:1.05}
.cap{display:inline-block;background:rgba(10,9,7,.86);border:2px solid rgba(197,160,89,.55);border-radius:22px;font-weight:600;line-height:1.28}`;
const pages = {
  "bg-wide": [1920, 1080, `<div class="bg" style="position:absolute;inset:0"><div class="lattice"></div>
    <div style="position:absolute;left:120px;top:36px;width:719px;height:1008px;border-radius:26px;background:#000;box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 2px rgba(197,160,89,.35)"></div>
    <div style="position:absolute;left:960px;top:120px;width:860px">
      <div class="k" style="font-size:26px">islam.museum · museum games</div>
      <h1 style="font-size:96px;margin-top:22px">${esc(script.title)}</h1>
      <div style="font-size:34px;margin-top:20px;color:#d9cdb3">${esc(script.kind[0].toUpperCase() + script.kind.slice(1))}: a first play-through</div>
    </div></div>`],
  "bg-tall": [1080, 1920, `<div class="bg" style="position:absolute;inset:0"><div class="lattice"></div>
    <div style="position:absolute;left:0;right:0;top:40px;text-align:center"><div class="k" style="font-size:26px">islam.museum · museum games</div>
    <h1 style="font-size:64px;margin-top:8px">${esc(script.title)}</h1></div>
    <div style="position:absolute;left:0;top:178px;width:1080px;height:1520px;background:#000;box-shadow:0 -2px 0 rgba(197,160,89,.35),0 2px 0 rgba(197,160,89,.35)"></div></div>`],
  ...Object.fromEntries(["wide", "tall"].map((s) => [`end-${s}`, s === "wide" ? [1920, 1080] : [1080, 1920]]).map(([k, [w, hgt]]) => [k, [w, hgt, `<div class="bg" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 ${w > hgt ? 200 : 80}px"><div class="lattice"></div>
    <img src="${BRAND}brand/mark-512.png" style="width:${w > hgt ? 150 : 190}px;position:relative">
    <h1 style="font-size:${w > hgt ? 84 : 92}px;margin-top:34px;position:relative">${esc(script.title)}</h1>
    <div style="font-size:${w > hgt ? 34 : 40}px;margin-top:22px;color:#d9cdb3;position:relative">A free browser game from islam.museum, made with AI agents.</div>
    <div style="font-size:${w > hgt ? 44 : 50}px;margin-top:40px;color:#e9c77d;font-weight:600;position:relative">games.islam.museum/${game}/</div>
    <div style="font-size:${w > hgt ? 30 : 34}px;margin-top:${w > hgt ? 70 : 110}px;padding:20px 30px;border:2px solid rgba(197,160,89,.6);border-radius:16px;position:relative">${esc(DISCLOSE)}</div>
    <div style="font-size:${w > hgt ? 22 : 26}px;margin-top:26px;color:#a89c84;position:relative">Recorded from a local build of the game${script.date ? `, playing the puzzle for ${new Date(script.date + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}` : ""}. Music: the museum's own “Fourteen Centuries”.</div>
  </div>`]])),
  thumb: [1280, 720, `<div class="bg" style="position:absolute;inset:0"><div class="lattice"></div>
    <img src="THUMB" style="position:absolute;left:70px;top:40px;height:640px;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 0 2px rgba(197,160,89,.5)">
    <div style="position:absolute;left:570px;top:120px;width:660px">
      <div class="k" style="font-size:22px">islam.museum · free game</div>
      <h1 style="font-size:${script.title.length > 14 ? 74 : 96}px;margin-top:18px">${esc(script.title)}</h1>
      <div style="font-size:40px;margin-top:26px;font-weight:600;color:#e9c77d">My first time playing!</div>
      <div style="font-size:26px;margin-top:18px;color:#d9cdb3">${esc(script.kind[0].toUpperCase() + script.kind.slice(1))}, played from start to end</div>
      <div style="font-size:18px;margin-top:40px;color:#a89c84">AI-generated voice · dramatised play-through</div>
    </div></div>`],
};
const browser = await chromium.launch({ headless: true });
async function draw(name, w, hgt, body, transparent = false) {
  const p = await browser.newPage({ viewport: { width: w, height: hgt } });
  // A file of its own, so that the fonts and images it names (file: URLs) are allowed to load.
  writeFileSync(`${BUILD}cards/${name}.html`, `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body style="width:${w}px;height:${hgt}px;position:relative;overflow:hidden">${body}</body></html>`);
  await p.goto(`file://${BUILD}cards/${name}.html`, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${BUILD}cards/${name}.png`, omitBackground: transparent });
  await p.close();
}
// The thumbnail's picture: the frame a third of the way through the last line (the end card of the game).
const last = rec.cues[rec.cues.length - (game === "lamp" ? 3 : 4)];
ff(["-ss", String(last.t + last.dur / 2), "-i", `${ROOT}footage/${game}/film.mp4`, "-frames:v", "1", `${BUILD}cards/thumb-frame.png`]);
for (const [name, [w, hgt, body]] of Object.entries(pages)) await draw(name, w, hgt, body.replace("THUMB", "file://" + BUILD + "cards/thumb-frame.png"));
spawnSync("cp", [`${BUILD}cards/thumb.png`, `${OUT}${game}-walkthrough-thumbnail.png`]);
const CAPW = { wide: [820, 330, 50, "left"], tall: [1020, 210, 46, "center"] };
for (const s of shapes) {
  const [w, hgt, size, align] = CAPW[s];
  await draw(`cap-${s}-blank`, w, hgt, "", true);
  for (let i = 0; i < caps.length; i++)
    await draw(`cap-${s}-${i}`, w, hgt, `<div style="width:${w}px;height:${hgt}px;display:flex;align-items:${s === "wide" ? "flex-start" : "center"};justify-content:${align === "left" ? "flex-start" : "center"}"><div class="cap" style="font-size:${size}px;padding:${s === "wide" ? "26px 34px" : "20px 30px"};text-align:${align};max-width:${w}px">${esc(caps[i].text)}</div></div>`, true);
}
await browser.close();

// The sound: every line at its second, the music bed under it, ducked further while she speaks, rising at the end.
const vin = [], vf = [];
rec.cues.forEach((c, i) => { vin.push("-i", `${ROOT}voice/${game}/${c.id}.wav`); vf.push(`[${i}:a]aresample=48000,adelay=${Math.round(c.t * 1000)}:all=1[v${i}]`); });
vf.push(`${rec.cues.map((_, i) => `[v${i}]`).join("")}amix=inputs=${rec.cues.length}:normalize=0:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000,apad=whole_dur=${total}[out]`);
ff([...vin, "-filter_complex", vf.join(";"), "-map", "[out]", "-ac", "2", "-t", String(total), BUILD + "voice.wav"]);
const music = process.env.MUSIC || `${process.env.HOME}/Music/Music/Media.localized/Music/stemoven/Unknown Album/Fourteen Centuries (Restructured).mp3`;
const t1 = rec.seconds;
if (!existsSync(music)) throw new Error("no music at " + music);
ff(["-i", music, "-i", BUILD + "voice.wav", "-filter_complex",
  `[0:a]loudnorm=I=-16:LRA=5:TP=-2,aresample=48000,volume='if(lt(t,${t1}),0.22,0.22+0.5*min(1,(t-${t1})/1.5))':eval=frame,afade=t=in:d=1,afade=t=out:st=${(total - 2).toFixed(2)}:d=2,atrim=0:${total}[m];` +
  `[1:a]asplit[v][key];[m][key]sidechaincompress=threshold=0.03:ratio=5:attack=30:release=450:makeup=1[md];` +
  `[v][md]amix=inputs=2:normalize=0,alimiter=limit=0.79[out]`, "-map", "[out]", "-ac", "2", "-ar", "48000", "-t", String(total), BUILD + "mix.wav"]);

// The pictures.
for (const s of shapes) {
  const list = [];
  let t = 0;
  for (let i = 0; i < caps.length; i++) {
    if (caps[i].from > t + 0.001) list.push(`file '${BUILD}cards/cap-${s}-blank.png'`, `duration ${(caps[i].from - t).toFixed(3)}`);
    list.push(`file '${BUILD}cards/cap-${s}-${i}.png'`, `duration ${(caps[i].to - caps[i].from).toFixed(3)}`);
    t = caps[i].to;
  }
  list.push(`file '${BUILD}cards/cap-${s}-blank.png'`, `duration ${(total - t).toFixed(3)}`, `file '${BUILD}cards/cap-${s}-blank.png'`);
  writeFileSync(`${BUILD}caps-${s}.txt`, list.join("\n") + "\n");
  const wide = s === "wide";
  const [W, H] = wide ? [1920, 1080] : [1080, 1920];
  const film = wide ? "scale=-2:1008:flags=lanczos" : "scale=1080:1520:flags=lanczos";
  const at = wide ? "120:36" : "0:178";
  const capAt = wide ? "960:470" : "30:1700";
  const out = `${OUT}${game}-walkthrough-${wide ? "16x9" : "9x16"}.mp4`;
  ff(["-loop", "1", "-framerate", "30", "-t", String(total), "-i", `${BUILD}cards/bg-${s}.png`,
    "-i", `${ROOT}footage/${game}/film.mp4`,
    "-f", "concat", "-safe", "0", "-i", `${BUILD}caps-${s}.txt`,
    "-loop", "1", "-framerate", "30", "-t", String(END), "-i", `${BUILD}cards/end-${s}.png`,
    "-i", BUILD + "mix.wav",
    "-filter_complex",
    `[1:v]${film},format=yuv420p[f];[0:v][f]overlay=${at}:eof_action=pass[a];` +
    `[2:v]fps=30,format=rgba[c];[a][c]overlay=${capAt}:eof_action=pass,trim=0:${rec.seconds},setpts=PTS-STARTPTS,format=yuv420p[main];` +
    `[3:v]fps=30,format=yuv420p,fade=t=in:d=0.6[e];[main][e]concat=n=2:v=1:a=0,format=yuv420p[v]`,
    "-map", "[v]", "-map", "4:a", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", String(total), out]);
  console.log(s, out);
}
console.log(`${game}: ${total.toFixed(1)} s, ${caps.length} captions`);
